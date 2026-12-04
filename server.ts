/**
 * CareerOS Express server bootstrap.
 * Configures security middleware, mounts /api routes, and serves Vite (dev) or dist/ (prod).
 */
import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { SERVER_CONFIG } from './server/config.ts';
import { createApiRouter } from './server/routes.ts';
import { securityHeadersMiddleware } from './server/security.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Creates the configured Express application instance.
 *
 * @returns Configured Express application with security headers and API routes.
 */
export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(securityHeadersMiddleware);
  app.use(express.json({ limit: SERVER_CONFIG.JSON_BODY_LIMIT }));
  app.use('/api', createApiRouter());
  return app;
}

/**
 * Starts the HTTP server with Vite dev middleware or production static assets.
 *
 * @throws Terminates process with exit code 1 if startup fails.
 */
async function startServer(): Promise<void> {
  const app = createApp();
  const port = Number(process.env.PORT) || SERVER_CONFIG.DEFAULT_PORT;

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, SERVER_CONFIG.HOST, () => {
    console.log(`CareerOS server listening on http://${SERVER_CONFIG.HOST}:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CareerOS server:', err);
  process.exit(1);
});
