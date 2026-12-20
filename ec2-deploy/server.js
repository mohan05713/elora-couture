const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT || 5000);
const DATA_DIR = path.join(__dirname, 'data');
const STATE_FILE = path.join(DATA_DIR, 'elora-state.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,PUT,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    'Cache-Control': 'no-store, no-cache, must-revalidate'
  });
  res.end(JSON.stringify(payload));
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (req.method === 'OPTIONS') {
    res.writeHead(200, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,PUT,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type,Authorization'
    });
    res.end();
    return;
  }

  if (urlPath === '/api/health' && req.method === 'GET') {
    sendJson(res, 200, {
      ok: true,
      service: 'ÉLORA Couture EC2 Backend',
      host: 'AWS EC2 Ubuntu + Nginx + PM2',
      nodeVersion: process.version,
      timestamp: new Date().toISOString()
    });
    return;
  }

  if ((urlPath === '/api/state' || urlPath === '/state') && req.method === 'GET') {
    if (!fs.existsSync(STATE_FILE)) {
      sendJson(res, 200, { db: null, updatedAt: 0 });
      return;
    }
    try {
      const saved = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
      sendJson(res, 200, saved);
    } catch (err) {
      sendJson(res, 500, { error: 'Failed to read state file: ' + err.message });
    }
    return;
  }

  if ((urlPath === '/api/state' || urlPath === '/state') && (req.method === 'PUT' || req.method === 'POST')) {
    let rawBody = '';
    let aborted = false;
    req.on('data', chunk => {
      rawBody += chunk;
      if (rawBody.length > 15 * 1024 * 1024) {
        aborted = true;
        sendJson(res, 413, { error: 'Payload too large (max 15 MB)' });
        req.destroy();
      }
    });
    req.on('end', () => {
      if (aborted) return;
      try {
        const parsed = JSON.parse(rawBody || '{}');
        if (!parsed.db) {
          sendJson(res, 400, { error: "Missing 'db' field in request body" });
          return;
        }
        const record = {
          db: parsed.db,
          updatedAt: Number(parsed.updatedAt || Date.now())
        };
        fs.writeFileSync(STATE_FILE, JSON.stringify(record), 'utf8');
        sendJson(res, 200, { ok: true, updatedAt: record.updatedAt });
      } catch (err) {
        sendJson(res, 400, { error: 'Invalid JSON: ' + err.message });
      }
    });
    return;
  }

  sendJson(res, 404, { error: 'Route not found' });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`ÉLORA EC2 Backend running on http://127.0.0.1:${PORT}`);
});
