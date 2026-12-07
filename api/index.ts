import type { IncomingMessage, ServerResponse } from 'http';
import { createApiApp } from '../server/app.js';

const app = createApiApp();

/**
 * Normalizes Vercel rewrite URLs (e.g. /api/index?__path=session/demo) back to /api/session/demo
 * so Express route handlers receive identical paths on Vercel and locally.
 */
function normalizeVercelApiRequest(req: IncomingMessage) {
  const rawUrl = req.url || '/api';
  const parsed = new URL(rawUrl, 'http://localhost');
  const rewrittenPath = parsed.searchParams.get('__path');

  if (rewrittenPath !== null) {
    parsed.searchParams.delete('__path');
    const cleanSubPath = rewrittenPath.replace(/^\/+/, '');
    const qs = parsed.searchParams.toString();
    req.url = (cleanSubPath ? `/api/${cleanSubPath}` : '/api') + (qs ? `?${qs}` : '');
  } else if (parsed.pathname === '/api/index') {
    const qs = parsed.searchParams.toString();
    req.url = '/api' + (qs ? `?${qs}` : '');
  }
}

export default function handler(req: IncomingMessage, res: ServerResponse) {
  normalizeVercelApiRequest(req);
  return app(req as Parameters<typeof app>[0], res as Parameters<typeof app>[1]);
}
