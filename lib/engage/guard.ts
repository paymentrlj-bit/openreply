import type { Language } from "./types";
import type { EngageProfile } from "./config";
import { CURE_OR_RESULT, MEDICAL_ADVICE, SUPERLATIVE } from "./hospital/rules";

/**
 * Safety checks every reply must pass before it is sent. A model reply that
 * fails any check is replaced by a fixed template, never posted.
 */

export const PUBLIC_MAX_LENGTH = 220;
export const PRIVATE_MAX_LENGTH = 450;
const MAX_EMOJI = 3;

const DIGITS = /[0-9०-९]/;
const LINK = /https?:\/\/|www\.|\b[a-z0-9-]+\.(?:com|in|co|org|net|app|io|me)\b/i;
const MENTION = /@\S/;
const MONEY_OR_PROMISE =
  /[₹$€%]|\b(?:rs|inr|rupees?|rupaye|discount|offers?|sale|free|guarantee[ds]?|assured|cashback)\b|रुपय|रुपये|सूट|ऑफर|डिस्काउंट|मोफत|मुफ्त|गॅरंटी|गारंटी/iu;
const DEVANAGARI = /[ऀ-ॿ]/;
// Hindi words that a model drifts into when asked for Marathi. Marathi does not
// use them, so seeing one means the reply is Hindi-mixed and must not go out.
const NOT_LETTER = "(?<![\\p{L}\\p{M}])";
const NOT_LETTER_AFTER = "(?![\\p{L}\\p{M}])";
const HINDI_IN_DEVANAGARI = new RegExp(
  `${NOT_LETTER}(?:है|हैं|हूँ|हूं|आपका|आपकी|आपके|बहुत|शुक्रिया|नहीं|क्या|कीजिए|कीजिये|करें|हमारे|हमें|आपको|धन्यवाद्)${NOT_LETTER_AFTER}`,
  "u"
);
const HINDI_IN_LATIN =
  /\b(?:hai|hain|aapka|aapki|aapke|aapko|bahut|shukriya|karein|kijiye|hamare|hamein)\b/i;
const EMOJI = /\p{Extended_Pictographic}/gu;

export type GuardResult =
  | { ok: true; text: string }
  | { ok: false; reason: string };

export function checkReply(
  raw: string,
  options: { language: Language; maxLength: number; profile?: EngageProfile }
): GuardResult {
  let text = raw.replace(/\s+/g, " ").trim();
  // Models sometimes wrap the answer in quotes.
  text = text.replace(/^["'“”‘’]+|["'“”‘’]+$/g, "").trim();

  if (!text) return { ok: false, reason: "empty" };
  if (!/\p{L}/u.test(text)) return { ok: false, reason: "no words" };
  if ([...text].length > options.maxLength) return { ok: false, reason: "too long" };
  if (DIGITS.test(text)) return { ok: false, reason: "contains a number" };
  if (LINK.test(text)) return { ok: false, reason: "contains a link" };
  if (MENTION.test(text)) return { ok: false, reason: "contains a mention or email" };
  if (MONEY_OR_PROMISE.test(text)) {
    return { ok: false, reason: "mentions money, an offer or a promise" };
  }
  if ((text.match(EMOJI) ?? []).length > MAX_EMOJI) {
    return { ok: false, reason: "too many emoji" };
  }

  if (options.profile === "hospital") {
    if (SUPERLATIVE.test(text)) return { ok: false, reason: "superlative claim" };
    if (CURE_OR_RESULT.test(text)) return { ok: false, reason: "cure or result promise" };
    if (MEDICAL_ADVICE.test(text)) return { ok: false, reason: "medical advice" };
  }

  const hasDevanagari = DEVANAGARI.test(text);
  if ((options.language === "mr" || options.language === "hi") && !hasDevanagari) {
    return { ok: false, reason: "wrong script for the language" };
  }
  if (
    (options.language === "en" ||
      options.language === "mr_latn" ||
      options.language === "hi_latn") &&
    hasDevanagari
  ) {
    return { ok: false, reason: "wrong script for the language" };
  }

  if (options.language === "mr" && HINDI_IN_DEVANAGARI.test(text)) {
    return { ok: false, reason: "Hindi words in a Marathi reply" };
  }
  if (options.language === "mr_latn" && HINDI_IN_LATIN.test(text)) {
    return { ok: false, reason: "Hindi words in a Marathi reply" };
  }

  return { ok: true, text };
}
