#!/usr/bin/env bash
#
# Weekly backup of the OpenReply database. Run by cron (installed by
# setup-backup.sh).
#
# It saves a compressed copy on this server (the newest 8 are kept) and emails
# a report to ENGAGE_ALERT_EMAIL. The copy is attached to the email when it is
# under 20 MB, so one copy lives outside this server and outside the database
# provider. If the backup fails you get an email saying so.
#
# Restore: see docs/backup.md.

set -u

WORKER_ENV="${WORKER_ENV:-/etc/openreply-worker.env}"
BACKUP_DIR="${BACKUP_DIR:-/var/backups/openreply}"
KEEP="${KEEP:-8}"
MAX_ATTACH_BYTES="${MAX_ATTACH_BYTES:-20971520}"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MAILER="${MAILER:-$HERE/send-backup-mail.mjs}"

val() { grep "^$1=" "$WORKER_ENV" 2>/dev/null | head -1 | cut -d= -f2- | sed -e 's/^"//' -e 's/"$//' -e "s/^'//" -e "s/'$//"; }

DATABASE_URL="$(val DATABASE_URL)"
TO="$(val ENGAGE_ALERT_EMAIL)"
export EMAIL_SERVER="${EMAIL_SERVER:-$(val EMAIL_SERVER)}"
export EMAIL_FROM="${EMAIL_FROM:-$(val EMAIL_FROM)}"

mail() { # subject, text, [attachment]
  if [ -n "$TO" ] && [ -n "$EMAIL_SERVER" ]; then
    node "$MAILER" "$TO" "$1" "$2" ${3:+"$3"} || echo "backup: could not send the email" >&2
  fi
}

fail() {
  echo "backup: $*" >&2
  mail "OpenReply backup FAILED" "The weekly database backup did not work: $*

Nothing was lost, but there is no new backup. Tell Claude, or check this on the server:
  sudo journalctl -t openreply-backup -n 30 --no-pager"
  exit 1
}

[ -n "$DATABASE_URL" ] || fail "DATABASE_URL is missing from $WORKER_ENV"

# A backup needs a direct connection; Neon's pooled address ("-pooler") cannot
# be used by pg_dump.
DIRECT_URL="$(printf '%s' "$DATABASE_URL" | sed 's/-pooler\././')"

mkdir -p "$BACKUP_DIR" || fail "cannot create $BACKUP_DIR"
chmod 700 "$BACKUP_DIR"
stamp="$(date +%Y-%m-%d_%H%M%S)"
file="$BACKUP_DIR/openreply-$stamp.dump"

err="$(pg_dump --format=custom --no-owner --no-privileges --file "$file" "$DIRECT_URL" 2>&1)" \
  || { rm -f "$file"; fail "pg_dump said: $(printf '%s' "$err" | tail -3 | tr '\n' ' ' | sed 's#://[^@ ]*@#://***@#g')"; }

size="$(stat -c %s "$file" 2>/dev/null || echo 0)"
[ "$size" -gt 1000 ] || { rm -f "$file"; fail "the backup file came out empty"; }

# Keep the newest $KEEP copies.
ls -1t "$BACKUP_DIR"/openreply-*.dump 2>/dev/null | tail -n +"$((KEEP + 1))" | xargs -r rm -f

count="$(ls -1 "$BACKUP_DIR"/openreply-*.dump 2>/dev/null | wc -l)"
if [ "$size" -le "$MAX_ATTACH_BYTES" ]; then
  mail "OpenReply backup OK ($stamp)" "The weekly database backup worked.

File: $(basename "$file")
Size: $((size / 1024)) KB
Copies kept on the server: $count

The backup is attached. Keep this email: it is your off-site copy. It contains your customers' comments and messages, so do not forward it." "$file"
else
  mail "OpenReply backup OK, not attached ($stamp)" "The weekly database backup worked but is too big to attach ($((size / 1048576)) MB).

File on the server: $file
Copies kept on the server: $count"
fi
echo "backup: saved $file ($size bytes)"
