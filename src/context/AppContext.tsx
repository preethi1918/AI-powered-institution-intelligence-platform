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
import {
  initialInstitution,
  demoUsers,
  initialDepartments,
  initialPrograms,
  initialStudents,
  initialFaculty,
  initialActivities,
  initialAchievements,
  initialEvidence,
  initialCriteriaMetrics,
  initialComplianceItems,
  initialAIInsights,
  initialNotifications,
  initialAuditLogs,
  initialDocuments,
  initialVerificationRequests,
  initialApprovals,
  initialEvents,
  initialAccreditationEvidence,
} from '../data/seedData';
import { generateAutomatedInsights } from '../services/aiService';
import { auth, db, isFirebaseConfigured } from '../lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import {
  authenticateWithEmail,
  logoutSession,
  registerUserAccount,
  RegisterInput,
} from '../services/authService';
import {
  COLLECTIONS,
  removeDocument,
  seedCollectionIfEmpty,
  subscribeToCollection,
  upsertDocument,
} from '../services/firestoreService';
import { getNextApprovalStage, canRoleReviewStage } from '../services/approvalWorkflow';

interface AppContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  switchRole: (role: UserRole) => void;
  isAuthenticated: boolean;
  authLoading: boolean;
  login: (email: string) => boolean;
  loginWithCredentials: (email: string, password: string) => Promise<User>;
  registerUser: (input: RegisterInput) => Promise<User>;
  logout: () => Promise<void>;
  firebaseEnabled: boolean;
  isSyncingData: boolean;
  syncError: string | null;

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

  uploadEvidence: (evidenceData: Omit<Evidence, 'id' | 'uploadedAt'>) => void;
  verifyEvidence: (evidenceId: string, status: 'Verified' | 'Rejected', comments: string) => void;
  deleteEvidence: (id: string) => void;

  approveWorkflowStep: (requestId: string, comments: string) => void;
  rejectWorkflowStep: (requestId: string, rejectionReason: string) => void;
  resubmitWorkflowRequest: (requestId: string, notes: string) => void;

  addDocumentRecord: (docData: Omit<DocumentRecord, 'id' | 'uploadedAt'>) => DocumentRecord;
  updateDocumentRecord: (docData: DocumentRecord) => void;
  deleteDocumentRecord: (id: string) => void;

  updateComplianceStatus: (complianceId: string, status: ComplianceItem['status'], notes?: string) => void;
  addComplianceItem: (item: Omit<ComplianceItem, 'id'>) => void;

  mapAccreditationEvidence: (record: Omit<AccreditationEvidenceRecord, 'id' | 'mappedAt'>) => void;

  markNotificationRead: (id: string) => void;
  clearAllNotifications: () => void;

  generateReport: (config: Omit<ReportConfig, 'id' | 'generatedAt' | 'generatedBy'>) => ReportConfig;

  resetDemoData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEY = 'ai_iip_app_state_v2';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    if (isFirebaseConfigured) return null;
    const savedUser = localStorage.getItem('ai_iip_user');
    return savedUser ? JSON.parse(savedUser) : demoUsers[0];
  });

  const [authLoading, setAuthLoading] = useState<boolean>(isFirebaseConfigured);
  const [isSyncingData, setIsSyncingData] = useState<boolean>(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const [institution, setInstitution] = useState<Institution>(initialInstitution);
  const [departments, setDepartments] = useState<Department[]>(initialDepartments);
  const [programs, setPrograms] = useState<Program[]>(initialPrograms);
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [faculty, setFaculty] = useState<Faculty[]>(initialFaculty);
  const [activities, setActivities] = useState<Activity[]>(initialActivities);
  const [achievements, setAchievements] = useState<Achievement[]>(initialAchievements);
  const [evidence, setEvidence] = useState<Evidence[]>(initialEvidence);
  const [documents, setDocuments] = useState<DocumentRecord[]>(initialDocuments);
  const [verificationRequests, setVerificationRequests] = useState<VerificationRequest[]>(
    initialVerificationRequests
  );
  const [approvals, setApprovals] = useState<ApprovalStep[]>(initialApprovals);
  const [events, setEvents] = useState<InstitutionalEvent[]>(initialEvents);
  const [accreditationEvidence, setAccreditationEvidence] = useState<AccreditationEvidenceRecord[]>(
    initialAccreditationEvidence
  );
  const [criteriaMetrics, setCriteriaMetrics] = useState<CriterionMetric[]>(initialCriteriaMetrics);
  const [complianceItems, setComplianceItems] = useState<ComplianceItem[]>(initialComplianceItems);
  const [aiInsights, setAIInsights] = useState<AIInsight[]>(initialAIInsights);
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(initialAuditLogs);
  const [reports, setReports] = useState<ReportConfig[]>([]);

  // Firebase Auth Session Listener
  useEffect(() => {
    if (!isFirebaseConfigured || !auth || !db) {
      setAuthLoading(false);
      return;
    }

    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setCurrentUser(null);
        localStorage.removeItem('ai_iip_user');
        setAuthLoading(false);
        return;
      }

      try {
        const ref = doc(db!, COLLECTIONS.USERS, fbUser.uid);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          const profile = { ...(snap.data() as User), id: fbUser.uid, uid: fbUser.uid };
          setCurrentUser(profile);
        } else {
          const newProfile: User = {
            id: fbUser.uid,
            uid: fbUser.uid,
            name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Institutional User',
            email: fbUser.email || '',
            role: 'student',
            avatar:
              fbUser.photoURL ||
              'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
            status: 'Active',
            createdAt: new Date().toISOString(),
          };
          await setDoc(ref, newProfile);
          setCurrentUser(newProfile);
        }
      } catch (err) {
        console.error('Failed to resolve user profile:', err);
      } finally {
        setAuthLoading(false);
      }
    });

    return () => unsub();
  }, []);

  // LocalStorage sync on mount when Firebase is not configured
  useEffect(() => {
    if (isFirebaseConfigured) return;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.departments) setDepartments(parsed.departments);
        if (parsed.students) setStudents(parsed.students);
        if (parsed.faculty) setFaculty(parsed.faculty);
        if (parsed.activities) setActivities(parsed.activities);
        if (parsed.achievements) setAchievements(parsed.achievements);
        if (parsed.evidence) setEvidence(parsed.evidence);
        if (parsed.documents) setDocuments(parsed.documents);
        if (parsed.verificationRequests) setVerificationRequests(parsed.verificationRequests);
        if (parsed.approvals) setApprovals(parsed.approvals);
        if (parsed.events) setEvents(parsed.events);
        if (parsed.accreditationEvidence) setAccreditationEvidence(parsed.accreditationEvidence);
        if (parsed.complianceItems) setComplianceItems(parsed.complianceItems);
        if (parsed.notifications) setNotifications(parsed.notifications);
        if (parsed.auditLogs) setAuditLogs(parsed.auditLogs);
        if (parsed.reports) setReports(parsed.reports);
      }
    } catch (e) {
      console.warn('Failed to load local storage state:', e);
    }
  }, []);

  // Save changes to localStorage when offline/local mode is active
  useEffect(() => {
    if (isFirebaseConfigured) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          departments,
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
          complianceItems,
          notifications,
          auditLogs,
          reports,
        })
      );
    } catch (e) {
      console.warn('Failed to save to local storage:', e);
    }
  }, [
    departments,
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
    complianceItems,
    notifications,
    auditLogs,
    reports,
  ]);

  // Real-time Firestore synchronization when Firebase is configured & user is authenticated
  useEffect(() => {
    if (!isFirebaseConfigured || !currentUser) return;

    let active = true;
    setIsSyncingData(true);
    setSyncError(null);

    const bootstrapAndSubscribe = async () => {
      try {
        await Promise.all([
          seedCollectionIfEmpty(COLLECTIONS.INSTITUTION, [initialInstitution]),
          seedCollectionIfEmpty(COLLECTIONS.DEPARTMENTS, initialDepartments),
          seedCollectionIfEmpty(COLLECTIONS.PROGRAMS, initialPrograms),
          seedCollectionIfEmpty(COLLECTIONS.STUDENTS, initialStudents),
          seedCollectionIfEmpty(COLLECTIONS.FACULTY, initialFaculty),
          seedCollectionIfEmpty(COLLECTIONS.ACTIVITIES, initialActivities),
          seedCollectionIfEmpty(COLLECTIONS.ACHIEVEMENTS, initialAchievements),
          seedCollectionIfEmpty(COLLECTIONS.EVIDENCE, initialEvidence),
          seedCollectionIfEmpty(COLLECTIONS.DOCUMENTS, initialDocuments),
          seedCollectionIfEmpty(COLLECTIONS.VERIFICATION_REQUESTS, initialVerificationRequests),
          seedCollectionIfEmpty(COLLECTIONS.APPROVALS, initialApprovals),
          seedCollectionIfEmpty(COLLECTIONS.EVENTS, initialEvents),
          seedCollectionIfEmpty(COLLECTIONS.ACCREDITATION_EVIDENCE, initialAccreditationEvidence),
          seedCollectionIfEmpty(COLLECTIONS.CRITERIA_METRICS, initialCriteriaMetrics),
          seedCollectionIfEmpty(COLLECTIONS.COMPLIANCE_ITEMS, initialComplianceItems),
          seedCollectionIfEmpty(COLLECTIONS.NOTIFICATIONS, initialNotifications),
          seedCollectionIfEmpty(COLLECTIONS.AUDIT_LOGS, initialAuditLogs),
        ]);
      } catch (err: any) {
        if (active) {
          setSyncError(err?.message || 'Unable to synchronize Firestore collections.');
        }
      } finally {
        if (active) setIsSyncingData(false);
      }
    };

    bootstrapAndSubscribe();

    const unsubs = [
      subscribeToCollection<Department>(COLLECTIONS.DEPARTMENTS, (items) => items.length && setDepartments(items)),
      subscribeToCollection<Program>(COLLECTIONS.PROGRAMS, (items) => items.length && setPrograms(items)),
      subscribeToCollection<Student>(COLLECTIONS.STUDENTS, setStudents),
      subscribeToCollection<Faculty>(COLLECTIONS.FACULTY, setFaculty),
      subscribeToCollection<Activity>(COLLECTIONS.ACTIVITIES, setActivities),
      subscribeToCollection<Achievement>(COLLECTIONS.ACHIEVEMENTS, setAchievements),
      subscribeToCollection<Evidence>(COLLECTIONS.EVIDENCE, setEvidence),
      subscribeToCollection<DocumentRecord>(COLLECTIONS.DOCUMENTS, setDocuments),
      subscribeToCollection<VerificationRequest>(COLLECTIONS.VERIFICATION_REQUESTS, setVerificationRequests),
      subscribeToCollection<ApprovalStep>(COLLECTIONS.APPROVALS, setApprovals),
      subscribeToCollection<InstitutionalEvent>(COLLECTIONS.EVENTS, setEvents),
      subscribeToCollection<AccreditationEvidenceRecord>(
        COLLECTIONS.ACCREDITATION_EVIDENCE,
        setAccreditationEvidence
      ),
      subscribeToCollection<CriterionMetric>(COLLECTIONS.CRITERIA_METRICS, (items) => items.length && setCriteriaMetrics(items)),
      subscribeToCollection<ComplianceItem>(COLLECTIONS.COMPLIANCE_ITEMS, setComplianceItems),
      subscribeToCollection<NotificationItem>(COLLECTIONS.NOTIFICATIONS, setNotifications),
      subscribeToCollection<AuditLog>(COLLECTIONS.AUDIT_LOGS, setAuditLogs),
      subscribeToCollection<ReportConfig>(COLLECTIONS.REPORTS, setReports),
    ];

    return () => {
      active = false;
      unsubs.forEach((u) => u());
    };
  }, [currentUser?.id]);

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

  const persistWrite = useCallback(
    <T extends { id: string }>(col: (typeof COLLECTIONS)[keyof typeof COLLECTIONS], item: T) => {
      if (isFirebaseConfigured) {
        upsertDocument(col, item).catch((err) => {
          console.error(`Firestore write failed (${col}):`, err);
        });
      }
    },
    []
  );

  const persistDelete = useCallback(
    (col: (typeof COLLECTIONS)[keyof typeof COLLECTIONS], id: string) => {
      if (isFirebaseConfigured) {
        removeDocument(col, id).catch((err) => {
          console.error(`Firestore delete failed (${col}):`, err);
        });
      }
    },
    []
  );

  const logAudit = useCallback(
    (action: string, module: string, details: string, actor?: User | null) => {
      const actingUser = actor ?? currentUser;
      const newLog: AuditLog = {
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        userId: actingUser?.id || 'anon',
        userName: actingUser?.name || 'Anonymous User',
        userRole: actingUser?.role || 'faculty',
        action,
        module,
        details,
        timestamp: new Date().toISOString(),
      };
      setAuditLogs((prev) => [newLog, ...prev]);
      persistWrite(COLLECTIONS.AUDIT_LOGS, newLog);
    },
    [currentUser, persistWrite]
  );

  const switchRole = (role: UserRole) => {
    if (isFirebaseConfigured) return;
    const matchedUser = demoUsers.find((u) => u.role === role) || {
      id: `custom-${role}`,
      name: `Demo ${role.replace('_', ' ').toUpperCase()}`,
      email: `${role}@nova.edu.in`,
      role,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      designation: role.replace('_', ' ').toUpperCase(),
    };
    setCurrentUser(matchedUser);
    localStorage.setItem('ai_iip_user', JSON.stringify(matchedUser));
    logAudit('SWITCH_ROLE', 'Authentication', `Switched active demo session to role: ${role}`, matchedUser);
  };

  const login = (email: string) => {
    const user = demoUsers.find((u) => u.email.toLowerCase() === email.toLowerCase()) || demoUsers[0];
    setCurrentUser(user);
    localStorage.setItem('ai_iip_user', JSON.stringify(user));
    logAudit('USER_LOGIN', 'Authentication', `User ${user.name} logged into session.`, user);
    return true;
  };

  const loginWithCredentials = async (email: string, password: string): Promise<User> => {
    const user = await authenticateWithEmail(email, password);
    setCurrentUser(user);
    if (!isFirebaseConfigured) {
      localStorage.setItem('ai_iip_user', JSON.stringify(user));
    }
    logAudit('USER_LOGIN', 'Authentication', `User ${user.name} (${user.role}) signed in.`, user);
    return user;
  };

  const registerUser = async (input: RegisterInput): Promise<User> => {
    const user = await registerUserAccount(input);
    setCurrentUser(user);
    if (!isFirebaseConfigured) {
      localStorage.setItem('ai_iip_user', JSON.stringify(user));
    }
    logAudit('USER_REGISTER', 'Authentication', `Registered new ${user.role} account for ${user.name}.`, user);
    return user;
  };

  const logout = async () => {
    if (currentUser) {
      logAudit('USER_LOGOUT', 'Authentication', `User ${currentUser.name} signed out.`);
    }
    await logoutSession();
    setCurrentUser(null);
    localStorage.removeItem('ai_iip_user');
  };

  // Student CRUD
  const addStudent = (studentData: Omit<Student, 'id'>) => {
    const newStudent: Student = {
      ...studentData,
      id: `std-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setStudents((prev) => [newStudent, ...prev]);
    persistWrite(COLLECTIONS.STUDENTS, newStudent);
    logAudit('CREATE_STUDENT', 'Student Records', `Created student record for ${newStudent.name} (${newStudent.registerNumber})`);
  };

  const updateStudent = (updated: Student) => {
    const next = { ...updated, updatedAt: new Date().toISOString() };
    setStudents((prev) => prev.map((s) => (s.id === next.id ? next : s)));
    persistWrite(COLLECTIONS.STUDENTS, next);
    logAudit('UPDATE_STUDENT', 'Student Records', `Updated student details for ${next.name}`);
  };

  const deleteStudent = (id: string) => {
    const target = students.find((s) => s.id === id);
    setStudents((prev) => prev.filter((s) => s.id !== id));
    persistDelete(COLLECTIONS.STUDENTS, id);
    logAudit('DELETE_STUDENT', 'Student Records', `Deleted student record: ${target?.name || id}`);
  };

  // Faculty CRUD
  const addFaculty = (facultyData: Omit<Faculty, 'id'>) => {
    const newFac: Faculty = { ...facultyData, id: `fac-${Date.now()}` };
    setFaculty((prev) => [newFac, ...prev]);
    persistWrite(COLLECTIONS.FACULTY, newFac);
    logAudit('CREATE_FACULTY', 'Faculty Records', `Added faculty record for ${newFac.name} (${newFac.employeeId})`);
  };

  const updateFaculty = (updated: Faculty) => {
    setFaculty((prev) => prev.map((f) => (f.id === updated.id ? updated : f)));
    persistWrite(COLLECTIONS.FACULTY, updated);
    logAudit('UPDATE_FACULTY', 'Faculty Records', `Updated faculty profile for ${updated.name}`);
  };

  const deleteFaculty = (id: string) => {
    const target = faculty.find((f) => f.id === id);
    setFaculty((prev) => prev.filter((f) => f.id !== id));
    persistDelete(COLLECTIONS.FACULTY, id);
    logAudit('DELETE_FACULTY', 'Faculty Records', `Removed faculty member: ${target?.name || id}`);
  };

  // Department CRUD
  const addDepartment = (deptData: Omit<Department, 'id'>) => {
    const newDept: Department = { ...deptData, id: `dept-${Date.now()}` };
    setDepartments((prev) => [newDept, ...prev]);
    persistWrite(COLLECTIONS.DEPARTMENTS, newDept);
    logAudit('CREATE_DEPARTMENT', 'Departments', `Created department ${newDept.name} (${newDept.code})`);
  };

  const updateDepartment = (updated: Department) => {
    setDepartments((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
    persistWrite(COLLECTIONS.DEPARTMENTS, updated);
    logAudit('UPDATE_DEPARTMENT', 'Departments', `Updated department ${updated.name} (HOD: ${updated.hodName})`);
  };

  const deleteDepartment = (id: string) => {
    const target = departments.find((d) => d.id === id);
    setDepartments((prev) => prev.filter((d) => d.id !== id));
    persistDelete(COLLECTIONS.DEPARTMENTS, id);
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
    persistWrite(COLLECTIONS.ACTIVITIES, newAct);

    const newReq: VerificationRequest = {
      id: `vreq-${Date.now()}`,
      targetId: newAct.id,
      targetType: 'activity',
      title: newAct.title,
      category: newAct.category,
      departmentId: newAct.departmentId,
      departmentName: newAct.departmentName,
      submittedBy: newAct.submittedBy || 'usr-1',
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
    persistWrite(COLLECTIONS.VERIFICATION_REQUESTS, newReq);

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
    persistWrite(COLLECTIONS.NOTIFICATIONS, newNotif);

    logAudit('CREATE_ACTIVITY', 'Activity Workspace', `Created activity: "${newAct.title}" in ${newAct.departmentName}`);
  };

  const updateActivity = (updated: Activity) => {
    const next = { ...updated, updatedAt: new Date().toISOString() };
    setActivities((prev) => prev.map((a) => (a.id === next.id ? next : a)));
    persistWrite(COLLECTIONS.ACTIVITIES, next);
    logAudit('UPDATE_ACTIVITY', 'Activity Workspace', `Updated activity details for "${next.title}"`);
  };

  const deleteActivity = (id: string) => {
    const target = activities.find((a) => a.id === id);
    setActivities((prev) => prev.filter((a) => a.id !== id));
    persistDelete(COLLECTIONS.ACTIVITIES, id);
    logAudit('DELETE_ACTIVITY', 'Activity Workspace', `Deleted activity: "${target?.title || id}"`);
  };

  // Achievements
  const addAchievement = (achData: Omit<Achievement, 'id'>) => {
    const newAch: Achievement = { ...achData, id: `ach-${Date.now()}` };
    setAchievements((prev) => [newAch, ...prev]);
    persistWrite(COLLECTIONS.ACHIEVEMENTS, newAch);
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
    persistWrite(COLLECTIONS.EVENTS, newEvt);
    logAudit('CREATE_EVENT', 'Events', `Created institutional event: "${newEvt.title}"`);
  };

  const updateEvent = (updated: InstitutionalEvent) => {
    setEvents((prev) => prev.map((ev) => (ev.id === updated.id ? updated : ev)));
    persistWrite(COLLECTIONS.EVENTS, updated);
    logAudit('UPDATE_EVENT', 'Events', `Updated institutional event: "${updated.title}"`);
  };

  const deleteEvent = (id: string) => {
    const target = events.find((ev) => ev.id === id);
    setEvents((prev) => prev.filter((ev) => ev.id !== id));
    persistDelete(COLLECTIONS.EVENTS, id);
    logAudit('DELETE_EVENT', 'Events', `Deleted event: "${target?.title || id}"`);
  };

  // Documents
  const addDocumentRecord = (docData: Omit<DocumentRecord, 'id' | 'uploadedAt'>): DocumentRecord => {
    const newDoc: DocumentRecord = {
      ...docData,
      id: `doc-${Date.now()}`,
      uploadedAt: new Date().toISOString(),
    };
    setDocuments((prev) => [newDoc, ...prev]);
    persistWrite(COLLECTIONS.DOCUMENTS, newDoc);
    logAudit('UPLOAD_DOCUMENT', 'Institutional Repository', `Stored document: "${newDoc.title}" (${newDoc.fileName})`);
    return newDoc;
  };

  const updateDocumentRecord = (docData: DocumentRecord) => {
    const next = { ...docData, updatedAt: new Date().toISOString() };
    setDocuments((prev) => prev.map((d) => (d.id === next.id ? next : d)));
    persistWrite(COLLECTIONS.DOCUMENTS, next);
  };

  const deleteDocumentRecord = (id: string) => {
    const target = documents.find((d) => d.id === id);
    setDocuments((prev) => prev.filter((d) => d.id !== id));
    persistDelete(COLLECTIONS.DOCUMENTS, id);
    logAudit('DELETE_DOCUMENT', 'Institutional Repository', `Removed document: ${target?.title || id}`);
  };

  // Evidence & Verification
  const uploadEvidence = (evData: Omit<Evidence, 'id' | 'uploadedAt'>) => {
    const newEv: Evidence = {
      ...evData,
      id: `ev-${Date.now()}`,
      uploadedAt: new Date().toISOString(),
    };
    setEvidence((prev) => [newEv, ...prev]);
    persistWrite(COLLECTIONS.EVIDENCE, newEv);

    const reqId = `vreq-ev-${Date.now()}`;
    const newReq: VerificationRequest = {
      id: reqId,
      targetId: newEv.id,
      targetType: 'evidence',
      title: newEv.title,
      category: newEv.category,
      departmentId: newEv.departmentId,
      departmentName: newEv.departmentName,
      submittedBy: newEv.uploadedBy,
      submittedByName: newEv.uploadedByName,
      submittedByRole: currentUser?.role || 'faculty',
      currentStage: 'Faculty Review',
      requiresHodApproval: true,
      status: 'Pending',
      resubmissionCount: 0,
      history: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setVerificationRequests((prev) => [newReq, ...prev]);
    persistWrite(COLLECTIONS.VERIFICATION_REQUESTS, newReq);

    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: 'Evidence Uploaded for Review',
      message: `${newEv.uploadedByName} uploaded "${newEv.title}" requiring verification.`,
      type: 'warning',
      read: false,
      timestamp: 'Just now',
      linkModule: 'Verification',
    };
    setNotifications((prev) => [notif, ...prev]);
    persistWrite(COLLECTIONS.NOTIFICATIONS, notif);

    logAudit('UPLOAD_EVIDENCE', 'Evidence Repository', `Uploaded evidence document: "${newEv.title}" (${newEv.fileName})`);
  };

  const verifyEvidence = (evidenceId: string, status: 'Verified' | 'Rejected', comments: string) => {
    const targetEv = evidence.find((e) => e.id === evidenceId);
    if (targetEv) {
      const updatedEv: Evidence = {
        ...targetEv,
        verificationStatus: status,
        verifiedBy: currentUser?.id || 'verifier',
        verifiedByName: currentUser?.name || 'IQAC Verifier',
        verifiedAt: new Date().toISOString(),
        comments,
      };
      setEvidence((prev) => prev.map((e) => (e.id === evidenceId ? updatedEv : e)));
      persistWrite(COLLECTIONS.EVIDENCE, updatedEv);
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
    persistWrite(COLLECTIONS.NOTIFICATIONS, notif);

    logAudit('VERIFY_EVIDENCE', 'Evidence Verification', `Evidence "${targetEv?.title}" set to ${status}. Notes: ${comments}`);
  };

  const deleteEvidence = (id: string) => {
    const target = evidence.find((e) => e.id === id);
    setEvidence((prev) => prev.filter((e) => e.id !== id));
    persistDelete(COLLECTIONS.EVIDENCE, id);
    logAudit('DELETE_EVIDENCE', 'Evidence Repository', `Deleted evidence document: ${target?.title || id}`);
  };

  // Multi-Stage Approval Workflow
  const approveWorkflowStep = (requestId: string, comments: string) => {
    const targetReq = verificationRequests.find((r) => r.id === requestId);
    if (!targetReq) return;
    if (!canRoleReviewStage(currentUser?.role, targetReq.currentStage)) {
      throw new Error(`Role "${currentUser?.role}" is not authorized to approve "${targetReq.currentStage}".`);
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
    persistWrite(COLLECTIONS.APPROVALS, step);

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
    persistWrite(COLLECTIONS.VERIFICATION_REQUESTS, updatedReq);

    if (targetReq.targetType === 'evidence') {
      const targetEv = evidence.find((e) => e.id === targetReq.targetId);
      if (targetEv) {
        const nextEv: Evidence = {
          ...targetEv,
          verificationStatus: isFinal ? 'Verified' : 'Under Review',
          verifiedBy: isFinal ? currentUser?.id : targetEv.verifiedBy,
          verifiedByName: isFinal ? currentUser?.name : targetEv.verifiedByName,
          verifiedAt: isFinal ? new Date().toISOString() : targetEv.verifiedAt,
          comments: step.comments,
        };
        setEvidence((prev) => prev.map((e) => (e.id === targetEv.id ? nextEv : e)));
        persistWrite(COLLECTIONS.EVIDENCE, nextEv);
      }
    }

    if (targetReq.targetType === 'activity') {
      const targetAct = activities.find((a) => a.id === targetReq.targetId);
      if (targetAct) {
        const nextActStatus: Activity['status'] = isFinal
          ? 'Verified'
          : targetReq.currentStage === 'Faculty Review'
            ? 'Faculty Reviewed'
            : targetReq.currentStage === 'Coordinator Approval'
              ? 'Coordinator Approved'
              : 'HOD Approved';
        const nextAct: Activity = { ...targetAct, status: nextActStatus, updatedAt: new Date().toISOString() };
        setActivities((prev) => prev.map((a) => (a.id === targetAct.id ? nextAct : a)));
        persistWrite(COLLECTIONS.ACTIVITIES, nextAct);
      }
    }

    if (targetReq.documentId) {
      const targetDoc = documents.find((d) => d.id === targetReq.documentId);
      if (targetDoc) {
        const nextDoc: DocumentRecord = {
          ...targetDoc,
          verificationStatus: isFinal ? 'Verified' : 'Under Review',
          updatedAt: new Date().toISOString(),
        };
        setDocuments((prev) => prev.map((d) => (d.id === targetDoc.id ? nextDoc : d)));
        persistWrite(COLLECTIONS.DOCUMENTS, nextDoc);
      }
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
    persistWrite(COLLECTIONS.NOTIFICATIONS, notif);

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
      throw new Error(`Role "${currentUser?.role}" is not authorized to reject at "${targetReq.currentStage}".`);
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
    persistWrite(COLLECTIONS.APPROVALS, step);

    const updatedReq: VerificationRequest = {
      ...targetReq,
      status: 'Rejected',
      rejectionReason: rejectionReason.trim(),
      history: [...targetReq.history, step],
      updatedAt: new Date().toISOString(),
    };
    setVerificationRequests((prev) => prev.map((r) => (r.id === requestId ? updatedReq : r)));
    persistWrite(COLLECTIONS.VERIFICATION_REQUESTS, updatedReq);

    if (targetReq.targetType === 'evidence') {
      const targetEv = evidence.find((e) => e.id === targetReq.targetId);
      if (targetEv) {
        const nextEv: Evidence = {
          ...targetEv,
          verificationStatus: 'Rejected',
          comments: rejectionReason.trim(),
        };
        setEvidence((prev) => prev.map((e) => (e.id === targetEv.id ? nextEv : e)));
        persistWrite(COLLECTIONS.EVIDENCE, nextEv);
      }
    }

    if (targetReq.targetType === 'activity') {
      const targetAct = activities.find((a) => a.id === targetReq.targetId);
      if (targetAct) {
        const nextAct: Activity = {
          ...targetAct,
          status: 'Rejected',
          rejectionReason: rejectionReason.trim(),
          updatedAt: new Date().toISOString(),
        };
        setActivities((prev) => prev.map((a) => (a.id === targetAct.id ? nextAct : a)));
        persistWrite(COLLECTIONS.ACTIVITIES, nextAct);
      }
    }

    if (targetReq.documentId) {
      const targetDoc = documents.find((d) => d.id === targetReq.documentId);
      if (targetDoc) {
        const nextDoc: DocumentRecord = {
          ...targetDoc,
          verificationStatus: 'Rejected',
          updatedAt: new Date().toISOString(),
        };
        setDocuments((prev) => prev.map((d) => (d.id === targetDoc.id ? nextDoc : d)));
        persistWrite(COLLECTIONS.DOCUMENTS, nextDoc);
      }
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
    persistWrite(COLLECTIONS.NOTIFICATIONS, notif);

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
      comments: notes.trim() || 'Resubmitted with updated details/supporting evidence.',
      timestamp: new Date().toISOString(),
    };

    setApprovals((prev) => [step, ...prev]);
    persistWrite(COLLECTIONS.APPROVALS, step);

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
    persistWrite(COLLECTIONS.VERIFICATION_REQUESTS, updatedReq);

    if (targetReq.targetType === 'evidence') {
      const targetEv = evidence.find((e) => e.id === targetReq.targetId);
      if (targetEv) {
        const nextEv: Evidence = {
          ...targetEv,
          verificationStatus: 'Pending',
          comments: step.comments,
        };
        setEvidence((prev) => prev.map((e) => (e.id === targetEv.id ? nextEv : e)));
        persistWrite(COLLECTIONS.EVIDENCE, nextEv);
      }
    }

    if (targetReq.targetType === 'activity') {
      const targetAct = activities.find((a) => a.id === targetReq.targetId);
      if (targetAct) {
        const nextAct: Activity = {
          ...targetAct,
          status: 'Resubmitted',
          rejectionReason: undefined,
          updatedAt: new Date().toISOString(),
        };
        setActivities((prev) => prev.map((a) => (a.id === targetAct.id ? nextAct : a)));
        persistWrite(COLLECTIONS.ACTIVITIES, nextAct);
      }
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
      persistWrite(COLLECTIONS.COMPLIANCE_ITEMS, updated);
    }
    logAudit('UPDATE_COMPLIANCE', 'Compliance Center', `Compliance requirement "${item?.requirement}" set to ${status}`);
  };

  const addComplianceItem = (itemData: Omit<ComplianceItem, 'id'>) => {
    const newItem: ComplianceItem = { ...itemData, id: `comp-${Date.now()}` };
    setComplianceItems((prev) => [newItem, ...prev]);
    persistWrite(COLLECTIONS.COMPLIANCE_ITEMS, newItem);
    logAudit('ADD_COMPLIANCE', 'Compliance Center', `Added compliance item: "${newItem.requirement}"`);
  };

  const mapAccreditationEvidence = (record: Omit<AccreditationEvidenceRecord, 'id' | 'mappedAt'>) => {
    const newRec: AccreditationEvidenceRecord = {
      ...record,
      id: `acce-${Date.now()}`,
      mappedAt: new Date().toISOString(),
    };
    setAccreditationEvidence((prev) => [newRec, ...prev]);
    persistWrite(COLLECTIONS.ACCREDITATION_EVIDENCE, newRec);
    logAudit('MAP_ACCREDITATION_EVIDENCE', 'Accreditation', `Mapped "${newRec.title}" to ${newRec.framework} ${newRec.criterionCode}`);
  };

  // Notifications
  const markNotificationRead = (id: string) => {
    const target = notifications.find((n) => n.id === id);
    if (target) {
      const updated = { ...target, read: true };
      setNotifications((prev) => prev.map((n) => (n.id === id ? updated : n)));
      persistWrite(COLLECTIONS.NOTIFICATIONS, updated);
    }
  };

  const clearAllNotifications = () => {
    const ids = notifications.map((n) => n.id);
    setNotifications([]);
    ids.forEach((id) => persistDelete(COLLECTIONS.NOTIFICATIONS, id));
  };

  // Reports
  const generateReport = (configData: Omit<ReportConfig, 'id' | 'generatedAt' | 'generatedBy'>): ReportConfig => {
    const newReport: ReportConfig = {
      ...configData,
      id: `rep-${Date.now()}`,
      generatedBy: currentUser?.name || 'System User',
      generatedAt: new Date().toISOString(),
    };
    setReports((prev) => [newReport, ...prev]);
    persistWrite(COLLECTIONS.REPORTS, newReport);
    logAudit('GENERATE_REPORT', 'Report Generator', `Generated ${newReport.type} report for ${newReport.academicYear}`);
    return newReport;
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setDepartments(initialDepartments);
    setPrograms(initialPrograms);
    setStudents(initialStudents);
    setFaculty(initialFaculty);
    setActivities(initialActivities);
    setAchievements(initialAchievements);
    setEvidence(initialEvidence);
    setDocuments(initialDocuments);
    setVerificationRequests(initialVerificationRequests);
    setApprovals(initialApprovals);
    setEvents(initialEvents);
    setAccreditationEvidence(initialAccreditationEvidence);
    setCriteriaMetrics(initialCriteriaMetrics);
    setComplianceItems(initialComplianceItems);
    setAIInsights(initialAIInsights);
    setNotifications(initialNotifications);
    setAuditLogs(initialAuditLogs);
    setReports([]);
    logAudit('RESET_DEMO_DATA', 'System Preferences', 'Reset dataset to initial institutional seed.');
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        switchRole,
        isAuthenticated: !!currentUser,
        authLoading,
        login,
        loginWithCredentials,
        registerUser,
        logout,
        firebaseEnabled: isFirebaseConfigured,
        isSyncingData,
        syncError,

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

        uploadEvidence,
        verifyEvidence,
        deleteEvidence,

        approveWorkflowStep,
        rejectWorkflowStep,
        resubmitWorkflowRequest,

        addDocumentRecord,
        updateDocumentRecord,
        deleteDocumentRecord,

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
