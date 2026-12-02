import { describe, expect, it, vi } from "vitest";
import { classifyComment, classifyDm } from "@/lib/engage/classify";
import { forAccount, readEngageConfig } from "@/lib/engage/config";
import { decideComment, decideDm } from "@/lib/engage/decide";
import { checkReply } from "@/lib/engage/guard";
import { matchFaq } from "@/lib/engage/faq";
import { commentSystemPrompt } from "@/lib/engage/persona";

const base = readEngageConfig({
  ENGAGE_MODE: "live",
  ENGAGE_LLM_API_KEY: "k",
  ENGAGE_HOSPITAL_ACCOUNTS: "@RL_Hospital, rlhospital",
});
const hospital = forAccount(base, "rl_hospital");

describe("profile selection", () => {
  it("uses the hospital voice only for the listed accounts", () => {
    expect(hospital.profile).toBe("hospital");
    expect(forAccount(base, "RLHospital").profile).toBe("hospital");
    expect(forAccount(base, "rljewels_official").profile).toBe("jewellery");
  });
  it("can be set for a whole deployment", () => {
    expect(readEngageConfig({ ENGAGE_PROFILE: "hospital" }).profile).toBe("hospital");
  });
});

describe("hospital guard", () => {
  const ok = (text: string) => checkReply(text, { language: "en", maxLength: 220, profile: "hospital" }).ok;
  it("blocks superlatives, cure promises and medical advice", () => {
    expect(ok("We are the best hospital in Jalgaon 🙏")).toBe(false);
    expect(ok("सर्वोत्तम सेवा 🙏")).toBe(false);
    expect(ok("We guarantee a permanent cure")).toBe(false);
    expect(ok("Please take a paracetamol tablet")).toBe(false);
  });
  it("lets a plain thank-you through", () => {
    expect(ok("Thank you for your kind words 🙏💙")).toBe(true);
  });
  it("does not apply hospital rules to the jewellery voice", () => {
    expect(checkReply("The best collection 🙏", { language: "en", maxLength: 220 }).ok).toBe(true);
  });
});

describe("hospital FAQ", () => {
  const hit = (text: string, lang: "comment" | "message" = "comment") => matchFaq(text, lang, text, undefined, "hospital");
  it("answers any symptom or medicine question with the see-a-doctor reply", () => {
    for (const text of ["I have knee pain what to take", "Mala 3 divas tap aahe", "गुडघेदुखीवर कोणते औषध?"]) {
      const result = hit(text);
      expect(result?.reply).toMatch(/9421791854/);
      expect(result?.reply).toMatch(/General Physician OPD 24x7/);
    }
  });
  it("sends emergencies to the phone number first", () => {
    expect(hit("emergency chest pain")?.reply).toMatch(/call 9421791854 right now/);
  });
  it("answers timing and cost questions without prices or offers", () => {
    expect(hit("OPD timing?")?.reply).toMatch(/24x7/);
    const cost = hit("kharch kiti?")?.reply ?? "";
    expect(cost).not.toMatch(/₹|discount|offer/i);
  });
  it("sends complaints to the model, never a canned answer", () => {
    expect(hit("very bad service")).toBeNull();
  });
  it("never uses the jewellery FAQ", () => {
    expect(hit("old gold exchange")).toBeNull();
    expect(hit("gold schemes", "message")).toBeNull();
  });
});

describe("hospital decisions", () => {
  const c = (category: string, extra = {}) => ({ category, language: "mr", confidence: 0.95, reply: "", ...extra }) as never;
  it("answers questions with a fixed template even if the model wrote something", () => {
    const d = decideComment(c("question_other", { reply: "Take rest and drink water" }), hospital, "s");
    expect(d.kind).toBe("public_reply");
    if (d.kind === "public_reply") expect(d.text).toMatch(/9421791854/);
  });
  it("never sends an automatic message about a complaint", () => {
    expect(decideComment(c("complaint"), hospital, "s").kind).toBe("flag");
  });
  it("replaces a praise reply that claims to be the best", () => {
    const d = decideComment(c("praise", { language: "en", reply: "We are the best 🙏" }), hospital, "s");
    expect(d.kind).toBe("public_reply");
    if (d.kind === "public_reply") {
      expect(d.usedFallback).toBe(true);
      expect(d.text).not.toMatch(/best/i);
    }
  });
  it("hands DM questions and complaints to staff", () => {
    expect(decideDm({ category: "question", language: "en", confidence: 0.95, reply: "" }, hospital, "s").kind).toBe("alert");
    expect(decideDm({ category: "complaint", language: "en", confidence: 0.95, reply: "" }, hospital, "s").kind).toBe("alert");
  });
});

describe("hospital prompts and classification", () => {
  it("tells the model never to advise or boast", () => {
    const prompt = commentSystemPrompt("", "hospital");
    expect(prompt).toMatch(/RL Hospital/);
    expect(prompt).toMatch(/NEVER give medical advice/);
    expect(prompt).toMatch(/best, number one/);
    expect(prompt).not.toMatch(/jewel|shopkeeper|RATE/i);
  });
  it("skips the model for a symptom comment", async () => {
    const generate = vi.fn();
    const cfg = { ...hospital };
    const result = await classifyComment(cfg, "knee pain, which tablet?", generate);
    expect(generate).not.toHaveBeenCalled();
    expect(result.trusted).toBe(true);
    const dm = await classifyDm(cfg, "I have fever since 3 days", generate);
    expect(dm.reply).toMatch(/9421791854/);
  });
});
