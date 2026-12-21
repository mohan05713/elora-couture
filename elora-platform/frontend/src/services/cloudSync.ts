import type { EloraDatabase, SiteConfig } from '../types';

export const AWS_LAMBDA_API_URL =
  'https://vhdvwe4wpu533wljnjcl32gaoi0eolfx.lambda-url.ap-southeast-2.on.aws';
export const STORAGE_KEY = 'ELORA_DEC2026_REACT_TS_V1';

export interface CloudPullResult {
  db: Partial<EloraDatabase> | null;
  updatedAt: number;
}

export interface BackendTarget {
  kind: 'ec2' | 'lambda';
  label: string;
  stateEndpoint: string;
  healthEndpoint?: string;
}

export interface Ec2HealthResponse {
  ok: boolean;
  service?: string;
  host?: string;
  nodeVersion?: string;
  uptimeSeconds?: number;
  summary?: {
    seeded?: boolean;
    dresses?: number;
    accessories?: number;
    models?: number;
    users?: number;
    orders?: number;
    appointments?: number;
    modelBookings?: number;
    references?: number;
  };
  timestamp?: string;
}

/**
 * Determines whether to sync via Amazon EC2 Node.js Backend (`/api/state` or configured EC2 URL)
 * or AWS Lambda + DynamoDB Function URL (`/state`).
 */
export function resolveBackendTarget(cfg?: Partial<SiteConfig> | string): BackendTarget {
  if (typeof cfg === 'string') {
    const clean = cfg.trim().replace(/\/+$/, '');
    const isEc2Style = clean === '/api' || clean.endsWith('/api');
    return {
      kind: isEc2Style ? 'ec2' : 'lambda',
      label: isEc2Style ? 'Amazon EC2 API' : 'AWS Lambda + DynamoDB',
      stateEndpoint: `${clean}/state`,
      healthEndpoint: isEc2Style ? `${clean}/health` : undefined,
    };
  }

  const mode = cfg?.backendMode || 'auto';
  const ec2Url = (cfg?.ec2ApiUrl || '/api').trim().replace(/\/+$/, '');
  const lambdaUrl = (cfg?.cloudApiUrl || AWS_LAMBDA_API_URL).trim().replace(/\/+$/, '');

  const host = typeof window !== 'undefined' ? window.location.hostname.toLowerCase() : '';
  const isS3Host = host.includes('.s3.') || host.includes('s3-website') || host.endsWith('.amazonaws.com');
  const isLocalFile = typeof window !== 'undefined' && window.location.protocol === 'file:';
  const isLocalDev = host === 'localhost' || host === '127.0.0.1';

  const useEc2 =
    mode === 'ec2' ||
    (mode === 'auto' && host !== '' && !isS3Host && !isLocalFile && !isLocalDev);

  if (useEc2 && ec2Url) {
    const cleanEc2 = ec2Url.replace(/\/+$/, '');
    const apiBase = cleanEc2.endsWith('/api') ? cleanEc2 : `${cleanEc2}/api`;
    return {
      kind: 'ec2',
      label: 'Amazon EC2 Dynamic Backend',
      stateEndpoint: `${apiBase}/state`,
      healthEndpoint: `${apiBase}/health`,
    };
  }

  return {
    kind: 'lambda',
    label: 'AWS Lambda + DynamoDB',
    stateEndpoint: `${lambdaUrl}/state`,
    healthEndpoint: ec2Url && !ec2Url.startsWith('/') ? `${ec2Url.replace(/\/+$/, '')}/api/health` : undefined,
  };
}

export async function pullStateFromCloud(
  cfgOrUrl: Partial<SiteConfig> | string
): Promise<CloudPullResult | null> {
  const target = resolveBackendTarget(cfgOrUrl);
  if (!target.stateEndpoint) return null;
  const sep = target.stateEndpoint.includes('?') ? '&' : '?';
  const res = await fetch(`${target.stateEndpoint}${sep}t=${Date.now()}`, {
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as CloudPullResult;
}

export async function pushStateToCloud(
  cfgOrUrl: Partial<SiteConfig> | string,
  db: EloraDatabase,
  updatedAt = Date.now()
): Promise<{ ok: boolean; records?: number; updatedAt: number; backend: 'ec2' | 'lambda' }> {
  const target = resolveBackendTarget(cfgOrUrl);
  if (!target.stateEndpoint) throw new Error('Backend API URL is empty');
  const res = await fetch(target.stateEndpoint, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ updatedAt, db }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as { ok: boolean; records?: number; updatedAt: number };
  return { ...data, backend: target.kind };
}

export async function checkBackendHealth(
  cfg?: Partial<SiteConfig>
): Promise<Ec2HealthResponse | null> {
  const target = resolveBackendTarget(cfg);
  const url = target.healthEndpoint || '/api/health';
  try {
    const res = await fetch(`${url}?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return null;
    return (await res.json()) as Ec2HealthResponse;
  } catch {
    return null;
  }
}
