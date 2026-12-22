import React, { useState } from 'react';
import { Zap, Lock, Mail, ArrowRight, ShieldCheck, UserCheck } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/FormFields';
import { Alert } from '../../components/common/Alert';
import { authApi } from '../../services/api';
import { User } from '../../types';

interface LoginPageProps {
  onSuccess: (user: User) => void;
  onNavigateRegister: () => void;
  onNavigateHome: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onSuccess,
  onNavigateRegister,
  onNavigateHome
}) => {
  const [identifier, setIdentifier] = useState('priya.sharma@example.com');
  const [password, setPassword] = useState('PowerGuard@2026');
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForgotNotice, setShowForgotNotice] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const res = await authApi.login({ identifier, password, rememberMe });
      if (res.success && res.data) {
        onSuccess(res.data);
      } else {
        setError(res.error || 'Failed to authenticate.');
      }
    } catch (err: any) {
      setError(err?.message || 'Network error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickFill = (email: string) => {
    setIdentifier(email);
    setPassword('PowerGuard@2026');
    setError(null);
  };

  return (
    <div className="max-w-md mx-auto my-8 sm:my-12 px-4 space-y-6">
      
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-sky-50 dark:bg-sky-950/80 border border-sky-200 dark:border-sky-800 text-sky-600 dark:text-sky-400 mb-1 shadow-2xs">
          <Zap className="w-6 h-6 fill-sky-600 text-sky-600 dark:text-sky-400" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Sign In to PowerGuard</h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
          Access your electricity connections, active outages, and claims dossier.
        </p>
      </div>

      <div className="p-6 sm:p-7 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl space-y-5 shadow-sm">
        
        {error && (
          <Alert type="error" onDismiss={() => setError(null)}>
            {error}
          </Alert>
        )}

        {showForgotNotice && (
          <Alert type="info" onDismiss={() => setShowForgotNotice(false)}>
            Password reset instructions have been sent to your registered mobile number via SMS OTP.
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email Address or Mobile Number"
            required
            type="text"
            placeholder="e.g. priya.sharma@example.com or 9845012345"
            value={identifier}
            onChange={e => setIdentifier(e.target.value)}
          />

          <Input
            label="Account Password"
            required
            type="password"
            placeholder="••••••••••••"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />

          <div className="flex items-center justify-between text-xs">
            <label className="flex items-center gap-2 text-slate-600 dark:text-slate-400 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={e => setRememberMe(e.target.checked)}
                className="rounded border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sky-600 focus:ring-sky-500"
              />
              <span>Remember session</span>
            </label>
            <button
              type="button"
              onClick={() => setShowForgotNotice(true)}
              className="text-sky-600 dark:text-sky-400 hover:text-sky-700 dark:hover:text-sky-300 font-semibold cursor-pointer"
            >
              Forgot password?
            </button>
          </div>

          <Button type="submit" className="w-full" size="lg" isLoading={isLoading}>
            Sign In
          </Button>
        </form>

        {/* Demo Fast-Login Selector */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase font-mono tracking-wider">
            Quick Persona Switcher (Demo)
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              onClick={() => handleQuickFill('priya.sharma@example.com')}
              className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 text-left hover:border-sky-400 transition-colors text-slate-700 dark:text-slate-300 cursor-pointer shadow-2xs"
            >
              <div className="font-bold text-slate-900 dark:text-slate-100">Priya Sharma</div>
              <div className="text-[11px] text-slate-500">BESCOM Consumer</div>
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('arun.compliance@powerguard.in')}
              className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 text-left hover:border-sky-400 transition-colors text-slate-700 dark:text-slate-300 cursor-pointer shadow-2xs"
            >
              <div className="font-bold text-slate-900 dark:text-slate-100">Arun Iyer</div>
              <div className="text-[11px] text-slate-500">Grid Compliance Staff</div>
            </button>
          </div>
        </div>

        <div className="pt-2 text-center text-xs text-slate-600 dark:text-slate-400">
          Don't have an account?{' '}
          <button
            onClick={onNavigateRegister}
            className="text-sky-600 dark:text-sky-400 hover:text-sky-700 dark:hover:text-sky-300 font-bold cursor-pointer"
          >
            Register Consumer Account
          </button>
        </div>

      </div>

    </div>
  );
};
