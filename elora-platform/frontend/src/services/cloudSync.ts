import type { EloraDatabase } from '../types';

export const AWS_LAMBDA_API_URL = 'https://vhdvwe4wpu533wljnjcl32gaoi0eolfx.lambda-url.ap-southeast-2.on.aws';
export const STORAGE_KEY = 'ELORA_DEC2026_REACT_TS_V1';

export interface CloudPullResult {
  db: Partial<EloraDatabase> | null;
  updatedAt: number;
}

export async function pullStateFromCloud(apiUrl: string): Promise<CloudPullResult | null> {
  const clean = apiUrl.trim().replace(/\/+$/, '');
  if (!clean) return null;
  const res = await fetch(`${clean}/state?t=${Date.now()}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as CloudPullResult;
}

export async function pushStateToCloud(
  apiUrl: string,
  db: EloraDatabase,
  updatedAt = Date.now()
): Promise<{ ok: boolean; records?: number; updatedAt: number }> {
  const clean = apiUrl.trim().replace(/\/+$/, '');
  if (!clean) throw new Error('Cloud API URL is empty');
  const res = await fetch(`${clean}/state`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ updatedAt, db })
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as { ok: boolean; records?: number; updatedAt: number };
}
