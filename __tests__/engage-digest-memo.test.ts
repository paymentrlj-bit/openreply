import { beforeEach, describe, expect, it, vi } from "vitest";
import { readEngageConfig } from "@/lib/engage/config";

const findFirst = vi.fn();
const findMany = vi.fn();
const create = vi.fn();
const notifyOwner = vi.fn();

vi.mock("@/lib/db/client", () => ({
  prisma: {
    operationalEvent: {
      findFirst: (...a: unknown[]) => findFirst(...a),
      create: (...a: unknown[]) => create(...a),
    },
    engagementLog: { findMany: (...a: unknown[]) => findMany(...a) },
  },
}));
vi.mock("@/lib/engage/notify", () => ({ notifyOwner: (...a: unknown[]) => notifyOwner(...a) }));

const config = readEngageConfig({
  ENGAGE_MODE: "live",
  ENGAGE_LLM_API_KEY: "k",
  ENGAGE_ALERT_EMAIL: "owner@example.com",
});
// 21:30 in India on 10 Oct 2026.
const evening = new Date("2026-10-10T16:00:00Z");
const nextEvening = new Date("2026-10-11T16:00:00Z");

describe("maybeSendDigest database use", () => {
  beforeEach(() => {
    vi.resetModules();
    for (const fn of [findFirst, findMany, create, notifyOwner]) fn.mockReset();
  });

  it("does not touch the database before the digest hour", async () => {
    const { maybeSendDigest } = await import("@/lib/engage/digest");
    await maybeSendDigest(config, new Date("2026-10-10T10:00:00Z"));
    expect(findFirst).not.toHaveBeenCalled();
  });

  it("stops asking the database once today's digest is known to be done", async () => {
    findFirst.mockResolvedValue({ id: "marker" });
    const { maybeSendDigest } = await import("@/lib/engage/digest");
    await maybeSendDigest(config, evening);
    await maybeSendDigest(config, evening);
    await maybeSendDigest(config, evening);
    expect(findFirst).toHaveBeenCalledTimes(1);
  });

  it("remembers after sending, and checks again the next day", async () => {
    findFirst.mockResolvedValue(null);
    findMany.mockResolvedValue([]);
    create.mockResolvedValue({});
    const { maybeSendDigest } = await import("@/lib/engage/digest");
    await maybeSendDigest(config, evening);
    await maybeSendDigest(config, evening);
    expect(create).toHaveBeenCalledTimes(1);
    expect(findFirst).toHaveBeenCalledTimes(1);
    await maybeSendDigest(config, nextEvening);
    expect(findFirst).toHaveBeenCalledTimes(2);
  });
});
