import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import vercelApiApp from '../api/index.ts';
import { sanitizeContextForRole } from '../server/services/aiAssistant.ts';

test('AI context sanitization scopes HOD queries to assigned department and strips compliance items', () => {
  const { scopeLabel, sanitized } = sanitizeContextForRole(
    {
      uid: 'demo-hod',
      email: 'hod.cse@nova.edu.in',
      name: 'Demo HOD',
      role: 'hod',
      departmentId: 'dept-cse',
      authSource: 'demo',
    },
    {
      departmentBreakdown: [
        { id: 'dept-cse', code: 'CSE', name: 'CSE', studentsCount: 2, facultyCount: 2, activitiesCount: 2, participantsCount: 100, evidenceRate: 90, performanceScore: 92 },
        { id: 'dept-me', code: 'ME', name: 'ME', studentsCount: 1, facultyCount: 1, activitiesCount: 1, participantsCount: 20, evidenceRate: 50, performanceScore: 60 },
      ],
      complianceItems: [{ requirement: 'Confidential Board Audit', framework: 'UGC', dueDate: '2026-01-01', status: 'Pending', riskLevel: 'High' }],
    }
  );

  assert.match(scopeLabel, /dept-cse/);
  assert.equal(sanitized.departmentBreakdown?.length, 1);
  assert.equal(sanitized.departmentBreakdown?.[0].id, 'dept-cse');
  assert.equal(sanitized.complianceItems?.length, 0);
});

test('Vercel Express API entrypoint serves all /api/* routes, headers, RBAC, and fallbacks', async () => {
  const server = http.createServer(vercelApiApp);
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
    assert.equal(healthBody.status, 'ok');
    assert.equal(typeof healthBody.services.geminiConfigured, 'boolean');

    const sessionRes = await fetch(`${baseUrl}/api/session/demo`, {
      headers: { 'X-Demo-Role': 'faculty' },
    });
    assert.equal(sessionRes.status, 200);
    const sessionBody = await sessionRes.json();
    assert.equal(sessionBody.mode, 'demo');
    assert.equal(sessionBody.actor.role, 'faculty');
    assert.equal(sessionBody.actor.authSource, 'demo');

    // 2. CORS preflight allows demo headers cleanly
    const corsRes = await fetch(`${baseUrl}/api/ai/analyze`, {
      method: 'OPTIONS',
      headers: {
        Origin: `http://127.0.0.1:${addr.port}`,
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'Content-Type, X-Demo-Role',
      },
    });
    assert.equal(corsRes.status, 204);
    assert.match(corsRes.headers.get('access-control-allow-headers') || '', /X-Demo-Role/);

    // 3. Student blocked from AI Institutional Query (403)
    const studentAiRes = await fetch(`${baseUrl}/api/ai/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Demo-Role': 'student' },
      body: JSON.stringify({ prompt: 'Compare departments', context: {} }),
    });
    assert.equal(studentAiRes.status, 403);

    // 4. HOD AI analysis returns scoped fallback response when Gemini API key is unconfigured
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
        },
      }),
    });
    assert.equal(hodAiRes.status, 200);
    const hodBody = await hodAiRes.json();
    assert.match(hodBody.scopeLabel, /dept-cse/);
    assert.equal(hodBody.source, 'fallback');
    assert.ok(typeof hodBody.message === 'string' && hodBody.message.length > 0);

    // 5. Document Intelligence detects duplicate hash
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

    // 6. Approval stage authorization enforces role permissions & /api/* 404 returns JSON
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

    const notFoundRes = await fetch(`${baseUrl}/api/unknown`);
    assert.equal(notFoundRes.status, 404);
    const notFoundBody = await notFoundRes.json();
    assert.equal(notFoundBody.error, 'API endpoint not found');

    // 7. Vercel __path rewrite normalization preserves multi-segment routes & query params
    const rewrittenRes = await fetch(`${baseUrl}/api/index?__path=session/demo`, {
      headers: { 'X-Demo-Role': 'hod' },
    });
    assert.equal(rewrittenRes.status, 200);
    const rewrittenBody = await rewrittenRes.json();
    assert.equal(rewrittenBody.actor.role, 'hod');
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});
