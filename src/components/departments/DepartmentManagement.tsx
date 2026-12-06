import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Department } from '../../types';
import { PageHeader } from '../common/UIPrimitives';
import { Building2, BarChart3, X } from 'lucide-react';

export const DepartmentManagement: React.FC = () => {
  const { departments, activities } = useApp();
  const [selectedDept, setSelectedDept] = useState<Department | null>(null);

  return (
    <div className="space-y-5 pb-12">
      <PageHeader
        title="Academic Departments & Analytics"
        subtitle="Monitor departmental readiness, faculty metrics, student involvement, and evidence completion"
        icon={<Building2 className="w-5 h-5" />}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {departments.map((dept) => {
          const deptActivities = activities.filter((a) => a.departmentId === dept.id);

          return (
            <button
              type="button"
              key={dept.id}
              onClick={() => setSelectedDept(dept)}
              className="text-left bg-white p-5 rounded-2xl border border-slate-200/90 hover:border-blue-300 hover:shadow-md transition-all space-y-4 group"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="bg-blue-50 text-blue-700 font-mono text-[10px] font-bold px-2.5 py-0.5 rounded-md border border-blue-200">
                    {dept.code}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-700 transition-colors mt-2">
                    {dept.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">HOD: {dept.hodName}</p>
                </div>

                <div className="p-2 bg-slate-50 text-blue-700 rounded-xl border border-slate-200 shrink-0">
                  <BarChart3 className="w-4 h-4" />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-500">Performance Score</span>
                  <span className="text-blue-700 font-mono font-bold">{dept.performanceScore}%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200/70">
                  <div
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 h-2 rounded-full"
                    style={{ width: `${dept.performanceScore}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-xs pt-2 border-t border-slate-100">
                <div className="bg-slate-50 p-2 rounded-xl border border-slate-200/70">
                  <span className="text-[10px] text-slate-500 block">Faculty</span>
                  <span className="font-bold text-slate-900 font-mono">{dept.facultyCount}</span>
                </div>
                <div className="bg-slate-50 p-2 rounded-xl border border-slate-200/70">
                  <span className="text-[10px] text-slate-500 block">Students</span>
                  <span className="font-bold text-slate-900 font-mono">{dept.studentCount}</span>
                </div>
                <div className="bg-slate-50 p-2 rounded-xl border border-slate-200/70">
                  <span className="text-[10px] text-slate-500 block">Activities</span>
                  <span className="font-bold text-slate-900 font-mono">{deptActivities.length || dept.activityCount}</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 text-slate-500">
                <span>Evidence Coverage</span>
                <span className="font-bold text-emerald-700 font-mono">{dept.evidenceCompletionRate}% Verified</span>
              </div>
            </button>
          );
        })}
      </div>

      {selectedDept && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl p-6 relative">
            <button
              onClick={() => setSelectedDept(null)}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 absolute top-4 right-4"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-4">
              <div className="border-b border-slate-100 pb-4">
                <span className="text-xs font-mono font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-200">
                  {selectedDept.code}
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-2">{selectedDept.name}</h3>
                <p className="text-xs text-slate-500">Head of Department: {selectedDept.hodName}</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="bg-sky-50 p-3 rounded-xl border border-sky-200/70">
                  <span className="text-[10px] font-bold uppercase text-sky-700 block">Faculty</span>
                  <span className="text-xl font-extrabold text-sky-900 font-mono">{selectedDept.facultyCount}</span>
                </div>
                <div className="bg-indigo-50 p-3 rounded-xl border border-indigo-200/70">
                  <span className="text-[10px] font-bold uppercase text-indigo-700 block">Students</span>
                  <span className="text-xl font-extrabold text-indigo-900 font-mono">{selectedDept.studentCount}</span>
                </div>
                <div className="bg-amber-50 p-3 rounded-xl border border-amber-200/70">
                  <span className="text-[10px] font-bold uppercase text-amber-700 block">Activities</span>
                  <span className="text-xl font-extrabold text-amber-900 font-mono">{selectedDept.activityCount}</span>
                </div>
                <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-200/70">
                  <span className="text-[10px] font-bold uppercase text-emerald-700 block">Performance</span>
                  <span className="text-xl font-extrabold text-emerald-900 font-mono">{selectedDept.performanceScore}%</span>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/70 space-y-2 text-xs">
                <h4 className="font-bold text-slate-900">Departmental Intelligence Assessment</h4>
                <p className="text-slate-600 leading-relaxed">
                  The {selectedDept.name} department tracks NAAC Criterion 2 & NBA Tier-1 course outcome attainment with verified activity logs and faculty participation records.
                </p>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => setSelectedDept(null)}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl"
                >
                  Close Department Analytics
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
