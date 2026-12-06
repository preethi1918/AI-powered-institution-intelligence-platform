import React from 'react';
import { ShieldAlert, Lock, ArrowLeft } from 'lucide-react';
import { UserRole } from '../../types';
import { AppModuleId, canAccessModule, getRoleLabel } from '../../config/rbac';

interface ProtectedRouteProps {
  role: UserRole | undefined;
  moduleId: AppModuleId;
  onFallbackToDashboard: () => void;
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  role,
  moduleId,
  onFallbackToDashboard,
  children,
}) => {
  if (!role) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3 max-w-lg mx-auto mt-10">
        <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-600 mx-auto flex items-center justify-center">
          <Lock className="w-6 h-6" />
        </div>
        <h2 className="text-base font-bold text-slate-900">Authentication Required</h2>
        <p className="text-xs text-slate-500">
          Please sign in with an authorized institutional account to view this module.
        </p>
      </div>
    );
  }

  if (!canAccessModule(role, moduleId)) {
    return (
      <div className="bg-white rounded-2xl border border-rose-200 p-8 sm:p-10 text-center space-y-4 max-w-lg mx-auto mt-8 shadow-xs">
        <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 mx-auto flex items-center justify-center border border-rose-200">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <div className="space-y-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider bg-rose-50 text-rose-700 px-2.5 py-0.5 rounded-full border border-rose-200">
            403 • Role Authorization Enforced
          </span>
          <h2 className="text-base font-bold text-slate-900">Access Restricted for {getRoleLabel(role)}</h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Your current institutional role (<strong>{getRoleLabel(role)}</strong>) does not have permission to access the{' '}
            <strong>{moduleId}</strong> module.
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
