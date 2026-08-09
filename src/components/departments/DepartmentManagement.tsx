import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Department } from '../../types';
import { Building2, Users, GraduationCap, Activity, FileCheck2, BarChart3, ChevronRight, X } from 'lucide-react';

export const DepartmentManagement: React.FC = () => {
  const { departments, activities, faculty, students, evidence } = useApp();
  const [selectedDept, setSelectedDept] = useState<Department | null>(null);

  return (
    <div className="space-y-5 pb-12">
      <div className="bg-[#131826] p-5 rounded-xl border border-slate-800 shadow-sm">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Building2 className="w-5 h-5 text-sky-400" />
          Academic Departments & Analytics
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Monitor departmental readiness, faculty metrics, student involvement, and evidence completion
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {departments.map((dept) => {
          const deptActivities = activities.filter((a) => a.departmentId === dept.id);
          const deptEvidence = evidence.filter((e) => e.departmentId === dept.id);
          const verifiedEvCount = deptEvidence.filter((e) => e.verificationStatus === 'Verified').length;

          return (
            <div
              key={dept.id}
              onClick={() => setSelectedDept(dept)}
              className="bg-[#131826] p-5 rounded-xl border border-slate-800 hover:border-slate-700 transition-all cursor-pointer space-y-4 group relative"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="bg-[#0b0f19] text-sky-400 font-mono text-[10px] font-bold px-2 py-0.5 rounded border border-slate-800">
                    {dept.code}
                  </span>
                  <h3 className="text-base font-bold text-white group-hover:text-sky-400 transition-colors mt-2">
                    {dept.name}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">HOD: {dept.hodName}</p>
                </div>

                <div className="p-2 bg-[#0b0f19] text-sky-400 rounded-lg group-hover:scale-105 transition-transform border border-slate-800">
                  <BarChart3 className="w-4 h-4" />
                </div>
              </div>

              {/* Progress bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-400">Performance Score</span>
                  <span className="text-sky-400 font-mono font-bold">{dept.performanceScore}%</span>
                </div>
                <div className="w-full bg-[#0b0f19] rounded-full h-1.5 overflow-hidden border border-slate-800">
                  <div
                    className="bg-sky-500 h-1.5 rounded-full"
                    style={{ width: `${dept.performanceScore}%` }}
                  ></div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-xs pt-2 border-t border-slate-800">
                <div className="bg-[#0b0f19] p-2 rounded border border-slate-800">
                  <span className="text-[10px] text-slate-500 block">Faculty</span>
                  <span className="font-bold text-slate-200 font-mono">{dept.facultyCount}</span>
                </div>
                <div className="bg-[#0b0f19] p-2 rounded border border-slate-800">
                  <span className="text-[10px] text-slate-500 block">Students</span>
                  <span className="font-bold text-slate-200 font-mono">{dept.studentCount}</span>
                </div>
                <div className="bg-[#0b0f19] p-2 rounded border border-slate-800">
                  <span className="text-[10px] text-slate-500 block">Activities</span>
                  <span className="font-bold text-slate-200 font-mono">{deptActivities.length || dept.activityCount}</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-800 text-slate-400">
                <span>Evidence Coverage</span>
                <span className="font-bold text-emerald-400 font-mono">{dept.evidenceCompletionRate}% Verified</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Department Modal */}
      {selectedDept && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#131826] rounded-xl shadow-2xl border border-slate-800 w-full max-w-2xl p-6 relative">
            <button
              onClick={() => setSelectedDept(null)}
              className="p-1.5 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800 absolute top-4 right-4"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-4">
              <div className="border-b border-slate-800 pb-4">
                <span className="text-xs font-mono font-bold text-sky-400 bg-[#0b0f19] px-2.5 py-1 rounded border border-slate-800">
                  {selectedDept.code}
                </span>
                <h3 className="text-lg font-bold text-white mt-2">{selectedDept.name}</h3>
                <p className="text-xs text-slate-400">Head of Department: {selectedDept.hodName}</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="bg-[#0b0f19] p-3 rounded-lg border border-slate-800">
                  <span className="text-[10px] font-bold uppercase text-sky-400 block">Faculty</span>
                  <span className="text-xl font-extrabold text-sky-200 font-mono">{selectedDept.facultyCount}</span>
                </div>
                <div className="bg-[#0b0f19] p-3 rounded-lg border border-slate-800">
                  <span className="text-[10px] font-bold uppercase text-indigo-400 block">Students</span>
                  <span className="text-xl font-extrabold text-indigo-200 font-mono">{selectedDept.studentCount}</span>
                </div>
                <div className="bg-[#0b0f19] p-3 rounded-lg border border-slate-800">
                  <span className="text-[10px] font-bold uppercase text-amber-400 block">Activities</span>
                  <span className="text-xl font-extrabold text-amber-200 font-mono">{selectedDept.activityCount}</span>
                </div>
                <div className="bg-[#0b0f19] p-3 rounded-lg border border-slate-800">
                  <span className="text-[10px] font-bold uppercase text-emerald-400 block">Performance</span>
                  <span className="text-xl font-extrabold text-emerald-200 font-mono">{selectedDept.performanceScore}%</span>
                </div>
              </div>

              <div className="bg-[#0b0f19] p-4 rounded-lg border border-slate-800 space-y-2 text-xs">
                <h4 className="font-bold text-slate-200">Departmental Intelligence Assessment</h4>
                <p className="text-slate-400 leading-relaxed">
                  The {selectedDept.name} department maintains high compliance with NAAC Criterion 2 & NBA Tier-1 course outcomes attainment. Student hackathon involvement and co-curricular submissions have exceeded target baseline metrics for AY 2025-26.
                </p>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => setSelectedDept(null)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-lg"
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
