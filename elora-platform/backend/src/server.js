import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json({ limit: '5mb' }));

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    brand: 'ÉLORA | Fashion • Style • Elegance',
    phase: 'Phase 1 — Environment & Backend Bootstrap',
    nodeVersion: process.version,
    showrooms: ['Bengaluru', 'Chennai', 'Mumbai', 'New Delhi'],
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`ÉLORA Couture Backend listening on http://localhost:${PORT}`);
});
