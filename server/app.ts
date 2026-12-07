import express, { type Express } from 'express';
import { serverConfig } from './config/env.js';
import {
  corsMiddleware,
  createApiRateLimiter,
  errorHandlerMiddleware,
  requestIdMiddleware,
  securityHeadersMiddleware,
} from './middleware/security.js';
import {
  verifyAuthMiddleware,
  requireRoles,
  type AuthenticatedRequest,
} from './middleware/auth.js';
import { analyzeInstitutionalDocument } from './services/documentIntelligence.js';
import { generateInstitutionalAIResponse } from './services/aiAssistant.js';
import { STAGE_ALLOWED_ROLES } from '../src/services/approvalWorkflow.js';
import type { ApprovalStage } from '../src/types.js';

export function createApiApp(): Express {
  const app = express();

  app.set('trust proxy', 1);
  app.use(requestIdMiddleware);
  app.use(securityHeadersMiddleware);
  app.use(corsMiddleware);
  app.use(express.json({ limit: '4mb' }));
  app.use('/api', createApiRateLimiter({ windowMs: 60_000, maxRequests: 120 }));

  // Health Check Endpoint
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      app: 'AI-Powered Institutional Intelligence Platform',
      mode: 'demo',
      platform: process.env.VERCEL ? 'vercel' : 'node',
      environment: serverConfig.nodeEnv,
      timestamp: new Date().toISOString(),
      services: {
        geminiConfigured: serverConfig.isGeminiConfigured,
      },
    });
  });

  // Demo Session Context Endpoint
  app.get('/api/session/demo', verifyAuthMiddleware, (req: AuthenticatedRequest, res) => {
    res.json({
      mode: 'demo',
      actor: req.actor,
      disclaimer: 'Demonstration environment only. Role switching is not real authentication.',
    });
  });

  // Workflow Stage Validation Endpoint
  app.post('/api/approvals/authorize', verifyAuthMiddleware, (req: AuthenticatedRequest, res) => {
    const { stage, decision, rejectionReason } = req.body || {};
    const validStages = Object.keys(STAGE_ALLOWED_ROLES) as ApprovalStage[];
    if (!stage || !validStages.includes(stage)) {
      return res.status(400).json({ error: 'Invalid approval stage.' });
    }
    const allowed = STAGE_ALLOWED_ROLES[stage as ApprovalStage];
    if (!req.actor || !allowed.includes(req.actor.role)) {
      return res.status(403).json({
        error: `Demo role "${req.actor?.role}" cannot perform "${stage}".`,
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

  // Document Intelligence & OCR Analysis Endpoint (sample documents & safe local text analysis)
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

  // Proxy Endpoint for AI Intelligence (Gemini on server with graceful fallback)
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

        const result = await generateInstitutionalAIResponse({
          actor: req.actor!,
          prompt: prompt.trim(),
          context: context || {},
        });

        return res.json(result);
      } catch (error) {
        return next(error);
      }
    }
  );

  app.use('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found' });
  });

  app.use(errorHandlerMiddleware);

  return app;
}
