import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  User,
  UserRole,
  Institution,
  Department,
  Program,
  Student,
  Faculty,
  Activity,
  Achievement,
  Evidence,
  CriterionMetric,
  ComplianceItem,
  AIInsight,
  NotificationItem,
  AuditLog,
  ReportConfig,
  DocumentRecord,
  VerificationRequest,
  ApprovalStep,
  InstitutionalEvent,
  AccreditationEvidenceRecord,
} from '../types';
import { demoUsers } from '../data/seedData';
import { generateAutomatedInsights } from '../services/aiService';
import {
  clearDemoDataset,
  DEMO_USER_STORAGE_KEY,
  getSeedDataset,
  loadDemoDataset,
  saveDemoDataset,
} from '../services/dataService';
import { getNextApprovalStage, canRoleReviewStage } from '../services/approvalWorkflow';

interface AppContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  switchRole: (role: UserRole) => void;
  exitDemoSession: () => void;
  isDemoSessionActive: boolean;
  isLoadingData: boolean;
  storageWarning: string | null;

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

  // Actions
  addStudent: (student: Omit<Student, 'id'>) => void;
  updateStudent: (student: Student) => void;
  deleteStudent: (id: string) => void;

  addFaculty: (faculty: Omit<Faculty, 'id'>) => void;
  updateFaculty: (faculty: Faculty) => void;
  deleteFaculty: (id: string) => void;

  addDepartment: (department: Omit<Department, 'id'>) => void;
  updateDepartment: (department: Department) => void;
  deleteDepartment: (id: string) => void;

  addActivity: (activity: Omit<Activity, 'id' | 'createdAt'>) => void;
  updateActivity: (activity: Activity) => void;
  deleteActivity: (id: string) => void;

  addAchievement: (achievement: Omit<Achievement, 'id'>) => void;

  addEvent: (eventData: Omit<InstitutionalEvent, 'id' | 'createdAt'>) => void;
  updateEvent: (eventData: InstitutionalEvent) => void;
  deleteEvent: (id: string) => void;

  verifyEvidence: (evidenceId: string, status: 'Verified' | 'Rejected', comments: string) => void;
  deleteEvidence: (id: string) => void;

  approveWorkflowStep: (requestId: string, comments: string) => void;
  rejectWorkflowStep: (requestId: string, rejectionReason: string) => void;
  resubmitWorkflowRequest: (requestId: string, notes: string) => void;

  updateDocumentRecord: (docData: DocumentRecord) => void;

  updateComplianceStatus: (complianceId: string, status: ComplianceItem['status'], notes?: string) => void;
  addComplianceItem: (item: Omit<ComplianceItem, 'id'>) => void;

  mapAccreditationEvidence: (record: Omit<AccreditationEvidenceRecord, 'id' | 'mappedAt'>) => void;

  markNotificationRead: (id: string) => void;
  clearAllNotifications: () => void;

  generateReport: (config: Omit<ReportConfig, 'id' | 'generatedAt' | 'generatedBy'>) => ReportConfig;

  resetDemoData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialData = React.useMemo(() => loadDemoDataset(), []);

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const savedUser = localStorage.getItem(DEMO_USER_STORAGE_KEY);
      return savedUser ? (JSON.parse(savedUser) as User) : null;
    } catch {
      return null;
    }
  });

  const [isLoadingData] = useState<boolean>(false);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  const [institution, setInstitution] = useState<Institution>(initialData.institution);
  const [departments, setDepartments] = useState<Department[]>(initialData.departments);
  const [programs, setPrograms] = useState<Program[]>(initialData.programs);
  const [students, setStudents] = useState<Student[]>(initialData.students);
  const [faculty, setFaculty] = useState<Faculty[]>(initialData.faculty);
  const [activities, setActivities] = useState<Activity[]>(initialData.activities);
  const [achievements, setAchievements] = useState<Achievement[]>(initialData.achievements);
  const [evidence, setEvidence] = useState<Evidence[]>(initialData.evidence);
  const [documents, setDocuments] = useState<DocumentRecord[]>(initialData.documents);
  const [verificationRequests, setVerificationRequests] = useState<VerificationRequest[]>(
    initialData.verificationRequests
  );
  const [approvals, setApprovals] = useState<ApprovalStep[]>(initialData.approvals);
  const [events, setEvents] = useState<InstitutionalEvent[]>(initialData.events);
  const [accreditationEvidence, setAccreditationEvidence] = useState<AccreditationEvidenceRecord[]>(
    initialData.accreditationEvidence
  );
  const [criteriaMetrics, setCriteriaMetrics] = useState<CriterionMetric[]>(initialData.criteriaMetrics);
  const [complianceItems, setComplianceItems] = useState<ComplianceItem[]>(initialData.complianceItems);
  const [aiInsights, setAIInsights] = useState<AIInsight[]>(initialData.aiInsights);
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialData.notifications);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(initialData.auditLogs);
  const [reports, setReports] = useState<ReportConfig[]>(initialData.reports);

  // Persist demo changes to browser localStorage
  useEffect(() => {
    const saved = saveDemoDataset({
      institution,
      departments,
      programs,
      students,
      faculty,
      activities,
      achievements,
      evidence,
      documents,
      verificationRequests,
      approvals,
      events,
      accreditationEvidence,
      criteriaMetrics,
      complianceItems,
      notifications,
      auditLogs,
      reports,
    });
    if (!saved) {
      setStorageWarning('Browser localStorage quota reached; changes apply only to this tab.');
    } else if (storageWarning) {
      setStorageWarning(null);
    }
  }, [
    institution,
    departments,
    programs,
    students,
    faculty,
    activities,
    achievements,
    evidence,
    documents,
    verificationRequests,
    approvals,
    events,
    accreditationEvidence,
    criteriaMetrics,
    complianceItems,
    notifications,
    auditLogs,
    reports,
    storageWarning,
  ]);

  // Recalculate institutional stats dynamically
  useEffect(() => {
    const totalEv = evidence.length || 1;
    const verifiedEv = evidence.filter((e) => e.verificationStatus === 'Verified').length;
    const verificationRate = Math.round((verifiedEv / totalEv) * 100);

    const verifiedActivitiesCount = activities.filter((a) => a.status === 'Verified').length;
    const activityCompletionRate =
      activities.length > 0 ? Math.round((verifiedActivitiesCount / activities.length) * 100) : 0;

    const completedCompliance = complianceItems.filter((c) => c.status === 'Completed').length;
    const complianceRate =
      complianceItems.length > 0 ? Math.round((completedCompliance / complianceItems.length) * 100) : 0;

    const totalRequired = criteriaMetrics.reduce((acc, c) => acc + c.requiredEvidenceCount, 0) || 1;
    const totalAvailable = criteriaMetrics.reduce((acc, c) => acc + c.availableEvidenceCount, 0);
    const evidenceCoverage = Math.min(100, Math.round((totalAvailable / totalRequired) * 100));

    const overallScore = Math.round(
      evidenceCoverage * 0.35 +
        verificationRate * 0.25 +
        activityCompletionRate * 0.25 +
        complianceRate * 0.15
    );

    setInstitution((prev) => ({
      ...prev,
      readinessScore: overallScore,
      evidenceCoverage,
      activityCompletionRate,
      verificationRate,
      complianceRate,
    }));

    const dynamicInsights = generateAutomatedInsights(activities, evidence, criteriaMetrics, complianceItems);
    if (dynamicInsights.length > 0) {
      setAIInsights((prev) => {
        const combined = [...dynamicInsights, ...prev.filter((p) => !p.id.startsWith('auto-ins'))];
        return combined.slice(0, 8);
      });
    }
  }, [activities, evidence, complianceItems, criteriaMetrics]);

  const logAudit = useCallback(
    (action: string, module: string, details: string, actor?: User | null) => {
      const actingUser = actor ?? currentUser;
      const newLog: AuditLog = {
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        userId: actingUser?.id || 'demo-user',
        userName: actingUser?.name || 'Demo User',
        userRole: actingUser?.role || 'admin',
        action,
        module,
        details,
        timestamp: new Date().toISOString(),
      };
      setAuditLogs((prev) => [newLog, ...prev]);
    },
    [currentUser]
  );

  const switchRole = (role: UserRole) => {
    const matchedUser = demoUsers.find((u) => u.role === role) || {
      id: `demo-${role}`,
      name: `Demo ${role.replace('_', ' ').toUpperCase()}`,
      email: `${role}@nova.edu.in`,
      role,
      avatar:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      designation: `${role.replace('_', ' ').toUpperCase()} (Demo Persona)`,
    };
    setCurrentUser(matchedUser);
    localStorage.setItem(DEMO_USER_STORAGE_KEY, JSON.stringify(matchedUser));
    logAudit('SWITCH_DEMO_ROLE', 'Demo Session', `Switched active demo view to role: ${role}`, matchedUser);
  };

  const exitDemoSession = () => {
    if (currentUser) {
      logAudit('EXIT_DEMO_ROLE', 'Demo Session', `Exited demo session from role ${currentUser.role}.`);
    }
    setCurrentUser(null);
    localStorage.removeItem(DEMO_USER_STORAGE_KEY);
  };

  // Student CRUD
  const addStudent = (studentData: Omit<Student, 'id'>) => {
    const newStudent: Student = {
      ...studentData,
      id: `std-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setStudents((prev) => [newStudent, ...prev]);
    logAudit('CREATE_STUDENT', 'Student Records', `Created student record for ${newStudent.name} (${newStudent.registerNumber})`);
  };

  const updateStudent = (updated: Student) => {
    const next = { ...updated, updatedAt: new Date().toISOString() };
    setStudents((prev) => prev.map((s) => (s.id === next.id ? next : s)));
    logAudit('UPDATE_STUDENT', 'Student Records', `Updated student details for ${next.name}`);
  };

  const deleteStudent = (id: string) => {
    const target = students.find((s) => s.id === id);
    setStudents((prev) => prev.filter((s) => s.id !== id));
    logAudit('DELETE_STUDENT', 'Student Records', `Deleted student record: ${target?.name || id}`);
  };

  // Faculty CRUD
  const addFaculty = (facultyData: Omit<Faculty, 'id'>) => {
    const newFac: Faculty = { ...facultyData, id: `fac-${Date.now()}` };
    setFaculty((prev) => [newFac, ...prev]);
    logAudit('CREATE_FACULTY', 'Faculty Records', `Added faculty record for ${newFac.name} (${newFac.employeeId})`);
  };

  const updateFaculty = (updated: Faculty) => {
    setFaculty((prev) => prev.map((f) => (f.id === updated.id ? updated : f)));
    logAudit('UPDATE_FACULTY', 'Faculty Records', `Updated faculty profile for ${updated.name}`);
  };

  const deleteFaculty = (id: string) => {
    const target = faculty.find((f) => f.id === id);
    setFaculty((prev) => prev.filter((f) => f.id !== id));
    logAudit('DELETE_FACULTY', 'Faculty Records', `Removed faculty member: ${target?.name || id}`);
  };

  // Department CRUD
  const addDepartment = (deptData: Omit<Department, 'id'>) => {
    const newDept: Department = { ...deptData, id: `dept-${Date.now()}` };
    setDepartments((prev) => [newDept, ...prev]);
    logAudit('CREATE_DEPARTMENT', 'Departments', `Created department ${newDept.name} (${newDept.code})`);
  };

  const updateDepartment = (updated: Department) => {
    setDepartments((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
    logAudit('UPDATE_DEPARTMENT', 'Departments', `Updated department ${updated.name} (HOD: ${updated.hodName})`);
  };

  const deleteDepartment = (id: string) => {
    const target = departments.find((d) => d.id === id);
    setDepartments((prev) => prev.filter((d) => d.id !== id));
    logAudit('DELETE_DEPARTMENT', 'Departments', `Deleted department ${target?.name || id}`);
  };

  // Activity CRUD
  const addActivity = (actData: Omit<Activity, 'id' | 'createdAt'>) => {
    const newAct: Activity = {
      ...actData,
      id: `act-${Date.now()}`,
      submittedBy: actData.submittedBy || currentUser?.id,
      submittedByName: actData.submittedByName || currentUser?.name,
      submittedByRole: actData.submittedByRole || currentUser?.role,
      createdAt: new Date().toISOString(),
    };
    setActivities((prev) => [newAct, ...prev]);

    const newReq: VerificationRequest = {
      id: `vreq-${Date.now()}`,
      targetId: newAct.id,
      targetType: 'activity',
      title: newAct.title,
      category: newAct.category,
      departmentId: newAct.departmentId,
      departmentName: newAct.departmentName,
      submittedBy: newAct.submittedBy || 'demo-user',
      submittedByName: newAct.submittedByName || newAct.coordinatorName,
      submittedByRole: newAct.submittedByRole || 'student',
      currentStage: 'Faculty Review',
      requiresHodApproval: Boolean(newAct.requiresHodApproval),
      status: 'Pending',
      resubmissionCount: 0,
      documentId: newAct.documentId,
      history: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setVerificationRequests((prev) => [newReq, ...prev]);

    const newNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: 'New Activity Submitted',
      message: `${newAct.title} submitted by ${newAct.submittedByName || newAct.coordinatorName} (${newAct.departmentName}).`,
      type: 'info',
      read: false,
      timestamp: 'Just now',
      linkModule: 'Activities',
    };
    setNotifications((prev) => [newNotif, ...prev]);

    logAudit('CREATE_ACTIVITY', 'Activity Workspace', `Created activity: "${newAct.title}" in ${newAct.departmentName}`);
  };

  const updateActivity = (updated: Activity) => {
    const next = { ...updated, updatedAt: new Date().toISOString() };
    setActivities((prev) => prev.map((a) => (a.id === next.id ? next : a)));
    logAudit('UPDATE_ACTIVITY', 'Activity Workspace', `Updated activity details for "${next.title}"`);
  };

  const deleteActivity = (id: string) => {
    const target = activities.find((a) => a.id === id);
    setActivities((prev) => prev.filter((a) => a.id !== id));
    logAudit('DELETE_ACTIVITY', 'Activity Workspace', `Deleted activity: "${target?.title || id}"`);
  };

  // Achievements
  const addAchievement = (achData: Omit<Achievement, 'id'>) => {
    const newAch: Achievement = { ...achData, id: `ach-${Date.now()}` };
    setAchievements((prev) => [newAch, ...prev]);
    logAudit('CREATE_ACHIEVEMENT', 'Achievements', `Added achievement: "${newAch.title}" for ${newAch.entityName}`);
  };

  // Events
  const addEvent = (eventData: Omit<InstitutionalEvent, 'id' | 'createdAt'>) => {
    const newEvt: InstitutionalEvent = {
      ...eventData,
      id: `evt-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setEvents((prev) => [newEvt, ...prev]);
    logAudit('CREATE_EVENT', 'Events', `Created institutional event: "${newEvt.title}"`);
  };

  const updateEvent = (updated: InstitutionalEvent) => {
    setEvents((prev) => prev.map((ev) => (ev.id === updated.id ? updated : ev)));
    logAudit('UPDATE_EVENT', 'Events', `Updated institutional event: "${updated.title}"`);
  };

  const deleteEvent = (id: string) => {
    const target = events.find((ev) => ev.id === id);
    setEvents((prev) => prev.filter((ev) => ev.id !== id));
    logAudit('DELETE_EVENT', 'Events', `Deleted event: "${target?.title || id}"`);
  };

  // Documents
  const updateDocumentRecord = (docData: DocumentRecord) => {
    const next = { ...docData, updatedAt: new Date().toISOString() };
    setDocuments((prev) => prev.map((d) => (d.id === next.id ? next : d)));
    logAudit('ANALYZE_DOCUMENT', 'Document Intelligence', `Updated metadata/intelligence for "${next.title}"`);
  };

  // Evidence Verification
  const verifyEvidence = (evidenceId: string, status: 'Verified' | 'Rejected', comments: string) => {
    const targetEv = evidence.find((e) => e.id === evidenceId);
    if (targetEv) {
      const updatedEv: Evidence = {
        ...targetEv,
        verificationStatus: status,
        verifiedBy: currentUser?.id || 'verifier',
        verifiedByName: currentUser?.name || 'Demo Verifier',
        verifiedAt: new Date().toISOString(),
        comments,
      };
      setEvidence((prev) => prev.map((e) => (e.id === evidenceId ? updatedEv : e)));
    }

    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: `Evidence ${status}`,
      message: `"${targetEv?.title || 'Evidence'}" has been marked as ${status} by ${currentUser?.name}.`,
      type: status === 'Verified' ? 'success' : 'alert',
      read: false,
      timestamp: 'Just now',
      linkModule: 'Evidence Repository',
    };
    setNotifications((prev) => [notif, ...prev]);

    logAudit('VERIFY_EVIDENCE', 'Evidence Verification', `Evidence "${targetEv?.title}" set to ${status}. Notes: ${comments}`);
  };

  const deleteEvidence = (id: string) => {
    const target = evidence.find((e) => e.id === id);
    setEvidence((prev) => prev.filter((e) => e.id !== id));
    logAudit('DELETE_EVIDENCE', 'Evidence Repository', `Removed sample evidence record: ${target?.title || id}`);
  };

  // Multi-Stage Approval Workflow
  const approveWorkflowStep = (requestId: string, comments: string) => {
    const targetReq = verificationRequests.find((r) => r.id === requestId);
    if (!targetReq) return;
    if (!canRoleReviewStage(currentUser?.role, targetReq.currentStage)) {
      throw new Error(`Demo role "${currentUser?.role}" cannot approve "${targetReq.currentStage}".`);
    }

    const step: ApprovalStep = {
      id: `apr-${Date.now()}`,
      requestId,
      targetId: targetReq.targetId,
      targetType: targetReq.targetType,
      stage: targetReq.currentStage,
      decision: 'Approved',
      reviewerId: currentUser?.id || 'reviewer',
      reviewerName: currentUser?.name || 'Reviewer',
      reviewerRole: currentUser?.role || 'faculty',
      comments: comments || `Approved at ${targetReq.currentStage}.`,
      timestamp: new Date().toISOString(),
    };

    setApprovals((prev) => [step, ...prev]);

    const nextStage = getNextApprovalStage(targetReq.currentStage, targetReq.requiresHodApproval);
    const isFinal = nextStage === null;

    const updatedReq: VerificationRequest = {
      ...targetReq,
      currentStage: nextStage ?? targetReq.currentStage,
      status: isFinal ? 'Verified' : 'In Progress',
      history: [...targetReq.history, step],
      updatedAt: new Date().toISOString(),
    };

    setVerificationRequests((prev) => prev.map((r) => (r.id === requestId ? updatedReq : r)));

    if (targetReq.targetType === 'evidence') {
      setEvidence((prev) =>
        prev.map((e) =>
          e.id === targetReq.targetId
            ? {
                ...e,
                verificationStatus: isFinal ? 'Verified' : 'Under Review',
                verifiedBy: isFinal ? currentUser?.id : e.verifiedBy,
                verifiedByName: isFinal ? currentUser?.name : e.verifiedByName,
                verifiedAt: isFinal ? new Date().toISOString() : e.verifiedAt,
                comments: step.comments,
              }
            : e
        )
      );
    }

    if (targetReq.targetType === 'activity') {
      const nextActStatus: Activity['status'] = isFinal
        ? 'Verified'
        : targetReq.currentStage === 'Faculty Review'
          ? 'Faculty Reviewed'
          : targetReq.currentStage === 'Coordinator Approval'
            ? 'Coordinator Approved'
            : 'HOD Approved';
      setActivities((prev) =>
        prev.map((a) =>
          a.id === targetReq.targetId
            ? { ...a, status: nextActStatus, updatedAt: new Date().toISOString() }
            : a
        )
      );
    }

    if (targetReq.documentId) {
      setDocuments((prev) =>
        prev.map((d) =>
          d.id === targetReq.documentId
            ? {
                ...d,
                verificationStatus: isFinal ? 'Verified' : 'Under Review',
                updatedAt: new Date().toISOString(),
              }
            : d
        )
      );
    }

    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: isFinal ? 'Verification Completed' : `Approved: ${targetReq.currentStage}`,
      message: isFinal
        ? `"${targetReq.title}" passed final verification by ${currentUser?.name}.`
        : `"${targetReq.title}" advanced to ${nextStage}.`,
      type: 'success',
      read: false,
      timestamp: 'Just now',
      linkModule: 'Verification',
    };
    setNotifications((prev) => [notif, ...prev]);

    logAudit(
      'APPROVE_WORKFLOW_STEP',
      'Approval Workflow',
      `${targetReq.currentStage} approved for "${targetReq.title}" by ${currentUser?.name}.`
    );
  };

  const rejectWorkflowStep = (requestId: string, rejectionReason: string) => {
    const targetReq = verificationRequests.find((r) => r.id === requestId);
    if (!targetReq) return;
    if (!rejectionReason.trim()) {
      throw new Error('A rejection reason is required.');
    }
    if (!canRoleReviewStage(currentUser?.role, targetReq.currentStage)) {
      throw new Error(`Demo role "${currentUser?.role}" cannot reject at "${targetReq.currentStage}".`);
    }

    const step: ApprovalStep = {
      id: `apr-${Date.now()}`,
      requestId,
      targetId: targetReq.targetId,
      targetType: targetReq.targetType,
      stage: targetReq.currentStage,
      decision: 'Rejected',
      reviewerId: currentUser?.id || 'reviewer',
      reviewerName: currentUser?.name || 'Reviewer',
      reviewerRole: currentUser?.role || 'faculty',
      comments: rejectionReason.trim(),
      rejectionReason: rejectionReason.trim(),
      timestamp: new Date().toISOString(),
    };

    setApprovals((prev) => [step, ...prev]);

    const updatedReq: VerificationRequest = {
      ...targetReq,
      status: 'Rejected',
      rejectionReason: rejectionReason.trim(),
      history: [...targetReq.history, step],
      updatedAt: new Date().toISOString(),
    };
    setVerificationRequests((prev) => prev.map((r) => (r.id === requestId ? updatedReq : r)));

    if (targetReq.targetType === 'evidence') {
      setEvidence((prev) =>
        prev.map((e) =>
          e.id === targetReq.targetId
            ? { ...e, verificationStatus: 'Rejected', comments: rejectionReason.trim() }
            : e
        )
      );
    }

    if (targetReq.targetType === 'activity') {
      setActivities((prev) =>
        prev.map((a) =>
          a.id === targetReq.targetId
            ? {
                ...a,
                status: 'Rejected',
                rejectionReason: rejectionReason.trim(),
                updatedAt: new Date().toISOString(),
              }
            : a
        )
      );
    }

    if (targetReq.documentId) {
      setDocuments((prev) =>
        prev.map((d) =>
          d.id === targetReq.documentId
            ? { ...d, verificationStatus: 'Rejected', updatedAt: new Date().toISOString() }
            : d
        )
      );
    }

    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: 'Submission Rejected — Resubmission Allowed',
      message: `"${targetReq.title}" was rejected at ${targetReq.currentStage}: ${rejectionReason.trim()}`,
      type: 'alert',
      read: false,
      timestamp: 'Just now',
      linkModule: 'Verification',
    };
    setNotifications((prev) => [notif, ...prev]);

    logAudit(
      'REJECT_WORKFLOW_STEP',
      'Approval Workflow',
      `Rejected "${targetReq.title}" at ${targetReq.currentStage}. Reason: ${rejectionReason.trim()}`
    );
  };

  const resubmitWorkflowRequest = (requestId: string, notes: string) => {
    const targetReq = verificationRequests.find((r) => r.id === requestId);
    if (!targetReq) return;

    const step: ApprovalStep = {
      id: `apr-${Date.now()}`,
      requestId,
      targetId: targetReq.targetId,
      targetType: targetReq.targetType,
      stage: 'Faculty Review',
      decision: 'Resubmitted',
      reviewerId: currentUser?.id || targetReq.submittedBy,
      reviewerName: currentUser?.name || targetReq.submittedByName,
      reviewerRole: currentUser?.role || targetReq.submittedByRole,
      comments: notes.trim() || 'Resubmitted with updated details.',
      timestamp: new Date().toISOString(),
    };

    setApprovals((prev) => [step, ...prev]);

    const updatedReq: VerificationRequest = {
      ...targetReq,
      currentStage: 'Faculty Review',
      status: 'Resubmitted',
      rejectionReason: undefined,
      resubmissionCount: targetReq.resubmissionCount + 1,
      history: [...targetReq.history, step],
      updatedAt: new Date().toISOString(),
    };
    setVerificationRequests((prev) => prev.map((r) => (r.id === requestId ? updatedReq : r)));

    if (targetReq.targetType === 'evidence') {
      setEvidence((prev) =>
        prev.map((e) =>
          e.id === targetReq.targetId
            ? { ...e, verificationStatus: 'Pending', comments: step.comments }
            : e
        )
      );
    }

    if (targetReq.targetType === 'activity') {
      setActivities((prev) =>
        prev.map((a) =>
          a.id === targetReq.targetId
            ? { ...a, status: 'Resubmitted', rejectionReason: undefined, updatedAt: new Date().toISOString() }
            : a
        )
      );
    }

    logAudit(
      'RESUBMIT_WORKFLOW',
      'Approval Workflow',
      `Resubmitted "${targetReq.title}" (Resubmission #${updatedReq.resubmissionCount}).`
    );
  };

  // Compliance & Accreditation
  const updateComplianceStatus = (id: string, status: ComplianceItem['status'], notes?: string) => {
    const item = complianceItems.find((c) => c.id === id);
    if (item) {
      const updated: ComplianceItem = { ...item, status, notes: notes ?? item.notes };
      setComplianceItems((prev) => prev.map((c) => (c.id === id ? updated : c)));
    }
    logAudit('UPDATE_COMPLIANCE', 'Compliance Center', `Compliance requirement "${item?.requirement}" set to ${status}`);
  };

  const addComplianceItem = (itemData: Omit<ComplianceItem, 'id'>) => {
    const newItem: ComplianceItem = { ...itemData, id: `comp-${Date.now()}` };
    setComplianceItems((prev) => [newItem, ...prev]);
    logAudit('ADD_COMPLIANCE', 'Compliance Center', `Added compliance item: "${newItem.requirement}"`);
  };

  const mapAccreditationEvidence = (record: Omit<AccreditationEvidenceRecord, 'id' | 'mappedAt'>) => {
    const newRec: AccreditationEvidenceRecord = {
      ...record,
      id: `acce-${Date.now()}`,
      mappedAt: new Date().toISOString(),
    };
    setAccreditationEvidence((prev) => [newRec, ...prev]);
    logAudit('MAP_ACCREDITATION_EVIDENCE', 'Accreditation', `Mapped "${newRec.title}" to ${newRec.framework} ${newRec.criterionCode}`);
  };

  // Notifications
  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  // Reports
  const generateReport = (configData: Omit<ReportConfig, 'id' | 'generatedAt' | 'generatedBy'>): ReportConfig => {
    const newReport: ReportConfig = {
      ...configData,
      id: `rep-${Date.now()}`,
      generatedBy: currentUser?.name || 'Demo User',
      generatedAt: new Date().toISOString(),
    };
    setReports((prev) => [newReport, ...prev]);
    logAudit('GENERATE_REPORT', 'Report Generator', `Generated ${newReport.type} report for ${newReport.academicYear}`);
    return newReport;
  };

  const resetDemoData = () => {
    clearDemoDataset();
    const seed = getSeedDataset();
    setInstitution(seed.institution);
    setDepartments(seed.departments);
    setPrograms(seed.programs);
    setStudents(seed.students);
    setFaculty(seed.faculty);
    setActivities(seed.activities);
    setAchievements(seed.achievements);
    setEvidence(seed.evidence);
    setDocuments(seed.documents);
    setVerificationRequests(seed.verificationRequests);
    setApprovals(seed.approvals);
    setEvents(seed.events);
    setAccreditationEvidence(seed.accreditationEvidence);
    setCriteriaMetrics(seed.criteriaMetrics);
    setComplianceItems(seed.complianceItems);
    setAIInsights(seed.aiInsights);
    setNotifications(seed.notifications);
    setAuditLogs(seed.auditLogs);
    setReports([]);
    logAudit('RESET_DEMO_DATA', 'System Preferences', 'Reset browser-local demo dataset to initial sample seed.');
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        switchRole,
        exitDemoSession,
        isDemoSessionActive: !!currentUser,
        isLoadingData,
        storageWarning,

        institution,
        departments,
        programs,
        students,
        faculty,
        activities,
        achievements,
        evidence,
        documents,
        verificationRequests,
        approvals,
        events,
        accreditationEvidence,
        criteriaMetrics,
        complianceItems,
        aiInsights,
        notifications,
        auditLogs,
        reports,

        addStudent,
        updateStudent,
        deleteStudent,

        addFaculty,
        updateFaculty,
        deleteFaculty,

        addDepartment,
        updateDepartment,
        deleteDepartment,

        addActivity,
        updateActivity,
        deleteActivity,

        addAchievement,

        addEvent,
        updateEvent,
        deleteEvent,

        verifyEvidence,
        deleteEvidence,

        approveWorkflowStep,
        rejectWorkflowStep,
        resubmitWorkflowRequest,

        updateDocumentRecord,

        updateComplianceStatus,
        addComplianceItem,

        mapAccreditationEvidence,

        markNotificationRead,
        clearAllNotifications,

        generateReport,

        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
