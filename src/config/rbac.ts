import { UserRole } from '../types';

export type AppModuleId =
  | 'Dashboard'
  | 'AI Insights'
  | 'Analytics'
  | 'Students'
  | 'Faculty'
  | 'Departments'
  | 'Programs'
  | 'Activities'
  | 'Achievements'
  | 'Events'
  | 'Evidence Repository'
  | 'Document Intelligence'
  | 'Verification'
  | 'Accreditation'
  | 'Compliance'
  | 'Reports'
  | 'Notifications'
  | 'Audit Logs'
  | 'Settings';

export type PermissionAction =
  | 'students:read'
  | 'students:write'
  | 'faculty:read'
  | 'faculty:write'
  | 'departments:read'
  | 'departments:write'
  | 'activities:read'
  | 'activities:submit'
  | 'activities:manage'
  | 'documents:upload'
  | 'documents:ocr'
  | 'verification:faculty_review'
  | 'verification:coordinator_approve'
  | 'verification:hod_approve'
  | 'verification:admin_verify'
  | 'accreditation:read'
  | 'accreditation:write'
  | 'compliance:write'
  | 'reports:generate'
  | 'ai:query'
  | 'audit:read'
  | 'settings:manage';

export const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: 'Super Admin',
  principal: 'Principal',
  admin: 'Admin',
  registrar: 'Registrar',
  iqac_coordinator: 'IQAC Coordinator',
  hod: 'HOD',
  faculty: 'Faculty',
  accreditation_officer: 'Accreditation Officer',
  student: 'Student',
};

export const ROLE_DATA_SCOPE: Record<UserRole, 'institutional' | 'department' | 'self'> = {
  super_admin: 'institutional',
  principal: 'institutional',
  admin: 'institutional',
  registrar: 'institutional',
  iqac_coordinator: 'institutional',
  accreditation_officer: 'institutional',
  hod: 'department',
  faculty: 'department',
  student: 'self',
};

const ALL_STAFF_MODULES: AppModuleId[] = [
  'Dashboard',
  'AI Insights',
  'Analytics',
  'Students',
  'Faculty',
  'Departments',
  'Programs',
  'Activities',
  'Achievements',
  'Events',
  'Evidence Repository',
  'Document Intelligence',
  'Verification',
  'Accreditation',
  'Compliance',
  'Reports',
  'Notifications',
  'Audit Logs',
  'Settings',
];

export const ROLE_MODULE_ACCESS: Record<UserRole, AppModuleId[]> = {
  super_admin: ALL_STAFF_MODULES,
  principal: ALL_STAFF_MODULES,
  admin: ALL_STAFF_MODULES,
  registrar: ALL_STAFF_MODULES.filter((m) => m !== 'Settings'),
  iqac_coordinator: ALL_STAFF_MODULES.filter((m) => m !== 'Settings'),
  accreditation_officer: [
    'Dashboard',
    'AI Insights',
    'Analytics',
    'Departments',
    'Programs',
    'Activities',
    'Achievements',
    'Events',
    'Evidence Repository',
    'Document Intelligence',
    'Verification',
    'Accreditation',
    'Compliance',
    'Reports',
    'Notifications',
    'Audit Logs',
  ],
  hod: [
    'Dashboard',
    'AI Insights',
    'Analytics',
    'Students',
    'Faculty',
    'Departments',
    'Programs',
    'Activities',
    'Achievements',
    'Events',
    'Evidence Repository',
    'Document Intelligence',
    'Verification',
    'Accreditation',
    'Compliance',
    'Reports',
    'Notifications',
  ],
  faculty: [
    'Dashboard',
    'Analytics',
    'Students',
    'Departments',
    'Programs',
    'Activities',
    'Achievements',
    'Events',
    'Evidence Repository',
    'Document Intelligence',
    'Verification',
    'Accreditation',
    'Reports',
    'Notifications',
  ],
  student: [
    'Dashboard',
    'Activities',
    'Achievements',
    'Events',
    'Evidence Repository',
    'Notifications',
  ],
};

