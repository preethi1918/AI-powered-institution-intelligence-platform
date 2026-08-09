import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { demoUsers } from '../../data/seedData';
import { Logo } from '../common/Logo';
import { Shield, Lock, Mail, ArrowRight, UserCheck, Sparkles, CheckCircle2 } from 'lucide-react';

interface LoginPageProps {
  onSuccess: () => void;
  onForgotPassword: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onSuccess, onForgotPassword }) => {
  const { login, switchRole } = useApp();
  const [selectedRoleUser, setSelectedRoleUser] = useState(demoUsers[0].email);
  const [password, setPassword] = useState('password123');
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoleUser) {
      setErrorMsg('Please select or enter an institutional email address.');
      return;
    }
    const success = login(selectedRoleUser);
    if (success) {
      onSuccess();
    } else {
      setErrorMsg('Invalid institutional credentials.');
    }
  };

  const handleRoleQuickPick = (userEmail: string) => {
    setSelectedRoleUser(userEmail);
    const user = demoUsers.find((u) => u.email === userEmail);
    if (user) {
      switchRole(user.role);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Subtle Circles */}
      <div className="absolute top-1/4 left-10 w-80 h-80 bg-sky-200/40 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-indigo-200/40 rounded-full blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200 z-10">
        {/* Left Side: Brand & Visual Accent */}
        <div className="md:col-span-5 bg-gradient-to-tr from-blue-700 via-indigo-700 to-sky-700 p-8 text-white flex flex-col justify-between relative">
          <div>
            <div className="bg-white/10 p-3 rounded-2xl w-fit backdrop-blur-xs border border-white/20 mb-6">
              <Logo size="md" />
            </div>

            <h2 className="text-xl font-extrabold tracking-tight text-white mb-2">
              Institutional Portal Access
            </h2>
            <p className="text-xs text-slate-100 leading-relaxed">
              Secure single sign-on for Principals, Registrars, IQAC, HODs, Faculty, and Accreditation Officers.
            </p>
          </div>

          <div className="space-y-3 my-8">
            <div className="flex items-center gap-2.5 text-xs text-sky-100 bg-white/10 p-2.5 rounded-xl border border-white/10">
              <Shield className="w-4 h-4 text-sky-300 shrink-0" />
              <span>Role-Based Permissions & Security Rules</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-sky-100 bg-white/10 p-2.5 rounded-xl border border-white/10">
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>Audit Trail & Activity Log Compliance</span>
            </div>
          </div>

          <div className="text-[11px] text-slate-300 border-t border-white/10 pt-4 flex items-center justify-between">
            <span>Nova Institute of Tech</span>
            <span>Academic Year 2025-26</span>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="md:col-span-7 p-6 sm:p-10 flex flex-col justify-center bg-white">
          <div className="mb-6">
            <h3 className="text-xl font-bold text-slate-900">Sign in to your account</h3>
            <p className="text-xs text-slate-500 mt-1">Select an HEI persona or enter your email to proceed.</p>
          </div>

          {/* Quick Demo Persona Picker */}
          <div className="mb-6 bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-900 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              Demo Persona Quick Switcher:
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {demoUsers.map((u) => {
                const isSelected = selectedRoleUser === u.email;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => handleRoleQuickPick(u.email)}
                    className={`p-2 rounded-xl text-left border text-[11px] transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'bg-blue-600 text-white border-blue-600 font-semibold shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
                    }`}
                  >
                    <span className="font-bold truncate">{u.name.split(' ')[0]} {u.name.split(' ')[1] || ''}</span>
                    <span className={`text-[9px] uppercase tracking-wider ${isSelected ? 'text-blue-100' : 'text-slate-400'}`}>
                      {u.role.replace('_', ' ')}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {errorMsg && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Institutional Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={selectedRoleUser}
                  onChange={(e) => setSelectedRoleUser(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 text-xs rounded-xl pl-9 pr-3 py-2.5 border border-slate-200 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                  placeholder="principal@nova.edu.in"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 text-xs rounded-xl pl-9 pr-3 py-2.5 border border-slate-200 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-slate-600">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500 border-slate-300"
                />
                Remember active session
              </label>

              <button
                type="button"
                onClick={onForgotPassword}
                className="text-blue-600 hover:text-blue-800 font-semibold"
              >
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-blue-700 to-indigo-600 hover:from-blue-800 hover:to-indigo-700 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 transition-all mt-2"
            >
              Sign In to Platform
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
