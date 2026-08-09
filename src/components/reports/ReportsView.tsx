import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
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
  Printer,
  Eye,
  Plus,
  RefreshCw
} from 'lucide-react';
import { AccreditationFramework } from '../../types';

export const ReportsView: React.FC = () => {
  const { institution, departments, generateReport, reports, currentUser } = useApp();
  const [reportType, setReportType] = useState<string>('Accreditation Readiness Report');
  const [selectedDept, setSelectedDept] = useState<string>('all');
  const [selectedFramework, setSelectedFramework] = useState<string>('NAAC');
  const [academicYear, setAcademicYear] = useState<string>('2024-25');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedSuccess, setGeneratedSuccess] = useState<string | null>(null);
  const [previewReport, setPreviewReport] = useState<any | null>(null);

  const reportTemplates = [
    {
      id: 'Accreditation Readiness Report',
      title: 'Accreditation Readiness Report (SSR / SAR)',
      description: 'Comprehensive compliance metric analysis, evidence gap audit, and overall institutional readiness score for NAAC / NBA / NIRF.',
      frameworks: ['NAAC', 'NBA', 'NIRF', 'AISHE'],
      icon: Award
    },
    {
      id: 'Institutional Summary',
      title: 'Executive Institutional Performance Summary',
      description: 'High-level dashboard summary including department performance scores, faculty activity counts, and verification rates.',
      frameworks: ['All'],
      icon: Building2
    },
    {
      id: 'Activity Report',
      title: 'Institutional Activities & Co-Curricular Ledger',
      description: 'Detailed activity register filtered by department, category, student enrollment, and verified status.',
      frameworks: ['NAAC', 'NEP 2020'],
      icon: FileBarChart
    },
    {
      id: 'Evidence Report',
      title: 'Evidence Audit & Document Repository Ledger',
      description: 'Full list of uploaded evidence documents, verification stamps, reviewer comments, and NAAC criterion tags.',
      frameworks: ['NAAC', 'NBA'],
      icon: FileCheck2
    }
  ];

  const handleCreateReport = (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    setGeneratedSuccess(null);

    setTimeout(() => {
      const newRep = generateReport({
        title: `${reportType} - ${selectedFramework !== 'All' ? selectedFramework : 'Full HEI'} (${academicYear})`,
        type: reportType as any,
        departmentId: selectedDept !== 'all' ? selectedDept : undefined,
        framework: selectedFramework as AccreditationFramework,
        dateRange: 'Full Academic Year',
        academicYear
      });

      setIsGenerating(false);
      setGeneratedSuccess(`Report "${newRep.title}" generated successfully!`);
      setPreviewReport(newRep);
    }, 800);
  };

  const downloadReportSim = (title: string, format: string) => {
    const dummyContent = `NOVA INSTITUTE OF TECHNOLOGY - ${title}\nGenerated on: ${new Date().toLocaleString()}\nAuthor: ${currentUser?.name}\n\nStatus: VERIFIED & COMPLIANT\nInstitution Readiness Score: ${institution.readinessScore}%\nEvidence Coverage: ${institution.evidenceCoverage}%`;
    const blob = new Blob([dummyContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]/g, '_')}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg border border-indigo-100">
              <FileBarChart className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-bold text-slate-900">Institutional Report Generator</h1>
          </div>
          <p className="text-xs text-slate-600 mt-1">
            Generate audit-ready Self Study Reports (SSR), Self Assessment Reports (SAR), and compliance ledgers for NAAC, NBA, and NIRF.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-sky-50 text-sky-800 border border-sky-200 text-xs font-semibold rounded-lg">
            Ready for AQAR 2024-25
          </span>
        </div>
      </div>

      {/* Main Generator Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Form: Select & Configure Report */}
        <div className="lg:col-span-1 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
            <Filter className="w-4 h-4 text-sky-600" />
            Configure Report Parameters
          </h2>

          <form onSubmit={handleCreateReport} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Report Template</label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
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
              <label className="block text-xs font-medium text-slate-700 mb-1">Accreditation Framework</label>
              <select
                value={selectedFramework}
                onChange={(e) => setSelectedFramework(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-sky-500"
              >
                <option value="NAAC">NAAC Autonomous (7 Criteria)</option>
                <option value="NBA">NBA Outcome-Based Accreditation</option>
                <option value="NIRF">NIRF India Rankings</option>
                <option value="AISHE">AISHE Annual Portal Return</option>
                <option value="NEP 2020">NEP 2020 Implementation</option>
                <option value="All">All Frameworks Combined</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Department Scope</label>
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
                <option value="2024-25">2024-25 (Current)</option>
                <option value="2023-24">2023-24</option>
                <option value="2022-23">2022-23</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={isGenerating}
              className="w-full bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium py-2.5 px-4 rounded-xl shadow-xs transition-all flex items-center justify-center gap-2"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Generating Audit Report...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Compile & Export Report
                </>
              )}
            </button>
          </form>

          {generatedSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{generatedSuccess}</span>
            </div>
          )}
        </div>

        {/* Right Section: Templates Showcase + Recent Reports */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Template Cards */}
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
                    <div className="p-2 rounded-lg bg-slate-100 text-sky-600">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                      {tpl.frameworks.join(', ')}
                    </span>
                  </div>

                  <h3 className="font-semibold text-xs text-slate-900 mt-3">{tpl.title}</h3>
                  <p className="text-[11px] text-slate-600 mt-1 line-clamp-2">{tpl.description}</p>
                </div>
              );
            })}
          </div>

          {/* Generated Reports Ledger Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-xs text-slate-900">Recently Generated Reports Ledger</h3>
              <span className="text-xs text-slate-500">{reports.length} report(s) stored</span>
            </div>

            <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
              {reports.length === 0 ? (
                <div className="p-8 text-center text-slate-500 text-xs">
                  No custom reports generated yet. Configure options on the left to generate your first SSR/SAR document.
                </div>
              ) : (
                reports.map((rep) => (
                  <div key={rep.id} className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:bg-slate-50 transition-colors">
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
                        <span className="text-sky-700 font-semibold">{rep.framework || 'General'}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => downloadReportSim(rep.title, 'pdf')}
                        className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium rounded-lg flex items-center gap-1 border border-slate-200 transition-colors"
                        title="Download PDF"
                      >
                        <Download className="w-3.5 h-3.5 text-sky-600" />
                        <span>PDF</span>
                      </button>

                      <button
                        onClick={() => downloadReportSim(rep.title, 'csv')}
                        className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium rounded-lg flex items-center gap-1 border border-slate-200 transition-colors"
                        title="Export CSV"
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
    </div>
  );
};
