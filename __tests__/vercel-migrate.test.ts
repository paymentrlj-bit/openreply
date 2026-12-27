import { describe, expect, it } from "vitest";
import { mayIgnoreFailure } from "../scripts/vercel-migrate.mjs";

const unreachable =
  "Error: P1001: Can't reach database server at `ep-x-pooler.c-4.ap-southeast-1.aws.neon.tech:5432`";
const badSql = "Error: P3009 migrate found failed migrations in the target database";

describe("mayIgnoreFailure", () => {
  it("lets a preview build continue when the database cannot be reached", () => {
    expect(mayIgnoreFailure(unreachable, "preview")).toBe(true);
    expect(mayIgnoreFailure("exceeded the quota", "preview")).toBe(true);
  });

  it("never lets a production build continue", () => {
    expect(mayIgnoreFailure(unreachable, "production")).toBe(false);
    expect(mayIgnoreFailure(unreachable, undefined)).toBe(false);
  });

  it("does not hide real migration errors, even in a preview", () => {
    expect(mayIgnoreFailure(badSql, "preview")).toBe(false);
  });
});
