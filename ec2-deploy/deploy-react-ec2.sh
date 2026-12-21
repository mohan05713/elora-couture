#!/usr/bin/env bash
set -euo pipefail

# Quick Redeploy for ÉLORA React + TypeScript Frontend + Dynamic EC2 Backend
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
FRONTEND_DIR="$REPO_ROOT/elora-platform/frontend"
WEB_ROOT="/var/www/elora-couture"

echo "==> Pulling latest repository updates (if git repo)"
if [ -d "$REPO_ROOT/.git" ]; then
  git -C "$REPO_ROOT" pull --ff-only || true
fi

echo "==> Building React + TypeScript Frontend in $FRONTEND_DIR"
cd "$FRONTEND_DIR"
npm install --no-audit --no-fund
npm run typecheck
npm run build

echo "==> Publishing dist/ to $WEB_ROOT"
sudo mkdir -p "$WEB_ROOT"
sudo rm -rf "$WEB_ROOT"/*
sudo cp -r "$FRONTEND_DIR/dist/"* "$WEB_ROOT/"
sudo chown -R www-data:www-data "$WEB_ROOT"

echo "==> Reloading PM2 Backend & Nginx"
cd "$SCRIPT_DIR"
pm2 restart elora-couture-api || pm2 start ecosystem.config.cjs
sudo nginx -t
sudo systemctl reload nginx

echo "==> Done! Live at $WEB_ROOT and /api/*"
