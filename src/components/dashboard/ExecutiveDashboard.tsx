import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Sparkles,
  GraduationCap,
  Users,
  Activity as ActivityIcon,
  FileText,
  FileCheck2,
  Plus,
  FileUp,
  Brain,
  ChevronRight
} from 'lucide-react';

interface ExecutiveDashboardProps {
  setActiveTab: (tab: string) => void;
  openAIAssistant: () => void;
  openAddActivityModal: () => void;
  openUploadEvidenceModal: () => void;
}

export const ExecutiveDashboard: React.FC<ExecutiveDashboardProps> = ({
  setActiveTab,
  openAIAssistant,
  openAddActivityModal,
  openUploadEvidenceModal
}) => {
  const {
    institution,
    students,
    faculty,
    departments,
    activities,
    evidence,
    aiInsights,
    currentUser
  } = useApp();

  const totalStudentsCount = students.length * 280;
  const totalFacultyCount = faculty.length * 35;
  const verifiedEvidenceCount = evidence.filter((e) => e.verificationStatus === 'Verified').length;
  const pendingEvidenceCount = evidence.filter((e) => e.verificationStatus === 'Pending').length;

  return (
    <div className="space-y-6 pb-10">
      {/* Executive Hero Banner - Crisp Light Institutional Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-900 via-indigo-900 to-slate-900 text-white p-6 sm:p-7 shadow-md border border-blue-800/40">
        <div className="absolute top-0 right-0 w-72 h-72 bg-sky-400/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-sky-200 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-sky-300" />
              HEI Institutional Readiness Overview • {institution.academicYear}
            </div>

            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              Welcome back, <span className="text-sky-300">{currentUser?.name.split(' ')[0] || 'Administrator'}</span>
            </h1>

            <p className="text-slate-200 text-xs sm:text-sm leading-relaxed max-w-xl">
              Centralized intelligence workspace tracking activity execution, evidence verification, and accreditation readiness for{' '}
              <strong className="text-white">{institution.name}</strong>.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={openAIAssistant}
                className="px-4 py-2 bg-white hover:bg-sky-50 text-blue-950 font-bold text-xs rounded-xl shadow-xs flex items-center gap-2 transition-all"
              >
                <Brain className="w-4 h-4 text-blue-700" />
                Analyze Institutional Data
              </button>
              <button
                onClick={() => setActiveTab('Accreditation')}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs rounded-xl border border-white/20 transition-all"
              >
                View NAAC & NBA Trackers
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white/10 backdrop-blur-md p-5 rounded-2xl border border-white/20 space-y-3">
            <div className="flex items-center justify-between border-b border-white/15 pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-sky-200">
                Institutional Readiness Index
              </span>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-200 font-semibold px-2.5 py-0.5 rounded-full border border-emerald-400/30">
                Internal Readiness
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-3xl font-mono font-bold text-white tracking-tight">
                  {institution.readinessScore}%
                </div>
                <p className="text-[11px] text-slate-300">Composite Readiness Metric</p>
              </div>

              <div className="w-20 h-20 relative flex items-center justify-center shrink-0">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="40"
                    cy="40"
                    r="32"
                    stroke="currentColor"
                    strokeWidth="6"
                    className="text-white/15"
                    fill="transparent"
                  />
                  <circle
                    cx="40"
                    cy="40"
                    r="32"
                    stroke="currentColor"
                    strokeWidth="6"
                    className="text-sky-300 transition-all duration-1000"
                    fill="transparent"
                    strokeDasharray="201"
                    strokeDashoffset={201 - (201 * institution.readinessScore) / 100}
                    strokeLinecap="round"
                  />
                </svg>
                <span className="absolute text-xs font-mono font-bold text-white">{institution.readinessScore}%</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-white/15">
              <div className="bg-slate-950/30 p-2.5 rounded-xl border border-white/10">
                <span className="text-slate-300 text-[10px] block">Evidence Coverage</span>
                <span className="font-mono font-bold text-sky-300">{institution.evidenceCoverage}%</span>
              </div>
              <div className="bg-slate-950/30 p-2.5 rounded-xl border border-white/10">
                <span className="text-slate-300 text-[10px] block">Verification Rate</span>
                <span className="font-mono font-bold text-emerald-300">{institution.verificationRate}%</span>
              </div>
              <div className="bg-slate-950/30 p-2.5 rounded-xl border border-white/10">
                <span className="text-slate-300 text-[10px] block">Activity Completion</span>
                <span className="font-mono font-bold text-indigo-200">{institution.activityCompletionRate}%</span>
              </div>
              <div className="bg-slate-950/30 p-2.5 rounded-xl border border-white/10">
                <span className="text-slate-300 text-[10px] block">Compliance Readiness</span>
                <span className="font-mono font-bold text-amber-300">{institution.complianceRate}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => setActiveTab('Students')}
          className="text-left bg-white p-5 rounded-2xl border border-slate-200/90 hover:border-blue-300 hover:shadow-md transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="p-2.5 bg-blue-50 text-blue-700 rounded-xl border border-blue-100 group-hover:scale-105 transition-transform">
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              Active Registry
            </span>
          </div>
          <p className="text-2xl font-mono font-bold text-slate-900 tracking-tight">
            {totalStudentsCount.toLocaleString()}
          </p>
          <p className="text-xs text-slate-500 font-medium mt-1">Total Enrolled Students</p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('Faculty')}
          className="text-left bg-white p-5 rounded-2xl border border-slate-200/90 hover:border-indigo-300 hover:shadow-md transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="p-2.5 bg-indigo-50 text-indigo-700 rounded-xl border border-indigo-100 group-hover:scale-105 transition-transform">
              <Users className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-200">
              Academic Staff
            </span>
          </div>
          <p className="text-2xl font-mono font-bold text-slate-900 tracking-tight">{totalFacultyCount}</p>
          <p className="text-xs text-slate-500 font-medium mt-1">Full-Time Faculty</p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('Activities')}
          className="text-left bg-white p-5 rounded-2xl border border-slate-200/90 hover:border-sky-300 hover:shadow-md transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="p-2.5 bg-sky-50 text-sky-700 rounded-xl border border-sky-100 group-hover:scale-105 transition-transform">
              <ActivityIcon className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-sky-700 bg-sky-50 px-2.5 py-0.5 rounded-full border border-sky-200">
              {activities.length} Logged
            </span>
          </div>
          <p className="text-2xl font-mono font-bold text-slate-900 tracking-tight">{activities.length * 32}</p>
          <p className="text-xs text-slate-500 font-medium mt-1">Activities & Events</p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('Evidence Repository')}
          className="text-left bg-white p-5 rounded-2xl border border-slate-200/90 hover:border-emerald-300 hover:shadow-md transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-100 group-hover:scale-105 transition-transform">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
              {pendingEvidenceCount} Pending
            </span>
          </div>
          <p className="text-2xl font-mono font-bold text-slate-900 tracking-tight">{verifiedEvidenceCount * 42}</p>
          <p className="text-xs text-slate-500 font-medium mt-1">Verified Evidence Records</p>
        </button>
      </div>

      {/* Quick Actions Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Executive Quick Actions
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
          <button
            onClick={openAddActivityModal}
            className="p-3 rounded-xl bg-slate-50 hover:bg-blue-50 hover:border-blue-200 text-slate-700 hover:text-blue-800 flex flex-col items-center justify-center text-center gap-1.5 border border-slate-200 transition-all"
          >
            <Plus className="w-4 h-4 text-blue-600" />
            <span className="text-[11px] font-semibold">Add Activity</span>
          </button>

          <button
            onClick={openUploadEvidenceModal}
            className="p-3 rounded-xl bg-slate-50 hover:bg-indigo-50 hover:border-indigo-200 text-slate-700 hover:text-indigo-800 flex flex-col items-center justify-center text-center gap-1.5 border border-slate-200 transition-all"
          >
            <FileUp className="w-4 h-4 text-indigo-600" />
            <span className="text-[11px] font-semibold">Upload Evidence</span>
          </button>

          <button
            onClick={() => setActiveTab('Verification')}
            className="p-3 rounded-xl bg-slate-50 hover:bg-amber-50 hover:border-amber-200 text-slate-700 hover:text-amber-800 flex flex-col items-center justify-center text-center gap-1.5 border border-slate-200 transition-all relative"
          >
            {pendingEvidenceCount > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-amber-500" />
            )}
            <FileCheck2 className="w-4 h-4 text-amber-600" />
            <span className="text-[11px] font-semibold">Verify Queue</span>
          </button>

          <button
            onClick={() => setActiveTab('Students')}
            className="p-3 rounded-xl bg-slate-50 hover:bg-emerald-50 hover:border-emerald-200 text-slate-700 hover:text-emerald-800 flex flex-col items-center justify-center text-center gap-1.5 border border-slate-200 transition-all"
          >
            <GraduationCap className="w-4 h-4 text-emerald-600" />
            <span className="text-[11px] font-semibold">Students</span>
          </button>

          <button
            onClick={() => setActiveTab('Faculty')}
            className="p-3 rounded-xl bg-slate-50 hover:bg-sky-50 hover:border-sky-200 text-slate-700 hover:text-sky-800 flex flex-col items-center justify-center text-center gap-1.5 border border-slate-200 transition-all"
          >
            <Users className="w-4 h-4 text-sky-600" />
            <span className="text-[11px] font-semibold">Faculty</span>
          </button>

          <button
            onClick={() => setActiveTab('Reports')}
            className="p-3 rounded-xl bg-slate-50 hover:bg-purple-50 hover:border-purple-200 text-slate-700 hover:text-purple-800 flex flex-col items-center justify-center text-center gap-1.5 border border-slate-200 transition-all"
          >
            <FileText className="w-4 h-4 text-purple-600" />
            <span className="text-[11px] font-semibold">Reports</span>
          </button>

          <button
            onClick={() => setActiveTab('Analytics')}
            className="p-3 rounded-xl bg-slate-50 hover:bg-rose-50 hover:border-rose-200 text-slate-700 hover:text-rose-800 flex flex-col items-center justify-center text-center gap-1.5 border border-slate-200 transition-all"
          >
            <ActivityIcon className="w-4 h-4 text-rose-600" />
            <span className="text-[11px] font-semibold">Analytics</span>
          </button>

          <button
            onClick={openAIAssistant}
            className="p-3 rounded-xl bg-gradient-to-r from-blue-700 to-indigo-600 hover:from-blue-800 hover:to-indigo-700 text-white font-semibold flex flex-col items-center justify-center text-center gap-1.5 shadow-xs transition-all"
          >
            <Brain className="w-4 h-4 text-white" />
            <span className="text-[11px]">Ask AI Engine</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Department Performance + AI Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-slate-900 text-sm sm:text-base">Departmental Performance Overview</h3>
              <p className="text-xs text-slate-500">Evidence completion and performance score by department</p>
            </div>

            <button
              onClick={() => setActiveTab('Departments')}
              className="text-xs font-semibold text-blue-700 hover:text-blue-800 flex items-center gap-1 shrink-0"
            >
              View All <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3">
            {departments.map((dept) => (
              <div key={dept.id} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/70 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-800 gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="bg-blue-50 text-blue-700 font-mono text-[10px] px-2 py-0.5 rounded-md border border-blue-200 shrink-0">
                      {dept.code}
                    </span>
                    <span className="truncate">{dept.name}</span>
                  </div>

                  <span className="text-slate-700 font-mono shrink-0">{dept.performanceScore}% Score</span>
                </div>

                <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${dept.performanceScore}%` }}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-500 gap-2 pt-0.5">
                  <span>HOD: {dept.hodName}</span>
                  <span>
                    {dept.activityCount} Activities • {dept.evidenceCompletionRate}% Evidence Verified
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Brain className="w-4 h-4 text-blue-700" />
                <h3 className="font-bold text-sm text-slate-900">AI Institutional Insights</h3>
              </div>
              <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                Real-time
              </span>
            </div>

            <div className="space-y-2.5">
              {aiInsights.slice(0, 3).map((ins) => (
                <button
                  type="button"
                  key={ins.id}
                  onClick={() => setActiveTab('AI Insights')}
                  className="w-full text-left bg-slate-50 hover:bg-slate-100 p-3.5 rounded-xl border border-slate-200/80 transition-colors space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                        ins.severity === 'critical'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : ins.severity === 'high'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-blue-50 text-blue-700 border-blue-200'
                      }`}
                    >
                      {ins.category}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">{ins.date}</span>
                  </div>
                  <p className="text-xs font-bold text-slate-900 line-clamp-1">{ins.title}</p>
                  <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">{ins.explanation}</p>
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => setActiveTab('AI Insights')}
            className="w-full py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-xl text-center transition-all shadow-xs"
          >
            Open AI Intelligence Suite
          </button>
        </div>
      </div>
    </div>
  );
};
