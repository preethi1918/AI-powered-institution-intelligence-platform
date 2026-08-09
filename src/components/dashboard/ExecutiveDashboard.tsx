import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Sparkles,
  GraduationCap,
  Users,
  Building2,
  Activity as ActivityIcon,
  FileText,
  FileCheck2,
  Clock,
  Award,
  Plus,
  FileUp,
  Brain,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle2,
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
    achievements,
    aiInsights,
    complianceItems,
    currentUser
  } = useApp();

  const totalStudentsCount = students.length * 280; // Scaled total representation
  const totalFacultyCount = faculty.length * 35;
  const verifiedEvidenceCount = evidence.filter((e) => e.verificationStatus === 'Verified').length;
  const pendingEvidenceCount = evidence.filter((e) => e.verificationStatus === 'Pending').length;

  return (
    <div className="space-y-5 pb-12">
      {/* Executive Hero Banner - High Density Dark Glass Layout */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0d1424] via-[#121c33] to-[#0f172a] text-white p-6 shadow-xl border border-slate-800">
        {/* Glow background accent */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-sky-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left Welcome Text & Scores */}
          <div className="lg:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-md bg-sky-950/80 border border-sky-500/30 text-sky-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-sky-400" />
              HEI Institutional Readiness Overview • {institution.academicYear}
            </div>

            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              Welcome back, <span className="text-sky-400">{currentUser?.name.split(' ')[0]}</span>
            </h1>

            <p className="text-slate-300 text-xs leading-relaxed max-w-xl">
              Centralized intelligence dashboard tracking activity execution, evidence verification, and real-time accreditation readiness for <strong className="text-white">{institution.name}</strong>.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={openAIAssistant}
                className="px-3.5 py-1.5 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs rounded-lg shadow-sm flex items-center gap-2 transition-all"
              >
                <Brain className="w-4 h-4 text-slate-950" />
                Analyze Institutional Data
              </button>
              <button
                onClick={() => setActiveTab('Accreditation')}
                className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs rounded-lg border border-slate-700 transition-all"
              >
                View NAAC & NBA Trackers
              </button>
            </div>
          </div>

          {/* Right Floating Readiness Score Gauge Card */}
          <div className="lg:col-span-5 bg-[#131826]/90 p-5 rounded-xl border border-slate-800 shadow-xl space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-sky-300">
                Institutional Readiness Index
              </span>
              <span className="text-[10px] bg-emerald-950 text-emerald-400 font-semibold px-2 py-0.5 rounded border border-emerald-500/30">
                NAAC A+ Projected
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-3xl font-mono font-bold text-white tracking-tight">
                  {institution.readinessScore}%
                </div>
                <p className="text-[11px] text-slate-400">Composite Readiness Metric</p>
              </div>

              {/* Progress Bar Visual */}
              <div className="w-20 h-20 relative flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="40"
                    cy="40"
                    r="32"
                    stroke="currentColor"
                    strokeWidth="6"
                    className="text-slate-800"
                    fill="transparent"
                  />
                  <circle
                    cx="40"
                    cy="40"
                    r="32"
                    stroke="currentColor"
                    strokeWidth="6"
                    className="text-sky-400 transition-all duration-1000"
                    fill="transparent"
                    strokeDasharray="201"
                    strokeDashoffset={201 - (201 * institution.readinessScore) / 100}
                    strokeLinecap="round"
                  />
                </svg>
                <span className="absolute text-xs font-mono font-bold text-white">{institution.readinessScore}%</span>
              </div>
            </div>

            {/* Sub-Indicators Grid */}
            <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-800">
              <div className="bg-[#0b0f19] p-2 rounded-lg border border-slate-800/80">
                <span className="text-slate-400 text-[10px] block">Evidence Coverage</span>
                <span className="font-mono font-bold text-sky-400">{institution.evidenceCoverage}%</span>
              </div>
              <div className="bg-[#0b0f19] p-2 rounded-lg border border-slate-800/80">
                <span className="text-slate-400 text-[10px] block">Verification Rate</span>
                <span className="font-mono font-bold text-emerald-400">{institution.verificationRate}%</span>
              </div>
              <div className="bg-[#0b0f19] p-2 rounded-lg border border-slate-800/80">
                <span className="text-slate-400 text-[10px] block">Activity Completion</span>
                <span className="font-mono font-bold text-indigo-300">{institution.activityCompletionRate}%</span>
              </div>
              <div className="bg-[#0b0f19] p-2 rounded-lg border border-slate-800/80">
                <span className="text-slate-400 text-[10px] block">Compliance Readiness</span>
                <span className="font-mono font-bold text-amber-400">{institution.complianceRate}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Total Students */}
        <div
          onClick={() => setActiveTab('Students')}
          className="bg-[#131826] p-4 rounded-xl border border-slate-800 hover:border-sky-500/50 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 bg-sky-950/80 text-sky-400 rounded-lg group-hover:scale-105 transition-transform border border-sky-500/20">
              <GraduationCap className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30">
              +12% YoY
            </span>
          </div>
          <p className="text-xl font-mono font-bold text-white tracking-tight">{totalStudentsCount.toLocaleString()}</p>
          <p className="text-xs text-slate-400 font-medium mt-0.5">Total Enrolled Students</p>
        </div>

        {/* Total Faculty */}
        <div
          onClick={() => setActiveTab('Faculty')}
          className="bg-[#131826] p-4 rounded-xl border border-slate-800 hover:border-sky-500/50 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 bg-indigo-950/80 text-indigo-400 rounded-lg group-hover:scale-105 transition-transform border border-indigo-500/20">
              <Users className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-bold text-indigo-300 bg-indigo-950 px-2 py-0.5 rounded border border-indigo-500/30">
              1:15 FSR
            </span>
          </div>
          <p className="text-xl font-mono font-bold text-white tracking-tight">{totalFacultyCount}</p>
          <p className="text-xs text-slate-400 font-medium mt-0.5">Full-Time Faculty</p>
        </div>

        {/* Total Activities */}
        <div
          onClick={() => setActiveTab('Activities')}
          className="bg-[#131826] p-4 rounded-xl border border-slate-800 hover:border-sky-500/50 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 bg-sky-950/80 text-sky-400 rounded-lg group-hover:scale-105 transition-transform border border-sky-500/20">
              <ActivityIcon className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-bold text-sky-300 bg-sky-950 px-2 py-0.5 rounded border border-sky-500/30">
              128 Tracked
            </span>
          </div>
          <p className="text-xl font-mono font-bold text-white tracking-tight">{activities.length * 32}</p>
          <p className="text-xs text-slate-400 font-medium mt-0.5">Activities & Events</p>
        </div>

        {/* Verified Evidence */}
        <div
          onClick={() => setActiveTab('Evidence Repository')}
          className="bg-[#131826] p-4 rounded-xl border border-slate-800 hover:border-sky-500/50 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 bg-emerald-950/80 text-emerald-400 rounded-lg group-hover:scale-105 transition-transform border border-emerald-500/20">
              <FileCheck2 className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-bold text-amber-300 bg-amber-950 px-2 py-0.5 rounded border border-amber-500/30">
              {pendingEvidenceCount} Pending
            </span>
          </div>
          <p className="text-xl font-mono font-bold text-white tracking-tight">{verifiedEvidenceCount * 42}</p>
          <p className="text-xs text-slate-400 font-medium mt-0.5">Verified Evidence Records</p>
        </div>
      </div>

      {/* Quick Actions Bar */}
      <div className="bg-[#131826] p-4 rounded-xl border border-slate-800 space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Executive Quick Actions
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
          <button
            onClick={openAddActivityModal}
            className="p-2.5 rounded-lg bg-[#182033] hover:bg-[#1e2942] text-slate-200 flex flex-col items-center justify-center text-center gap-1.5 border border-slate-700/60 transition-all"
          >
            <Plus className="w-4 h-4 text-sky-400" />
            <span className="text-[11px] font-medium">Add Activity</span>
          </button>

          <button
            onClick={openUploadEvidenceModal}
            className="p-2.5 rounded-lg bg-[#182033] hover:bg-[#1e2942] text-slate-200 flex flex-col items-center justify-center text-center gap-1.5 border border-slate-700/60 transition-all"
          >
            <FileUp className="w-4 h-4 text-indigo-400" />
            <span className="text-[11px] font-medium">Upload Evidence</span>
          </button>

          <button
            onClick={() => setActiveTab('Verification')}
            className="p-2.5 rounded-lg bg-[#182033] hover:bg-[#1e2942] text-slate-200 flex flex-col items-center justify-center text-center gap-1.5 border border-slate-700/60 transition-all relative"
          >
            {pendingEvidenceCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
            )}
            <FileCheck2 className="w-4 h-4 text-amber-400" />
            <span className="text-[11px] font-medium">Verify Queue</span>
          </button>

          <button
            onClick={() => setActiveTab('Students')}
            className="p-2.5 rounded-lg bg-[#182033] hover:bg-[#1e2942] text-slate-200 flex flex-col items-center justify-center text-center gap-1.5 border border-slate-700/60 transition-all"
          >
            <GraduationCap className="w-4 h-4 text-emerald-400" />
            <span className="text-[11px] font-medium">Add Student</span>
          </button>

          <button
            onClick={() => setActiveTab('Faculty')}
            className="p-2.5 rounded-lg bg-[#182033] hover:bg-[#1e2942] text-slate-200 flex flex-col items-center justify-center text-center gap-1.5 border border-slate-700/60 transition-all"
          >
            <Users className="w-4 h-4 text-sky-400" />
            <span className="text-[11px] font-medium">Add Faculty</span>
          </button>

          <button
            onClick={() => setActiveTab('Reports')}
            className="p-2.5 rounded-lg bg-[#182033] hover:bg-[#1e2942] text-slate-200 flex flex-col items-center justify-center text-center gap-1.5 border border-slate-700/60 transition-all"
          >
            <FileText className="w-4 h-4 text-purple-400" />
            <span className="text-[11px] font-medium">Generate Report</span>
          </button>

          <button
            onClick={() => setActiveTab('Analytics')}
            className="p-2.5 rounded-lg bg-[#182033] hover:bg-[#1e2942] text-slate-200 flex flex-col items-center justify-center text-center gap-1.5 border border-slate-700/60 transition-all"
          >
            <ActivityIcon className="w-4 h-4 text-rose-400" />
            <span className="text-[11px] font-medium">View Analytics</span>
          </button>

          <button
            onClick={openAIAssistant}
            className="p-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-slate-950 font-bold flex flex-col items-center justify-center text-center gap-1.5 shadow-sm transition-all"
          >
            <Brain className="w-4 h-4 text-slate-950" />
            <span className="text-[11px]">Ask AI Engine</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Department Performance + AI Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Department Readiness & Performance Card */}
        <div className="lg:col-span-8 bg-[#131826] p-5 rounded-xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-white text-sm">Departmental Performance Overview</h3>
              <p className="text-xs text-slate-400">Live evidence completion & score by department</p>
            </div>

            <button
              onClick={() => setActiveTab('Departments')}
              className="text-xs font-semibold text-sky-400 hover:text-sky-300 flex items-center gap-1"
            >
              View All Departments <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2.5">
            {departments.map((dept) => (
              <div key={dept.id} className="p-3 bg-[#0b0f19] rounded-lg border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-200">
                  <div className="flex items-center gap-2">
                    <span className="bg-sky-950 text-sky-300 font-mono text-[10px] px-2 py-0.5 rounded border border-sky-500/30">
                      {dept.code}
                    </span>
                    <span>{dept.name}</span>
                  </div>

                  <span className="text-slate-300 font-mono">{dept.performanceScore}% Score</span>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-sky-500 to-indigo-500 h-1.5 rounded-full transition-all duration-500"
                    style={{ width: `${dept.performanceScore}%` }}
                  ></div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-0.5">
                  <span>HOD: {dept.hodName}</span>
                  <span>{dept.activityCount} Activities • {dept.evidenceCompletionRate}% Evidence Verified</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Intelligence Highlights */}
        <div className="lg:col-span-4 bg-[#131826] p-5 rounded-xl border border-slate-800 space-y-3 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <Brain className="w-4 h-4 text-sky-400" />
                <h3 className="font-bold text-xs text-white">AI Institutional Insights</h3>
              </div>
              <span className="text-[10px] font-mono text-sky-300 bg-sky-950 px-2 py-0.5 rounded border border-sky-500/30">
                Real-time
              </span>
            </div>

            <div className="space-y-2.5">
              {aiInsights.slice(0, 3).map((ins) => (
                <div
                  key={ins.id}
                  onClick={() => setActiveTab('AI Insights')}
                  className="bg-[#0b0f19] hover:bg-[#161d2e] p-3 rounded-lg border border-slate-800 cursor-pointer transition-colors space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                      ins.severity === 'critical' ? 'bg-rose-950 text-rose-300 border border-rose-500/30' : 'bg-amber-950 text-amber-300 border border-amber-500/30'
                    }`}>
                      {ins.category}
                    </span>
                    <span className="text-[10px] text-slate-500">{ins.date}</span>
                  </div>
                  <p className="text-xs font-bold text-slate-200 line-clamp-1">{ins.title}</p>
                  <p className="text-[11px] text-slate-400 line-clamp-2">{ins.explanation}</p>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => setActiveTab('AI Insights')}
            className="w-full py-2 bg-sky-600 hover:bg-sky-500 text-slate-950 text-xs font-bold rounded-lg text-center transition-all"
          >
            Open AI Intelligence Suite
          </button>
        </div>
      </div>
    </div>
  );
};
