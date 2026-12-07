import express, { type RequestHandler } from 'express';
import { randomUUID } from 'node:crypto';
import { config } from './config';
import { apiNotFound, asyncHandler, errorHandler } from './errors';
import {
  generateDocument,
  generateTutorReply,
  isAiConfigured,
} from './gemini';
import {
  apiLimiter,
  chatLimiter,
  documentLimiter,
} from './rateLimit';
import {
  parseDocumentPayload,
  parseTutorChatPayload,
} from './validation';

export interface CreateAppOptions {
  frontend?: RequestHandler[];
}

export function createApp(options: CreateAppOptions = {}) {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', config.trustProxy);

  app.use((_req, res, next) => {
    const requestId = randomUUID();
    res.locals.requestId = requestId;
    res.setHeader('X-Request-Id', requestId);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({ ok: true });
  });

  // Rate-limit API traffic before parsing request bodies.
  app.use('/api', apiLimiter);

  app.use(
    express.json({
      limit: config.requestBodyLimit,
      strict: true,
    }),
  );

  app.post(
    '/api/tutor/chat',
    chatLimiter,
    asyncHandler(async (req, res) => {
      const payload = parseTutorChatPayload(req.body);

      if (!isAiConfigured()) {
        res.status(503).json({
          error:
            'La clé GEMINI_API_KEY n’est pas configurée sur le serveur. Ajoutez-la dans .env ou dans les secrets de déploiement.',
          code: 'AI_NOT_CONFIGURED',
          requestId: res.locals.requestId,
        });
        return;
      }

      const result = await generateTutorReply(payload);
      res.json(result);
    }),
  );

  app.post(
    '/api/tutor/document',
    documentLimiter,
    asyncHandler(async (req, res) => {
      const payload = parseDocumentPayload(req.body);

      if (!isAiConfigured()) {
        res.status(503).json({
          error:
            'La clé GEMINI_API_KEY n’est pas configurée sur le serveur pour générer un document.',
          code: 'AI_NOT_CONFIGURED',
          requestId: res.locals.requestId,
        });
        return;
      }

      const result = await generateDocument(payload);
      res.json(result);
    }),
  );

  app.use('/api', apiNotFound);

  for (const middleware of options.frontend ?? []) {
    app.use(middleware);
  }

  app.use(errorHandler);

  return app;
}
