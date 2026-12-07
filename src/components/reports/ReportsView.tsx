import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import {
  buildReportTableData,
  downloadReportCsv,
  downloadReportPdf,
  ReportDataset,
} from '../../services/reportExportService';
import {
  FileBarChart,
  Download,
  Filter,
  CheckCircle2,
  Calendar,
  Building2,
  Award,
  FileCheck2,
  Sparkles,
  Eye,
  GraduationCap,
  Users,
  X,
} from 'lucide-react';
import { AccreditationFramework, ReportConfig } from '../../types';

export const ReportsView: React.FC = () => {
  const {
    institution,
    departments,
    students,
    faculty,
    activities,
    evidence,
    documents,
    criteriaMetrics,
    complianceItems,
    accreditationEvidence,
    generateReport,
    reports,
  } = useApp();
  const { showToast } = useToast();

  const [reportType, setReportType] = useState<ReportConfig['type']>('Student Activity Report');
  const [selectedDept, setSelectedDept] = useState<string>('all');
  const [selectedFramework, setSelectedFramework] = useState<string>('NAAC');
  const [academicYear, setAcademicYear] = useState<string>('2025-2026');
  const [generatedSuccess, setGeneratedSuccess] = useState<string | null>(null);
  const [previewReport, setPreviewReport] = useState<ReportConfig | null>(null);

  const reportDataset: ReportDataset = {
    institution,
    departments,
    students,
    faculty,
    activities,
    evidence,
    documents,
    criteriaMetrics,
    complianceItems,
    accreditationEvidence,
  };

  const reportTemplates: Array<{
    id: ReportConfig['type'];
    title: string;
    description: string;
    frameworks: string[];
    icon: React.ElementType;
  }> = [
    {
      id: 'Student Activity Report',
      title: 'Student Activity & Achievement Report',
      description:
        'Verified student certifications, internships, hackathons, workshops, projects, and co-curricular participation.',
      frameworks: ['NAAC', 'NEP 2020'],
      icon: GraduationCap,
    },
    {
      id: 'Department Report',
      title: 'Departmental Performance Report',
      description:
        'Department-wise faculty count, student count, activity throughput, and verified evidence totals.',
      frameworks: ['NAAC', 'NBA'],
      icon: Building2,
    },
    {
      id: 'Faculty Activity Report',
      title: 'Faculty Activity & Research Report',
      description:
        'Faculty designations, coordinated activities, Scopus/IEEE publications, and patents summary.',
      frameworks: ['NIRF', 'NBA'],
      icon: Users,
    },
    {
      id: 'Institutional Summary',
      title: 'Institutional Executive Summary',
      description:
        'Institution-wide operational metrics, student/faculty totals, and departmental readiness overview.',
      frameworks: ['All'],
      icon: FileBarChart,
    },
    {
      id: 'Accreditation Readiness Report',
      title: 'Accreditation Evidence Summary (SSR / SAR)',
      description:
        'Criteria-based evidence counts and internal readiness tracking for NAAC, NBA, NIRF, AISHE, AICTE, and UGC.',
      frameworks: ['NAAC', 'NBA', 'NIRF', 'AISHE', 'AICTE', 'UGC'],
      icon: Award,
    },
    {
      id: 'Evidence Report',
      title: 'Institutional Evidence Repository Ledger',
      description:
        'Audit ledger of repository documents, uploaders, framework tags, and verification statuses.',
      frameworks: ['NAAC', 'NBA'],
      icon: FileCheck2,
    },
  ];

  const handleCreateReport = (e: React.FormEvent) => {
    e.preventDefault();
    const newRep = generateReport({
      title: `${reportType} - ${selectedFramework !== 'All' ? selectedFramework : 'Full HEI'} (${academicYear})`,
      type: reportType,
      departmentId: selectedDept !== 'all' ? selectedDept : undefined,
      framework: selectedFramework as AccreditationFramework,
      dateRange: 'Full Academic Year',
      academicYear,
    });

    setGeneratedSuccess(`Compiled "${newRep.title}" from live institutional records.`);
    setPreviewReport(newRep);
    showToast({ title: 'Report compiled', description: newRep.title, type: 'success' });
  };

  const previewPayload = previewReport
    ? buildReportTableData(previewReport, reportDataset)
    : null;

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100">
              <FileBarChart className="w-5 h-5" />
            </span>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900">
              Institutional Report Generator (PDF & CSV)
            </h1>
          </div>
          <p className="text-xs text-slate-600 mt-1">
            Compile live student activity, department, faculty, institutional, and accreditation evidence reports with genuine PDF and CSV export.
          </p>
        </div>

        <span className="px-3 py-1 bg-sky-50 text-sky-800 border border-sky-200 text-xs font-semibold rounded-lg">
          Live Data Export
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Form */}
        <div className="lg:col-span-1 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4 h-fit">
          <h2 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
            <Filter className="w-4 h-4 text-sky-600" />
            Configure Report Parameters
          </h2>

          <form onSubmit={handleCreateReport} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Report Type</label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value as ReportConfig['type'])}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-sky-500"
              >
                {reportTemplates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Accreditation Framework
              </label>
              <select
                value={selectedFramework}
                onChange={(e) => setSelectedFramework(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-sky-500"
              >
                <option value="NAAC">NAAC</option>
                <option value="NBA">NBA</option>
                <option value="NIRF">NIRF</option>
                <option value="AISHE">AISHE</option>
                <option value="AICTE">AICTE</option>
                <option value="UGC">UGC</option>
                <option value="All">All Frameworks</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Department Scope
              </label>
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-sky-500"
              >
                <option value="all">Entire Institution (All Departments)</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Academic Year</label>
              <select
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-sky-500"
              >
                <option value="2025-2026">2025-2026 (Current)</option>
                <option value="2024-2025">2024-2025</option>
                <option value="2023-2024">2023-2024</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold py-2.5 px-4 rounded-xl shadow-xs transition-all flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              Compile Live Report
            </button>
          </form>

          {generatedSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{generatedSuccess}</span>
            </div>
          )}
        </div>

        {/* Right Section */}
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {reportTemplates.map((tpl) => {
              const Icon = tpl.icon;
              return (
                <div
                  key={tpl.id}
                  onClick={() => setReportType(tpl.id)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    reportType === tpl.id
                      ? 'bg-sky-50/80 border-sky-500 shadow-xs ring-1 ring-sky-500/30'
                      : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/60 shadow-xs'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="p-2 rounded-lg bg-slate-100 text-blue-700">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                      {tpl.frameworks.slice(0, 3).join(', ')}
                    </span>
                  </div>

                  <h3 className="font-semibold text-xs text-slate-900 mt-3">{tpl.title}</h3>
                  <p className="text-[11px] text-slate-600 mt-1 line-clamp-2">{tpl.description}</p>
                </div>
              );
            })}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-xs text-slate-900">Compiled Reports Ledger</h3>
              <span className="text-xs text-slate-500">{reports.length} report(s)</span>
            </div>

            <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
              {reports.length === 0 ? (
                <div className="p-8 text-center text-slate-500 text-xs">
                  No reports compiled yet. Select a template and click "Compile Live Report" to preview and export PDF or CSV.
                </div>
              ) : (
                reports.map((rep) => (
                  <div
                    key={rep.id}
                    className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:bg-slate-50 transition-colors"
                  >
                    <div>
                      <h4 className="font-semibold text-xs text-slate-900">{rep.title}</h4>
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 mt-1">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          {new Date(rep.generatedAt).toLocaleString()}
                        </span>
                        <span>•</span>
                        <span>By {rep.generatedBy}</span>
                        <span>•</span>
                        <span className="text-sky-700 font-semibold">{rep.framework || 'All'}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => setPreviewReport(rep)}
                        className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium rounded-lg flex items-center gap-1 border border-slate-200"
                      >
                        <Eye className="w-3.5 h-3.5 text-slate-600" />
                        <span>Preview</span>
                      </button>

                      <button
                        onClick={() => {
                          downloadReportPdf(rep, reportDataset);
                          showToast({
                            title: 'PDF downloaded',
                            description: rep.title,
                            type: 'success',
                          });
                        }}
                        className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-800 text-xs font-semibold rounded-lg flex items-center gap-1 border border-blue-200"
                      >
                        <Download className="w-3.5 h-3.5 text-blue-600" />
                        <span>PDF</span>
                      </button>

                      <button
                        onClick={() => {
                          downloadReportCsv(rep, reportDataset);
                          showToast({
                            title: 'CSV exported',
                            description: rep.title,
                            type: 'success',
                          });
                        }}
                        className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold rounded-lg flex items-center gap-1 border border-emerald-200"
                      >
                        <Download className="w-3.5 h-3.5 text-emerald-600" />
                        <span>CSV</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Report Data Preview Modal */}
      {previewReport && previewPayload && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl p-6 relative max-h-[90vh] overflow-y-auto space-y-4">
            <button
              onClick={() => setPreviewReport(null)}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 absolute top-4 right-4"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">{previewReport.title}</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {institution.name} • Generated by {previewReport.generatedBy}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
              {previewPayload.summaryLines.map((line, i) => (
                <div key={i} className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/80 text-slate-700 font-medium">
                  {line}
                </div>
              ))}
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[10px]">
                  <tr>
                    {previewPayload.headers.map((h) => (
                      <th key={h} className="py-2.5 px-3">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {previewPayload.rows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={previewPayload.headers.length}
                        className="py-6 text-center text-slate-500"
                      >
                        No matching records for the selected filters.
                      </td>
                    </tr>
                  ) : (
                    previewPayload.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-slate-50">
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className="py-2.5 px-3 text-slate-800">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => downloadReportCsv(previewReport, reportDataset)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> Export CSV
              </button>
              <button
                onClick={() => downloadReportPdf(previewReport, reportDataset)}
                className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-xl inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> Download PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
