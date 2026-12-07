import test from 'node:test';
import assert from 'node:assert/strict';
import { canAccessModule, canPerformAction, ROLE_DATA_SCOPE } from '../src/config/rbac.ts';
import {
  canRoleReviewStage,
  getNextApprovalStage,
  getStagesForRequest,
} from '../src/services/approvalWorkflow.ts';

test('RBAC: Student role is restricted to personal modules and cannot access admin/audit modules', () => {
  assert.equal(canAccessModule('student', 'Dashboard'), true);
  assert.equal(canAccessModule('student', 'Activities'), true);
  assert.equal(canAccessModule('student', 'Evidence Repository'), true);
  assert.equal(canAccessModule('student', 'Audit Logs'), false);
  assert.equal(canAccessModule('student', 'Settings'), false);
  assert.equal(canAccessModule('student', 'Students'), false);
  assert.equal(canPerformAction('student', 'ai:query'), false);
  assert.equal(ROLE_DATA_SCOPE.student, 'self');
});

test('RBAC: Super Admin, Principal, and Admin have institutional governance permissions', () => {
  for (const role of ['super_admin', 'principal', 'admin'] as const) {
    assert.equal(canAccessModule(role, 'Dashboard'), true);
    assert.equal(canAccessModule(role, 'Audit Logs'), true);
    assert.equal(canPerformAction(role, 'students:write'), true);
    assert.equal(canPerformAction(role, 'departments:write'), true);
    assert.equal(canPerformAction(role, 'verification:admin_verify'), true);
    assert.equal(ROLE_DATA_SCOPE[role], 'institutional');
  }
});

test('Approval Workflow: Multi-stage transitions respect requiresHodApproval flag', () => {
  const withoutHod = getStagesForRequest(false);
  assert.deepEqual(withoutHod, ['Faculty Review', 'Coordinator Approval', 'Admin Verification']);
  assert.equal(getNextApprovalStage('Coordinator Approval', false), 'Admin Verification');
  assert.equal(getNextApprovalStage('Admin Verification', false), null);

  const withHod = getStagesForRequest(true);
  assert.deepEqual(withHod, [
    'Faculty Review',
    'Coordinator Approval',
    'HOD Approval',
    'Admin Verification',
  ]);
  assert.equal(getNextApprovalStage('Coordinator Approval', true), 'HOD Approval');
  assert.equal(getNextApprovalStage('HOD Approval', true), 'Admin Verification');
});

test('Approval Workflow: Stage authorization enforces strict role checks', () => {
  assert.equal(canRoleReviewStage('student', 'Faculty Review'), false);
  assert.equal(canRoleReviewStage('faculty', 'Faculty Review'), true);
  assert.equal(canRoleReviewStage('faculty', 'HOD Approval'), false);
  assert.equal(canRoleReviewStage('hod', 'HOD Approval'), true);
  assert.equal(canRoleReviewStage('iqac_coordinator', 'Coordinator Approval'), true);
  assert.equal(canRoleReviewStage('admin', 'Admin Verification'), true);
});
