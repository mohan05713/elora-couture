# ÉLORA Couture Platform — Phase 1: Windows Development Setup

Your existing S3 + Lambda + DynamoDB website (`../index.html` and `../aws-sync/`) is preserved untouched.  
This `elora-platform/` folder is the full-stack React + Vite + Express + PostgreSQL + Prisma platform built from [ELORA_MASTER_PROMPT.md](../ELORA_MASTER_PROMPT.md).

## 1. Prerequisites on Windows
1. **Node.js (v20+ LTS):** Already installed (`v24.19.0`, `npm 12.2.3`).
2. **PostgreSQL (16+):** Download from https://www.postgresql.org/download/windows/ (remember your `postgres` password; keep default port `5432`).
3. **Git for Windows:** https://git-scm.com/download/win
4. **VS Code:** https://code.visualstudio.com/

## 2. Phase 1 File Locations
- `elora-platform/backend/package.json`
- `elora-platform/backend/.env.example`
- `elora-platform/backend/src/server.js`

## 3. Exact Windows PowerShell Commands (Run Step-by-Step)
```powershell
cd C:\Users\mohan\.gemini\antigravity\scratch\elora-couture\elora-platform\backend
Copy-Item .env.example .env
npm install
npm run dev
```

## 4. How to Test Phase 1
Open a browser (or a second PowerShell window) and visit:
`http://localhost:5000/api/health`

You should see:
```json
{
  "ok": true,
  "brand": "ÉLORA | Fashion • Style • Elegance",
  "phase": "Phase 1 — Environment & Backend Bootstrap",
  "showrooms": ["Bengaluru", "Chennai", "Mumbai", "New Delhi"]
}
```

## 5. Common Errors & Fixes
- **`EADDRINUSE: address already in use :::5000`**: Change `PORT=5001` in `.env` and restart `npm run dev`.
- **`npm` blocked / network error**: Verify internet connection and run `npm cache clean --force` before `npm install`.
- **`psql` not recognized**: Add `C:\Program Files\PostgreSQL\16\bin` to Windows System **Environment Variables → Path** and reopen PowerShell.
