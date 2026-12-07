import React from 'react';
import { Logo } from '../common/Logo';
import {
  Sparkles,
  ShieldCheck,
  BarChart3,
  CheckCircle2,
  Brain,
  FileCheck2,
  Building2,
  Users,
  Award,
  ArrowRight,
  Database,
  Lock
} from 'lucide-react';

interface LandingPageProps {
  onGoToLogin: () => void;
  onEnterDemo: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onGoToLogin, onEnterDemo }) => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Top Header */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <Logo size="lg" />

          <div className="flex items-center gap-3">
            <button
              onClick={onEnterDemo}
              className="px-4 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-full border border-blue-200 transition-all"
            >
              Launch Quick Demo
            </button>
            <button
              onClick={onGoToLogin}
              className="px-5 py-2 text-xs font-semibold text-white bg-gradient-to-r from-blue-700 to-indigo-600 hover:from-blue-800 hover:to-indigo-700 rounded-full shadow-sm hover:shadow transition-all"
            >
              Select Demo Role
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-50/80 via-indigo-50/40 to-slate-50 text-slate-900 pt-16 pb-24 px-4 sm:px-6">
        {/* Background Ambient Glows */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full pointer-events-none">
          <div className="absolute top-10 left-10 w-96 h-96 bg-sky-200/30 rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-indigo-200/30 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Text Column */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-100/80 border border-blue-200 text-blue-800 text-xs font-semibold tracking-wide shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              Built for Indian HEIs • NAAC | NBA | NIRF | AISHE | AICTE | NEP 2020
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight text-slate-900">
              Turn Institutional Data into <span className="bg-gradient-to-r from-blue-700 via-indigo-700 to-sky-700 bg-clip-text text-transparent">Institutional Intelligence</span>
            </h1>

            <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto lg:mx-0">
              One intelligent platform for managing activities, evidence, compliance, accreditation readiness and institutional performance across every department.
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-4">
              <button
                onClick={onGoToLogin}
                className="px-6 py-3 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-full shadow-md shadow-blue-500/20 flex items-center gap-2 group transition-all"
              >
                Choose Demo Role (No Login Required)
                <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={onEnterDemo}
                className="px-6 py-3 text-sm font-semibold text-slate-800 bg-white hover:bg-slate-100 rounded-full border border-slate-200 shadow-xs transition-all"
              >
                Enter as Administrator
              </button>
            </div>
            <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2 max-w-2xl mx-auto lg:mx-0">
              Demonstration environment only: no passwords or Firebase authentication required. Changes are stored locally in your browser (`localStorage`), not shared across devices, and may be cleared anytime.
            </p>

            {/* Quick Metrics */}
            <div className="pt-8 border-t border-slate-200 grid grid-cols-3 gap-4 text-center lg:text-left">
              <div>
                <p className="text-2xl font-bold text-blue-700">100%</p>
                <p className="text-xs text-slate-500">Audit Trail Security</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-emerald-600">7 Criteria</p>
                <p className="text-xs text-slate-500">NAAC Auto-Tracking</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-amber-600">Real-time</p>
                <p className="text-xs text-slate-500">Evidence Verification</p>
              </div>
            </div>
          </div>

          {/* Right Hero Graphic: Abstract Institutional Node Illustration */}
          <div className="lg:col-span-5 relative">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xl relative overflow-hidden">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                  <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                  <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                </div>
                <span className="text-[11px] font-mono font-semibold text-sky-700">Nova Institute Intelligence OS</span>
              </div>

              {/* Node diagram graphic */}
              <div className="py-8 space-y-4">
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-blue-100 rounded-xl text-blue-700">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900">Central HEI Operating System</p>
                      <p className="text-[10px] text-slate-500">6 Engineering & MBA Departments</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                    Readiness 86%
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1">
                    <div className="flex items-center gap-2 text-sky-700 text-xs font-semibold">
                      <Brain className="w-4 h-4" /> AI Insights
                    </div>
                    <p className="text-[10px] text-slate-600">Criterion 3 evidence gap flagged</p>
                  </div>
                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1">
                    <div className="flex items-center gap-2 text-indigo-700 text-xs font-semibold">
                      <FileCheck2 className="w-4 h-4" /> Evidence Workflow
                    </div>
                    <p className="text-[10px] text-slate-600">Geo-tagged PDFs verified</p>
                  </div>
                </div>

                <div className="bg-blue-50 p-3.5 rounded-2xl border border-blue-200 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-semibold text-blue-900">
                    <ShieldCheck className="w-4 h-4 text-blue-700" /> AQAR & Compliance Ready
                  </div>
                  <span className="text-[10px] text-blue-700 font-mono font-medium">25 Days to AQAR</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem & Solution Section */}
      <section className="py-16 px-4 sm:px-6 bg-white">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-3 py-1 rounded-full">
              The Institutional Challenge
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Eliminate Fragmented Spreadsheets & Accreditation Rush
            </h2>
            <p className="text-slate-600 text-xs sm:text-sm">
              Colleges lose accreditation grade points due to unorganized evidence, unverified student activity records, and last-minute manual data compilation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200/80 hover:shadow-md transition-shadow space-y-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center font-bold">
                01
              </div>
              <h3 className="font-bold text-slate-800 text-base">Fragmented Department Data</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Student achievements, faculty research papers, and extension events remain trapped in disconnected department files.
              </p>
            </div>

            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200/80 hover:shadow-md transition-shadow space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                02
              </div>
              <h3 className="font-bold text-slate-800 text-base">Unverified Evidence Gaps</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Without structured verification workflows, uploaded documents lack geo-tagging, attendance logs, or official approvals.
              </p>
            </div>

            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200/80 hover:shadow-md transition-shadow space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                03
              </div>
              <h3 className="font-bold text-slate-800 text-base">Compliance Deadlines Risk</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                IQAC coordinators and Principals struggle to monitor AQAR, AISHE, and AICTE mandatory disclosure deadlines in real-time.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities Section */}
      <section className="py-16 px-4 sm:px-6 bg-slate-100/70 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full">
              Complete Lifecycle Intelligence
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              End-to-End Operating System for HEI Excellence
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <div className="p-3 bg-blue-50 text-blue-700 rounded-xl w-fit">
                <Building2 className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-sm text-slate-800">Activity Workspace</h4>
              <p className="text-xs text-slate-600">
                Log academic, research, extension, hackathons, and sports events with participant tracking and outcomes.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <div className="p-3 bg-emerald-50 text-emerald-700 rounded-xl w-fit">
                <FileCheck2 className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-sm text-slate-800">Evidence Verification</h4>
              <p className="text-xs text-slate-600">
                IQAC multi-tier review workflow to verify photos, attendance sheets, and certificates with audit trails.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <div className="p-3 bg-indigo-50 text-indigo-700 rounded-xl w-fit">
                <Award className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-sm text-slate-800">Accreditation Center</h4>
              <p className="text-xs text-slate-600">
                Real-time tracking for NAAC (Criteria 1-7), NBA, NIRF, AISHE, AICTE, UGC, and NEP 2020.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <div className="p-3 bg-sky-50 text-sky-700 rounded-xl w-fit">
                <Brain className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-sm text-slate-800">AI Intelligence Engine</h4>
              <p className="text-xs text-slate-600">
                Automated detection of evidence gaps, compliance risks, and strategic IQAC action recommendations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Call To Action Footer */}
      <footer className="bg-slate-900 text-white py-12 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <Logo size="md" />
            <p className="text-xs text-slate-400 mt-2">
              AI-Powered Institutional Intelligence Platform (AI-IIP) • Prototype Engine
            </p>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={onEnterDemo}
              className="px-6 py-2.5 text-xs font-bold text-slate-900 bg-white hover:bg-sky-50 rounded-full transition-all"
            >
              Enter Live Platform Demo
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
