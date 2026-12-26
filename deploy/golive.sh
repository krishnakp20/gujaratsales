#!/usr/bin/env bash
# Move this shop to the main domain, in place of the old site.
#   sudo bash /opt/gs-shop/deploy/golive.sh
# https://gujaratsales.com shows the shop; www, demo and the old site's admin
# and api addresses are sent there. The old site's nginx file is moved to a
# backup folder (its code and database are not touched). If nginx does not
# accept the change, everything is put back. Safe to run again.
set -euo pipefail

main() {
  D=gujaratsales.com
  R="${GS_TEST_ROOT:-}"      # only for testing the script
  N="$R/etc/nginx" LE="$R/etc/letsencrypt"
  SITE="$N/sites-available/gs-shop" LINK="$N/sites-enabled/gs-shop"
  stop() { echo "STOPPED, nothing was changed: $*" >&2; exit 1; }

  [ -n "$R" ] || [ "$(id -u)" = 0 ] || stop "run this with sudo"
  curl -fs -o /dev/null --max-time 10 http://127.0.0.1:8101/api/health || stop "the shop backend is not running (systemctl status gs-shop-api)"
  curl -fs -o /dev/null --max-time 20 http://127.0.0.1:3101/ || stop "the shop is not running (systemctl status gs-shop-web)"

  # A valid certificate for the main and www names (the old site's one is fine).
  CERT=$(find_cert "$D" "www.$D") || stop "no valid HTTPS certificate has both $D and www.$D"
  DEMO=$(find_cert "demo.$D") || DEMO=""

  # Old nginx files that use our names. Stop if one also serves another website.
  OLD=()
  for f in "$N"/sites-enabled/* "$N"/conf.d/*.conf; do
    [ -f "$f" ] && [ "$f" != "$LINK" ] || continue
    names=$(sed 's/#.*//' "$f" | tr '\n' ' ' | grep -oE 'server_name[[:space:]]+[^;]+;' | sed -E 's/server_name//; s/;//' | tr -s '[:space:]' '\n' | grep . || true)
    echo "$names" | grep -qE "^([a-z0-9-]+\.)?gujaratsales\.com$" || continue
    other=$(echo "$names" | grep -vE '^(_|localhost|([a-z0-9-]+\.)*gujaratsales\.com)$' || true)
    [ -z "$other" ] || stop "$f also serves: $(echo $other). Send this message to Claude"
    OLD+=("$f")
  done

  B="$R/root/nginx-before-golive-$(date +%Y%m%d-%H%M%S)"
  mkdir -p "$B/taken-out"
  cp -a "$N" "$B/nginx-full-copy"
  for f in ${OLD[@]+"${OLD[@]}"}; do
    echo "== Old nginx file taken out: $f"
    mv "$f" "$B/taken-out/"
  done
  [ ! -e "$LINK" ] && [ ! -L "$LINK" ] || mv "$LINK" "$B/gs-shop.enabled"
  write_site > "$SITE"
  ln -s ../sites-available/gs-shop "$LINK"

  if ! nginx -t; then
    echo "nginx did not accept the change; putting the old files back" >&2
    mv "$LINK" "$B/gs-shop.refused"
    cp -a "$B/nginx-full-copy/." "$N/"
    exit 1
  fi
  systemctl reload nginx
  echo
  echo "DONE: https://$D now shows the shop. Backup of the nginx files: $B"
}

find_cert() {  # prints the folder of a valid certificate that has all the names
  local c n t ok
  for c in "$LE"/live/*/fullchain.pem; do
    [ -f "$c" ] && openssl x509 -in "$c" -noout -checkend 86400 >/dev/null 2>&1 || continue
    t=$(openssl x509 -in "$c" -noout -text | tr -d ' ' | tr ',' '\n')
    ok=1
    for n in "$@"; do grep -qxF "DNS:$n" <<<"$t" || ok=0; done
    [ $ok = 0 ] || { dirname "$c"; return 0; }
  done
  return 1
}

ssl_lines() {
  echo "    listen 443 ssl http2;"
  echo "    listen [::]:443 ssl http2;"
  echo "    ssl_certificate $1/fullchain.pem;"
  echo "    ssl_certificate_key $1/privkey.pem;"
  if [ -f "$LE/options-ssl-nginx.conf" ]; then echo "    include $LE/options-ssl-nginx.conf;"; fi
  if [ -f "$LE/ssl-dhparams.pem" ]; then echo "    ssl_dhparam $LE/ssl-dhparams.pem;"; fi
}

redirect() { echo "    return 301 https://$D\$request_uri;"; echo "}"; }

write_site() {
  echo "# Made by deploy/golive.sh"
  echo "server {"
  echo "    listen 80;"
  echo "    listen [::]:80;"
  echo "    server_name $D www.$D demo.$D admin.$D api.$D;"
  redirect
  echo "server {"
  echo "    server_name www.$D admin.$D api.$D;"
  ssl_lines "$CERT"
  redirect
  if [ -n "$DEMO" ]; then
    echo "server {"
    echo "    server_name demo.$D;"
    ssl_lines "$DEMO"
    redirect
  fi
  echo "server {"
  echo "    server_name $D;"
  ssl_lines "$CERT"
  cat <<'CONF'
    client_max_body_size 5m;

    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;

    location /api/ { proxy_pass http://127.0.0.1:8101; }
    location / { proxy_pass http://127.0.0.1:3101; }
}
CONF
}

main "$@"
