import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  AccreditationEvidenceRecord,
  Activity,
  ComplianceItem,
  CriterionMetric,
  Department,
  DocumentRecord,
  Evidence,
  Faculty,
  Institution,
  ReportConfig,
  Student,
} from '../types';

export interface ReportDataset {
  institution: Institution;
  departments: Department[];
  students: Student[];
  faculty: Faculty[];
  activities: Activity[];
  evidence: Evidence[];
  documents: DocumentRecord[];
  criteriaMetrics: CriterionMetric[];
  complianceItems: ComplianceItem[];
  accreditationEvidence: AccreditationEvidenceRecord[];
}

export interface BuiltReportPayload {
  headers: string[];
  rows: Array<Array<string | number>>;
  summaryLines: string[];
}

export function buildReportTableData(
  config: Pick<ReportConfig, 'type' | 'departmentId' | 'framework' | 'academicYear' | 'title'>,
  data: ReportDataset
): BuiltReportPayload {
  const deptFilter = (deptId?: string) =>
    !config.departmentId || config.departmentId === 'all' || deptId === config.departmentId;

  switch (config.type) {
    case 'Student Activity Report': {
      const filteredActs = data.activities.filter((a) => deptFilter(a.departmentId));
      return {
        headers: ['Title', 'Category', 'Department', 'Student / Coordinator', 'Date', 'Participants', 'Status'],
        rows: filteredActs.map((a) => [
          a.title,
          a.category,
          a.departmentName,
          a.studentName || a.submittedByName || a.coordinatorName,
          a.date,
          a.participantsCount,
          a.status,
        ]),
        summaryLines: [
          `Total Activity Records: ${filteredActs.length}`,
          `Verified Activities: ${filteredActs.filter((a) => a.status === 'Verified').length}`,
          `Total Participants: ${filteredActs.reduce((s, a) => s + (a.participantsCount || 0), 0)}`,
        ],
      };
    }

    case 'Faculty Activity Report': {
      const filteredFaculty = data.faculty.filter((f) => deptFilter(f.departmentId));
      return {
        headers: ['Faculty Name', 'Employee ID', 'Department', 'Designation', 'Activities', 'Publications', 'Patents'],
        rows: filteredFaculty.map((f) => [
          f.name,
          f.employeeId,
          f.departmentName,
          f.designation,
          f.activityCount,
          f.publicationsCount,
          f.patentsCount,
        ]),
        summaryLines: [
          `Faculty Included: ${filteredFaculty.length}`,
          `Total Publications: ${filteredFaculty.reduce((s, f) => s + f.publicationsCount, 0)}`,
          `Total Patents: ${filteredFaculty.reduce((s, f) => s + f.patentsCount, 0)}`,
        ],
      };
    }

    case 'Department Report': {
      const filteredDepts = data.departments.filter((d) => deptFilter(d.id));
      return {
        headers: ['Code', 'Department Name', 'HOD', 'Students', 'Faculty', 'Activities', 'Verified Evidence'],
        rows: filteredDepts.map((d) => {
          const stCount = data.students.filter((s) => s.departmentId === d.id).length;
          const facCount = data.faculty.filter((f) => f.departmentId === d.id).length;
          const actCount = data.activities.filter((a) => a.departmentId === d.id).length;
          const evCount = data.evidence.filter(
            (e) => e.departmentId === d.id && e.verificationStatus === 'Verified'
          ).length;
          return [d.code, d.name, d.hodName, stCount, facCount, actCount, evCount];
        }),
        summaryLines: [
          `Departments Reported: ${filteredDepts.length}`,
          `Registered Students: ${data.students.length}`,
          `Registered Faculty: ${data.faculty.length}`,
        ],
      };
    }

    case 'Evidence Report': {
      const filteredDocs = data.documents.filter((d) => deptFilter(d.departmentId));
      return {
        headers: ['Title', 'Type', 'Department', 'Uploaded By', 'Frameworks', 'Status', 'Uploaded Date'],
        rows: filteredDocs.map((d) => [
          d.title,
          d.recordType,
          d.departmentName,
          d.uploadedByName,
          d.accreditationFrameworks.join(', '),
          d.verificationStatus,
          d.uploadedAt.split('T')[0],
        ]),
        summaryLines: [
          `Repository Documents: ${filteredDocs.length}`,
          `Verified Documents: ${filteredDocs.filter((d) => d.verificationStatus === 'Verified').length}`,
        ],
      };
    }

    case 'Accreditation Readiness Report': {
      const fw = config.framework && config.framework !== 'All' ? config.framework : null;
      const metrics = data.criteriaMetrics.filter((m) => !fw || m.framework === fw);
      const mapped = data.accreditationEvidence.filter((e) => !fw || e.framework === fw);
      return {
        headers: ['Framework', 'Criterion Code', 'Criterion Title', 'Current / Target', 'Evidence (Avail/Req)', 'Status'],
        rows: metrics.map((m) => [
          m.framework,
          m.criterionCode,
          m.criterionTitle,
          `${m.currentScore} / ${m.targetScore}`,
          `${m.availableEvidenceCount} / ${m.requiredEvidenceCount}`,
          m.status,
        ]),
        summaryLines: [
          `Framework Scope: ${fw || 'All Accreditation Frameworks'}`,
          `Criteria Tracked: ${metrics.length}`,
          `Mapped Evidence Items: ${mapped.length}`,
          `Note: Internal readiness summary only — not an official accreditation certificate.`,
        ],
      };
    }

    case 'Institutional Summary':
    default: {
      return {
        headers: ['Department Code', 'Department', 'HOD', 'Students', 'Faculty', 'Activities', 'Performance %'],
        rows: data.departments.map((d) => [
          d.code,
          d.name,
          d.hodName,
          data.students.filter((s) => s.departmentId === d.id).length,
          data.faculty.filter((f) => f.departmentId === d.id).length,
          data.activities.filter((a) => a.departmentId === d.id).length,
          `${d.performanceScore}%`,
        ]),
        summaryLines: [
          `Institution: ${data.institution.name} (${data.institution.code})`,
          `Registered Students: ${data.students.length} | Faculty: ${data.faculty.length}`,
          `Activities Logged: ${data.activities.length} | Evidence Documents: ${data.documents.length}`,
          `Composite Internal Readiness: ${data.institution.readinessScore}%`,
        ],
      };
    }
  }
}

