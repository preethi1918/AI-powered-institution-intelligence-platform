export type UserRole =
  | 'super_admin'
  | 'principal'
  | 'admin'
  | 'registrar'
  | 'iqac_coordinator'
  | 'hod'
  | 'faculty'
  | 'accreditation_officer'
  | 'student';

export interface User {
  id: string;
  uid?: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  departmentId?: string;
  departmentName?: string;
  designation?: string;
  phone?: string;
  registerNumber?: string;
  employeeId?: string;
  status?: 'Active' | 'Inactive';
  createdAt?: string;
  updatedAt?: string;
}

export interface Institution {
  id: string;
  name: string;
  code: string;
  type: string;
  location: string;
  academicYear: string;
  accreditationStatus: string;
  readinessScore: number;
  evidenceCoverage: number;
  activityCompletionRate: number;
  verificationRate: number;
  complianceRate: number;
  createdAt: string;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  hodName: string;
  hodId: string;
  facultyCount: number;
  studentCount: number;
  activityCount: number;
  evidenceCompletionRate: number;
  performanceScore: number;
}

export interface Program {
  id: string;
  name: string;
  code: string;
  degree: 'B.Tech' | 'M.Tech' | 'MBA' | 'Ph.D' | 'B.Sc' | 'M.Sc';
  departmentId: string;
  departmentName: string;
  duration: string;
  intake: number;
  academicYear: string;
}

