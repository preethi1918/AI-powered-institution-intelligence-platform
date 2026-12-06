import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { demoUsers } from '../../data/seedData';
import { Logo } from '../common/Logo';
import {
  Shield,
  Lock,
  Mail,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  User as UserIcon,
  Loader2,
  Building2,
} from 'lucide-react';

interface LoginPageProps {
  onSuccess: () => void;
  onForgotPassword: () => void;
  onBackToLanding?: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onSuccess,
  onForgotPassword,
  onBackToLanding,
}) => {
  const { loginWithCredentials, registerUser, switchRole, firebaseEnabled, departments } = useApp();
  const { showToast } = useToast();

  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState(firebaseEnabled ? '' : demoUsers[0].email);
  const [password, setPassword] = useState(firebaseEnabled ? '' : 'password123');
  const [rememberMe, setRememberMe] = useState(true);

  // Registration fields
  const [fullName, setFullName] = useState('');
  const [regRole, setRegRole] = useState<'student' | 'faculty'>('student');
  const [departmentId, setDepartmentId] = useState(departments[0]?.id || 'dept-cse');
  const [registerNumber, setRegisterNumber] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!email.trim()) {
      setErrorMsg('Please enter an institutional email address.');
      return;
    }

    setIsSubmitting(true);
    try {
      const user = await loginWithCredentials(email, password);
      showToast({
        title: `Signed in as ${user.name}`,
        description: `Role: ${user.role.replace('_', ' ').toUpperCase()}`,
        type: 'success',
      });
      onSuccess();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Invalid institutional credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    try {
      const dept = departments.find((d) => d.id === departmentId);
      const user = await registerUser({
        name: fullName,
        email,
        password,
        role: regRole,
        departmentId,
        departmentName: dept?.name,
        registerNumber: regRole === 'student' ? registerNumber : undefined,
      });
      showToast({
        title: 'Account created successfully',
        description: `Welcome, ${user.name}`,
        type: 'success',
      });
      onSuccess();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to create institutional account.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRoleQuickPick = (userEmail: string) => {
    setEmail(userEmail);
    setPassword('password123');
    const user = demoUsers.find((u) => u.email === userEmail);
    if (user && !firebaseEnabled) {
      switchRole(user.role);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-1/4 left-10 w-80 h-80 bg-sky-200/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-indigo-200/40 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200 z-10">
        {/* Left Brand Column */}
        <div className="md:col-span-5 bg-gradient-to-tr from-blue-800 via-indigo-800 to-sky-700 p-8 text-white flex flex-col justify-between relative">
          <div>
            <div className="bg-white/15 p-3 rounded-2xl w-fit backdrop-blur-xs border border-white/20 mb-6">
              <Logo size="md" />
            </div>

            <h2 className="text-xl font-extrabold tracking-tight text-white mb-2">
              Institutional Portal Access
            </h2>
            <p className="text-xs text-slate-100 leading-relaxed">
              Authenticated access for Super Admins, Principals, Admins, HODs, Faculty, and Students across Indian HEIs.
            </p>
          </div>

          <div className="space-y-3 my-8">
            <div className="flex items-center gap-2.5 text-xs text-sky-100 bg-white/10 p-3 rounded-xl border border-white/15">
              <Shield className="w-4 h-4 text-sky-300 shrink-0" />
              <span>
                {firebaseEnabled
                  ? 'Firebase Auth + RBAC Security Rules Active'
                  : 'Role-Based Access Control Active (Local Preview)'}
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-sky-100 bg-white/10 p-3 rounded-xl border border-white/15">
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>Full Audit Trail & Verification Compliance</span>
            </div>
          </div>

          <div className="text-[11px] text-slate-200 border-t border-white/15 pt-4 flex items-center justify-between">
            <span>Nova Institute of Tech</span>
            {onBackToLanding ? (
              <button
                type="button"
                onClick={onBackToLanding}
                className="underline hover:text-white font-medium"
              >
                Back to Overview
              </button>
            ) : (
              <span>AY 2025-26</span>
            )}
          </div>
        </div>

        {/* Right Form Column */}
        <div className="md:col-span-7 p-6 sm:p-10 flex flex-col justify-center bg-white">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h3 className="text-xl font-bold text-slate-900">
                {authMode === 'login' ? 'Sign in to your account' : 'Create institutional account'}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {authMode === 'login'
                  ? 'Enter your institutional email and password.'
                  : 'Register as a Student or Faculty member.'}
              </p>
            </div>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl mb-5">
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setErrorMsg('');
              }}
              className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                authMode === 'login'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('register');
                setErrorMsg('');
              }}
              className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                authMode === 'register'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Register Account
            </button>
          </div>

          {/* Quick Demo Persona Picker (Only shown when Firebase is not configured) */}
          {!firebaseEnabled && authMode === 'login' && (
            <div className="mb-5 bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-900 mb-2">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                Demo Persona Quick Picker (Local Preview Mode):
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {demoUsers.slice(0, 6).map((u) => {
                  const isSelected = email === u.email;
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
                      <span className="font-bold truncate">
                        {u.name.split(' ')[0]} {u.name.split(' ')[1] || ''}
                      </span>
                      <span
                        className={`text-[9px] uppercase tracking-wider ${
                          isSelected ? 'text-blue-100' : 'text-slate-400'
                        }`}
                      >
                        {u.role.replace('_', ' ')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">
              {errorMsg}
            </div>
          )}

          {authMode === 'login' ? (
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
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-50 text-slate-900 text-xs rounded-xl pl-9 pr-3 py-2.5 border border-slate-200 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                    placeholder="principal@nova.edu.in"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Password</label>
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
                  Keep me signed in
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
                disabled={isSubmitting}
                className="w-full py-3 bg-gradient-to-r from-blue-700 to-indigo-600 hover:from-blue-800 hover:to-indigo-700 disabled:opacity-60 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 transition-all mt-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Verifying Credentials...
                  </>
                ) : (
                  <>
                    Sign In to Platform <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-slate-50 text-slate-900 text-xs rounded-xl pl-9 pr-3 py-2.5 border border-slate-200 focus:bg-white focus:border-blue-600 outline-none"
                    placeholder="e.g. Ananya Hegde"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Account Role</label>
                  <select
                    value={regRole}
                    onChange={(e) => setRegRole(e.target.value as 'student' | 'faculty')}
                    className="w-full bg-slate-50 text-slate-900 text-xs rounded-xl px-3 py-2.5 border border-slate-200 focus:bg-white focus:border-blue-600 outline-none"
                  >
                    <option value="student">Student</option>
                    <option value="faculty">Faculty</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Department</label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <select
                      value={departmentId}
                      onChange={(e) => setDepartmentId(e.target.value)}
                      className="w-full bg-slate-50 text-slate-900 text-xs rounded-xl pl-9 pr-3 py-2.5 border border-slate-200 focus:bg-white focus:border-blue-600 outline-none"
                    >
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.code} — {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {regRole === 'student' && (
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    University Register Number
                  </label>
                  <input
                    type="text"
                    required
                    value={registerNumber}
                    onChange={(e) => setRegisterNumber(e.target.value)}
                    className="w-full bg-slate-50 text-slate-900 text-xs rounded-xl px-3 py-2.5 border border-slate-200 focus:bg-white focus:border-blue-600 outline-none font-mono"
                    placeholder="e.g. 1NIT23CS045"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Institutional Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-50 text-slate-900 text-xs rounded-xl pl-9 pr-3 py-2.5 border border-slate-200 focus:bg-white focus:border-blue-600 outline-none"
                    placeholder="name@nova.edu.in"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Password (min 6 characters)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-50 text-slate-900 text-xs rounded-xl pl-9 pr-3 py-2.5 border border-slate-200 focus:bg-white focus:border-blue-600 outline-none"
                    placeholder="Create a strong password"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-gradient-to-r from-blue-700 to-indigo-600 hover:from-blue-800 hover:to-indigo-700 disabled:opacity-60 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 transition-all mt-1"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Creating Account...
                  </>
                ) : (
                  <>
                    Create Institutional Account <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
