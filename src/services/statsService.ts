import {
  Activity,
  ComplianceItem,
  CriterionMetric,
  Department,
  DocumentRecord,
  Evidence,
  Faculty,
  Student,
  VerificationRequest,
} from '../types';

export interface LiveDashboardStats {
  totalStudents: number;
  activeStudents: number;
  totalFaculty: number;
  totalDepartments: number;
  totalActivities: number;
  verifiedActivities: number;
  totalParticipation: number;
  totalEvidenceAndDocs: number;
  verifiedCount: number;
  pendingCount: number;
  rejectedCount: number;
  pendingApprovalsCount: number;
  verificationRate: number;
  evidenceCoverage: number;
  activityCompletionRate: number;
  complianceRate: number;
  readinessScore: number;
  departmentBreakdown: Array<{
    id: string;
    code: string;
    name: string;
    hodName: string;
    studentsCount: number;
    facultyCount: number;
    activitiesCount: number;
    participantsCount: number;
    verifiedEvidenceCount: number;
    totalEvidenceCount: number;
    evidenceRate: number;
    performanceScore: number;
  }>;
  verificationDistribution: Array<{
    name: string;
    value: number;
    color: string;
  }>;
}

export function computeLiveDashboardStats(params: {
  students: Student[];
  faculty: Faculty[];
  departments: Department[];
  activities: Activity[];
  evidence: Evidence[];
  documents: DocumentRecord[];
  verificationRequests: VerificationRequest[];
  criteriaMetrics: CriterionMetric[];
  complianceItems: ComplianceItem[];
}): LiveDashboardStats {
  const {
    students,
    faculty,
    departments,
    activities,
    evidence,
    documents,
    verificationRequests,
    criteriaMetrics,
    complianceItems,
  } = params;

  const totalStudents = students.length;
  const activeStudents = students.filter((s) => s.status === 'Active').length;
  const totalFaculty = faculty.length;
  const totalDepartments = departments.length;
  const totalActivities = activities.length;
  const verifiedActivities = activities.filter((a) => a.status === 'Verified').length;
  const totalParticipation = activities.reduce((sum, a) => sum + (a.participantsCount || 0), 0);

  const combinedItems = [
    ...evidence.map((e) => e.verificationStatus),
    ...documents
      .filter((d) => !evidence.some((e) => e.id === d.id))
      .map((d) => d.verificationStatus),
  ];

  const verifiedCount = combinedItems.filter((s) => s === 'Verified').length;
  const pendingCount = combinedItems.filter((s) => s === 'Pending' || s === 'Under Review').length;
  const rejectedCount = combinedItems.filter((s) => s === 'Rejected').length;
  const totalEvidenceAndDocs = combinedItems.length;

  const pendingApprovalsCount = verificationRequests.filter(
    (r) => r.status === 'Pending' || r.status === 'In Progress' || r.status === 'Resubmitted'
  ).length;

  const verificationRate =
    totalEvidenceAndDocs > 0 ? Math.round((verifiedCount / totalEvidenceAndDocs) * 100) : 0;

  const activityCompletionRate =
    totalActivities > 0 ? Math.round((verifiedActivities / totalActivities) * 100) : 0;

  const completedCompliance = complianceItems.filter((c) => c.status === 'Completed').length;
  const complianceRate =
    complianceItems.length > 0 ? Math.round((completedCompliance / complianceItems.length) * 100) : 0;

  const totalReqCriteria = criteriaMetrics.reduce((acc, c) => acc + c.requiredEvidenceCount, 0);
  const totalAvailCriteria = criteriaMetrics.reduce((acc, c) => acc + c.availableEvidenceCount, 0);
  const evidenceCoverage =
    totalReqCriteria > 0 ? Math.min(100, Math.round((totalAvailCriteria / totalReqCriteria) * 100)) : 0;

  const readinessScore = Math.round(
    evidenceCoverage * 0.35 +
      verificationRate * 0.25 +
      activityCompletionRate * 0.25 +
      complianceRate * 0.15
  );

  const departmentBreakdown = departments.map((dept) => {
    const deptStudents = students.filter((s) => s.departmentId === dept.id);
    const deptFaculty = faculty.filter((f) => f.departmentId === dept.id);
    const deptActivities = activities.filter((a) => a.departmentId === dept.id);
    const deptEvidence = evidence.filter((e) => e.departmentId === dept.id);

    const verifiedDeptEv = deptEvidence.filter((e) => e.verificationStatus === 'Verified').length;
    const evidenceRate =
      deptEvidence.length > 0 ? Math.round((verifiedDeptEv / deptEvidence.length) * 100) : 0;

    const verifiedDeptActs = deptActivities.filter((a) => a.status === 'Verified').length;
    const actRate =
      deptActivities.length > 0 ? Math.round((verifiedDeptActs / deptActivities.length) * 100) : 0;

    const computedScore =
      deptEvidence.length > 0 || deptActivities.length > 0
        ? Math.round(evidenceRate * 0.6 + actRate * 0.4)
        : dept.performanceScore || 0;

    return {
      id: dept.id,
      code: dept.code,
      name: dept.name,
      hodName: dept.hodName,
      studentsCount: deptStudents.length,
      facultyCount: deptFaculty.length,
      activitiesCount: deptActivities.length,
      participantsCount: deptActivities.reduce((s, a) => s + (a.participantsCount || 0), 0),
      verifiedEvidenceCount: verifiedDeptEv,
      totalEvidenceCount: deptEvidence.length,
      evidenceRate,
      performanceScore: computedScore,
    };
  });

  const verificationDistribution = [
    { name: 'Verified', value: verifiedCount, color: '#10b981' },
    { name: 'Pending / Review', value: pendingCount, color: '#f59e0b' },
    { name: 'Rejected', value: rejectedCount, color: '#ef4444' },
  ];

  return {
    totalStudents,
    activeStudents,
    totalFaculty,
    totalDepartments,
    totalActivities,
    verifiedActivities,
    totalParticipation,
    totalEvidenceAndDocs,
    verifiedCount,
    pendingCount,
    rejectedCount,
    pendingApprovalsCount,
    verificationRate,
    evidenceCoverage,
    activityCompletionRate,
    complianceRate,
    readinessScore,
    departmentBreakdown,
    verificationDistribution,
  };
}
