import React, { createContext, useContext, useState, useEffect } from 'react';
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
  ReportConfig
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
  initialAuditLogs
} from '../data/seedData';
import { generateAutomatedInsights } from '../services/aiService';

interface AppContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  switchRole: (role: UserRole) => void;
  isAuthenticated: boolean;
  login: (email: string) => boolean;
  logout: () => void;

  institution: Institution;
  departments: Department[];
  programs: Program[];
  students: Student[];
  faculty: Faculty[];
  activities: Activity[];
  achievements: Achievement[];
  evidence: Evidence[];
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

  addActivity: (activity: Omit<Activity, 'id' | 'createdAt'>) => void;
  updateActivity: (activity: Activity) => void;
  deleteActivity: (id: string) => void;

  addAchievement: (achievement: Omit<Achievement, 'id'>) => void;

  uploadEvidence: (evidenceData: Omit<Evidence, 'id' | 'uploadedAt'>) => void;
  verifyEvidence: (evidenceId: string, status: 'Verified' | 'Rejected', comments: string) => void;
  deleteEvidence: (id: string) => void;

  updateComplianceStatus: (complianceId: string, status: ComplianceItem['status'], notes?: string) => void;
  addComplianceItem: (item: Omit<ComplianceItem, 'id'>) => void;

  markNotificationRead: (id: string) => void;
  clearAllNotifications: () => void;

  generateReport: (config: Omit<ReportConfig, 'id' | 'generatedAt' | 'generatedBy'>) => ReportConfig;

  resetDemoData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEY = 'ai_iip_app_state_v1';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load state from localStorage or initial seed
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem('ai_iip_user');
    return savedUser ? JSON.parse(savedUser) : demoUsers[0]; // Default Principal
  });

  const [institution, setInstitution] = useState<Institution>(initialInstitution);
  const [departments, setDepartments] = useState<Department[]>(initialDepartments);
  const [programs, setPrograms] = useState<Program[]>(initialPrograms);
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [faculty, setFaculty] = useState<Faculty[]>(initialFaculty);
  const [activities, setActivities] = useState<Activity[]>(initialActivities);
  const [achievements, setAchievements] = useState<Achievement[]>(initialAchievements);
  const [evidence, setEvidence] = useState<Evidence[]>(initialEvidence);
  const [criteriaMetrics, setCriteriaMetrics] = useState<CriterionMetric[]>(initialCriteriaMetrics);
  const [complianceItems, setComplianceItems] = useState<ComplianceItem[]>(initialComplianceItems);
  const [aiInsights, setAIInsights] = useState<AIInsight[]>(initialAIInsights);
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(initialAuditLogs);
  const [reports, setReports] = useState<ReportConfig[]>([]);

  // LocalStorage sync on mount
  useEffect(() => {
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
        if (parsed.complianceItems) setComplianceItems(parsed.complianceItems);
        if (parsed.notifications) setNotifications(parsed.notifications);
        if (parsed.auditLogs) setAuditLogs(parsed.auditLogs);
      }
    } catch (e) {
      console.warn('Failed to load local storage state:', e);
    }
  }, []);

  // Save changes to localStorage
  useEffect(() => {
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
          complianceItems,
          notifications,
          auditLogs
        })
      );
    } catch (e) {
      console.warn('Failed to save to local storage:', e);
    }
  }, [departments, students, faculty, activities, achievements, evidence, complianceItems, notifications, auditLogs]);

  // Recalculate institutional stats dynamically whenever activities, evidence, or compliance change
  useEffect(() => {
    const totalEv = evidence.length || 1;
    const verifiedEv = evidence.filter((e) => e.verificationStatus === 'Verified').length;
    const verificationRate = Math.round((verifiedEv / totalEv) * 100);

    const verifiedActivitiesCount = activities.filter((a) => a.status === 'Verified').length;
    const activityCompletionRate = activities.length > 0 ? Math.round((verifiedActivitiesCount / activities.length) * 100) : 90;

    const completedCompliance = complianceItems.filter((c) => c.status === 'Completed').length;
    const complianceRate = complianceItems.length > 0 ? Math.round((completedCompliance / complianceItems.length) * 100) : 80;

    const evidenceCoverage = Math.min(98, Math.round(80 + (verifiedEv / 10) * 5));

    const overallScore = Math.round(
      evidenceCoverage * 0.35 + verificationRate * 0.25 + activityCompletionRate * 0.25 + complianceRate * 0.15
    );

    setInstitution((prev) => ({
      ...prev,
      readinessScore: overallScore,
      evidenceCoverage,
      activityCompletionRate,
      verificationRate,
      complianceRate
    }));

    // Auto-update AI Insights
    const dynamicInsights = generateAutomatedInsights(activities, evidence, criteriaMetrics, complianceItems);
    if (dynamicInsights.length > 0) {
      setAIInsights((prev) => {
        const combined = [...dynamicInsights, ...prev.filter((p) => !p.id.startsWith('auto-ins'))];
        return combined.slice(0, 8);
      });
    }
  }, [activities, evidence, complianceItems, criteriaMetrics]);

  // Role switching
  const switchRole = (role: UserRole) => {
    const matchedUser = demoUsers.find((u) => u.role === role) || {
      id: `custom-${role}`,
      name: `Demo ${role.toUpperCase()}`,
      email: `${role}@nova.edu.in`,
      role,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      designation: role.replace('_', ' ').toUpperCase()
    };
    setCurrentUser(matchedUser);
    localStorage.setItem('ai_iip_user', JSON.stringify(matchedUser));
    logAudit('SWITCH_ROLE', 'Authentication', `Switched active demo session to role: ${role}`);
  };

  const login = (email: string) => {
    const user = demoUsers.find((u) => u.email.toLowerCase() === email.toLowerCase()) || demoUsers[0];
    setCurrentUser(user);
    localStorage.setItem('ai_iip_user', JSON.stringify(user));
    logAudit('USER_LOGIN', 'Authentication', `User ${user.name} logged into session.`);
    return true;
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('ai_iip_user');
  };

  const logAudit = (action: string, module: string, details: string) => {
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      userId: currentUser?.id || 'anon',
      userName: currentUser?.name || 'Anonymous User',
      userRole: currentUser?.role || 'faculty',
      action,
      module,
      details,
      timestamp: new Date().toISOString()
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  // Student Actions
  const addStudent = (studentData: Omit<Student, 'id'>) => {
    const newStudent: Student = {
      ...studentData,
      id: `std-${Date.now()}`
    };
    setStudents((prev) => [newStudent, ...prev]);
    logAudit('CREATE_STUDENT', 'Student Records', `Created student record for ${newStudent.name} (${newStudent.registerNumber})`);
  };

  const updateStudent = (updated: Student) => {
    setStudents((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    logAudit('UPDATE_STUDENT', 'Student Records', `Updated student details for ${updated.name}`);
  };

  const deleteStudent = (id: string) => {
    const target = students.find((s) => s.id === id);
    setStudents((prev) => prev.filter((s) => s.id !== id));
    logAudit('DELETE_STUDENT', 'Student Records', `Deleted student record: ${target?.name || id}`);
  };

  // Faculty Actions
  const addFaculty = (facultyData: Omit<Faculty, 'id'>) => {
    const newFac: Faculty = {
      ...facultyData,
      id: `fac-${Date.now()}`
    };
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

  // Activity Actions
  const addActivity = (actData: Omit<Activity, 'id' | 'createdAt'>) => {
    const newAct: Activity = {
      ...actData,
      id: `act-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    setActivities((prev) => [newAct, ...prev]);

    // Add notification
    const newNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: 'New Activity Submitted',
      message: `${newAct.title} submitted by ${newAct.coordinatorName} (${newAct.departmentName}).`,
      type: 'info',
      read: false,
      timestamp: 'Just now',
      linkModule: 'Activities'
    };
    setNotifications((prev) => [newNotif, ...prev]);

    logAudit('CREATE_ACTIVITY', 'Activity Workspace', `Created activity: "${newAct.title}" in ${newAct.departmentName}`);
  };

  const updateActivity = (updated: Activity) => {
    setActivities((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
    logAudit('UPDATE_ACTIVITY', 'Activity Workspace', `Updated activity details for "${updated.title}"`);
  };

  const deleteActivity = (id: string) => {
    const target = activities.find((a) => a.id === id);
    setActivities((prev) => prev.filter((a) => a.id !== id));
    logAudit('DELETE_ACTIVITY', 'Activity Workspace', `Deleted activity: "${target?.title || id}"`);
  };

  // Achievement Actions
  const addAchievement = (achData: Omit<Achievement, 'id'>) => {
    const newAch: Achievement = {
      ...achData,
      id: `ach-${Date.now()}`
    };
    setAchievements((prev) => [newAch, ...prev]);
    logAudit('CREATE_ACHIEVEMENT', 'Achievements', `Added achievement: "${newAch.title}" for ${newAch.entityName}`);
  };

  // Evidence & Verification
  const uploadEvidence = (evData: Omit<Evidence, 'id' | 'uploadedAt'>) => {
    const newEv: Evidence = {
      ...evData,
      id: `ev-${Date.now()}`,
      uploadedAt: new Date().toISOString()
    };
    setEvidence((prev) => [newEv, ...prev]);

    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: 'Evidence Uploaded for Review',
      message: `${newEv.uploadedByName} uploaded "${newEv.title}" requiring verification.`,
      type: 'warning',
      read: false,
      timestamp: 'Just now',
      linkModule: 'Verification'
    };
    setNotifications((prev) => [notif, ...prev]);

    logAudit('UPLOAD_EVIDENCE', 'Evidence Repository', `Uploaded evidence document: "${newEv.title}" (${newEv.fileName})`);
  };

  const verifyEvidence = (evidenceId: string, status: 'Verified' | 'Rejected', comments: string) => {
    setEvidence((prev) =>
      prev.map((e) => {
        if (e.id === evidenceId) {
          return {
            ...e,
            verificationStatus: status,
            verifiedBy: currentUser?.id || 'verifier',
            verifiedByName: currentUser?.name || 'IQAC Verifier',
            verifiedAt: new Date().toISOString(),
            comments
          };
        }
        return e;
      })
    );

    const targetEv = evidence.find((e) => e.id === evidenceId);

    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: `Evidence ${status}`,
      message: `"${targetEv?.title || 'Evidence'}" has been marked as ${status} by ${currentUser?.name}.`,
      type: status === 'Verified' ? 'success' : 'alert',
      read: false,
      timestamp: 'Just now',
      linkModule: 'Evidence Repository'
    };
    setNotifications((prev) => [notif, ...prev]);

    logAudit('VERIFY_EVIDENCE', 'Evidence Verification', `Evidence "${targetEv?.title}" set to ${status}. Notes: ${comments}`);
  };

  const deleteEvidence = (id: string) => {
    const target = evidence.find((e) => e.id === id);
    setEvidence((prev) => prev.filter((e) => e.id !== id));
    logAudit('DELETE_EVIDENCE', 'Evidence Repository', `Deleted evidence document: ${target?.title || id}`);
  };

  // Compliance
  const updateComplianceStatus = (id: string, status: ComplianceItem['status'], notes?: string) => {
    setComplianceItems((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          return {
            ...c,
            status,
            notes: notes || c.notes
          };
        }
        return c;
      })
    );
    const item = complianceItems.find((c) => c.id === id);
    logAudit('UPDATE_COMPLIANCE', 'Compliance Center', `Compliance requirement "${item?.requirement}" set to ${status}`);
  };

  const addComplianceItem = (itemData: Omit<ComplianceItem, 'id'>) => {
    const newItem: ComplianceItem = {
      ...itemData,
      id: `comp-${Date.now()}`
    };
    setComplianceItems((prev) => [newItem, ...prev]);
    logAudit('ADD_COMPLIANCE', 'Compliance Center', `Added compliance item: "${newItem.requirement}"`);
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
      generatedBy: currentUser?.name || 'System User',
      generatedAt: new Date().toISOString()
    };
    setReports((prev) => [newReport, ...prev]);
    logAudit('GENERATE_REPORT', 'Report Generator', `Generated ${newReport.type} report for ${newReport.academicYear}`);
    return newReport;
  };

  // Reset Demo State
  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setDepartments(initialDepartments);
    setPrograms(initialPrograms);
    setStudents(initialStudents);
    setFaculty(initialFaculty);
    setActivities(initialActivities);
    setAchievements(initialAchievements);
    setEvidence(initialEvidence);
    setCriteriaMetrics(initialCriteriaMetrics);
    setComplianceItems(initialComplianceItems);
    setAIInsights(initialAIInsights);
    setNotifications(initialNotifications);
    setAuditLogs(initialAuditLogs);
    setReports([]);
    logAudit('RESET_DEMO_DATA', 'System Preferences', 'Reset database to original Nova Institute of Technology demo dataset.');
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        switchRole,
        isAuthenticated: !!currentUser,
        login,
        logout,

        institution,
        departments,
        programs,
        students,
        faculty,
        activities,
        achievements,
        evidence,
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

        addActivity,
        updateActivity,
        deleteActivity,

        addAchievement,

        uploadEvidence,
        verifyEvidence,
        deleteEvidence,

        updateComplianceStatus,
        addComplianceItem,

        markNotificationRead,
        clearAllNotifications,

        generateReport,

        resetDemoData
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
