import type { ApprovalStage, UserRole } from '../types';

export const STAGE_ALLOWED_ROLES: Record<ApprovalStage, UserRole[]> = {
  'Faculty Review': ['faculty', 'hod', 'iqac_coordinator', 'admin', 'principal', 'super_admin'],
  'Coordinator Approval': [
    'iqac_coordinator',
    'accreditation_officer',
    'admin',
    'registrar',
    'principal',
    'super_admin',
  ],
  'HOD Approval': ['hod', 'principal', 'admin', 'super_admin'],
  'Admin Verification': [
    'admin',
    'super_admin',
    'principal',
    'registrar',
    'iqac_coordinator',
    'accreditation_officer',
  ],
};

export function getStagesForRequest(requiresHodApproval: boolean): ApprovalStage[] {
  return requiresHodApproval
    ? ['Faculty Review', 'Coordinator Approval', 'HOD Approval', 'Admin Verification']
    : ['Faculty Review', 'Coordinator Approval', 'Admin Verification'];
}

export function getNextApprovalStage(
  currentStage: ApprovalStage,
  requiresHodApproval: boolean
): ApprovalStage | null {
  const stages = getStagesForRequest(requiresHodApproval);
  const idx = stages.indexOf(currentStage);
  if (idx === -1 || idx === stages.length - 1) return null;
  return stages[idx + 1];
}

export function canRoleReviewStage(role: UserRole | undefined, stage: ApprovalStage): boolean {
  if (!role) return false;
  return STAGE_ALLOWED_ROLES[stage]?.includes(role) ?? false;
}
