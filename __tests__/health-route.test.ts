import { beforeEach, describe, expect, it, vi } from "vitest";

// A plain function, not vi.fn(): vitest reports a rejection from a spy as an
// unhandled error even when the code under test catches it.
let dbCalls = 0;
let dbAnswer: () => Promise<unknown> = async () => [{ "?column?": 1 }];

vi.mock("@/lib/db/client", () => ({
  prisma: {
    $queryRaw: () => {
      dbCalls += 1;
      return dbAnswer();
    },
  },
}));
vi.mock("@/lib/queue/client", () => ({
  getRedisConnection: () => ({ ping: async () => "PONG" }),
  getDMQueue: () => ({ getJobCounts: async () => ({ waiting: 0, active: 0, delayed: 0, failed: 0 }) }),
}));
vi.mock("@/lib/ops/worker-health", () => ({
  getWorkerHealth: async () => ({ healthy: true, heartbeat: null, ageMs: 1000 }),
}));

import { GET } from "@/app/api/health/route";

const call = (query = "") => GET(new Request(`https://site.test/api/health${query}`));

describe("GET /api/health", () => {
  beforeEach(() => {
    dbCalls = 0;
    dbAnswer = async () => [{ "?column?": 1 }];
  });

  it("checks the database on a full check", async () => {
    const response = await call();
    expect(dbCalls).toBe(1);
    expect(response.status).toBe(200);
    expect((await response.json()).checks.database).toEqual({ status: "ok" });
  });

  it("reports a database that cannot be reached", async () => {
    dbAnswer = async () => {
      throw new Error("exceeded the quota");
    };
    const response = await call();
    expect(response.status).toBe(503);
    expect((await response.json()).checks.database.status).toBe("error");
  });

  it("leaves the database alone on a shallow check, so it can sleep", async () => {
    const response = await call("?shallow=1");
    expect(dbCalls).toBe(0);
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ checks: { worker: { healthy: true } } });
  });
});
