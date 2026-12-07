import React, { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { computeLiveDashboardStats } from '../../services/statsService';
import { PageHeader } from '../common/UIPrimitives';
import {
  BarChart3,
  GraduationCap,
  Award,
  Briefcase,
  BookOpen,
  TrendingUp,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  Legend,
} from 'recharts';

const CHART_COLORS = [
  '#2563eb',
  '#0ea5e9',
  '#10b981',
  '#6366f1',
  '#f59e0b',
  '#ec4899',
  '#14b8a6',
  '#8b5cf6',
];

export const AnalyticsDashboard: React.FC = () => {
  const {
    students,
    faculty,
    departments,
    activities,
    evidence,
    documents,
    verificationRequests,
    criteriaMetrics,
    complianceItems,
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

  // Live Department Comparison Data
  const deptComparisonData = useMemo(() => {
    return stats.departmentBreakdown.map((d) => {
      const deptFaculty = faculty.filter((f) => f.departmentId === d.id);
      const publications = deptFaculty.reduce((sum, f) => sum + (f.publicationsCount || 0), 0);
      const patents = deptFaculty.reduce((sum, f) => sum + (f.patentsCount || 0), 0);
      return {
        name: d.code,
        Score: d.performanceScore,
        EvidenceRate: d.evidenceRate,
        Activities: d.activitiesCount,
        Publications: publications,
        Patents: patents,
      };
    });
  }, [stats.departmentBreakdown, faculty]);

  // Live Activity Participation by Category
  const categoryBreakdown = useMemo(() => {
    const map = new Map<string, { count: number; participants: number }>();
    for (const act of activities) {
      const prev = map.get(act.category) || { count: 0, participants: 0 };
      map.set(act.category, {
        count: prev.count + 1,
        participants: prev.participants + (act.participantsCount || 0),
      });
    }
    return Array.from(map.entries())
      .map(([name, val], idx) => ({
        name,
        value: val.count,
        participants: val.participants,
        color: CHART_COLORS[idx % CHART_COLORS.length],
      }))
      .sort((a, b) => b.value - a.value);
  }, [activities]);

  // Live Student CGPA & Performance Trend by Academic Semester
  const studentPerformanceTrends = useMemo(() => {
    const semMap = new Map<number, { count: number; cgpaSum: number; activitiesSum: number }>();
    for (const s of students) {
      const sem = s.semester || 4;
      const prev = semMap.get(sem) || { count: 0, cgpaSum: 0, activitiesSum: 0 };
      semMap.set(sem, {
        count: prev.count + 1,
        cgpaSum: prev.cgpaSum + (s.cgpa || 8.0),
        activitiesSum: prev.activitiesSum + (s.activityCount || 0),
      });
    }
    return Array.from(semMap.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([sem, data]) => ({
        semester: `Sem ${sem}`,
        AvgCGPA: Number((data.cgpaSum / data.count).toFixed(2)),
        AvgActivities: Number((data.activitiesSum / data.count).toFixed(1)),
      }));
  }, [students]);

  // Certification & Internship & Research Live Counts
  const certificationsCount =
    activities.filter((a) => a.category === 'Certification').length +
    documents.filter((d) => d.recordType === 'Certificate').length;
  const internshipsCount = activities.filter(
    (a) => a.category === 'Internship' || a.category === 'Placement'
  ).length;
  const totalPublications = faculty.reduce((sum, f) => sum + (f.publicationsCount || 0), 0);
  const totalPatents = faculty.reduce((sum, f) => sum + (f.patentsCount || 0), 0);

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        title="Institutional Analytics & Visual Intelligence"
        subtitle="Live analytics computed from student records, faculty research, activities, certifications, internships, and verified evidence"
        icon={<BarChart3 className="w-5 h-5" />}
      />

      {/* Institutional Analytics KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Certification Records</span>
            <Award className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-mono font-bold text-slate-900">{certificationsCount}</p>
          <p className="text-[11px] text-slate-500">Student & institutional certificates tracked</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Internships & Placements</span>
            <Briefcase className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-mono font-bold text-slate-900">{internshipsCount}</p>
          <p className="text-[11px] text-slate-500">Industry immersion & internship submissions</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Faculty Research Output</span>
            <BookOpen className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-2xl font-mono font-bold text-slate-900">{totalPublications}</p>
          <p className="text-[11px] text-slate-500">{totalPatents} patents granted/filed</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Participation</span>
            <GraduationCap className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-mono font-bold text-slate-900">
            {stats.totalParticipation.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-500">
            Across {activities.length} activities ({stats.verificationRate}% evidence verified)
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Department Comparison Bar Chart */}
        <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">
                Department Comparison: Performance & Evidence Verification (%)
              </h3>
              <p className="text-xs text-slate-500">Live departmental metrics across academic units</p>
            </div>
            <span className="text-xs font-mono text-slate-400">Live Data</span>
          </div>

          <div className="h-64 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptComparisonData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" stroke="#64748B" />
                <YAxis domain={[0, 100]} stroke="#64748B" />
                <Tooltip />
                <Legend />
                <Bar dataKey="Score" name="Performance %" fill="#2563EB" radius={[6, 6, 0, 0]} />
                <Bar
                  dataKey="EvidenceRate"
                  name="Verified Evidence %"
                  fill="#10B981"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Activity Category Distribution */}
        <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 text-sm">Activity Category Distribution</h3>

          <div className="h-44 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryBreakdown}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={38}
                  outerRadius={68}
                >
                  {categoryBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1.5 text-xs max-h-36 overflow-y-auto">
            {categoryBreakdown.map((cat) => (
              <div key={cat.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: cat.color }}
                  />
                  <span className="text-slate-700 font-medium">{cat.name}</span>
                </div>
                <span className="font-mono font-bold text-slate-800">
                  {cat.value} ({cat.participants} pax)
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Student Performance Trends */}
        <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-600" />
                Student Performance & Engagement Trends
              </h3>
              <p className="text-xs text-slate-500">Average CGPA and activity count by semester</p>
            </div>
          </div>

          <div className="h-60 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={studentPerformanceTrends}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="semester" stroke="#64748B" />
                <YAxis stroke="#64748B" />
                <Tooltip />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="AvgCGPA"
                  name="Avg CGPA"
                  stroke="#1D4ED8"
                  fill="#DBEAFE"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="AvgActivities"
                  name="Avg Activities"
                  stroke="#10B981"
                  fill="#D1FAE5"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Faculty Research Output by Department */}
        <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">
              Faculty Research Publications & Patents by Department
            </h3>
            <p className="text-xs text-slate-500">Aggregated from live faculty registry</p>
          </div>

          <div className="h-60 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptComparisonData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" stroke="#64748B" />
                <YAxis stroke="#64748B" />
                <Tooltip />
                <Legend />
                <Bar dataKey="Publications" fill="#6366F1" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Patents" fill="#F59E0B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
