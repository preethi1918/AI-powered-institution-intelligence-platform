import React from 'react';
import { useApp } from '../../context/AppContext';
import { Brain, Sparkles, ShieldAlert, ArrowRight, Lightbulb } from 'lucide-react';

interface AIInsightsCenterProps {
  openAIAssistant: () => void;
}

export const AIInsightsCenter: React.FC<AIInsightsCenterProps> = ({ openAIAssistant }) => {
  const { aiInsights } = useApp();

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white p-6 sm:p-8 rounded-3xl border border-blue-700/40 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-sky-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-sky-300" />
            AI Intelligence & Automated Risk Radar
          </div>
          <h2 className="text-2xl font-extrabold text-white">Institutional AI Insights Suite</h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
            Real-time machine analysis of HEI activity completion, evidence gaps, Scopus DOI indexing, and compliance deadlines.
          </p>
        </div>

        <button
          onClick={openAIAssistant}
          className="px-5 py-3 bg-white hover:bg-sky-50 text-blue-900 font-bold text-xs rounded-full shadow-lg flex items-center gap-2 transition-all whitespace-nowrap"
        >
          <Brain className="w-4 h-4 text-blue-700" /> Open Interactive AI Assistant
        </button>
      </div>

      {/* Insights Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {aiInsights.map((ins) => (
          <div
            key={ins.id}
            onClick={openAIAssistant}
            className="bg-white p-6 rounded-2xl border border-slate-200/80 hover:border-blue-300 hover:shadow-md cursor-pointer transition-all shadow-xs space-y-4 relative overflow-hidden"
          >
            <div className="flex items-center justify-between">
              <span
                className={`text-[10px] font-bold uppercase px-3 py-1 rounded-full border ${
                  ins.severity === 'critical'
                    ? 'bg-rose-100 text-rose-800 border-rose-200'
                    : ins.severity === 'high'
                    ? 'bg-amber-100 text-amber-800 border-amber-200'
                    : 'bg-blue-100 text-blue-800 border-blue-200'
                }`}
              >
                {ins.severity} Severity • {ins.category}
              </span>

              <span className="text-[11px] font-mono text-slate-400">{ins.date}</span>
            </div>

            <h3 className="font-extrabold text-slate-900 text-base">{ins.title}</h3>

            <p className="text-xs text-slate-600 leading-relaxed">{ins.explanation}</p>

            <div className="bg-blue-50/70 p-3.5 rounded-xl border border-blue-100 space-y-1">
              <span className="text-[10px] font-bold uppercase text-blue-800 flex items-center gap-1">
                <Lightbulb className="w-3.5 h-3.5 text-blue-600" /> Recommended Action
              </span>
              <p className="text-xs font-semibold text-blue-950">{ins.recommendedAction}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
