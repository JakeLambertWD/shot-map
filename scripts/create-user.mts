// Creates a ShotMap account, or sets a new password for one. There's no sign-up page, so this is
// how anyone gets in. Run migration 038 first.
//
// Usage:
//   node --env-file=.env.local scripts/create-user.mts <username> --claim-existing
//     Your own account. Every spot, creator shot, trial reel and upcoming post saved before
//     sign-in existed becomes yours. Run this once.
//   node --env-file=.env.local scripts/create-user.mts <username>
//     A new account that starts empty, e.g. for a friend.
//   node --env-file=.env.local scripts/create-user.mts <username> --reset-password
//     Sets a new password for an account that already exists, and signs it out everywhere.
//
// The password is asked for without showing it on screen.

import { neon } from "@neondatabase/serverless";
import { hashPassword } from "../server/password.ts";

const MIN_PASSWORD_LENGTH = 8;
// The tables whose rows belong to someone. Everything else follows a spot or post.
const OWNED_TABLES = ["photo_spot", "creator_shot", "trial_reel", "upcoming_post"] as const;

const args = process.argv.slice(2);
const username = args
  .find((arg) => !arg.startsWith("--"))
  ?.trim()
  .toLowerCase();
const claimExisting = args.includes("--claim-existing");
const resetPassword = args.includes("--reset-password");

if (!username || !/^[a-z0-9._-]{2,60}$/.test(username)) {
  console.error(
    "Give a username of 2–60 letters, numbers, dots, dashes or underscores, e.g.\n" +
      "  node --env-file=.env.local scripts/create-user.mts jake --claim-existing",
  );
  process.exit(1);
}

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("DATABASE_URL is not set. Run with --env-file=.env.local.");
  process.exit(1);
}

// Reads a line from the terminal without echoing it.
function askHidden(question: string): Promise<string> {
  return new Promise((resolve) => {
    const { stdin, stdout } = process;
    stdout.write(question);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    let value = "";
    const onData = (char: string) => {
      if (char === "\r" || char === "\n" || char === "\u0004") {
        stdin.setRawMode(false);
        stdin.pause();
        stdin.off("data", onData);
        stdout.write("\n");
        resolve(value);
      } else if (char === "\u0003") {
        stdout.write("\n");
        process.exit(130);
      } else if (char === "\u007f" || char === "\b") {
        value = value.slice(0, -1);
      } else {
        value += char;
      }
    };
    stdin.on("data", onData);
  });
}

const sql = neon(databaseUrl);

const [existing] = await sql`select id from app_user where username = ${username}`;
if (existing && !resetPassword) {
  console.error(`${username} already exists. Add --reset-password to set a new password.`);
  process.exit(1);
}
if (!existing && resetPassword) {
  console.error(`There's no account called ${username}.`);
  process.exit(1);
}

const password = await askHidden(`Password for ${username}: `);
if (password.length < MIN_PASSWORD_LENGTH) {
  console.error(`Use at least ${MIN_PASSWORD_LENGTH} characters.`);
  process.exit(1);
}
if ((await askHidden("Type it again: ")) !== password) {
  console.error("The passwords don't match.");
  process.exit(1);
}
const passwordHash = await hashPassword(password);

if (existing) {
  await sql.transaction([
    sql`update app_user set password_hash = ${passwordHash} where id = ${existing.id}`,
    sql`delete from app_session where user_id = ${existing.id}`,
  ]);
  console.log(`New password saved for ${username}. They're signed out everywhere.`);
  process.exit(0);
}

const [user] = await sql`
  insert into app_user (username, password_hash)
  values (${username}, ${passwordHash})
  returning id
`;
console.log(`Created ${username}.`);

if (claimExisting) {
  for (const table of OWNED_TABLES) {
    // Table names can't be query parameters; these come from the fixed list above.
    const rows = await sql.query(
      `update ${table} set user_id = $1 where user_id is null returning 1`,
      [user.id],
    );
    console.log(`  ${rows.length} ${table} rows are now ${username}'s.`);
  }
}
