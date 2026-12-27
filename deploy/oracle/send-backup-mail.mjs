// Emails a backup report, with the backup file attached when it is small
// enough. Run by backup.sh using the worker's mail settings:
//   node send-backup-mail.mjs <to> <subject> <body-text> [attachment-path]
// EMAIL_SERVER and EMAIL_FROM come from the environment. EMAIL_SERVER=json
// prints the message instead of sending it (used for testing).
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { basename } from "node:path";

const require = createRequire(process.env.NODEMAILER_FROM ?? "/opt/openreply/package.json");
const nodemailer = require("nodemailer");

const [to, subject, text, attachment] = process.argv.slice(2);
if (!to || !subject || !text) {
  console.error("usage: send-backup-mail.mjs <to> <subject> <text> [attachment]");
  process.exit(2);
}
const server = process.env.EMAIL_SERVER;
if (!server) {
  console.error("EMAIL_SERVER is not set, so no backup email was sent");
  process.exit(3);
}

const transport =
  server === "json"
    ? nodemailer.createTransport({ jsonTransport: true })
    : nodemailer.createTransport(server);

const info = await transport.sendMail({
  from: process.env.EMAIL_FROM ?? to,
  to,
  subject,
  text,
  attachments: attachment
    ? [{ filename: basename(attachment), content: readFileSync(attachment) }]
    : [],
});
if (server === "json") console.log(info.message);
