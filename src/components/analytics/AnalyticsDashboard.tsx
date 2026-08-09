import React from 'react';
import { useApp } from '../../context/AppContext';
import { BarChart3, TrendingUp, PieChart as PieChartIcon, Activity } from 'lucide-react';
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
  LineChart,
  Line
} from 'recharts';

export const AnalyticsDashboard: React.FC = () => {
  const { departments, activities, evidence, criteriaMetrics } = useApp();

  const deptData = departments.map((d) => ({
    name: d.code,
    Score: d.performanceScore,
    Activities: d.activityCount,
    Evidence: d.evidenceCompletionRate
  }));

  const categoryCounts = [
    { name: 'Innovation', value: 35, color: '#3B82F6' },
    { name: 'Research', value: 28, color: '#6366F1' },
    { name: 'Extension', value: 22, color: '#10B981' },
    { name: 'Academic', value: 18, color: '#F59E0B' },
    { name: 'Co-curricular', value: 15, color: '#EC4899' }
  ];

  const trendData = [
    { month: 'Jan', Score: 78, VerifiedEv: 42 },
    { month: 'Feb', Score: 80, VerifiedEv: 55 },
    { month: 'Mar', Score: 82, VerifiedEv: 68 },
    { month: 'Apr', Score: 83, VerifiedEv: 74 },
    { month: 'May', Score: 85, VerifiedEv: 82 },
    { month: 'Jun', Score: 86, VerifiedEv: 88 }
  ];

  return (
    <div className="space-y-6 pb-12">
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-blue-700" />
          Institutional Analytics & Visual Intelligence
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Quantitative charts mapping activity distribution, departmental performance, and evidence verification trends
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Department Score Comparison Bar Chart */}
        <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm">Department Performance Scores (%)</h3>
            <span className="text-xs font-mono text-slate-400">AY 2025-26</span>
          </div>

          <div className="h-64 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" stroke="#64748B" />
                <YAxis domain={[0, 100]} stroke="#64748B" />
                <Tooltip />
                <Bar dataKey="Score" fill="#2563EB" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Evidence" fill="#0EA5E9" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Activity Category Pie Chart */}
        <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 text-sm">Activity Distribution</h3>

          <div className="h-48 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryCounts} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70}>
                  {categoryCounts.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1.5 text-xs">
            {categoryCounts.map((cat) => (
              <div key={cat.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }}></span>
                  <span className="text-slate-700 font-medium">{cat.name}</span>
                </div>
                <span className="font-bold text-slate-800">{cat.value}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Readiness Trend Line Chart */}
        <div className="lg:col-span-12 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm">6-Month Institutional Readiness Growth</h3>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
              +8% Overall
            </span>
          </div>

          <div className="h-64 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="month" stroke="#64748B" />
                <YAxis domain={[50, 100]} stroke="#64748B" />
                <Tooltip />
                <Line type="monotone" dataKey="Score" stroke="#1D4ED8" strokeWidth={3} dot={{ r: 5 }} />
                <Line type="monotone" dataKey="VerifiedEv" stroke="#10B981" strokeWidth={2} strokeDasharray="5 5" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
