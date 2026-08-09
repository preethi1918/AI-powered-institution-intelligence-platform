import React from 'react';
import { useApp } from '../../context/AppContext';
import { BookOpen, Award, Users, CheckCircle2 } from 'lucide-react';

export const ProgramManagement: React.FC = () => {
  const { programs } = useApp();

  return (
    <div className="space-y-5 pb-12">
      <div className="bg-[#131826] p-5 rounded-xl border border-slate-800 shadow-sm">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-sky-400" />
          Academic Programs Portfolio
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Degrees, intake capacity, duration, and NBA Tier-1 outcome accreditation tracking
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {programs.map((prog) => (
          <div key={prog.id} className="bg-[#131826] p-5 rounded-xl border border-slate-800 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="bg-[#0b0f19] text-sky-400 font-mono text-[10px] font-bold px-2 py-0.5 rounded border border-slate-800">
                  {prog.code}
                </span>
                <h3 className="text-base font-bold text-white mt-2">{prog.name}</h3>
                <p className="text-xs text-slate-400 mt-0.5">{prog.departmentName}</p>
              </div>

              <span className="bg-emerald-950 text-emerald-400 font-bold text-xs px-2.5 py-0.5 rounded border border-emerald-500/30">
                {prog.degree}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center text-xs bg-[#0b0f19] p-3 rounded-lg border border-slate-800">
              <div>
                <span className="text-[10px] text-slate-500 block">Annual Intake</span>
                <span className="font-extrabold text-slate-200 font-mono">{prog.intake} Seats</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block">Program Duration</span>
                <span className="font-extrabold text-slate-200">{prog.duration}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block">Academic Year</span>
                <span className="font-extrabold text-slate-200">{prog.academicYear}</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-800 text-slate-400">
              <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> NBA Outcome Mapped
              </span>
              <span>100% Course Outcomes Defined</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