export const ROLE_PERMISSIONS: Record<UserRole, PermissionAction[]> = {
  super_admin: [
    'students:read',
    'students:write',
    'faculty:read',
    'faculty:write',
    'departments:read',
    'departments:write',
    'activities:read',
    'activities:submit',
    'activities:manage',
    'documents:upload',
    'documents:ocr',
    'verification:faculty_review',
    'verification:coordinator_approve',
    'verification:hod_approve',
    'verification:admin_verify',
    'accreditation:read',
    'accreditation:write',
    'compliance:write',
    'reports:generate',
    'ai:query',
    'audit:read',
    'settings:manage',
  ],
  principal: [
    'students:read',
    'students:write',
    'faculty:read',
    'faculty:write',
    'departments:read',
    'departments:write',
    'activities:read',
    'activities:submit',
    'activities:manage',
    'documents:upload',
    'documents:ocr',
    'verification:coordinator_approve',
    'verification:hod_approve',
    'verification:admin_verify',
    'accreditation:read',
    'accreditation:write',
    'compliance:write',
    'reports:generate',
    'ai:query',
    'audit:read',
    'settings:manage',
  ],
  admin: [
    'students:read',
    'students:write',
    'faculty:read',
    'faculty:write',
    'departments:read',
    'departments:write',
    'activities:read',
    'activities:submit',
    'activities:manage',
    'documents:upload',
    'documents:ocr',
    'verification:admin_verify',
    'accreditation:read',
    'accreditation:write',
    'compliance:write',
    'reports:generate',
    'ai:query',
    'audit:read',
    'settings:manage',
  ],
  registrar: [
    'students:read',
    'students:write',
    'faculty:read',
    'faculty:write',
    'departments:read',
    'departments:write',
    'activities:read',
    'activities:manage',
    'documents:upload',
    'documents:ocr',
    'verification:admin_verify',
    'accreditation:read',
    'compliance:write',
    'reports:generate',
    'ai:query',
    'audit:read',
  ],
  iqac_coordinator: [
    'students:read',
    'faculty:read',
    'departments:read',
    'activities:read',
    'activities:submit',
    'activities:manage',
    'documents:upload',
    'documents:ocr',
    'verification:coordinator_approve',
    'verification:admin_verify',
    'accreditation:read',
    'accreditation:write',
    'compliance:write',
    'reports:generate',
    'ai:query',
    'audit:read',
  ],
  accreditation_officer: [
    'departments:read',
    'activities:read',
    'documents:upload',
    'documents:ocr',
    'verification:admin_verify',
    'accreditation:read',
    'accreditation:write',
    'compliance:write',
    'reports:generate',
    'ai:query',
    'audit:read',
  ],
  hod: [
    'students:read',
    'students:write',
    'faculty:read',
    'faculty:write',
    'departments:read',
    'activities:read',
    'activities:submit',
    'activities:manage',
    'documents:upload',
    'documents:ocr',
    'verification:hod_approve',
    'accreditation:read',
    'compliance:write',
    'reports:generate',
    'ai:query',
  ],
  faculty: [
    'students:read',
    'faculty:read',
    'departments:read',
    'activities:read',
    'activities:submit',
    'documents:upload',
    'documents:ocr',
    'verification:faculty_review',
    'accreditation:read',
    'reports:generate',
    'ai:query',
  ],
  student: [
    'departments:read',
    'activities:read',
    'activities:submit',
    'documents:upload',
    'documents:ocr',
  ],
};

export function canAccessModule(role: UserRole | undefined, moduleId: AppModuleId): boolean {
  if (!role) return false;
  return ROLE_MODULE_ACCESS[role]?.includes(moduleId) ?? false;
}

export function canPerformAction(role: UserRole | undefined, action: PermissionAction): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role]?.includes(action) ?? false;
}

export function getRoleLabel(role: UserRole | undefined): string {
  if (!role) return 'Guest';
  return ROLE_LABELS[role] || role;
}
