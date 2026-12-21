#!/usr/bin/env bash
set -euo pipefail

# Automated EC2 Build & Nginx Deployment for ÉLORA React + TypeScript Frontend
APP_ROOT="${APP_ROOT:-/var/www/elora-couture}"
FRONTEND_DIR="$APP_ROOT/elora-platform/frontend"
WEB_ROOT="/var/www/elora-frontend"

echo "==> Installing dependencies in $FRONTEND_DIR"
cd "$FRONTEND_DIR"
npm install --no-audit --no-fund

echo "==> Running TypeScript typecheck"
npm run typecheck

echo "==> Building Vite production bundle"
npm run build

echo "==> Publishing dist/ to $WEB_ROOT"
sudo mkdir -p "$WEB_ROOT"
sudo rm -rf "$WEB_ROOT"/*
sudo cp -r "$FRONTEND_DIR/dist/"* "$WEB_ROOT/"

echo "==> Reloading Nginx"
sudo nginx -t
sudo systemctl reload nginx

echo "==> Done. ÉLORA React + TypeScript build is live at $WEB_ROOT"
