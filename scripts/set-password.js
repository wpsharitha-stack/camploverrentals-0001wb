// Sets (or resets) an admin password.
//   npm run admin:password          -> database on your computer
//   npm run admin:password:remote   -> live database (you must be logged in with wrangler)
import { spawnSync } from 'node:child_process';
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import { deriveKey } from '../public/assets/js/admin/derive.js';
import { sha256 } from '../src/middleware/auth.js';

const target = process.argv.includes('--remote') ? '--remote' : '--local';
let hidden = false;
const output = new Writable({ write(chunk, _encoding, done) { if (!hidden) process.stdout.write(chunk); done(); } });
const reader = createInterface({ input: process.stdin, output, terminal: Boolean(process.stdin.isTTY) });
const lines = reader[Symbol.asyncIterator]();

async function ask(question, secret = false) {
  process.stdout.write(question);
  hidden = secret;
  const { value = '' } = await lines.next();
  hidden = false;
  if (secret) process.stdout.write('\n');
  return value;
}

const fail = (message) => { console.error(message); process.exit(1); };

const email = (await ask('Email: ')).trim().toLowerCase();
if (!/^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(email)) fail('That email address does not look right.');
const password = await ask('New password (12+ characters, not shown): ', true);
if (password.length < 12) fail('Use at least 12 characters.');
if (await ask('Type it again: ', true) !== password) fail('The two passwords are different.');
reader.close();

// The email is checked above and the hash is hex, so both are safe inside this command.
const hash = await sha256(await deriveKey(email, password));
const sql = [
  `INSERT INTO users (email, role, password_hash) VALUES ('${email}', 'owner', '${hash}')`,
  `ON CONFLICT(email) DO UPDATE SET password_hash = excluded.password_hash, active = 1, failed_logins = 0, locked_until = NULL;`,
  `DELETE FROM sessions WHERE user_id = (SELECT id FROM users WHERE email = '${email}');`,
].join(' ');
const result = spawnSync(`npx wrangler d1 execute camploverentals-db ${target} --yes --command "${sql}"`, { shell: true, stdio: 'inherit' });
if (result.status !== 0) fail('The password was NOT saved. See the message above.');
console.log(`\nPassword saved for ${email}. You can now log in at /admin/login`);
