import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { serverConfig } from './server/config/env.js';
import {
  corsMiddleware,
  createApiRateLimiter,
  errorHandlerMiddleware,
  requestIdMiddleware,
  securityHeadersMiddleware,
} from './server/middleware/security.js';
import {
  verifyAuthMiddleware,
  requireRoles,
  type AuthenticatedRequest,
} from './server/middleware/auth.js';
import { analyzeInstitutionalDocument } from './server/services/documentIntelligence.js';
import { STAGE_ALLOWED_ROLES } from './src/services/approvalWorkflow.js';
import type { ApprovalStage } from './src/types.js';

async function startServer() {
  const app = express();
  const PORT = serverConfig.port;

  app.set('trust proxy', 1);
  app.use(requestIdMiddleware);
  app.use(securityHeadersMiddleware);
  app.use(corsMiddleware);
  app.use(express.json({ limit: '15mb' }));
  app.use('/api', createApiRateLimiter({ windowMs: 60_000, maxRequests: 120 }));

  const getAiClient = () => {
    if (!serverConfig.geminiApiKey) {
      return null;
    }
    return new GoogleGenAI({ apiKey: serverConfig.geminiApiKey });
  };

  // Health Check Endpoint
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      app: 'AI-Powered Institutional Intelligence Platform',
      environment: serverConfig.nodeEnv,
      timestamp: new Date().toISOString(),
      services: {
        geminiConfigured: serverConfig.isGeminiConfigured,
        firebaseAdminConfigured: serverConfig.isFirebaseAdminConfigured,
        firebaseClientConfigured: serverConfig.isFirebaseClientConfigured,
      },
    });
  });

  // Verified Session Identity Endpoint
  app.get('/api/auth/me', verifyAuthMiddleware, (req: AuthenticatedRequest, res) => {
    res.json({ actor: req.actor });
  });

  // Server-Side Approval Stage Authorization Check
  app.post('/api/approvals/authorize', verifyAuthMiddleware, (req: AuthenticatedRequest, res) => {
    const { stage, decision, rejectionReason } = req.body || {};
    const validStages = Object.keys(STAGE_ALLOWED_ROLES) as ApprovalStage[];
    if (!stage || !validStages.includes(stage)) {
      return res.status(400).json({ error: 'Invalid approval stage.' });
    }
    const allowed = STAGE_ALLOWED_ROLES[stage as ApprovalStage];
    if (!req.actor || !allowed.includes(req.actor.role)) {
      return res.status(403).json({
        error: `Role "${req.actor?.role}" is not permitted to perform "${stage}".`,
      });
    }
    if (decision === 'Rejected' && (!rejectionReason || !String(rejectionReason).trim())) {
      return res.status(400).json({ error: 'A rejection reason is required.' });
    }
    return res.json({
      authorized: true,
      stage,
      actor: req.actor,
      verifiedAt: new Date().toISOString(),
    });
  });

  // Document Intelligence & OCR Analysis Endpoint (assists reviewers; never auto-approves)
  app.post('/api/documents/analyze', verifyAuthMiddleware, async (req: AuthenticatedRequest, res, next) => {
    try {
      const {
        title,
        fileName,
        fileType,
        category,
        fileHash,
        base64Data,
        rawTextHint,
        existingDocuments,
      } = req.body || {};

      if (!fileName || typeof fileName !== 'string') {
        return res.status(400).json({ error: 'fileName is required for document analysis.' });
      }

      const analysis = await analyzeInstitutionalDocument({
        title: typeof title === 'string' && title.trim() ? title : fileName,
        fileName,
        fileType: typeof fileType === 'string' ? fileType : 'application/pdf',
        category: typeof category === 'string' ? category : undefined,
        fileHash: typeof fileHash === 'string' ? fileHash : undefined,
        base64Data: typeof base64Data === 'string' ? base64Data : undefined,
        rawTextHint: typeof rawTextHint === 'string' ? rawTextHint : undefined,
        existingDocuments: Array.isArray(existingDocuments) ? existingDocuments : [],
      });

      return res.json(analysis);
    } catch (error) {
      return next(error);
    }
  });

  // Proxy Endpoint for AI Intelligence (protected by server-side auth & RBAC)
  app.post(
    '/api/ai/analyze',
    verifyAuthMiddleware,
    requireRoles([
      'super_admin',
      'principal',
      'admin',
      'registrar',
      'iqac_coordinator',
      'hod',
      'faculty',
      'accreditation_officer',
    ]),
    async (req: AuthenticatedRequest, res, next) => {
      try {
        const { prompt, context } = req.body || {};
        if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
          return res.status(400).json({ error: 'A non-empty prompt is required.' });
        }

        const ai = getAiClient();
        if (!ai) {
          return res.json({
            source: 'fallback',
            message: 'AI key not configured in environment. Using embedded Institutional AI Engine.',
          });
        }

        const response = await ai.models.generateContent({
          model: serverConfig.geminiModel,
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: `You are the AI Intelligence Engine for an Indian Higher Education Institution (HEI). You analyze authorized institutional data for NAAC, NBA, NIRF, AISHE, AICTE, UGC, and NEP 2020 compliance.
Caller Role: ${req.actor?.role || 'unknown'}

Context Data: ${JSON.stringify(context || {})}

User Query: ${prompt.trim()}

Provide a structured, executive-level response with key findings, accreditation impacts, and recommended actionable steps.`,
                },
              ],
            },
          ],
        });

        return res.json({
          source: 'gemini',
          response: response.text,
        });
      } catch (error) {
        return next(error);
      }
    }
  );

  app.use('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found' });
  });

  app.use(errorHandlerMiddleware);

  // Vite Middleware for Dev / Static fallback for Prod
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
