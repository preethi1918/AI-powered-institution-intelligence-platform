import {
  Institution,
  Department,
  Program,
  Student,
  Faculty,
  Activity,
  Achievement,
  Evidence,
  DocumentRecord,
  VerificationRequest,
  ApprovalStep,
  InstitutionalEvent,
  AccreditationEvidenceRecord,
  CriterionMetric,
  ComplianceItem,
  AIInsight,
  NotificationItem,
  AuditLog,
  ReportConfig,
  User,
} from '../types';
import {
  initialInstitution,
  initialDepartments,
  initialPrograms,
  initialStudents,
  initialFaculty,
  initialActivities,
  initialAchievements,
  initialEvidence,
  initialDocuments,
  initialVerificationRequests,
  initialApprovals,
  initialEvents,
  initialAccreditationEvidence,
  initialCriteriaMetrics,
  initialComplianceItems,
  initialAIInsights,
  initialNotifications,
  initialAuditLogs,
} from '../data/seedData';

export const DEMO_STATE_STORAGE_KEY = 'ai_iip_demo_state_v1';
export const DEMO_USER_STORAGE_KEY = 'ai_iip_demo_user_v1';

export interface InstitutionalDemoDataset {
  institution: Institution;
  departments: Department[];
  programs: Program[];
  students: Student[];
  faculty: Faculty[];
  activities: Activity[];
  achievements: Achievement[];
  evidence: Evidence[];
  documents: DocumentRecord[];
  verificationRequests: VerificationRequest[];
  approvals: ApprovalStep[];
  events: InstitutionalEvent[];
  accreditationEvidence: AccreditationEvidenceRecord[];
  criteriaMetrics: CriterionMetric[];
  complianceItems: ComplianceItem[];
  aiInsights: AIInsight[];
  notifications: NotificationItem[];
  auditLogs: AuditLog[];
  reports: ReportConfig[];
}

export function getSeedDataset(): InstitutionalDemoDataset {
  return {
    institution: initialInstitution,
    departments: initialDepartments,
    programs: initialPrograms,
    students: initialStudents,
    faculty: initialFaculty,
    activities: initialActivities,
    achievements: initialAchievements,
    evidence: initialEvidence,
    documents: initialDocuments,
    verificationRequests: initialVerificationRequests,
    approvals: initialApprovals,
    events: initialEvents,
    accreditationEvidence: initialAccreditationEvidence,
    criteriaMetrics: initialCriteriaMetrics,
    complianceItems: initialComplianceItems,
    aiInsights: initialAIInsights,
    notifications: initialNotifications,
    auditLogs: initialAuditLogs,
    reports: [],
  };
}

export function loadDemoDataset(): InstitutionalDemoDataset {
  const seed = getSeedDataset();
  if (typeof localStorage === 'undefined') return seed;
  try {
    const raw = localStorage.getItem(DEMO_STATE_STORAGE_KEY);
    if (!raw) return seed;
    const parsed = JSON.parse(raw) as Partial<InstitutionalDemoDataset>;
    return {
      ...seed,
      ...parsed,
    };
  } catch (err) {
    console.warn('Failed to parse browser localStorage demo state; using sample seed data.', err);
    return seed;
  }
}

export function saveDemoDataset(dataset: Partial<InstitutionalDemoDataset>): boolean {
  if (typeof localStorage === 'undefined') return false;
  try {
    localStorage.setItem(DEMO_STATE_STORAGE_KEY, JSON.stringify(dataset));
    return true;
  } catch (err) {
    console.warn('Unable to persist demo state to browser localStorage:', err);
    return false;
  }
}

export function clearDemoDataset(): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.removeItem(DEMO_STATE_STORAGE_KEY);
}

export function buildDemoContextHeaders(user: User | null): Record<string, string> {
  if (!user) return {};
  return {
    'X-Demo-User-Id': user.id,
    'X-Demo-Email': user.email,
    'X-Demo-Name': user.name,
    'X-Demo-Role': user.role,
    ...(user.departmentId ? { 'X-Demo-Dept-Id': user.departmentId } : {}),
  };
}
