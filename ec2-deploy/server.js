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
    'Access-Control-Allow-Methods': 'GET,PUT,POST,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    'Cache-Control': 'no-store, no-cache, must-revalidate'
  });
  res.end(JSON.stringify(payload));
}

function readSavedRecord() {
  if (!fs.existsSync(STATE_FILE)) {
    return { db: null, updatedAt: 0 };
  }
  const raw = fs.readFileSync(STATE_FILE, 'utf8');
  return JSON.parse(raw);
}

function writeSavedRecord(record) {
  const tmpFile = `${STATE_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(record), 'utf8');
  fs.renameSync(tmpFile, STATE_FILE);
}

function readBodyJson(req, maxBytes = 15 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let rawBody = '';
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        req.destroy();
        reject(new Error('PAYLOAD_TOO_LARGE'));
        return;
      }
      rawBody += chunk;
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(rawBody || '{}'));
      } catch (err) {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

function makeRefId() {
  return `ELR-2026-${Math.floor(1000 + Math.random() * 9000)}`;
}

const server = http.createServer(async (req, res) => {
  const fullUrl = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
  const urlPath = fullUrl.pathname;

  if (req.method === 'OPTIONS') {
    res.writeHead(200, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,PUT,POST,PATCH,DELETE,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type,Authorization'
    });
    res.end();
    return;
  }

  // 1. Live Health & Telemetry Endpoint
  if (urlPath === '/api/health' && req.method === 'GET') {
    let summary = {
      seeded: false,
      dresses: 0,
      accessories: 0,
      models: 0,
      users: 0,
      orders: 0,
      appointments: 0,
      modelBookings: 0,
      references: 0
    };
    try {
      const saved = readSavedRecord();
      if (saved && saved.db) {
        summary = {
          seeded: true,
          dresses: (saved.db.collections || []).length,
          accessories: (saved.db.accessories || []).length,
          models: (saved.db.models || []).length,
          users: (saved.db.users || []).length,
          orders: (saved.db.orders || []).length,
          appointments: (saved.db.appointments || []).length,
          modelBookings: (saved.db.modelBookings || []).length,
          references: (saved.db.references || []).length
        };
      }
    } catch {
      // ignore summary read error
    }
    sendJson(res, 200, {
      ok: true,
      service: 'ÉLORA Couture Dynamic EC2 Backend',
      host: 'AWS EC2 Ubuntu + Nginx + PM2',
      nodeVersion: process.version,
      uptimeSeconds: Math.floor(process.uptime()),
      summary,
      timestamp: new Date().toISOString()
    });
    return;
  }

  // 2. Full State Get
  if ((urlPath === '/api/state' || urlPath === '/state') && req.method === 'GET') {
    try {
      const saved = readSavedRecord();
      sendJson(res, 200, saved);
    } catch (err) {
      sendJson(res, 500, { error: 'Failed to read state file: ' + err.message });
    }
    return;
  }

  // 3. Full State Save (Atomic Write)
  if ((urlPath === '/api/state' || urlPath === '/state') && (req.method === 'PUT' || req.method === 'POST')) {
    try {
      const parsed = await readBodyJson(req);
      if (!parsed.db) {
        sendJson(res, 400, { error: "Missing 'db' field in request body" });
        return;
      }
      const record = {
        db: parsed.db,
        updatedAt: Number(parsed.updatedAt || Date.now())
      };
      writeSavedRecord(record);
      sendJson(res, 200, { ok: true, updatedAt: record.updatedAt });
    } catch (err) {
      if (err.message === 'PAYLOAD_TOO_LARGE') {
        sendJson(res, 413, { error: 'Payload too large (max 15 MB)' });
      } else {
        sendJson(res, 400, { error: 'Invalid JSON: ' + err.message });
      }
    }
    return;
  }

  // 4. Dynamic User Account Portal Summary (GET /api/account?email=...)
  if (urlPath === '/api/account' && req.method === 'GET') {
    try {
      const email = (fullUrl.searchParams.get('email') || '').trim().toLowerCase();
      const saved = readSavedRecord();
      if (!saved || !saved.db) {
        sendJson(res, 200, {
          user: null,
          orders: [],
          appointments: [],
          modelBookings: [],
          references: [],
          applications: []
        });
        return;
      }
      const db = saved.db;
      const matchEmail = (val) => !email || String(val || '').trim().toLowerCase() === email;
      const user = (db.users || []).find((u) => matchEmail(u.email)) || null;
      sendJson(res, 200, {
        user,
        orders: (db.orders || []).filter((o) => matchEmail(o.userEmail)),
        appointments: (db.appointments || []).filter((a) => matchEmail(a.userEmail)),
        modelBookings: (db.modelBookings || []).filter((m) => matchEmail(m.userEmail)),
        references: (db.references || []).filter((r) => matchEmail(r.email)),
        applications: (db.applications || []).filter((ap) => matchEmail(ap.email)),
        updatedAt: saved.updatedAt
      });
    } catch (err) {
      sendJson(res, 500, { error: err.message });
    }
    return;
  }

  // 5. Dynamic Create Dress / Atelier Order (POST /api/orders)
  if (urlPath === '/api/orders' && req.method === 'POST') {
    try {
      const body = await readBodyJson(req);
      const saved = readSavedRecord();
      if (!saved || !saved.db) {
        sendJson(res, 409, { error: 'Server state not initialized yet. Sync state first.' });
        return;
      }
      const refNo = body.refNo || makeRefId();
      const order = {
        ...body,
        refNo,
        status: body.status || 'Confirmed — Master Tailor Assigned',
        timeline: body.timeline || ['Order Placed on EC2', 'Master Tailor Assigned', 'Fabric Reserved'],
        createdAt: body.createdAt || new Date().toISOString().slice(0, 10)
      };
      saved.db.orders = [order, ...(saved.db.orders || [])];
      saved.db.references = [
        {
          refNo,
          category: 'Couture Bag Reservation',
          name: order.userName || 'Client',
          email: order.userEmail || '',
          phone: order.userPhone || '',
          subject: `${order.deliveryCity || 'Bengaluru Flagship'} — ₹${Number(order.total || 0).toLocaleString('en-IN')}`,
          details: (order.items || []).map((i) => `${i.name} (${i.size} x${i.qty})`).join('; '),
          status: order.status,
          createdAt: order.createdAt
        },
        ...(saved.db.references || [])
      ];
      saved.updatedAt = Date.now();
      writeSavedRecord(saved);
      sendJson(res, 201, { ok: true, order, updatedAt: saved.updatedAt });
    } catch (err) {
      sendJson(res, 400, { error: err.message });
    }
    return;
  }

  // 6. Dynamic Create Showroom Appointment (POST /api/appointments)
  if (urlPath === '/api/appointments' && req.method === 'POST') {
    try {
      const body = await readBodyJson(req);
      const saved = readSavedRecord();
      if (!saved || !saved.db) {
        sendJson(res, 409, { error: 'Server state not initialized yet. Sync state first.' });
        return;
      }
      const refNo = body.refNo || makeRefId();
      const appointment = {
        ...body,
        refNo,
        status: body.status || 'Confirmed — Stylist Suite Reserved',
        createdAt: body.createdAt || new Date().toISOString().slice(0, 10)
      };
      saved.db.appointments = [appointment, ...(saved.db.appointments || [])];
      saved.db.references = [
        {
          refNo,
          category: 'Showroom Appointment',
          name: appointment.userName || 'Client',
          email: appointment.userEmail || '',
          phone: appointment.userPhone || '',
          subject: `${appointment.showroomCity} (${appointment.date} ${appointment.timeSlot})`,
          details: `Garment Interest: ${appointment.dressInterest || 'Private Consultation'} | ${appointment.notes || ''}`,
          status: appointment.status,
          createdAt: appointment.createdAt
        },
        ...(saved.db.references || [])
      ];
      saved.updatedAt = Date.now();
      writeSavedRecord(saved);
      sendJson(res, 201, { ok: true, appointment, updatedAt: saved.updatedAt });
    } catch (err) {
      sendJson(res, 400, { error: err.message });
    }
    return;
  }

  // 7. Dynamic Create Runway Model Booking (POST /api/model-bookings)
  if (urlPath === '/api/model-bookings' && req.method === 'POST') {
    try {
      const body = await readBodyJson(req);
      const saved = readSavedRecord();
      if (!saved || !saved.db) {
        sendJson(res, 409, { error: 'Server state not initialized yet. Sync state first.' });
        return;
      }
      const refNo = body.refNo || makeRefId();
      const modelBooking = {
        ...body,
        refNo,
        status: body.status || 'Model Hold Confirmed — Agency Board',
        createdAt: body.createdAt || new Date().toISOString().slice(0, 10)
      };
      saved.db.modelBookings = [modelBooking, ...(saved.db.modelBookings || [])];
      saved.db.references = [
        {
          refNo,
          category: 'Runway Model Booking',
          name: modelBooking.userName || 'Client',
          email: modelBooking.userEmail || '',
          phone: modelBooking.userPhone || '',
          subject: `${modelBooking.modelName} — ${modelBooking.eventTitle}`,
          details: `${modelBooking.city} | Date: ${modelBooking.eventDate} (${modelBooking.durationDays} day(s)) | Look: ${modelBooking.dressPaired || 'Custom'}`,
          status: modelBooking.status,
          createdAt: modelBooking.createdAt
        },
        ...(saved.db.references || [])
      ];
      saved.updatedAt = Date.now();
      writeSavedRecord(saved);
      sendJson(res, 201, { ok: true, modelBooking, updatedAt: saved.updatedAt });
    } catch (err) {
      sendJson(res, 400, { error: err.message });
    }
    return;
  }

  // 8. Dynamic Update / Cancel Any Booking by Reference No (PATCH /api/bookings/:refNo)
  if (urlPath.startsWith('/api/bookings/') && req.method === 'PATCH') {
    try {
      const refNo = decodeURIComponent(urlPath.replace('/api/bookings/', '')).trim();
      const patch = await readBodyJson(req);
      const saved = readSavedRecord();
      if (!saved || !saved.db) {
        sendJson(res, 404, { error: 'State not initialized' });
        return;
      }
      const updateList = (arr) =>
        (arr || []).map((item) => (item.refNo === refNo ? { ...item, ...patch } : item));
      saved.db.orders = updateList(saved.db.orders);
      saved.db.appointments = updateList(saved.db.appointments);
      saved.db.modelBookings = updateList(saved.db.modelBookings);
      saved.db.references = updateList(saved.db.references);
      saved.updatedAt = Date.now();
      writeSavedRecord(saved);
      sendJson(res, 200, { ok: true, refNo, updatedAt: saved.updatedAt });
    } catch (err) {
      sendJson(res, 400, { error: err.message });
    }
    return;
  }

  sendJson(res, 404, { error: 'Route not found' });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`ÉLORA EC2 Dynamic Backend running on http://127.0.0.1:${PORT}`);
});
