#!/usr/bin/env bash
set -euo pipefail

echo "=== 1. Updating Ubuntu & installing Nginx + curl ==="
sudo apt-get update -y
sudo apt-get install -y nginx curl

echo "=== 2. Installing Node.js 20 LTS & PM2 ==="
if ! command -v node >/dev/null 2>&1; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt-get install -y nodejs
fi
sudo npm install -g pm2

echo "=== 3. Publishing website to /var/www/elora-couture ==="
sudo mkdir -p /var/www/elora-couture
sudo cp ../index.html /var/www/elora-couture/index.html
sudo chown -R www-data:www-data /var/www/elora-couture
sudo chmod 644 /var/www/elora-couture/index.html

echo "=== 4. Starting EC2 API via PM2 ==="
pm2 start ecosystem.config.cjs || pm2 restart elora-couture-api
pm2 save
sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u "$USER" --hp "$HOME" || true

echo "=== 5. Configuring Nginx ==="
sudo cp nginx-elora.conf /etc/nginx/sites-available/elora-couture
sudo rm -f /etc/nginx/sites-enabled/default
sudo ln -sf /etc/nginx/sites-available/elora-couture /etc/nginx/sites-enabled/elora-couture
sudo nginx -t
sudo systemctl enable nginx
sudo systemctl restart nginx

PUBLIC_IP=$(curl -s http://169.254.169.254/latest/meta-data/public-ipv4 || echo "YOUR-EC2-PUBLIC-IP")
echo ""
echo "====================================================="
echo "ÉLORA Couture deployed successfully on AWS EC2!"
echo "Open Website : http://${PUBLIC_IP}/"
echo "Health Check : http://${PUBLIC_IP}/api/health"
echo "====================================================="
