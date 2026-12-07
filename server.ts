import express, { type RequestHandler } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './server/app';
import { config } from './server/config';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer(): Promise<void> {
  const frontend: RequestHandler[] = [];

  if (!config.isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    frontend.push(vite.middlewares as unknown as RequestHandler);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    frontend.push(express.static(distPath));
    frontend.push((req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        next();
        return;
      }
      res.sendFile(path.join(distPath, 'index.html'), (error) => {
        if (error) next(error);
      });
    });
  }

  const app = createApp({ frontend });

  if (!config.geminiApiKey) {
    console.warn(
      '[Précepteur] GEMINI_API_KEY absent : les routes IA répondront en 503 jusqu’à configuration de la clé.',
    );
  }

  const server = app.listen(config.port, '0.0.0.0', () => {
    console.log(
      `Précepteur server listening on http://0.0.0.0:${config.port} (${config.isProduction ? 'production' : 'development'})`,
    );
  });

  server.on('error', (error) => {
    console.error('[Précepteur] HTTP server error:', error);
    process.exit(1);
  });

  let shuttingDown = false;
  const shutdown = (signal: NodeJS.Signals): void => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`[Précepteur] ${signal} received, shutting down…`);

    const forceTimer = setTimeout(() => {
      console.error('[Précepteur] Forced shutdown after timeout.');
      process.exit(1);
    }, 10_000);
    forceTimer.unref();

    server.close((error) => {
      clearTimeout(forceTimer);
      if (error) {
        console.error('[Précepteur] Error while closing server:', error);
        process.exit(1);
      }
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
