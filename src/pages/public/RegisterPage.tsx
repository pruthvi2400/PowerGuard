import React, { useState } from 'react';
import { Zap, CheckCircle2, ShieldCheck, ArrowRight } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Input, Select } from '../../components/common/FormFields';
import { Alert } from '../../components/common/Alert';
import { authApi } from '../../services/api';
import { User, UserRole } from '../../types';

interface RegisterPageProps {
  onSuccess: (user: User) => void;
  onNavigateLogin: () => void;
}

const INDIAN_STATES = [
  'Karnataka', 'Delhi', 'Maharashtra', 'Uttar Pradesh', 'Tamil Nadu', 
  'Telangana', 'West Bengal', 'Gujarat', 'Rajasthan', 'Haryana', 
  'Punjab', 'Kerala', 'Madhya Pradesh', 'Andhra Pradesh', 'Bihar', 'Odisha'
];

const LANGUAGES = [
  'English', 'Hindi (हिंदी)', 'Kannada (ಕನ್ನಡ)', 'Marathi (मराठी)', 
  'Tamil (தமிழ்)', 'Telugu (తెలుగు)', 'Bengali (বাংলা)', 'Gujarati (ગુજરાતી)'
];

export const RegisterPage: React.FC<RegisterPageProps> = ({
  onSuccess,
  onNavigateLogin
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [state, setState] = useState('Karnataka');
  const [city, setCity] = useState('Bengaluru');
  const [preferredLanguage, setPreferredLanguage] = useState('English');
  const [role, setRole] = useState<UserRole>('consumer');
  const [agreed, setAgreed] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (!agreed) {
      setError('You must accept the terms of the Electricity Consumer Rights Charter.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await authApi.register({
        name,
        email,
        mobile,
        password,
        role,
        state,
        city,
        preferredLanguage
      });

      if (res.success && res.data) {
        onSuccess(res.data);
      } else {
        setError(res.error || 'Failed to create account.');
      }
    } catch (err: any) {
      setError(err?.message || 'Registration failed. Please check your network connection.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto my-8 sm:my-10 px-4 space-y-6">
      
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-sky-50 dark:bg-sky-950/80 border border-sky-200 dark:border-sky-800 text-sky-600 dark:text-sky-400 mb-1 shadow-2xs">
          <Zap className="w-6 h-6 fill-sky-600 text-sky-600 dark:text-sky-400" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Create PowerGuard Account</h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
          Register your consumer identity to log outages, link meters, and generate compensation dossiers.
        </p>
      </div>

      <div className="p-6 sm:p-8 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl space-y-5 shadow-sm">
        
        {error && (
          <Alert type="error" onDismiss={() => setError(null)}>
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              required
              placeholder="e.g. Priya Sharma"
              value={name}
              onChange={e => setName(e.target.value)}
            />
            <Input
              label="Mobile Number (+91)"
              required
              type="tel"
              placeholder="+91 98450 12345"
              value={mobile}
              onChange={e => setMobile(e.target.value)}
              helperText="For SMS outage alerts & verification"
            />
          </div>

          <Input
            label="Email Address"
            required
            type="email"
            placeholder="e.g. priya.sharma@example.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="State / Union Territory"
              required
              value={state}
              onChange={e => setState(e.target.value)}
              options={INDIAN_STATES.map(s => ({ value: s, label: s }))}
            />
            <Input
              label="City / Town"
              required
              placeholder="e.g. Bengaluru"
              value={city}
              onChange={e => setCity(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Preferred Language"
              value={preferredLanguage}
              onChange={e => setPreferredLanguage(e.target.value)}
              options={LANGUAGES.map(l => ({ value: l, label: l }))}
            />
            <Select
              label="Account Role"
              value={role}
              onChange={e => setRole(e.target.value as UserRole)}
              options={[
                { value: 'consumer', label: 'Electricity Consumer (Citizen / Business)' },
                { value: 'discom_staff', label: 'DISCOM / Utility Staff' },
                { value: 'analyst', label: 'Grid / Regulatory Analyst' },
                { value: 'admin', label: 'System Administrator' }
              ]}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Create Password"
              required
              type="password"
              placeholder="Minimum 8 characters"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
            <Input
              label="Confirm Password"
              required
              type="password"
              placeholder="Re-enter password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
            />
          </div>

          <div className="pt-2">
            <label className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
              <input
                type="checkbox"
                checked={agreed}
                onChange={e => setAgreed(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sky-600 focus:ring-sky-500"
              />
              <span className="leading-tight">
                I agree to the PowerGuard India terms of service and acknowledge that all logged timestamps will be stored with an auditable cryptographic checksum for statutory CGRF claim compliance.
              </span>
            </label>
          </div>

          <Button type="submit" className="w-full" size="lg" isLoading={isLoading}>
            Complete Registration
          </Button>
        </form>

        <div className="pt-2 text-center text-xs text-slate-600 dark:text-slate-400">
          Already have an account?{' '}
          <button
            onClick={onNavigateLogin}
            className="text-sky-600 dark:text-sky-400 hover:text-sky-700 dark:hover:text-sky-300 font-bold cursor-pointer"
          >
            Sign In Here
          </button>
        </div>

      </div>

    </div>
  );
};
