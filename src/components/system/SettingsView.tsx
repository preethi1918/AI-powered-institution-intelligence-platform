import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Settings,
  Building2,
  Users,
  Shield,
  Key,
  Database,
  RotateCcw,
  CheckCircle2,
  Sparkles,
  Award
} from 'lucide-react';

export const SettingsView: React.FC = () => {
  const { institution, resetDemoData, currentUser, switchRole } = useApp();
  const [resetConfirm, setResetConfirm] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  const handleReset = () => {
    resetDemoData();
    setResetConfirm(false);
    setResetDone(true);
    setTimeout(() => setResetDone(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-sky-50 text-sky-700 rounded-lg border border-sky-200">
              <Settings className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-bold text-slate-900">Institutional Platform Configuration</h1>
          </div>
          <p className="text-xs text-slate-600 mt-1">
            System settings, accreditation cycle definitions, role configurations, and demo state controls.
          </p>
        </div>

        <span className="px-3 py-1 bg-sky-50 text-sky-800 border border-sky-200 text-xs font-semibold rounded-lg">
          v2.5 Autonomous AI-IIP
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* HEI Profile Card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-sky-600" />
            Institution Profile & Accreditation Cycle
          </h2>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-slate-600">HEI Name</span>
              <span className="font-semibold text-slate-900">{institution.name}</span>
            </div>

            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-slate-600">AISHE / HEI Code</span>
              <span className="font-semibold text-sky-700">{institution.code}</span>
            </div>

            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-slate-600">Current Accreditation Status</span>
              <span className="font-semibold text-emerald-700">{institution.accreditationStatus}</span>
            </div>

            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-slate-600">Active Academic Year</span>
              <span className="font-semibold text-slate-900">{institution.academicYear}</span>
            </div>

            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-slate-600">Overall Readiness Index</span>
              <span className="font-bold text-sky-700">{institution.readinessScore}%</span>
            </div>
          </div>
        </div>

        {/* AI & Environment Integration */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            AI Intelligence & API Engine
          </h2>

          <div className="space-y-3 text-xs">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-800 font-semibold">Gemini 2.5 Flash Server Proxy</span>
                <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded text-[10px] font-bold">
                  Active / Auto Fallback
                </span>
              </div>
              <p className="text-slate-600 text-[11px]">
                Queries pass through the secure Express backend (`/api/ai/analyze`). If GEMINI_API_KEY is not configured in environment, the embedded Institutional Engine generates deterministic reports.
              </p>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-800 font-semibold">Current Demo View</span>
                <span className="px-2 py-0.5 bg-sky-50 text-sky-800 border border-sky-200 rounded text-[10px] font-bold uppercase">
                  {currentUser?.role.replace('_', ' ')}
                </span>
              </div>
              <p className="text-slate-600 text-[11px]">
                Viewing as: <strong className="text-slate-900">{currentUser?.name}</strong> ({currentUser?.email}) — password-free demo navigation (not security/auth enforcement).
              </p>
            </div>

            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-amber-900 font-semibold">Cloud Auth & Storage Status</span>
                <span className="px-2 py-0.5 bg-white text-amber-800 border border-amber-300 rounded text-[10px] font-bold uppercase">
                  Disabled in Demo
                </span>
              </div>
              <p className="text-amber-800 text-[11px]">
                Firebase Authentication and Firebase Storage uploads are disabled. Pre-loaded sample institutional documents and local browser storage are active.
              </p>
            </div>
          </div>
        </div>

        {/* State & Reset Controls */}
        <div className="md:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
            <Database className="w-4 h-4 text-amber-600" />
            Browser-Local Demo Data & Reset Controls
          </h2>

          <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold text-xs text-amber-900">Reset Browser-Local Demo Data to Factory Seed</h3>
              <p className="text-xs text-slate-700 mt-1 max-w-xl">
                Demo records are saved only in this browser&apos;s <code>localStorage</code> (not shared across users or devices, and may be lost if browser storage is cleared). Resetting restores the Nova Institute of Technology seed dataset.
              </p>
            </div>

            {resetConfirm ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={handleReset}
                  className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg transition-colors shadow-xs"
                >
                  Yes, Reset All Data
                </button>
                <button
                  onClick={() => setResetConfirm(false)}
                  className="px-3 py-1.5 bg-slate-200 text-slate-700 hover:bg-slate-300 text-xs font-medium rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setResetConfirm(true)}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium rounded-xl border border-slate-200 flex items-center gap-1.5 transition-colors shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5 text-amber-600" />
                Reset Demo Data
              </button>
            )}
          </div>

          {resetDone && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Demo data successfully reset to initial seed!</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
