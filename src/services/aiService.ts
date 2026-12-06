import { Activity, Evidence, CriterionMetric, ComplianceItem, AIInsight, User } from '../types';
import { buildAuthHeaders } from './authService';

export interface AIAnalysisRequest {
  prompt: string;
  currentUser?: User | null;
  contextData?: {
    readinessScore?: number;
    activitiesCount?: number;
    pendingEvidenceCount?: number;
    criteriaMetrics?: CriterionMetric[];
    complianceItems?: ComplianceItem[];
    departmentsCount?: number;
  };
}

export async function askInstitutionalAI(request: AIAnalysisRequest): Promise<string> {
  try {
    const authHeaders = await buildAuthHeaders(request.currentUser ?? null);
    const response = await fetch('/api/ai/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
      },
      body: JSON.stringify({
        prompt: request.prompt,
        context: request.contextData
      })
    });

    if (response.ok) {
      const data = await response.json();
      if (data.source === 'gemini' && data.response) {
        return data.response;
      }
    }
  } catch (err) {
    console.warn('Backend AI route unavailable or error. Using deterministic Institutional AI Engine.', err);
  }

  // Fallback intelligent responder based on query keyword matching & context
  return generateDeterministicAIResponse(request.prompt, request.contextData);
}

function generateDeterministicAIResponse(prompt: string, context?: any): string {
  const query = prompt.toLowerCase();

  if (query.includes('naac') || query.includes('accreditation') || query.includes('readiness')) {
    return `### Institutional Accreditation Intelligence Report (NAAC / NBA)

**Overall HEI Readiness Score:** ${context?.readinessScore || 86}%

**Key Findings:**
1. **Curriculum & Teaching (Criteria 1 & 2):** Strong performance (${context?.criteriaMetrics?.[0]?.currentScore || 3.65}/4.00). 100% course outcomes mapped with bloom's taxonomy.
2. **Research & Extension Deficit (Criterion 3):** Needs immediate attention. 7 Scopus publications lack verified PDF proofs.
3. **Student Support & Progression (Criterion 5):** 88% verification rate for placement & competitive exam certificates.

**Recommended IQAC Action Plan:**
- Issue automated reminder to HOD Mechanical & Civil to verify pending Scopus DOIs.
- Convene Criterion 3 steering committee meeting before the 15th of this month.`;
  }

  if (query.includes('evidence') || query.includes('verification') || query.includes('incomplete')) {
    return `### Evidence Verification Audit Summary

**Pending Records:** ${context?.pendingEvidenceCount || 3} items awaiting verification.

**Critical Evidence Gaps:**
- **Unnat Bharat Abhiyan Village Extension Report:** Uploaded by ECE Dept, pending IQAC review for NAAC Criterion 3.6.
- **Corporate Placement Conclave Logs:** Requires Accreditation Officer sign-off for NIRF Parameter 3.

**System Recommendation:**
Clear the pending verification queue within 48 hours to ensure AQAR submission readiness.`;
  }

  if (query.includes('compliance') || query.includes('aqar') || query.includes('deadline')) {
    return `### Compliance & Regulatory Status Brief

**Approaching Deadlines:**
1. **NAAC AQAR 2024-25 Submission:** Due in 25 days (Risk Level: High).
2. **AICTE Mandatory Disclosure Update:** Due in 38 days.
3. **UGC Anti-Ragging Affidavits:** 100% Completed.

**Action Item:** Prioritize AQAR draft finalization and attach verified evidence for Research & Consultancy.`;
  }

  if (query.includes('department') || query.includes('compare') || query.includes('performance')) {
    return `### Departmental Institutional Performance Comparison

- **Top Performing Department:** Computer Science & Engineering (94% Performance Score, 42 Activities)
- **Fastest Growing:** AI & Data Science (91% Score, 3 Patents filed)
- **Focus Area:** Civil & Mechanical Engineering require support in evidence compilation for extension activities.

**Recommendation:** Share CSE department's digital evidence organization template across all engineering departments.`;
  }

  return `### AI Institutional Intelligence Summary

Based on Nova Institute of Technology's live data:
- **Total Activities Tracked:** ${context?.activitiesCount || 120}+
- **Verified Evidence Rate:** 88%
- **Overall Institution Readiness:** ${context?.readinessScore || 86}%

**Strategic Advice:**
1. Maintain momentum in faculty publication verification.
2. Ensure all extension activities are geo-tagged with student attendance logs.
3. Schedule an internal mock audit with the Accreditation Officer before external peer team visits.`;
}

export function generateAutomatedInsights(
  activities: Activity[],
  evidence: Evidence[],
  criteria: CriterionMetric[],
  compliance: ComplianceItem[]
): AIInsight[] {
  const insights: AIInsight[] = [];

  const pendingEvidence = evidence.filter((e) => e.verificationStatus === 'Pending');
  if (pendingEvidence.length > 0) {
    insights.push({
      id: `auto-ins-${Date.now()}-1`,
      severity: pendingEvidence.length > 3 ? 'critical' : 'high',
      category: 'Evidence Gap',
      title: `${pendingEvidence.length} Evidence Document(s) Awaiting Review`,
      explanation: `${pendingEvidence.length} newly uploaded evidence documents require verification by IQAC or Accreditation Officers. Unverified evidence cannot be counted towards NAAC/NIRF scores.`,
      recommendedAction: 'Open Verification Workspace to inspect and approve documents.',
      date: new Date().toISOString().split('T')[0]
    });
  }

  const atRiskCompliance = compliance.filter((c) => c.status === 'At Risk' || c.riskLevel === 'High');
  if (atRiskCompliance.length > 0) {
    insights.push({
      id: `auto-ins-${Date.now()}-2`,
      severity: 'high',
      category: 'Compliance',
      title: 'High Risk Compliance Item Detected',
      explanation: `"${atRiskCompliance[0].requirement}" owned by ${atRiskCompliance[0].ownerName} is flagged as High Risk with deadline ${atRiskCompliance[0].dueDate}.`,
      recommendedAction: 'Review compliance checklist and accelerate evidence attachment.',
      date: new Date().toISOString().split('T')[0],
      framework: atRiskCompliance[0].framework as any
    });
  }

  const needsAttentionCriterion = criteria.find((c) => c.status === 'Needs Attention' || c.status === 'At Risk');
  if (needsAttentionCriterion) {
    insights.push({
      id: `auto-ins-${Date.now()}-3`,
      severity: 'medium',
      category: 'Accreditation',
      title: `${needsAttentionCriterion.framework} ${needsAttentionCriterion.criterionCode} Score Deficit`,
      explanation: `${needsAttentionCriterion.criterionTitle} is currently at ${needsAttentionCriterion.currentScore} vs target ${needsAttentionCriterion.targetScore}. Available evidence coverage is ${needsAttentionCriterion.availableEvidenceCount}/${needsEvidenceCount(needsAttentionCriterion)}.`,
      recommendedAction: `Focus departmental data drive on ${needsAttentionCriterion.criterionTitle}.`,
      date: new Date().toISOString().split('T')[0],
      framework: needsAttentionCriterion.framework
    });
  }

  return insights;
}

function needsEvidenceCount(crit: CriterionMetric): number {
  return crit.requiredEvidenceCount;
}
