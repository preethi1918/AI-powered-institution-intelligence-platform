import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { AccreditationFramework, CriterionMetric } from '../../types';
import { Award, CheckCircle2, AlertTriangle, ShieldCheck, ChevronRight, BarChart3, FileText } from 'lucide-react';

const frameworksList: { id: AccreditationFramework; name: string; desc: string; score: string }[] = [
  { id: 'NAAC', name: 'NAAC Accreditation', desc: 'National Assessment and Accreditation Council (7 Criteria)', score: 'Grade A+ (3.52)' },
  { id: 'NBA', name: 'NBA Tier-1 Outcome', desc: 'National Board of Accreditation for Engineering Programs', score: '3 Programs Accredited' },
  { id: 'NIRF', name: 'NIRF Ranking', desc: 'National Institutional Ranking Framework Parameters', score: 'Rank Band 101-150' },
  { id: 'AISHE', name: 'AISHE Portal', desc: 'All India Survey on Higher Education Data DCF-II', score: 'Completed 2025' },
  { id: 'AICTE', name: 'AICTE Mandate', desc: 'All India Council for Technical Education Approval', score: 'Compliant' },
  { id: 'UGC', name: 'UGC Autonomous', desc: 'University Grants Commission Autonomous Guidelines', score: 'Compliant' },
  { id: 'NEP 2020', name: 'NEP 2020 Credit', desc: 'National Education Policy Multidisciplinary Framework', score: 'Credit Bank Active' }
];

export const AccreditationCenter: React.FC = () => {
  const { criteriaMetrics, institution } = useApp();
  const [activeFramework, setActiveFramework] = useState<AccreditationFramework>('NAAC');

  const filteredMetrics = criteriaMetrics.filter((m) => m.framework === activeFramework);

  return (
    <div className="space-y-6 pb-12">
      {/* Disclaimer Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white p-6 rounded-2xl border border-blue-700/40 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-sky-300" />
            <h2 className="text-lg font-extrabold text-white">Institutional Accreditation & Readiness Hub</h2>
          </div>
          <p className="text-xs text-slate-300">
            Internal readiness tracking engine for NAAC, NBA, NIRF, AISHE, and AICTE compliance.
          </p>
        </div>

        <span className="text-[10px] font-mono text-sky-200 bg-white/10 px-3 py-1 rounded-full border border-white/20 whitespace-nowrap">
          Internal HEI Prototype Engine
        </span>
      </div>

      {/* Framework Cards Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {frameworksList.map((fw) => {
          const isSel = activeFramework === fw.id;
          return (
            <button
              key={fw.id}
              onClick={() => setActiveFramework(fw.id)}
              className={`p-3.5 rounded-2xl border text-left transition-all space-y-1 ${
                isSel
                  ? 'bg-blue-700 text-white border-blue-700 shadow-md ring-2 ring-sky-300'
                  : 'bg-white text-slate-800 border-slate-200 hover:border-blue-300'
              }`}
            >
              <span className={`text-[10px] font-bold uppercase tracking-wider block ${isSel ? 'text-sky-200' : 'text-blue-700'}`}>
                {fw.id}
              </span>
              <p className="font-extrabold text-xs truncate">{fw.name}</p>
              <p className={`text-[10px] font-mono ${isSel ? 'text-slate-200' : 'text-slate-500'}`}>{fw.score}</p>
            </button>
          );
        })}
      </div>

      {/* Selected Framework Criteria Breakdown */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              {activeFramework} Criteria Breakdown & Evidence Status
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Target vs current scores and verified evidence coverage
            </p>
          </div>

          <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            {filteredMetrics.length} Active Criteria Tracked
          </span>
        </div>

        <div className="space-y-4">
          {filteredMetrics.map((crit) => (
            <div key={crit.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200/60 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="bg-blue-100 text-blue-800 font-mono text-xs font-bold px-2.5 py-0.5 rounded-md">
                    {crit.criterionCode}
                  </span>
                  <h4 className="font-bold text-slate-900 text-sm">{crit.criterionTitle}</h4>
                </div>

                <span
                  className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border w-fit ${
                    crit.status === 'Completed'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : crit.status === 'Needs Attention'
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-blue-50 text-blue-800 border-blue-200'
                  }`}
                >
                  {crit.status}
                </span>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">{crit.description}</p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
                <div className="bg-white p-2.5 rounded-xl border border-slate-200/80">
                  <span className="text-[10px] text-slate-400 block">Target Score</span>
                  <span className="font-bold text-slate-800">{crit.targetScore} / 4.00</span>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-slate-200/80">
                  <span className="text-[10px] text-slate-400 block">Current Score</span>
                  <span className="font-bold text-blue-700">{crit.currentScore} / 4.00</span>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-slate-200/80">
                  <span className="text-[10px] text-slate-400 block">Available Evidence</span>
                  <span className="font-bold text-emerald-700">
                    {crit.availableEvidenceCount} / {crit.requiredEvidenceCount} Files
                  </span>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-slate-200/80">
                  <span className="text-[10px] text-slate-400 block">Verified Evidence</span>
                  <span className="font-bold text-indigo-700">{crit.verifiedEvidenceCount} Verified</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