function escapeCsvCell(val: string | number): string {
  const str = String(val ?? '');
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function generateCsvContent(
  config: Pick<ReportConfig, 'type' | 'departmentId' | 'framework' | 'academicYear' | 'title'>,
  data: ReportDataset
): string {
  const payload = buildReportTableData(config, data);
  const metaLines = [
    `# ${data.institution.name} - ${config.title}`,
    `# Report Type: ${config.type} | Academic Year: ${config.academicYear} | Generated: ${new Date().toISOString()}`,
    ...payload.summaryLines.map((l) => `# ${l}`),
  ];
  const headerLine = payload.headers.map(escapeCsvCell).join(',');
  const dataLines = payload.rows.map((r) => r.map(escapeCsvCell).join(','));
  return [...metaLines, headerLine, ...dataLines].join('\n');
}

export function downloadReportCsv(
  report: ReportConfig,
  data: ReportDataset
): void {
  const csv = generateCsvContent(report, data);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${report.title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadReportPdf(
  report: ReportConfig,
  data: ReportDataset
): void {
  const payload = buildReportTableData(report, data);
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });

  doc.setFillColor(30, 58, 138);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 68, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(15);
  doc.text(data.institution.name, 36, 28);

  doc.setFontSize(10);
  doc.text(`${report.title}  |  Academic Year: ${report.academicYear}`, 36, 48);

  doc.setTextColor(30, 41, 59);
  doc.setFontSize(9);
  let yPos = 88;
  doc.text(
    `Generated By: ${report.generatedBy}   •   Generated At: ${new Date(report.generatedAt).toLocaleString()}`,
    36,
    yPos
  );
  yPos += 16;

  for (const line of payload.summaryLines) {
    doc.text(`• ${line}`, 36, yPos);
    yPos += 14;
  }

  autoTable(doc, {
    startY: yPos + 8,
    head: [payload.headers],
    body: payload.rows.map((r) => r.map((c) => String(c))),
    styles: { fontSize: 8.5, cellPadding: 5 },
    headStyles: { fillColor: [29, 78, 216], textColor: 255 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 36, right: 36 },
  });

  const fileName = `${report.title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.pdf`;
  doc.save(fileName);
}
