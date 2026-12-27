#!/usr/bin/env bash
#
# Installs the weekly database backup (see backup.sh). Run after
# setup-worker.sh:
#   sudo bash /opt/openreply/deploy/oracle/setup-backup.sh
# Safe to re-run.

set -euo pipefail

WORKER_ENV="/etc/openreply-worker.env"
CRON_FILE="/etc/cron.d/openreply-backup"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
NEEDED_MAJOR=18

die() { printf '\nERROR: %s\n' "$*" >&2; exit 1; }

[ "$(id -u)" -eq 0 ] || die "Run this with sudo:  sudo bash $0"
[ -f "$WORKER_ENV" ] || die "Run setup-worker.sh first (it creates $WORKER_ENV)."
grep -q '^DATABASE_URL=' "$WORKER_ENV" || die "DATABASE_URL is missing from $WORKER_ENV."

export DEBIAN_FRONTEND=noninteractive
apt-get install -y cron curl ca-certificates >/dev/null
systemctl enable --now cron >/dev/null 2>&1 || true

pg_major() { pg_dump --version 2>/dev/null | sed -E 's/.* ([0-9]+)(\.[0-9]+)?.*/\1/'; }

# pg_dump must be the same version as the database or newer (Neon runs 18).
if ! command -v pg_dump >/dev/null 2>&1 || [ "$(pg_major)" -lt "$NEEDED_MAJOR" ]; then
  echo "Installing the PostgreSQL $NEEDED_MAJOR backup tool (this takes a minute)..."
  apt-get install -y postgresql-common >/dev/null
  /usr/share/postgresql-common/pgdg/apt.postgresql.org.sh -y >/dev/null
  apt-get install -y "postgresql-client-$NEEDED_MAJOR" >/dev/null
fi
command -v pg_dump >/dev/null 2>&1 || die "Could not install pg_dump."
[ "$(pg_major)" -ge "$NEEDED_MAJOR" ] || die "pg_dump is version $(pg_major), but $NEEDED_MAJOR or newer is needed."

if ! grep -q '^ENGAGE_ALERT_EMAIL=' "$WORKER_ENV" || ! grep -q '^EMAIL_SERVER=' "$WORKER_ENV"; then
  echo "Note: ENGAGE_ALERT_EMAIL or EMAIL_SERVER is not set in $WORKER_ENV, so backups will be saved here but not emailed."
fi

chmod 755 "$HERE/backup.sh"
# Sundays at 03:00 server time. Output goes to the system log.
printf '0 3 * * 0 root %s/backup.sh 2>&1 | logger -t openreply-backup\n' "$HERE" > "$CRON_FILE"
chmod 644 "$CRON_FILE"

echo "The weekly backup is installed (Sundays 03:00)."
read -r -p "Run a first backup now to test it? [Y/n] " yn
case "${yn:-Y}" in
  [nN]*) echo "Skipped. Run it any time with:  sudo bash $HERE/backup.sh" ;;
  *)
    if "$HERE/backup.sh"; then
      echo "Done. You should get an email with the backup attached."
    else
      echo
      echo "The test backup did not work (details above). If the database is over its plan limit this is expected; it will work once the database is available again."
    fi
    ;;
esac
