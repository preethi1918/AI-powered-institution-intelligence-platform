import React, { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { computeLiveDashboardStats } from '../../services/statsService';
import { canPerformAction } from '../../config/rbac';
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
  ChevronRight,
  Clock,
  Calendar,
  Building2,
  CheckCircle2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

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
  openUploadEvidenceModal,
}) => {
  const {
    institution,
    students,
    faculty,
    departments,
    activities,
    evidence,
    documents,
    verificationRequests,
    criteriaMetrics,
    complianceItems,
    aiInsights,
    events,
    currentUser,
  } = useApp();

  const stats = useMemo(
    () =>
      computeLiveDashboardStats({
        students,
        faculty,
        departments,
        activities,
        evidence,
        documents,
        verificationRequests,
        criteriaMetrics,
        complianceItems,
      }),
    [
      students,
      faculty,
      departments,
      activities,
      evidence,
      documents,
      verificationRequests,
      criteriaMetrics,
      complianceItems,
    ]
  );

  const isStudent = currentUser?.role === 'student';
  const canQueryAI = canPerformAction(currentUser?.role, 'ai:query');

  const recentActivities = useMemo(() => {
    const list = isStudent
      ? activities.filter(
          (a) =>
            a.submittedBy === currentUser?.id ||
            a.studentId === currentUser?.id ||
            a.departmentId === currentUser?.departmentId
        )
      : activities;
    return [...list]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  }, [activities, isStudent, currentUser]);

  const deptChartData = stats.departmentBreakdown.map((d) => ({
    code: d.code,
    Activities: d.activitiesCount,
    Students: d.studentsCount,
    Faculty: d.facultyCount,
    EvidenceRate: d.evidenceRate,
  }));

  return (
    <div className="space-y-6 pb-10">
      {/* Executive / Role-Tailored Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-900 via-indigo-900 to-slate-900 text-white p-6 sm:p-7 shadow-md border border-blue-800/40">
        <div className="absolute top-0 right-0 w-72 h-72 bg-sky-400/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-sky-200 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-sky-300" />
              {isStudent ? 'Student Activity & Portfolio Hub' : 'Live Institutional Overview'} •{' '}
              {institution.academicYear}
            </div>

            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              Welcome back,{' '}
              <span className="text-sky-300">{currentUser?.name || 'Administrator'}</span>
            </h1>

            <p className="text-slate-200 text-xs sm:text-sm leading-relaxed max-w-xl">
              {isStudent
                ? `Submit certifications, internships, hackathons, projects, and track verification progress at ${institution.name}.`
                : `Real-time institutional telemetry across ${stats.totalDepartments} departments, ${stats.totalActivities} logged activities, and ${stats.totalEvidenceAndDocs} repository records for ${institution.name}.`}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              {canQueryAI ? (
                <button
                  onClick={openAIAssistant}
                  className="px-4 py-2 bg-white hover:bg-sky-50 text-blue-950 font-bold text-xs rounded-xl shadow-xs flex items-center gap-2 transition-all"
                >
                  <Brain className="w-4 h-4 text-blue-700" />
                  Analyze Institutional Data
                </button>
              ) : (
                <button
                  onClick={openAddActivityModal}
                  className="px-4 py-2 bg-white hover:bg-sky-50 text-blue-950 font-bold text-xs rounded-xl shadow-xs flex items-center gap-2 transition-all"
                >
                  <Plus className="w-4 h-4 text-blue-700" />
                  Submit New Activity
                </button>
              )}

              {!isStudent && (
                <button
                  onClick={() => setActiveTab('Accreditation')}
                  className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs rounded-xl border border-white/20 transition-all"
                >
                  View NAAC & NBA Trackers
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white/10 backdrop-blur-md p-5 rounded-2xl border border-white/20 space-y-3">
            <div className="flex items-center justify-between border-b border-white/15 pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-sky-200">
                Accreditation Readiness Index
              </span>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-200 font-semibold px-2.5 py-0.5 rounded-full border border-emerald-400/30">
                Computed Live
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-3xl font-mono font-bold text-white tracking-tight">
                  {stats.readinessScore}%
                </div>
                <p className="text-[11px] text-slate-300">
                  Weighted Readiness (Evidence, Verification, Activities, Compliance)
                </p>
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
                    className="text-sky-300 transition-all duration-700"
                    fill="transparent"
                    strokeDasharray="201"
                    strokeDashoffset={201 - (201 * stats.readinessScore) / 100}
                    strokeLinecap="round"
                  />
                </svg>
                <span className="absolute text-xs font-mono font-bold text-white">
                  {stats.readinessScore}%
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-white/15">
              <div className="bg-slate-950/30 p-2.5 rounded-xl border border-white/10">
                <span className="text-slate-300 text-[10px] block">Evidence Coverage</span>
                <span className="font-mono font-bold text-sky-300">{stats.evidenceCoverage}%</span>
              </div>
              <div className="bg-slate-950/30 p-2.5 rounded-xl border border-white/10">
                <span className="text-slate-300 text-[10px] block">Verification Rate</span>
                <span className="font-mono font-bold text-emerald-300">
                  {stats.verificationRate}%
                </span>
              </div>
              <div className="bg-slate-950/30 p-2.5 rounded-xl border border-white/10">
                <span className="text-slate-300 text-[10px] block">Activity Verified</span>
                <span className="font-mono font-bold text-indigo-200">
                  {stats.activityCompletionRate}%
                </span>
              </div>
              <div className="bg-slate-950/30 p-2.5 rounded-xl border border-white/10">
                <span className="text-slate-300 text-[10px] block">Compliance Done</span>
                <span className="font-mono font-bold text-amber-300">{stats.complianceRate}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Live KPI Cards Grid (No Fake Multipliers) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <button
          type="button"
          onClick={() => !isStudent && setActiveTab('Students')}
          className="text-left bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 hover:border-blue-300 hover:shadow-md transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-blue-50 text-blue-700 rounded-xl border border-blue-100">
              <GraduationCap className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              {stats.activeStudents} Active
            </span>
          </div>
          <p className="text-2xl font-mono font-bold text-slate-900">{stats.totalStudents}</p>
          <p className="text-xs text-slate-500 font-medium mt-1">Registered Students</p>
        </button>

        <button
          type="button"
          onClick={() => !isStudent && setActiveTab('Faculty')}
          className="text-left bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 hover:border-indigo-300 hover:shadow-md transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-indigo-50 text-indigo-700 rounded-xl border border-indigo-100">
              <Users className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-200">
              {stats.totalDepartments} Depts
            </span>
          </div>
          <p className="text-2xl font-mono font-bold text-slate-900">{stats.totalFaculty}</p>
          <p className="text-xs text-slate-500 font-medium mt-1">Faculty Members</p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('Activities')}
          className="text-left bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 hover:border-sky-300 hover:shadow-md transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-sky-50 text-sky-700 rounded-xl border border-sky-100">
              <ActivityIcon className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-full border border-sky-200">
              {stats.totalParticipation.toLocaleString()} Participants
            </span>
          </div>
          <p className="text-2xl font-mono font-bold text-slate-900">{stats.totalActivities}</p>
          <p className="text-xs text-slate-500 font-medium mt-1">Tracked Activities</p>
        </button>

        <button
          type="button"
          onClick={() => !isStudent && setActiveTab('Verification')}
          className="text-left bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 hover:border-amber-300 hover:shadow-md transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-amber-50 text-amber-700 rounded-xl border border-amber-100">
              <Clock className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
              Action Queue
            </span>
          </div>
          <p className="text-2xl font-mono font-bold text-slate-900">
            {stats.pendingApprovalsCount + stats.pendingCount}
          </p>
          <p className="text-xs text-slate-500 font-medium mt-1">Pending Approvals & Docs</p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('Evidence Repository')}
          className="text-left bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 hover:border-emerald-300 hover:shadow-md transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-100">
              <FileCheck2 className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              {stats.verificationRate}% Verified
            </span>
          </div>
          <p className="text-2xl font-mono font-bold text-slate-900">{stats.verifiedCount}</p>
          <p className="text-xs text-slate-500 font-medium mt-1">Verified Evidence Records</p>
        </button>
      </div>

      {/* Quick Actions Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Quick Actions</h3>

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

          {!isStudent && (
            <>
              <button
                onClick={() => setActiveTab('Verification')}
                className="p-3 rounded-xl bg-slate-50 hover:bg-amber-50 hover:border-amber-200 text-slate-700 hover:text-amber-800 flex flex-col items-center justify-center text-center gap-1.5 border border-slate-200 transition-all relative"
              >
                {stats.pendingCount > 0 && (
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
                onClick={() => setActiveTab('Departments')}
                className="p-3 rounded-xl bg-slate-50 hover:bg-sky-50 hover:border-sky-200 text-slate-700 hover:text-sky-800 flex flex-col items-center justify-center text-center gap-1.5 border border-slate-200 transition-all"
              >
                <Building2 className="w-4 h-4 text-sky-600" />
                <span className="text-[11px] font-semibold">Departments</span>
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
            </>
          )}

          {canQueryAI && (
            <button
              onClick={openAIAssistant}
              className="p-3 rounded-xl bg-gradient-to-r from-blue-700 to-indigo-600 hover:from-blue-800 hover:to-indigo-700 text-white font-semibold flex flex-col items-center justify-center text-center gap-1.5 shadow-xs transition-all"
            >
              <Brain className="w-4 h-4 text-white" />
              <span className="text-[11px]">Ask AI Engine</span>
            </button>
          )}
        </div>
      </div>

      {/* Interactive Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                Departmental Activity & Evidence Statistics
              </h3>
              <p className="text-xs text-slate-500">
                Live breakdown of activities, students, and verified evidence coverage per department
              </p>
            </div>
            {!isStudent && (
              <button
                onClick={() => setActiveTab('Departments')}
                className="text-xs font-semibold text-blue-700 hover:text-blue-800 flex items-center gap-1 shrink-0"
              >
                Departments <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="h-64 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="code" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip />
                <Bar dataKey="Activities" fill="#2563eb" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Students" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
                <Bar dataKey="EvidenceRate" name="Evidence Verified %" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-sm sm:text-base">Verification Breakdown</h3>
              <p className="text-xs text-slate-500">{stats.totalEvidenceAndDocs} total records</p>
            </div>
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          </div>

          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.verificationDistribution}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={42}
                  outerRadius={68}
                  paddingAngle={3}
                >
                  {stats.verificationDistribution.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2 text-xs border-t border-slate-100 pt-3">
            {stats.verificationDistribution.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-slate-700 font-medium">{item.name}</span>
                </div>
                <span className="font-mono font-bold text-slate-900">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Institutional Activities + AI Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                Recent Institutional Activities & Events
              </h3>
              <p className="text-xs text-slate-500">
                Latest submissions and scheduled academic events ({events.length} upcoming/tracked events)
              </p>
            </div>
            <button
              onClick={() => setActiveTab('Activities')}
              className="text-xs font-semibold text-blue-700 hover:text-blue-800 flex items-center gap-1"
            >
              View All <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {recentActivities.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                No activities recorded yet. Click "Add Activity" to create the first submission.
              </p>
            ) : (
              recentActivities.map((act) => (
                <div
                  key={act.id}
                  onClick={() => setActiveTab('Activities')}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50 px-2 rounded-xl cursor-pointer transition-colors"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold bg-blue-50 text-blue-700 px-2 py-0.5 rounded border border-blue-200">
                        {act.category}
                      </span>
                      <span className="text-[11px] text-slate-500 truncate">{act.departmentName}</span>
                    </div>
                    <p className="text-xs font-bold text-slate-900 truncate">{act.title}</p>
                    <p className="text-[11px] text-slate-500 flex items-center gap-2">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> {act.date}
                      </span>
                      <span>•</span>
                      <span>{act.participantsCount} Participants</span>
                    </p>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border w-fit shrink-0 ${
                      act.status === 'Verified'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : act.status === 'Rejected'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                  >
                    {act.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="lg:col-span-4 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Brain className="w-4 h-4 text-blue-700" />
                <h3 className="font-bold text-sm text-slate-900">AI Institutional Alerts</h3>
              </div>
              <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                Live Radar
              </span>
            </div>

            <div className="space-y-2.5">
              {aiInsights.slice(0, 3).map((ins) => (
                <button
                  type="button"
                  key={ins.id}
                  onClick={() => setActiveTab(isStudent ? 'Notifications' : 'AI Insights')}
                  className="w-full text-left bg-slate-50 hover:bg-slate-100 p-3 rounded-xl border border-slate-200/80 transition-colors space-y-1"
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
                  <p className="text-[11px] text-slate-600 line-clamp-2">{ins.explanation}</p>
                </button>
              ))}
            </div>
          </div>

          {!isStudent && (
            <button
              onClick={() => setActiveTab('AI Insights')}
              className="w-full py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-xl text-center transition-all shadow-xs"
            >
              Open AI Intelligence Suite
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
