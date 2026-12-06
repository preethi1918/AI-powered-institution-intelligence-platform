import React from 'react';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../common/UIPrimitives';
import { BookOpen, CheckCircle2 } from 'lucide-react';

export const ProgramManagement: React.FC = () => {
  const { programs } = useApp();

  return (
    <div className="space-y-5 pb-12">
      <PageHeader
        title="Academic Programs Portfolio"
        subtitle="Degrees, intake capacity, duration, and NBA Tier-1 outcome accreditation tracking"
        icon={<BookOpen className="w-5 h-5" />}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {programs.map((prog) => (
          <div key={prog.id} className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="bg-blue-50 text-blue-700 font-mono text-[10px] font-bold px-2.5 py-0.5 rounded-md border border-blue-200">
                  {prog.code}
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-2">{prog.name}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{prog.departmentName}</p>
              </div>

              <span className="bg-emerald-50 text-emerald-700 font-bold text-xs px-2.5 py-0.5 rounded-full border border-emerald-200 shrink-0">
                {prog.degree}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-200/70">
              <div>
                <span className="text-[10px] text-slate-500 block">Annual Intake</span>
                <span className="font-bold text-slate-900 font-mono">{prog.intake} Seats</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block">Duration</span>
                <span className="font-bold text-slate-900">{prog.duration}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block">Academic Year</span>
                <span className="font-bold text-slate-900">{prog.academicYear}</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 text-slate-500">
              <span className="flex items-center gap-1.5 text-emerald-700 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> NBA Outcome Mapped
              </span>
              <span>Course Outcomes Defined</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
