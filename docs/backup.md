# Database backup and restore

The OpenReply database holds the accounts, Instagram connections, campaigns and the reply history. Losing it means reconnecting Instagram and rebuilding campaigns, so it is backed up every week.

## What happens

`deploy/oracle/backup.sh` runs on the Oracle server every Sunday at 03:00 (installed by `setup-backup.sh`). It:

1. Saves a compressed copy in `/var/backups/openreply` (the newest 8 are kept).
2. Emails a report to `ENGAGE_ALERT_EMAIL`, with the copy attached when it is under 20 MB. That email is the off-site copy: keep it. The backup contains customer comments and messages, so do not forward it.
3. Emails "OpenReply backup FAILED" with the reason if anything goes wrong.

It connects directly to the database (Neon's pooled `-pooler` address does not work with `pg_dump`, so the script switches to the direct address) and needs the PostgreSQL 18 client tools, which `setup-backup.sh` installs.

## Install

```
sudo bash /opt/openreply/deploy/oracle/setup-backup.sh
```

Answer `Y` to run a first backup straight away. Run one by hand at any time with `sudo bash /opt/openreply/deploy/oracle/backup.sh`.

## Restore

Create an empty Postgres database (a new Neon project works), then:

```
pg_restore --no-owner --no-privileges --clean --if-exists -d "NEW_DATABASE_URL" openreply-YYYY-MM-DD_HHMMSS.dump
```

Then put the new connection address in `DATABASE_URL` on Vercel and in `/etc/openreply-worker.env` on the server, and restart the worker. `ENCRYPTION_KEY` must stay the same, or the saved Instagram tokens cannot be read.

## Database alerts

The server's 5-minute health check also covers the database, but only every 3 hours (`DEEP_EVERY_SECONDS` in `healthcheck.sh`): checking it every 5 minutes kept the free Neon database awake all day and used up its monthly compute allowance. When a full check finds the database unreachable, the check on Healthchecks.io goes red and stays red until a later full check passes, so an outage emails you within a few hours.
