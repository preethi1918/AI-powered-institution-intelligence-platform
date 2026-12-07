import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { serverConfig } from './server/config/env.js';
import { createApiApp } from './server/app.js';

async function startServer() {
  const app = createApiApp();
  const PORT = serverConfig.port;

  // Vite Middleware for Dev / Static fallback for standalone Node production
  if (serverConfig.nodeEnv !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[AI-IIP Server] Running on http://localhost:${PORT} (${serverConfig.nodeEnv})`);
  });
}

startServer();
