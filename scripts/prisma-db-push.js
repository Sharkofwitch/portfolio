/**
 * Runs `prisma db push` when a database is actually reachable.
 *
 * CI (GitHub Actions) builds with a dummy DATABASE_URL and no database
 * service, so an unconditional `prisma db push` always fails there even
 * though the app itself builds fine. Production builds (Vercel) have a
 * reachable database and must keep pushing the schema exactly as before.
 *
 * Behaviour:
 * - Database reachable -> run `prisma db push --accept-data-loss` and
 *   propagate its exit code (real schema errors still fail the build).
 * - Database unreachable in GitHub Actions -> skip with a warning.
 * - Database unreachable elsewhere -> run the push anyway so Prisma
 *   surfaces the real connection error.
 */
const net = require("net");
const { spawnSync } = require("child_process");

function runDbPush() {
  const result = spawnSync(
    "npx",
    ["prisma", "db", "push", "--accept-data-loss"],
    { stdio: "inherit", shell: process.platform === "win32" }
  );
  process.exit(result.status ?? 1);
}

function parseDatabaseUrl(raw) {
  try {
    const url = new URL(raw);
    return { host: url.hostname, port: Number(url.port) || 5432 };
  } catch {
    return null;
  }
}

const inGitHubActions = process.env.GITHUB_ACTIONS === "true";
const target = parseDatabaseUrl(process.env.DATABASE_URL || "");

if (!target) {
  if (inGitHubActions) {
    console.warn(
      "[db-push] DATABASE_URL is not set or unparsable; skipping prisma db push in CI."
    );
    process.exit(0);
  }
  runDbPush();
}

const socket = net.connect({ host: target.host, port: target.port });
let settled = false;

function onUnreachable(reason) {
  if (settled) return;
  settled = true;
  socket.destroy();
  if (inGitHubActions) {
    console.warn(
      `[db-push] No database reachable at ${target.host}:${target.port} (${reason}); ` +
        "skipping prisma db push in CI. The app build continues without it."
    );
    process.exit(0);
  }
  runDbPush();
}

socket.setTimeout(3000);
socket.on("connect", () => {
  if (settled) return;
  settled = true;
  socket.end();
  runDbPush();
});
socket.on("timeout", () => onUnreachable("connection timed out"));
socket.on("error", (err) => onUnreachable(err.code || err.message));
