#!/usr/bin/env bash
# First-time setup on a VPS that already runs other sites.
#   sudo bash /opt/gs-shop/deploy/setup.sh demo.gujaratsales.com
# It leaves the other sites alone: own ports (8101 backend, 3101 shop), own
# database and user (gs_shop), own copy of Node and its own nginx file.
# If it stops half way, fix the problem it shows and run it again.
set -euo pipefail

main() {
  DOMAIN="${1:-}"
  APP=/opt/gs-shop
  NODE=/opt/gs-shop-node
  ENV="$APP/backend/.env"
  SITE=/etc/nginx/sites-available/gs-shop
  stop() { echo "STOPPED: $*" >&2; exit 1; }

  [ "$(id -u)" = 0 ] || stop "run this with sudo"
  [[ "$DOMAIN" =~ ^[a-z0-9-]+(\.[a-z0-9-]+)+$ ]] || stop "give the subdomain, for example: setup.sh demo.gujaratsales.com"
  [ "$DOMAIN" != gujaratsales.com ] && [ "$DOMAIN" != www.gujaratsales.com ] || stop "that is the old live site; use a subdomain"
  [ -f "$APP/deploy/setup.sh" ] || stop "the code must be in $APP"
  [ -d /etc/nginx/sites-enabled ] || stop "nginx has no sites-enabled folder"
  nginx -t 2>/dev/null || stop "nginx already has a problem; run: nginx -t"

  # A name used by another nginx file would clash with ours.
  if grep -RlF "$DOMAIN" /etc/nginx/sites-enabled /etc/nginx/conf.d 2>/dev/null | grep -v '/gs-shop$'; then
    stop "$DOMAIN is already used in the nginx file above"
  fi
  for s in gs-shop-api:8101 gs-shop-web:3101; do
    if ! systemctl is-active --quiet "${s%%:*}" && ss -ltnH "sport = :${s##*:}" | grep -q .; then
      stop "port ${s##*:} is used by another app"
    fi
  done
  FREE=$(awk '/^MemAvailable|^SwapFree/ {t+=$2} END {print int(t/1024)}' /proc/meminfo)
  [ "$FREE" -ge 1500 ] || stop "only $FREE MB memory free; the build needs about 1500 MB (add swap first)"
  DISK=$(df -Pm /opt | awk 'NR==2 {print $4}')
  [ "$DISK" -ge 4000 ] || stop "only $DISK MB disk space free; 4000 MB is needed"

  echo "== Packages (only missing ones; nothing is upgraded or restarted)"
  export DEBIAN_FRONTEND=noninteractive NEEDRESTART_MODE=l
  apt-get update -q
  apt-get install -y -q --no-upgrade python3-venv postgresql curl xz-utils openssl

  if [ ! -x "$NODE/bin/node" ]; then
    echo "== Node 22 for this site only"
    case "$(uname -m)" in x86_64) A=x64 ;; aarch64) A=arm64 ;; *) stop "unknown processor type" ;; esac
    TMP=$(mktemp -d)
    URL=https://nodejs.org/dist/latest-v22.x
    curl -fsSL "$URL/SHASUMS256.txt" -o "$TMP/sums"
    F=$(awk '{print $2}' "$TMP/sums" | grep -E "linux-$A\.tar\.xz$")
    curl -fsSL "$URL/$F" -o "$TMP/$F"
    (cd "$TMP" && grep " $F\$" sums | sha256sum -c -)
    mkdir -p "$NODE"
    tar -xJf "$TMP/$F" -C "$NODE" --strip-components=1
    rm -rf "$TMP"
  fi

  id gs-shop >/dev/null 2>&1 || useradd --system --no-create-home --shell /usr/sbin/nologin gs-shop

  cd /
  pg() { sudo -u postgres psql -v ON_ERROR_STOP=1 -tAq "$@"; }
  if [ ! -f "$ENV" ]; then
    [ -z "$(pg -c "SELECT 1 FROM pg_roles WHERE rolname='gs_shop'")" ] || stop "database user gs_shop exists but $ENV is missing"
    echo "== Admin sign-in for this site"
    read -rp "Admin email: " EMAIL
    [[ "$EMAIL" =~ ^[^[:space:]\']+@[^[:space:]\']+$ ]] || stop "that email is not valid"
    read -rsp "New admin password (10 or more characters): " PASS; echo
    [ "${#PASS}" -ge 10 ] || stop "the password is too short"
    case "$PASS" in *\'*|*\\*) stop "please use a password without ' or \\" ;; esac
    umask 077
    cat > "$ENV" <<CONF
DATABASE_URL=postgresql+psycopg://gs_shop:$(openssl rand -hex 24)@127.0.0.1:5432/gs_shop
CORS_ORIGINS=https://$DOMAIN
SECRET_KEY=$(openssl rand -hex 32)
ADMIN_EMAIL='$EMAIL'
ADMIN_PASSWORD='$PASS'
ADMIN_NAME=Admin
SHIPPING_CHARGE=99
FREE_SHIPPING_ABOVE=999
COD_ENABLED=true
CONF
    umask 022
  fi
  chown gs-shop:gs-shop "$ENV"; chmod 600 "$ENV"
  install -d -o gs-shop -g gs-shop -m 750 "$APP/backend/uploads"   # payment screenshots

  DBPASS=$(sed -n 's#^DATABASE_URL=.*://gs_shop:\([^@]*\)@.*#\1#p' "$ENV")
  [ -n "$(pg -c "SELECT 1 FROM pg_roles WHERE rolname='gs_shop'")" ] || echo "CREATE ROLE gs_shop LOGIN PASSWORD '$DBPASS'" | pg
  [ -n "$(pg -c "SELECT 1 FROM pg_database WHERE datname='gs_shop'")" ] || pg -c "CREATE DATABASE gs_shop OWNER gs_shop"

  cp "$APP"/deploy/gs-shop-api.service "$APP"/deploy/gs-shop-web.service /etc/systemd/system/
  systemctl daemon-reload
  systemctl enable -q gs-shop-api gs-shop-web

  bash "$APP/deploy/update.sh" --no-pull

  export PGPASSWORD="$DBPASS"
  db() { psql -h 127.0.0.1 -U gs_shop -d gs_shop -v ON_ERROR_STOP=1 -tAq "$@"; }
  if [ "$(db -c 'SELECT (SELECT count(*) FROM products) + (SELECT count(*) FROM categories)')" = 0 ]; then
    echo "== Products"
    db -1 -f "$APP/deploy/products.sql" >/dev/null
  fi

  # Keep the file when it exists: certbot adds the HTTPS lines to it.
  if [ ! -f "$SITE" ]; then
    sed "s/__DOMAIN__/$DOMAIN/g" "$APP/deploy/nginx.conf" > "$SITE"
  fi
  ln -sfn "$SITE" /etc/nginx/sites-enabled/gs-shop
  if ! nginx -t; then
    rm -f /etc/nginx/sites-enabled/gs-shop
    stop "nginx did not accept the new site; it was taken out again and the old sites are untouched"
  fi
  systemctl reload nginx
  echo
  echo "DONE: http://$DOMAIN is ready. Now add HTTPS:  sudo certbot --nginx -d $DOMAIN"
}

main "$@"
