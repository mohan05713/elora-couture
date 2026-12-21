#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
FRONTEND_DIR="$REPO_ROOT/elora-platform/frontend"
WEB_ROOT="/var/www/elora-couture"

echo "=== 1. Updating Ubuntu & installing Nginx + curl ==="
sudo apt-get update -y
sudo apt-get install -y nginx curl

echo "=== 2. Installing Node.js 20 LTS & PM2 ==="
if ! command -v node >/dev/null 2>&1; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt-get install -y nodejs
fi
sudo npm install -g pm2

echo "=== 3. Building React + TypeScript Frontend (Vite) ==="
if [ -d "$FRONTEND_DIR" ]; then
  cd "$FRONTEND_DIR"
  npm install --no-audit --no-fund
  npm run typecheck
  npm run build
  sudo mkdir -p "$WEB_ROOT"
  sudo rm -rf "$WEB_ROOT"/*
  sudo cp -r "$FRONTEND_DIR/dist/"* "$WEB_ROOT/"
else
  echo "Frontend folder not found; falling back to root index.html"
  sudo mkdir -p "$WEB_ROOT"
  sudo cp "$REPO_ROOT/index.html" "$WEB_ROOT/index.html"
fi
sudo chown -R www-data:www-data "$WEB_ROOT"

echo "=== 4. Starting Dynamic EC2 Node.js Backend via PM2 ==="
cd "$SCRIPT_DIR"
pm2 start ecosystem.config.cjs || pm2 restart elora-couture-api
pm2 save
sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u "$USER" --hp "$HOME" || true

echo "=== 5. Configuring Nginx Reverse Proxy (/ -> React, /api/ -> EC2 Node) ==="
sudo cp "$SCRIPT_DIR/nginx-elora.conf" /etc/nginx/sites-available/elora-couture
sudo rm -f /etc/nginx/sites-enabled/default
sudo ln -sf /etc/nginx/sites-available/elora-couture /etc/nginx/sites-enabled/elora-couture
sudo nginx -t
sudo systemctl enable nginx
sudo systemctl restart nginx

PUBLIC_IP=$(curl -s http://169.254.169.254/latest/meta-data/public-ipv4 || echo "YOUR-EC2-PUBLIC-IP")
echo ""
echo "=============================================================="
echo "ÉLORA Couture Dynamic Platform is LIVE on AWS EC2!"
echo "Open Website   : http://${PUBLIC_IP}/"
echo "Health Endpoint: http://${PUBLIC_IP}/api/health"
echo "Account API    : http://${PUBLIC_IP}/api/account?email=abinaya231207@gmail.com"
echo "=============================================================="
