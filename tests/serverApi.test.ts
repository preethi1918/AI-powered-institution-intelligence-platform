import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import http from 'node:http';
import {
  corsMiddleware,
  securityHeadersMiddleware,
  requestIdMiddleware,
} from '../server/middleware/security.ts';
import { verifyAuthMiddleware, requireRoles, type AuthenticatedRequest } from '../server/middleware/auth.ts';
import { analyzeInstitutionalDocument } from '../server/services/documentIntelligence.ts';
import { generateInstitutionalAIResponse, sanitizeContextForRole } from '../server/services/aiAssistant.ts';
import { STAGE_ALLOWED_ROLES } from '../src/services/approvalWorkflow.ts';
import type { ApprovalStage } from '../src/types.ts';

function createTestServer() {
  const app = express();
  app.use(requestIdMiddleware);
  app.use(securityHeadersMiddleware);
  app.use(corsMiddleware);
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      app: 'AI-Powered Institutional Intelligence Platform',
      mode: 'demo',
    });
  });

  app.get('/api/session/demo', verifyAuthMiddleware, (req: AuthenticatedRequest, res) => {
    res.json({
      mode: 'demo',
      actor: req.actor,
      disclaimer: 'Demonstration environment only. Role switching is not real authentication.',
    });
  });

  app.post(
    '/api/ai/analyze',
    verifyAuthMiddleware,
    requireRoles(['super_admin', 'principal', 'admin', 'hod', 'faculty']),
    async (req: AuthenticatedRequest, res) => {
      const { prompt, context } = req.body || {};
      const { scopeLabel, sanitized } = sanitizeContextForRole(req.actor!, context || {});
      const result = await generateInstitutionalAIResponse({
        actor: req.actor!,
        prompt: prompt || 'Summarize readiness',
        context: context || {},
      });
      res.json({ ...result, scopeLabel, sanitized });
    }
  );

  app.post('/api/documents/analyze', verifyAuthMiddleware, async (req, res) => {
    const result = await analyzeInstitutionalDocument(req.body);
    res.json(result);
  });

  app.post('/api/approvals/authorize', verifyAuthMiddleware, (req: AuthenticatedRequest, res) => {
    const { stage } = req.body || {};
    const allowed = STAGE_ALLOWED_ROLES[stage as ApprovalStage];
    if (!allowed || !req.actor || !allowed.includes(req.actor.role)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    return res.json({ authorized: true });
  });

  return app;
}

test('API security headers, RBAC enforcement, AI context sanitization, and document duplicate detection', async () => {
  const app = createTestServer();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  assert.ok(addr && typeof addr !== 'string');
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  try {
    // 1. Health, Demo Session & Security Headers
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    assert.equal(healthRes.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(healthRes.headers.get('x-frame-options'), 'SAMEORIGIN');
    const healthBody = await healthRes.json();
    assert.equal(healthBody.mode, 'demo');

    const sessionRes = await fetch(`${baseUrl}/api/session/demo`, {
      headers: { 'X-Demo-Role': 'faculty' },
    });
    assert.equal(sessionRes.status, 200);
    const sessionBody = await sessionRes.json();
    assert.equal(sessionBody.mode, 'demo');
    assert.equal(sessionBody.actor.role, 'faculty');
    assert.equal(sessionBody.actor.authSource, 'demo');

    // 2. Student blocked from AI Institutional Query (403)
    const studentAiRes = await fetch(`${baseUrl}/api/ai/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Demo-Role': 'student' },
      body: JSON.stringify({ prompt: 'Compare departments', context: {} }),
    });
    assert.equal(studentAiRes.status, 403);

    // 3. HOD receives department-scoped sanitized AI context (200)
    const hodAiRes = await fetch(`${baseUrl}/api/ai/analyze`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Demo-Role': 'hod',
        'X-Demo-Dept-Id': 'dept-cse',
      },
      body: JSON.stringify({
        prompt: 'Compare departments',
        context: {
          departmentBreakdown: [
            { id: 'dept-cse', code: 'CSE', name: 'CSE', studentsCount: 2, facultyCount: 2, activitiesCount: 2, participantsCount: 100, evidenceRate: 90, performanceScore: 92 },
            { id: 'dept-me', code: 'ME', name: 'ME', studentsCount: 1, facultyCount: 1, activitiesCount: 1, participantsCount: 20, evidenceRate: 50, performanceScore: 60 },
          ],
          complianceItems: [{ requirement: 'Confidential Board Audit', framework: 'UGC', dueDate: '2026-01-01', status: 'Pending', riskLevel: 'High' }],
        },
      }),
    });
    assert.equal(hodAiRes.status, 200);
    const hodBody = await hodAiRes.json();
    assert.equal(hodBody.sanitized.departmentBreakdown.length, 1);
    assert.equal(hodBody.sanitized.departmentBreakdown[0].id, 'dept-cse');
    assert.equal(hodBody.sanitized.complianceItems.length, 0);
    assert.equal(hodBody.source, 'fallback');
    assert.ok(typeof hodBody.message === 'string' && hodBody.message.length > 0);

    // 4. Document Intelligence detects duplicate hash
    const docRes = await fetch(`${baseUrl}/api/documents/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Demo-Role': 'faculty' },
      body: JSON.stringify({
        title: 'AWS Cloud Certificate',
        fileName: 'aws_cert.pdf',
        fileType: 'application/pdf',
        fileHash: 'abc123hash',
        existingDocuments: [{ id: 'doc-99', title: 'Existing AWS Cert', fileName: 'old.pdf', fileHash: 'abc123hash' }],
      }),
    });
    assert.equal(docRes.status, 200);
    const docBody = await docRes.json();
    assert.equal(docBody.duplicateDetected, true);
    assert.equal(docBody.recommendedDecision, 'Flagged');

    // 5. Approval stage authorization blocks student and allows HOD on HOD Approval
    const studentApr = await fetch(`${baseUrl}/api/approvals/authorize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Demo-Role': 'student' },
      body: JSON.stringify({ stage: 'HOD Approval' }),
    });
    assert.equal(studentApr.status, 403);

    const hodApr = await fetch(`${baseUrl}/api/approvals/authorize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Demo-Role': 'hod' },
      body: JSON.stringify({ stage: 'HOD Approval' }),
    });
    assert.equal(hodApr.status, 200);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});
