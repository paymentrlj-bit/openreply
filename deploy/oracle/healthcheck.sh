#!/usr/bin/env bash
#
# Reports OpenReply's health to Healthchecks.io. Run every 5 minutes by cron
# (installed by setup-healthcheck.sh).
#
# It asks the website's /api/health whether the worker is running. If yes, it
# pings Healthchecks.io. If not, it sends an explicit failure ping. If this
# server is down, no ping arrives at all, and Healthchecks.io alerts after its
# grace time, so every failure mode ends in an alert.
#
# The database is checked too, but only every few hours (DEEP_EVERY_SECONDS,
# default 3 hours). Checking it every 5 minutes kept the free Neon database
# awake around the clock and used up its monthly allowance. Between full
# checks the result of the last one is remembered: a failed database check
# keeps sending failure pings until a later full check passes.

set -u

HC_ENV="${HC_ENV:-/etc/openreply-healthcheck.env}"
WORKER_ENV="${WORKER_ENV:-/etc/openreply-worker.env}"
STATE_DIR="${STATE_DIR:-/var/lib/openreply-healthcheck}"
DEEP_EVERY_SECONDS="${DEEP_EVERY_SECONDS:-10800}"

HC_URL="$(grep '^HC_URL=' "$HC_ENV" 2>/dev/null | cut -d= -f2-)"
SITE="$(grep '^NEXTAUTH_URL=' "$WORKER_ENV" 2>/dev/null | cut -d= -f2-)"
HC_URL="${HC_URL%/}"
SITE="${SITE%/}"

# Misconfigured: send nothing, so Healthchecks.io alerts that pings stopped.
if [ -z "$HC_URL" ] || [ -z "$SITE" ]; then
  echo "openreply-healthcheck: missing HC_URL or NEXTAUTH_URL" >&2
  exit 1
fi

mkdir -p "$STATE_DIR" 2>/dev/null || true
now="$(date +%s)"
last_deep="$(cat "$STATE_DIR/last_deep" 2>/dev/null || echo 0)"
case "$last_deep" in ''|*[!0-9]*) last_deep=0 ;; esac

deep=0
path="/api/health?shallow=1"
if [ $((now - last_deep)) -ge "$DEEP_EVERY_SECONDS" ]; then
  deep=1
  path="/api/health"
fi

# No -f: we want the body even when the site answers 503 while degraded.
body="$(curl -sS -m 20 --retry 2 "$SITE$path" 2>/dev/null || true)"

# On a full check, remember whether the database answered. An empty answer
# (the site itself unreachable) changes nothing here: the worker check below
# already reports that.
if [ "$deep" -eq 1 ] && [ -n "$body" ]; then
  printf '%s' "$now" > "$STATE_DIR/last_deep"
  if printf '%s' "$body" | grep -q '"database":{"status":"ok"'; then
    rm -f "$STATE_DIR/database_down"
  else
    : > "$STATE_DIR/database_down"
  fi
fi

if printf '%s' "$body" | grep -q '"worker":{"healthy":true' && [ ! -f "$STATE_DIR/database_down" ]; then
  curl -fsS -m 10 --retry 3 -o /dev/null "$HC_URL"
else
  curl -fsS -m 10 --retry 3 -o /dev/null "$HC_URL/fail"
fi
