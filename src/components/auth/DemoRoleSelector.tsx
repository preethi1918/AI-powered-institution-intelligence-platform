import React from 'react';
import { useApp } from '../../context/AppContext';
import { Logo } from '../common/Logo';
import { UserRole } from '../../types';
import {
  Shield,
  Users,
  GraduationCap,
  ArrowRight,
  Info,
  Sparkles,
  Building2,
} from 'lucide-react';

interface DemoRoleSelectorProps {
  onSelectComplete: () => void;
  onBackToOverview?: () => void;
}

const PRIMARY_DEMO_ROLES: Array<{
  role: UserRole;
  title: string;
  subtitle: string;
  personaName: string;
  capabilities: string[];
  icon: React.ElementType;
  accentClass: string;
}> = [
  {
    role: 'admin',
    title: 'Administrator',
    subtitle: 'Full Institutional Management & Governance',
    personaName: 'Administrative Officer',
    capabilities: [
      'Live institutional dashboard & KPIs',
      'Student, Faculty & Department CRUD',
      'Final verification approvals, Analytics & PDF/CSV Reports',
    ],
    icon: Shield,
    accentClass: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  {
    role: 'faculty',
    title: 'Faculty',
    subtitle: 'Department Activities & Review Workspace',
    personaName: 'Dr. Meenakshi Sundaram',
    capabilities: [
      'Faculty review & verification queue',
      'Activities, events & sample document intelligence',
      'Department analytics & Gemini AI assistant',
    ],
    icon: Users,
    accentClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  {
    role: 'student',
    title: 'Student',
    subtitle: 'Personal Submissions & Sample Portfolio',
    personaName: 'Aarav Ravichandran',
    capabilities: [
      'Submit certifications, internships & hackathons',
      'Track approval status & resubmissions',
      'Inspect sample certificates & notifications',
    ],
    icon: GraduationCap,
    accentClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
];

const ADDITIONAL_ROLES: Array<{ role: UserRole; label: string }> = [
  { role: 'principal', label: 'Principal' },
  { role: 'iqac_coordinator', label: 'IQAC Coordinator' },
  { role: 'hod', label: 'HOD (CSE)' },
  { role: 'super_admin', label: 'Super Admin' },
];

export const DemoRoleSelector: React.FC<DemoRoleSelectorProps> = ({
  onSelectComplete,
  onBackToOverview,
}) => {
  const { switchRole } = useApp();

  const handlePickRole = (role: UserRole) => {
    switchRole(role);
    onSelectComplete();
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 p-6 sm:p-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-sky-200 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-sky-300" />
              Interactive Demonstration Environment • No Password Required
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
              Select a Demo Role to Enter Platform
            </h1>
            <p className="text-xs text-slate-200 max-w-2xl">
              Explore institutional workflows across Administrator, Faculty, and Student perspectives using sample data for Nova Institute of Technology.
            </p>
          </div>

          <div className="bg-white/10 p-3 rounded-2xl border border-white/20 w-fit shrink-0">
            <Logo size="md" />
          </div>
        </div>

        {/* Important Demo Disclaimer */}
        <div className="mx-6 mt-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 flex items-start gap-3">
          <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p>
              <strong>Demonstration Notice:</strong> Role selection is provided purely for UI exploration and workflow testing—it is{' '}
              <strong>not</strong> real authentication or security enforcement.
            </p>
            <p className="text-amber-900">
              Changes made during this session are saved only in your browser&apos;s{' '}
              <code>localStorage</code>, are not shared across users or devices, and may be cleared if browser storage is reset. Cloud file upload is disabled in this demo.
            </p>
          </div>
        </div>

        {/* Primary 3 Role Cards */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-5">
          {PRIMARY_DEMO_ROLES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.role}
                className="bg-slate-50/70 hover:bg-white rounded-2xl border border-slate-200 hover:border-blue-400 hover:shadow-md transition-all p-5 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className={`p-2.5 rounded-xl border ${item.accentClass}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-white px-2.5 py-0.5 rounded-full border border-slate-200">
                      Demo Role
                    </span>
                  </div>

                  <div>
                    <h2 className="text-base font-bold text-slate-900">{item.title}</h2>
                    <p className="text-xs text-slate-500 mt-0.5">{item.subtitle}</p>
                    <p className="text-[11px] font-semibold text-blue-700 mt-1.5">
                      Persona: {item.personaName}
                    </p>
                  </div>

                  <ul className="space-y-1.5 text-xs text-slate-600 pt-2 border-t border-slate-200/80">
                    {item.capabilities.map((cap) => (
                      <li key={cap} className="flex items-start gap-1.5">
                        <span className="text-blue-600 font-bold">•</span>
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => handlePickRole(item.role)}
                  className="w-full py-2.5 bg-blue-700 hover:bg-blue-800 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-2 transition-colors shadow-xs"
                >
                  Enter as {item.title}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Secondary Institutional Personas & Back link */}
        <div className="px-6 pb-6 pt-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-500 font-medium flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-slate-400" />
              Other institutional personas:
            </span>
            {ADDITIONAL_ROLES.map((r) => (
              <button
                key={r.role}
                type="button"
                onClick={() => handlePickRole(r.role)}
                className="px-3 py-1 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 font-semibold rounded-lg border border-slate-200 transition-colors"
              >
                {r.label}
              </button>
            ))}
          </div>

          {onBackToOverview && (
            <button
              type="button"
              onClick={onBackToOverview}
              className="text-xs font-semibold text-slate-600 hover:text-slate-900 underline shrink-0"
            >
              Back to Platform Overview
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
