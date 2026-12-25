#!/usr/bin/env bash
# Serverda 80 va 443-portlarni nginx band qilgan bo'lsa, saytni uning orqasiga o'rnatadi.
# Yangilash ham shu skript bilan: git pull && bash ops/server.sh
# Boshqa saytlarga tegmaydi: nginx'ga faqat o'z faylini qo'shadi, u xato bo'lsa avvalgisini qaytaradi.
set -euo pipefail
umask 022

domain=cloudnexus.uz
site=/etc/nginx/sites-enabled/$domain
cd "/var/www/$domain"

install_site() {
  local old
  old=$(mktemp)
  sudo cat "$site" > "$old" 2> /dev/null || true
  sed "s/__CADDY__/$caddy/" | sudo tee "$site" > /dev/null
  if ! sudo nginx -t; then
    if [ -s "$old" ]; then sudo tee "$site" < "$old" > /dev/null; else sudo rm "$site"; fi
    rm "$old"
    echo "Yangi nginx sozlamasi xato, avvalgi holat qaytarildi. Boshqa saytlarga ta'sir qilmadi." >&2
    exit 1
  fi
  rm "$old"
  sudo systemctl reload nginx
}

# Mavjud sozlama buzuq bo'lsa, hech narsani o'zgartirmasdan to'xtaydi.
sudo nginx -t

if [ ! -f .env ]; then
  echo "== Parollar bilan .env yaratilmoqda"
  (
    umask 077
    sed -e "s|^SITE_URL=.*|SITE_URL=https://$domain|" \
      -e "s|^SECRET_KEY=.*|SECRET_KEY=$(openssl rand -hex 32)|" \
      -e "s|^POSTGRES_PASSWORD=.*|POSTGRES_PASSWORD=$(openssl rand -hex 32)|" .env.example > .env
  )
fi
# Shu qator bilan oddiy "docker compose" buyruqlari ham nginx rejimida ishlaydi.
if ! grep -q '^COMPOSE_FILE=' .env; then
  echo "COMPOSE_FILE=docker-compose.yml:docker-compose.nginx.yml" >> .env
fi

echo "== Konteynerlar yig'ilmoqda"
docker compose up -d --build --wait
# Caddyfile fayl sifatida ulangan: yangisini faqat qayta yaratilgan konteyner ko'radi.
docker compose up -d --no-deps --force-recreate --wait caddy
caddy=$(docker compose port caddy 80)

if ! sudo test -e "/etc/letsencrypt/live/$domain/fullchain.pem"; then
  echo "== HTTPS sertifikati olinmoqda"
  mkdir -p acme
  install_site < <(sed '/^#https/,$d' ops/nginx.conf)
  if ! sudo certbot certonly --non-interactive --webroot -w "$PWD/acme" \
    -d "$domain" -d "www.$domain" --deploy-hook "systemctl reload nginx"; then
    echo
    echo "Sertifikat berilmadi, sababi yuqorida. Odatda domen hali bu serverga yo'naltirilmagan bo'ladi."
    echo "Domen DNS'ida @ va www nomlariga A yozuvi kerak: $(hostname -I | awk '{print $1}')"
    echo "Yozuvlar kuchga kirgach, skriptni qayta ishga tushiring."
    exit 1
  fi >&2
fi

echo "== nginx sozlamasi o'rnatilmoqda"
install_site < ops/nginx.conf
sleep 1 # nginx yangi sozlamaga o'tib olishi uchun
curl -fsS -o /dev/null --retry 5 --retry-all-errors --retry-delay 1 \
  --resolve "$domain:443:127.0.0.1" "https://$domain/"
echo "== Tayyor: https://$domain, admin panel: https://$domain/admin/"
