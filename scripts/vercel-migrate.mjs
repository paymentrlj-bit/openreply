// Runs `prisma migrate deploy` for Vercel builds.
//
// A production build must fail if the migrations cannot be applied, so a
// release never goes live without its database changes. A preview build (a
// pull request) should not be blocked just because the database is
// unreachable, for example when a serverless database is over its plan limit:
// the preview is only a test copy of the site.
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const UNREACHABLE = /P1001|P1002|P1017|exceeded the quota|HTTP status 402/i;

/** True when a failed migration may be ignored: a preview build and a database we cannot reach. */
export function mayIgnoreFailure(output, vercelEnv) {
  return vercelEnv === "preview" && UNREACHABLE.test(output);
}

function main() {
  const run = spawnSync("npx", ["prisma", "migrate", "deploy"], {
    encoding: "utf8",
    env: process.env,
  });
  const output = `${run.stdout ?? ""}${run.stderr ?? ""}`;
  process.stdout.write(output);

  if (run.status === 0) return 0;
  if (mayIgnoreFailure(output, process.env.VERCEL_ENV)) {
    console.warn(
      "\n[vercel-migrate] The database is unreachable, so migrations were skipped for this PREVIEW build only."
    );
    return 0;
  }
  return run.status ?? 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exit(main());
}
