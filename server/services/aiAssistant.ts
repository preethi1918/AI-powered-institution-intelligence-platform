import { GoogleGenAI } from '@google/genai';
import { serverConfig } from '../config/env.js';
import type { VerifiedActor } from '../middleware/auth.js';

export interface InstitutionalAIContext {
  institutionName?: string;
  academicYear?: string;
  readinessScore?: number;
  totalStudents?: number;
  totalFaculty?: number;
  activitiesCount?: number;
  totalParticipants?: number;
  pendingEvidenceCount?: number;
  pendingApprovalsCount?: number;
  departmentBreakdown?: Array<{
    id: string;
    code: string;
    name: string;
    studentsCount: number;
    facultyCount: number;
    activitiesCount: number;
    participantsCount: number;
    evidenceRate: number;
    performanceScore: number;
  }>;
  participationByCategory?: Array<{ category: string; count: number; participants: number }>;
  criteriaMetrics?: Array<{
    framework: string;
    criterionCode: string;
    criterionTitle: string;
    currentScore: number;
    targetScore: number;
    status: string;
  }>;
  complianceItems?: Array<{
    requirement: string;
    framework: string;
    dueDate: string;
    status: string;
    riskLevel: string;
  }>;
}

export function sanitizeContextForRole(
  actor: VerifiedActor,
  rawContext: InstitutionalAIContext = {}
): { scopeLabel: string; sanitized: InstitutionalAIContext } {
  const isDeptScoped = actor.role === 'hod' || actor.role === 'faculty';

  const departmentBreakdown = Array.isArray(rawContext.departmentBreakdown)
    ? rawContext.departmentBreakdown
        .filter((d) => !isDeptScoped || !actor.departmentId || d.id === actor.departmentId)
        .map((d) => ({
          id: d.id,
          code: d.code,
          name: d.name,
          studentsCount: d.studentsCount,
          facultyCount: d.facultyCount,
          activitiesCount: d.activitiesCount,
          participantsCount: d.participantsCount,
          evidenceRate: d.evidenceRate,
          performanceScore: d.performanceScore,
        }))
    : [];

  const sanitized: InstitutionalAIContext = {
    institutionName: rawContext.institutionName || 'Nova Institute of Technology',
    academicYear: rawContext.academicYear || '2025-2026',
    readinessScore: rawContext.readinessScore,
    totalStudents: rawContext.totalStudents,
    totalFaculty: rawContext.totalFaculty,
    activitiesCount: rawContext.activitiesCount,
    totalParticipants: rawContext.totalParticipants,
    pendingEvidenceCount: rawContext.pendingEvidenceCount,
    pendingApprovalsCount: rawContext.pendingApprovalsCount,
    departmentBreakdown,
    participationByCategory: rawContext.participationByCategory || [],
    criteriaMetrics: (rawContext.criteriaMetrics || []).map((c) => ({
      framework: c.framework,
      criterionCode: c.criterionCode,
      criterionTitle: c.criterionTitle,
      currentScore: c.currentScore,
      targetScore: c.targetScore,
      status: c.status,
    })),
    complianceItems: isDeptScoped
      ? []
      : (rawContext.complianceItems || []).map((c) => ({
          requirement: c.requirement,
          framework: c.framework,
          dueDate: c.dueDate,
          status: c.status,
          riskLevel: c.riskLevel,
        })),
  };

  const scopeLabel = isDeptScoped
    ? `Department-Scoped (${actor.departmentId || 'Assigned Dept'})`
    : 'Institutional Authorized Aggregate (PII Redacted)';

  return { scopeLabel, sanitized };
}

export async function generateInstitutionalAIResponse(params: {
  actor: VerifiedActor;
  prompt: string;
  context?: InstitutionalAIContext;
}): Promise<{ source: 'gemini' | 'fallback'; scopeLabel: string; response?: string; message?: string }> {
  const { actor, prompt, context } = params;
  const { scopeLabel, sanitized } = sanitizeContextForRole(actor, context);

  if (!serverConfig.geminiApiKey) {
    return {
      source: 'fallback',
      scopeLabel,
      message: 'Gemini API key not configured in server environment. Using live data analytical engine.',
    };
  }

  try {
    const ai = new GoogleGenAI({ apiKey: serverConfig.geminiApiKey });
    const result = await ai.models.generateContent({
      model: serverConfig.geminiModel,
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `You are the AI Institutional Intelligence Assistant for an Indian Higher Education Institution (HEI).
Authorized Caller Role: ${actor.role}
Authorized Data Scope: ${scopeLabel}

Instructions:
- Answer strictly using the authorized institutional context data below.
- Do not fabricate metrics or claim official NAAC/NBA certification.
- Never reference confidential student PII (none is provided).
- Provide structured findings, department/participation comparisons where applicable, accreditation insights, and actionable recommendations.

Authorized Context Data:
${JSON.stringify(sanitized, null, 2)}

User Question: ${prompt}`,
            },
          ],
        },
      ],
    });

    return {
      source: 'gemini',
      scopeLabel,
      response: result.text || 'Unable to generate response.',
    };
  } catch (error) {
    console.warn('Gemini request failed; falling back to local analytical engine:', error);
    return {
      source: 'fallback',
      scopeLabel,
      message: 'Live Gemini service temporarily unavailable. Using live data analytical engine.',
    };
  }
}
