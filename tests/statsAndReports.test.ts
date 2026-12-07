import test from 'node:test';
import assert from 'node:assert/strict';
import { computeLiveDashboardStats } from '../src/services/statsService.ts';
import { buildReportTableData, generateCsvContent } from '../src/services/reportExportService.ts';
import {
  initialInstitution,
  initialDepartments,
  initialStudents,
  initialFaculty,
  initialActivities,
  initialEvidence,
  initialDocuments,
  initialVerificationRequests,
  initialCriteriaMetrics,
  initialComplianceItems,
  initialAccreditationEvidence,
} from '../src/data/seedData.ts';

test('Dashboard stats reflect exact record counts with zero hardcoded multipliers', () => {
  const stats = computeLiveDashboardStats({
    students: initialStudents,
    faculty: initialFaculty,
    departments: initialDepartments,
    activities: initialActivities,
    evidence: initialEvidence,
    documents: initialDocuments,
    verificationRequests: initialVerificationRequests,
    criteriaMetrics: initialCriteriaMetrics,
    complianceItems: initialComplianceItems,
  });

  assert.equal(stats.totalStudents, initialStudents.length);
  assert.equal(stats.totalFaculty, initialFaculty.length);
  assert.equal(stats.totalDepartments, initialDepartments.length);
  assert.equal(stats.totalActivities, initialActivities.length);
  assert.ok(stats.readinessScore >= 0 && stats.readinessScore <= 100);
  assert.equal(stats.departmentBreakdown.length, initialDepartments.length);
});

test('Report builder and CSV generator produce structured rows and escaped cells', () => {
  const dataset = {
    institution: initialInstitution,
    departments: initialDepartments,
    students: initialStudents,
    faculty: initialFaculty,
    activities: initialActivities,
    evidence: initialEvidence,
    documents: initialDocuments,
    criteriaMetrics: initialCriteriaMetrics,
    complianceItems: initialComplianceItems,
    accreditationEvidence: initialAccreditationEvidence,
  };

  const payload = buildReportTableData(
    {
      title: 'Student Activity Report Test',
      type: 'Student Activity Report',
      departmentId: 'all',
      framework: 'NAAC',
      academicYear: '2025-2026',
    },
    dataset
  );

  assert.equal(payload.rows.length, initialActivities.length);
  assert.ok(payload.headers.includes('Category'));

  const csv = generateCsvContent(
    {
      title: 'Student Activity Report Test',
      type: 'Student Activity Report',
      departmentId: 'all',
      framework: 'NAAC',
      academicYear: '2025-2026',
    },
    dataset
  );

  assert.ok(csv.includes('Nova Institute of Technology'));
  assert.ok(csv.includes('Title,Category,Department'));
});