export interface Student {
  id: string;
  name: string;
  registerNumber: string;
  departmentId: string;
  departmentName: string;
  programId: string;
  programName: string;
  academicYear: string;
  semester?: number;
  cgpa?: number;
  batch?: string;
  mentorName?: string;
  email: string;
  phone: string;
  activityCount: number;
  achievementCount: number;
  status: 'Active' | 'Graduated' | 'On Leave';
  avatar?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Faculty {
  id: string;
  name: string;
  employeeId: string;
  departmentId: string;
  departmentName: string;
  designation: string;
  specialization: string;
  email: string;
  phone: string;
  activityCount: number;
  publicationsCount: number;
  patentsCount: number;
  status: 'Active' | 'On Leave';
  avatar?: string;
}

export type ActivityCategory =
  | 'Certification'
  | 'Internship'
  | 'Hackathon'
  | 'Workshop'
  | 'Project'
  | 'Publication'
  | 'Competition'
  | 'Award'
  | 'Sports'
  | 'Cultural'
  | 'Academic'
  | 'Co-curricular'
  | 'Extra-curricular'
  | 'Research'
  | 'Innovation'
  | 'Entrepreneurship'
  | 'Extension'
  | 'Community service'
  | 'Placement';

export type ActivityStatus =
  | 'Draft'
  | 'Submitted'
  | 'Under Review'
  | 'Faculty Reviewed'
  | 'Coordinator Approved'
  | 'HOD Approved'
  | 'Verified'
  | 'Rejected'
  | 'Resubmitted';

export interface Activity {
  id: string;
  title: string;
  category: ActivityCategory;
  description: string;
  departmentId: string;
  departmentName: string;
  coordinatorId: string;
  coordinatorName: string;
  submittedBy?: string;
  submittedByName?: string;
  submittedByRole?: UserRole;
  studentId?: string;
  studentName?: string;
  registerNumber?: string;
  organizer?: string;
  level?: AchievementLevel;
  date: string;
  venue: string;
  participantsCount: number;
  status: ActivityStatus;
  requiresHodApproval?: boolean;
  rejectionReason?: string;
  evidenceRequired: boolean;
  evidenceId?: string;
  documentId?: string;
  objectives: string;
  outcomes: string;
  academicYear: string;
  createdAt: string;
  updatedAt?: string;
}

export type AchievementLevel = 'National' | 'International' | 'State' | 'Institutional' | 'District';

export interface Achievement {
  id: string;
  title: string;
  type: 'Student' | 'Faculty' | 'Research' | 'Publication' | 'Patent' | 'Award' | 'Competition' | 'Certification';
  entityName: string;
  entityRole: 'Student' | 'Faculty';
  departmentId: string;
  departmentName: string;
  date: string;
  description: string;
  awarder: string;
  level: AchievementLevel;
  evidenceUrl?: string;
  evidenceId?: string;
}

export type EvidenceStatus = 'Pending' | 'Under Review' | 'Verified' | 'Rejected';

export interface Evidence {
  id: string;
  title: string;
  activityId?: string;
  activityTitle?: string;
  category: string;
  fileUrl: string;
  fileName: string;
  fileSize: string;
  fileType: string;
  uploadedBy: string;
  uploadedByName: string;
  uploadedByRole: string;
  departmentId: string;
  departmentName: string;
  verificationStatus: EvidenceStatus;
  verifiedBy?: string;
  verifiedByName?: string;
  verifiedAt?: string;
  uploadedAt: string;
  comments?: string;
  accreditationFrameworks: string[];
}

export interface VerificationRecord {
  id: string;
  evidenceId: string;
  reviewerId: string;
  reviewerName: string;
  status: EvidenceStatus;
  comments: string;
  verifiedAt: string;
}

export type AccreditationFramework = 'NAAC' | 'NBA' | 'NIRF' | 'AISHE' | 'AICTE' | 'UGC' | 'NEP 2020';

export interface CriterionMetric {
  id: string;
  framework: AccreditationFramework;
  criterionCode: string; // e.g., "1.1.1", "2.3.1"
  criterionTitle: string;
  targetScore: number;
  currentScore: number;
  requiredEvidenceCount: number;
  availableEvidenceCount: number;
  verifiedEvidenceCount: number;
  status: 'On Track' | 'Needs Attention' | 'At Risk' | 'Completed';
  lastUpdated: string;
  description: string;
}

export type ComplianceRisk = 'Low' | 'Medium' | 'High' | 'Critical';
export type ComplianceStatus = 'Completed' | 'In Progress' | 'Pending' | 'At Risk';

export interface ComplianceItem {
  id: string;
  requirement: string;
  framework: AccreditationFramework | 'Regulatory' | 'Safety' | 'Academic Governance';
  ownerName: string;
  ownerRole: string;
  dueDate: string;
  status: ComplianceStatus;
  riskLevel: ComplianceRisk;
  evidenceId?: string;
  evidenceTitle?: string;
  notes: string;
}

export type InsightSeverity = 'low' | 'medium' | 'high' | 'critical';

export interface AIInsight {
  id: string;
  severity: InsightSeverity;
  category: 'Accreditation' | 'Evidence Gap' | 'Compliance' | 'Activity Anomaly' | 'Performance';
  title: string;
  explanation: string;
  recommendedAction: string;
  date: string;
  impactedDepartment?: string;
  framework?: AccreditationFramework;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  category?: 'general' | 'naac' | 'nba' | 'nirf' | 'compliance' | 'verification';
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  module: string;
  details: string;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'alert';
  read: boolean;
  timestamp: string;
  linkModule?: string;
}

export interface ReportConfig {
  id: string;
  title: string;
  type: 'Institutional Summary' | 'Activity Report' | 'Department Report' | 'Evidence Report' | 'Accreditation Readiness Report' | 'Compliance Report' | 'Student Activity Report' | 'Faculty Activity Report';
  departmentId?: string;
  framework?: AccreditationFramework | 'All';
  dateRange: string;
  academicYear: string;
  generatedBy: string;
  generatedAt: string;
}

export interface DocumentIntelligenceAnalysis {
  extractedText: string;
  documentType: string;
  confidenceScore: number;
  extractedFields: {
    recipientName?: string;
    issuerOrganization?: string;
    eventOrCourseTitle?: string;
    issueDate?: string;
    certificateId?: string;
    department?: string;
    category?: string;
  };
  missingFields: string[];
  duplicateDetected: boolean;
  duplicateMatchId?: string;
  duplicateReason?: string;
  anomalyFlags: string[];
  aiSummary: string;
  recommendedDecision: 'Recommend Verification' | 'Needs Human Inspection' | 'Flagged';
  analyzedAt: string;
  engine: 'gemini' | 'heuristic';
}

export interface DocumentRecord {
  id: string;
  title: string;
  recordType: 'Certificate' | 'Activity Proof' | 'Project Report' | 'Publication' | 'Event Record' | 'Institutional Evidence' | 'Student Record' | 'Faculty Record';
  category: string;
  fileName: string;
  fileSize: string;
  fileType: string;
  fileHash?: string;
  storagePath?: string;
  fileUrl: string;
  departmentId: string;
  departmentName: string;
  uploadedBy: string;
  uploadedByName: string;
  uploadedByRole: string;
  studentId?: string;
  activityId?: string;
  accreditationFrameworks: AccreditationFramework[];
  verificationStatus: EvidenceStatus;
  intelligence?: DocumentIntelligenceAnalysis;
  uploadedAt: string;
  updatedAt?: string;
}

export type ApprovalStage =
  | 'Faculty Review'
  | 'Coordinator Approval'
  | 'HOD Approval'
  | 'Admin Verification';

export interface ApprovalStep {
  id: string;
  requestId: string;
  targetId: string;
  targetType: 'activity' | 'document' | 'evidence';
  stage: ApprovalStage;
  decision: 'Approved' | 'Rejected' | 'Resubmitted' | 'Pending';
  reviewerId: string;
  reviewerName: string;
  reviewerRole: UserRole;
  comments: string;
  rejectionReason?: string;
  timestamp: string;
}

export interface VerificationRequest {
  id: string;
  targetId: string;
  targetType: 'activity' | 'document' | 'evidence';
  title: string;
  category: string;
  departmentId: string;
  departmentName: string;
  submittedBy: string;
  submittedByName: string;
  submittedByRole: UserRole;
  currentStage: ApprovalStage;
  requiresHodApproval: boolean;
  status: 'Pending' | 'In Progress' | 'Verified' | 'Rejected' | 'Resubmitted';
  rejectionReason?: string;
  resubmissionCount: number;
  documentId?: string;
  aiSummary?: string;
  aiFlags?: string[];
  history: ApprovalStep[];
  createdAt: string;
  updatedAt: string;
}

export interface InstitutionalEvent {
  id: string;
  title: string;
  category: ActivityCategory;
  departmentId: string;
  departmentName: string;
  organizerName: string;
  date: string;
  venue: string;
  participantsCount: number;
  status: 'Upcoming' | 'Ongoing' | 'Completed';
  description: string;
  evidenceId?: string;
  createdAt: string;
}

export interface AccreditationEvidenceRecord {
  id: string;
  framework: AccreditationFramework;
  criterionId: string;
  criterionCode: string;
  title: string;
  departmentId: string;
  departmentName: string;
  documentId?: string;
  evidenceId?: string;
  status: 'Mapped' | 'Verified' | 'Needs Review' | 'Missing';
  mappedBy: string;
  mappedAt: string;
  notes?: string;
}
