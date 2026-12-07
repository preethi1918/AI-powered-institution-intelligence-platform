import {
  Activity,
  Evidence,
  CriterionMetric,
  ComplianceItem,
  AIInsight,
  User,
  Department,
  Student,
  Faculty,
  VerificationRequest,
} from '../types';
import { buildDemoContextHeaders } from './dataService';
import { computeLiveDashboardStats } from './statsService';

export interface AuthorizedAIContext {
  institutionName: string;
  academicYear: string;
  readinessScore: number;
  totalStudents: number;
  totalFaculty: number;
  activitiesCount: number;
  totalParticipants: number;
  pendingEvidenceCount: number;
  pendingApprovalsCount: number;
  departmentBreakdown: Array<{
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
  participationByCategory: Array<{ category: string; count: number; participants: number }>;
  criteriaMetrics: Array<{
    framework: string;
    criterionCode: string;
    criterionTitle: string;
    currentScore: number;
    targetScore: number;
    status: string;
  }>;
  complianceItems: Array<{
    requirement: string;
    framework: string;
    dueDate: string;
    status: string;
    riskLevel: string;
  }>;
}

export function buildAuthorizedAIContext(params: {
  currentUser: User | null;
  institutionName: string;
  academicYear: string;
  students: Student[];
  faculty: Faculty[];
  departments: Department[];
  activities: Activity[];
  evidence: Evidence[];
  verificationRequests: VerificationRequest[];
  criteriaMetrics: CriterionMetric[];
  complianceItems: ComplianceItem[];
}): AuthorizedAIContext {
  const {
    currentUser,
    institutionName,
    academicYear,
    students,
    faculty,
    departments,
    activities,
    evidence,
    verificationRequests,
    criteriaMetrics,
    complianceItems,
  } = params;

  const isDeptScoped = currentUser?.role === 'hod' || currentUser?.role === 'faculty';
  const deptId = currentUser?.departmentId;

  const scopedDepartments =
    isDeptScoped && deptId ? departments.filter((d) => d.id === deptId) : departments;
  const scopedStudents =
    isDeptScoped && deptId ? students.filter((s) => s.departmentId === deptId) : students;
  const scopedFaculty =
    isDeptScoped && deptId ? faculty.filter((f) => f.departmentId === deptId) : faculty;
  const scopedActivities =
    isDeptScoped && deptId ? activities.filter((a) => a.departmentId === deptId) : activities;
  const scopedEvidence =
    isDeptScoped && deptId ? evidence.filter((e) => e.departmentId === deptId) : evidence;
  const scopedRequests =
    isDeptScoped && deptId
      ? verificationRequests.filter((r) => r.departmentId === deptId)
      : verificationRequests;

  const stats = computeLiveDashboardStats({
    students: scopedStudents,
    faculty: scopedFaculty,
    departments: scopedDepartments,
    activities: scopedActivities,
    evidence: scopedEvidence,
    documents: [],
    verificationRequests: scopedRequests,
    criteriaMetrics,
    complianceItems,
  });

  const categoryMap = new Map<string, { count: number; participants: number }>();
  for (const act of scopedActivities) {
    const prev = categoryMap.get(act.category) || { count: 0, participants: 0 };
    categoryMap.set(act.category, {
      count: prev.count + 1,
      participants: prev.participants + (act.participantsCount || 0),
    });
  }

  return {
    institutionName,
    academicYear,
    readinessScore: stats.readinessScore,
    totalStudents: stats.totalStudents,
    totalFaculty: stats.totalFaculty,
    activitiesCount: stats.totalActivities,
    totalParticipants: stats.totalParticipation,
    pendingEvidenceCount: stats.pendingCount,
    pendingApprovalsCount: stats.pendingApprovalsCount,
    departmentBreakdown: stats.departmentBreakdown.map((d) => ({
      id: d.id,
      code: d.code,
      name: d.name,
      studentsCount: d.studentsCount,
      facultyCount: d.facultyCount,
      activitiesCount: d.activitiesCount,
      participantsCount: d.participantsCount,
      evidenceRate: d.evidenceRate,
      performanceScore: d.performanceScore,
    })),
    participationByCategory: Array.from(categoryMap.entries()).map(([category, v]) => ({
      category,
      count: v.count,
      participants: v.participants,
    })),
    criteriaMetrics: criteriaMetrics.map((c) => ({
      framework: c.framework,
      criterionCode: c.criterionCode,
      criterionTitle: c.criterionTitle,
      currentScore: c.currentScore,
      targetScore: c.targetScore,
      status: c.status,
    })),
    complianceItems: isDeptScoped
      ? []
      : complianceItems.map((c) => ({
          requirement: c.requirement,
          framework: c.framework,
          dueDate: c.dueDate,
          status: c.status,
          riskLevel: c.riskLevel,
        })),
  };
}

export interface AIAnalysisRequest {
  prompt: string;
  currentUser?: User | null;
  contextData?: AuthorizedAIContext;
}

export interface AIAnalysisResponse {
  text: string;
  source: 'gemini' | 'fallback';
  scopeLabel: string;
}

export async function askInstitutionalAI(request: AIAnalysisRequest): Promise<AIAnalysisResponse> {
  const defaultScope =
    request.currentUser?.role === 'hod' || request.currentUser?.role === 'faculty'
      ? `Department-Scoped (${request.currentUser.departmentName || 'Assigned Dept'})`
      : 'Institutional Authorized Aggregate';

  try {
    const demoHeaders = buildDemoContextHeaders(request.currentUser ?? null);
    const response = await fetch('/api/ai/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...demoHeaders,
      },
      body: JSON.stringify({
        prompt: request.prompt,
        context: request.contextData,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      if (data.source === 'gemini' && data.response) {
        return {
          text: data.response,
          source: 'gemini',
          scopeLabel: data.scopeLabel || defaultScope,
        };
      }
      return {
        text: generateDeterministicAIResponse(request.prompt, request.contextData),
        source: 'fallback',
        scopeLabel: data.scopeLabel || defaultScope,
      };
    }
  } catch (err) {
    console.warn('Backend AI route unavailable. Using live-data analytical engine.', err);
  }

  return {
    text: generateDeterministicAIResponse(request.prompt, request.contextData),
    source: 'fallback',
    scopeLabel: defaultScope,
  };
}

function generateDeterministicAIResponse(prompt: string, context?: AuthorizedAIContext): string {
  const query = prompt.toLowerCase();
  if (!context) {
    return 'No authorized institutional context available for this query.';
  }

  if (query.includes('participation') || query.includes('student') || query.includes('activity')) {
    const topCategories = [...context.participationByCategory]
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
    return `### Student Participation & Activity Analysis (${context.academicYear})

**Authorized Totals:** ${context.activitiesCount} tracked activities • ${context.totalParticipants.toLocaleString()} total participants • ${context.totalStudents} registered students.

**Top Activity Categories:**
${
  topCategories.length > 0
    ? topCategories
        .map((c) => `- **${c.category}:** ${c.count} record(s), ${c.participants} participant(s)`)
        .join('\n')
    : '- No activities recorded in this scope yet.'
}

**Recommended Actions:**
1. Encourage students with pending activity submissions to attach signed or verifiable certificates.
2. Clear the ${context.pendingApprovalsCount} pending approval workflow request(s) so verified activities count toward institutional readiness.`;
  }

  if (query.includes('department') || query.includes('compare') || query.includes('performance')) {
    const sorted = [...context.departmentBreakdown].sort(
      (a, b) => b.performanceScore - a.performanceScore
    );
    const leader = sorted[0];
    const focus = sorted[sorted.length - 1];
    return `### Department Performance Comparison

${sorted
  .map(
    (d) =>
      `- **${d.name} (${d.code}):** ${d.performanceScore}% Score • ${d.activitiesCount} activities • ${d.evidenceRate}% evidence verified`
  )
  .join('\n')}

**Key Insights:**
- **Leading Unit:** ${leader ? `${leader.name} (${leader.performanceScore}%)` : 'N/A'}
- **Priority Support Needed:** ${focus ? `${focus.name} (${focus.performanceScore}%)` : 'N/A'}

**Actionable Recommendation:** Standardize digital evidence collection checklists from ${leader?.code || 'top departments'} across all units.`;
  }

  if (query.includes('naac') || query.includes('nba') || query.includes('nirf') || query.includes('accreditation')) {
    const attention = context.criteriaMetrics.filter(
      (c) => c.status === 'Needs Attention' || c.status === 'At Risk'
    );
    return `### Accreditation Readiness Summary (${context.institutionName})

**Composite Readiness Index:** ${context.readinessScore}% (Internal tracking indicator — not an official accreditation score)

**Criteria Requiring Attention (${attention.length}):**
${
  attention.length > 0
    ? attention
        .map(
          (c) =>
            `- **${c.framework} ${c.criterionCode} — ${c.criterionTitle}:** ${c.currentScore}/${c.targetScore} (${c.status})`
        )
        .join('\n')
    : '- All tracked criteria are currently On Track or Completed.'
}

**Recommended IQAC Next Steps:**
1. Prioritize verified evidence uploads for ${attention[0]?.criterionTitle || 'research & extension criteria'}.
2. Review ${context.pendingEvidenceCount} pending evidence document(s) in Verification Workspace.`;
  }

  if (query.includes('compliance') || query.includes('deadline') || query.includes('risk')) {
    return `### Compliance & Regulatory Status Summary

${
  context.complianceItems.length > 0
    ? context.complianceItems
        .map(
          (c) =>
            `- **${c.framework}:** ${c.requirement} — *${c.status}* (${c.riskLevel} Risk, Due ${c.dueDate})`
        )
        .join('\n')
    : '- Compliance register is restricted to institutional leadership roles.'
}

**Actionable Recommendation:** Escalate High/Critical risk items with upcoming due dates in the Compliance Monitoring module.`;
  }

  return `### Executive Institutional Summary — ${context.institutionName}

- **Academic Year:** ${context.academicYear}
- **Registered Students / Faculty:** ${context.totalStudents} Students • ${context.totalFaculty} Faculty
- **Activities & Participation:** ${context.activitiesCount} Activities • ${context.totalParticipants.toLocaleString()} Participants
- **Pending Approvals / Evidence:** ${context.pendingApprovalsCount} Workflow Request(s) • ${context.pendingEvidenceCount} Document(s)
- **Internal Readiness Score:** ${context.readinessScore}%

**Actionable Recommendations:**
1. Complete pending multi-stage reviews in the Verification Workspace.
2. Address criteria marked as "Needs Attention" or "At Risk" in the Accreditation Center.
3. Export department and activity reports for IQAC internal review.`;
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
      explanation: `${pendingEvidence.length} uploaded evidence documents require human verification by authorized reviewers before counting toward readiness metrics.`,
      recommendedAction: 'Open Verification Workspace to inspect and approve documents.',
      date: new Date().toISOString().split('T')[0],
    });
  }

  const atRiskCompliance = compliance.filter(
    (c) => c.status === 'At Risk' || c.riskLevel === 'High' || c.riskLevel === 'Critical'
  );
  if (atRiskCompliance.length > 0) {
    insights.push({
      id: `auto-ins-${Date.now()}-2`,
      severity: 'high',
      category: 'Compliance',
      title: 'High Risk Compliance Item Detected',
      explanation: `"${atRiskCompliance[0].requirement}" owned by ${atRiskCompliance[0].ownerName} is flagged as ${atRiskCompliance[0].riskLevel} Risk with deadline ${atRiskCompliance[0].dueDate}.`,
      recommendedAction: 'Review compliance checklist and attach verified supporting evidence.',
      date: new Date().toISOString().split('T')[0],
      framework: atRiskCompliance[0].framework as any,
    });
  }

  const needsAttentionCriterion = criteria.find(
    (c) => c.status === 'Needs Attention' || c.status === 'At Risk'
  );
  if (needsAttentionCriterion) {
    insights.push({
      id: `auto-ins-${Date.now()}-3`,
      severity: 'medium',
      category: 'Accreditation',
      title: `${needsAttentionCriterion.framework} ${needsAttentionCriterion.criterionCode} Score Deficit`,
      explanation: `${needsAttentionCriterion.criterionTitle} is at ${needsAttentionCriterion.currentScore} vs target ${needsAttentionCriterion.targetScore} (${needsAttentionCriterion.availableEvidenceCount}/${needsAttentionCriterion.requiredEvidenceCount} evidence files).`,
      recommendedAction: `Prioritize evidence collection for ${needsAttentionCriterion.criterionTitle}.`,
      date: new Date().toISOString().split('T')[0],
      framework: needsAttentionCriterion.framework,
    });
  }

  if (activities.some((a) => a.status === 'Rejected')) {
    insights.push({
      id: `auto-ins-${Date.now()}-4`,
      severity: 'medium',
      category: 'Activity Anomaly',
      title: 'Rejected Activity Submissions Require Resubmission',
      explanation: `${activities.filter((a) => a.status === 'Rejected').length} activity submission(s) were returned with reviewer feedback.`,
      recommendedAction: 'Notify submitters to attach missing proof and resubmit.',
      date: new Date().toISOString().split('T')[0],
    });
  }

  return insights;
}
