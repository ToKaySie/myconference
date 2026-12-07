import rateLimit from 'express-rate-limit';
import type { Request, Response } from 'express';
import { config } from './config';

function limitHandler(_req: Request, res: Response): void {
  res.status(429).json({
    error: 'Trop de requêtes. Réessayez dans quelques instants.',
    code: 'RATE_LIMITED',
    requestId:
      typeof res.locals.requestId === 'string'
        ? res.locals.requestId
        : 'unknown',
  });
}

const commonOptions = {
  windowMs: config.rateLimits.windowMs,
  standardHeaders: 'draft-8' as const,
  legacyHeaders: false,
  handler: limitHandler,
};

export const apiLimiter = rateLimit({
  ...commonOptions,
  limit: config.rateLimits.globalMax,
});

export const chatLimiter = rateLimit({
  ...commonOptions,
  limit: config.rateLimits.chatMax,
});

export const documentLimiter = rateLimit({
  ...commonOptions,
  limit: config.rateLimits.documentMax,
});
