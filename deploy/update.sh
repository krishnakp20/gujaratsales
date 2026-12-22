#!/usr/bin/env bash
# Put new code live:  sudo bash /opt/gs-shop/deploy/update.sh
set -euo pipefail

main() {
  APP=/opt/gs-shop
  [ "$(id -u)" = 0 ] || { echo "Run this with sudo" >&2; exit 1; }
  export PATH="/opt/gs-shop-node/bin:$PATH" API_URL=http://127.0.0.1:8101 NEXT_TELEMETRY_DISABLED=1
  [ "${1:-}" = --no-pull ] || git -C "$APP" pull --ff-only

  echo "== Backend"
  cd "$APP/backend"
  [ -x .venv/bin/pip ] || python3 -m venv .venv
  .venv/bin/pip install -q -r requirements.txt
  # Customer payment screenshots (not in git, never public).
  install -d -o gs-shop -g gs-shop -m 750 "$APP/backend/uploads"
  systemctl restart gs-shop-api
  wait_for http://127.0.0.1:8101/api/health gs-shop-api

  echo "== Shop (the build takes a few minutes)"
  cd "$APP/frontend"
  npm ci --no-audit --no-fund
  nice -n 10 npm run build
  chown -R gs-shop:gs-shop .next
  systemctl restart gs-shop-web
  wait_for http://127.0.0.1:3101/ gs-shop-web
  echo "== Both parts are running"
}

wait_for() {
  for _ in $(seq 30); do
    curl -fs -o /dev/null --max-time 5 "$1" && return 0
    sleep 2
  done
  echo "FAILED: $2 did not start. Last lines of its log:" >&2
  journalctl -u "$2" -n 30 --no-pager >&2
  exit 1
}

main "$@"
