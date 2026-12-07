import React from 'react';
import { Info, ArrowLeft } from 'lucide-react';
import { UserRole } from '../../types';
import { AppModuleId, canAccessModule, getRoleLabel } from '../../config/rbac';

interface RoleViewGuardProps {
  role: UserRole | undefined;
  moduleId: AppModuleId;
  onFallbackToDashboard: () => void;
  children: React.ReactNode;
}

export const RoleViewGuard: React.FC<RoleViewGuardProps> = ({
  role,
  moduleId,
  onFallbackToDashboard,
  children,
}) => {
  if (!role || !canAccessModule(role, moduleId)) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-10 text-center space-y-4 max-w-lg mx-auto mt-8 shadow-xs">
        <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 mx-auto flex items-center justify-center border border-amber-200">
          <Info className="w-6 h-6" />
        </div>
        <div className="space-y-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-800 px-2.5 py-0.5 rounded-full border border-amber-200">
            Demo Role View Notice
          </span>
          <h2 className="text-base font-bold text-slate-900">
            {moduleId} is not part of the {getRoleLabel(role)} demo view
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            In this demonstration environment, the <strong>{getRoleLabel(role)}</strong> persona focuses on role-relevant workflows. Switch to Administrator or Principal in the Demo Role Bar to preview this module.
          </p>
        </div>
        <button
          onClick={onFallbackToDashboard}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-xl transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Dashboard
        </button>
      </div>
    );
  }

  return <>{children}</>;
};
