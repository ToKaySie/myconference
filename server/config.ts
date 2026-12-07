import dotenv from 'dotenv';

// .env.local takes precedence over .env when both exist.
dotenv.config({ path: ['.env.local', '.env'], quiet: true });

function readInteger(name: string, fallback: number, min: number, max: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

function readTrustProxy(): boolean | number {
  const raw = process.env.TRUST_PROXY?.trim().toLowerCase();
  if (!raw || raw === '0' || raw === 'false' || raw === 'off') return false;
  if (raw === '1' || raw === 'true' || raw === 'on') return 1;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) ? parsed : 1;
}

const isProduction =
  process.env.NODE_ENV === 'production' ||
  process.argv.includes('--production');
const rawApiKey = process.env.GEMINI_API_KEY?.trim();
const geminiApiKey =
  !rawApiKey || rawApiKey === 'MY_GEMINI_API_KEY' ? null : rawApiKey;

export const config = {
  isProduction,
  port: readInteger('PORT', 3000, 1, 65535),
  geminiApiKey,
  geminiModel: process.env.GEMINI_MODEL?.trim() || 'gemini-4-hydrogen',
  geminiTimeoutMs: readInteger('GEMINI_TIMEOUT_MS', 45_000, 5_000, 120_000),
  trustProxy:
    process.env.TRUST_PROXY !== undefined
      ? readTrustProxy()
      : isProduction
        ? 1
        : false,
  requestBodyLimit: '1mb',
  rateLimits: {
    windowMs: readInteger('RATE_LIMIT_WINDOW_MS', 60_000, 1_000, 3_600_000),
    globalMax: readInteger('RATE_LIMIT_GLOBAL_MAX', 120, 1, 100_000),
    chatMax: readInteger('RATE_LIMIT_CHAT_MAX', 20, 1, 10_000),
    documentMax: readInteger('RATE_LIMIT_DOCUMENT_MAX', 6, 1, 10_000),
  },
} as const;
