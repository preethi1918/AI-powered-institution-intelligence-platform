import React from 'react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';
import { Shield, UserCheck, Sparkles } from 'lucide-react';

const roles: { role: UserRole; label: string; iconBg: string }[] = [
  { role: 'admin', label: 'Administrator', iconBg: 'bg-slate-200 text-slate-700' },
  { role: 'faculty', label: 'Faculty', iconBg: 'bg-emerald-100 text-emerald-700' },
  { role: 'student', label: 'Student', iconBg: 'bg-teal-100 text-teal-700' },
  { role: 'iqac_coordinator', label: 'IQAC Coordinator', iconBg: 'bg-blue-100 text-blue-700' },
  { role: 'hod', label: 'HOD (CSE)', iconBg: 'bg-sky-100 text-sky-700' },
  { role: 'principal', label: 'Principal', iconBg: 'bg-purple-100 text-purple-700' },
  { role: 'super_admin', label: 'Super Admin', iconBg: 'bg-rose-100 text-rose-700' }
];

export const DemoRoleBar: React.FC = () => {
  const { currentUser, switchRole, exitDemoSession } = useApp();

  return (
    <div className="bg-slate-100 text-slate-800 px-4 py-2 text-xs border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-medium flex-wrap">
          <span className="flex items-center gap-1.5 bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full border border-amber-200 font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-amber-700" />
            Demo Mode (Browser-Local)
          </span>
          <span className="text-slate-600 hidden sm:inline">
            Viewing as: <strong className="text-slate-900">{currentUser?.name}</strong> ({currentUser?.role.toUpperCase()})
          </span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5 scrollbar-none">
          {roles.map((r) => {
            const isActive = currentUser?.role === r.role;
            return (
              <button
                key={r.role}
                onClick={() => switchRole(r.role)}
                className={`px-2.5 py-1 rounded-lg transition-all text-[11px] font-medium flex items-center gap-1 whitespace-nowrap ${
                  isActive
                    ? 'bg-blue-600 text-white font-semibold shadow-xs ring-2 ring-blue-300'
                    : 'bg-white text-slate-600 hover:bg-slate-200 hover:text-slate-900 border border-slate-200'
                }`}
              >
                {isActive && <UserCheck className="w-3 h-3 text-white" />}
                {r.label}
              </button>
            );
          })}
          <button
            onClick={exitDemoSession}
            className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-800 text-white hover:bg-slate-900 whitespace-nowrap transition-colors"
            title="Open full role selection screen"
          >
            Role Screen
          </button>
        </div>
      </div>
    </div>
  );
};
