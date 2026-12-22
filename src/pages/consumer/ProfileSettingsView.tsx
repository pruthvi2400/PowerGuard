import React, { useState } from 'react';
import { User, Bell, Shield, Smartphone, Globe, Save, CheckCircle2 } from 'lucide-react';
import { User as UserType } from '../../types';
import { storage } from '../../services/storage';
import { Button } from '../../components/common/Button';
import { Input, Select } from '../../components/common/FormFields';
import { Alert } from '../../components/common/Alert';

interface ProfileSettingsViewProps {
  currentUser: UserType;
  onUpdateUser: (u: UserType) => void;
}

export const ProfileSettingsView: React.FC<ProfileSettingsViewProps> = ({ currentUser, onUpdateUser }) => {
  const [name, setName] = useState(currentUser.name);
  const [mobile, setMobile] = useState(currentUser.mobile);
  const [city, setCity] = useState(currentUser.city);
  const [preferredLanguage, setPreferredLanguage] = useState(currentUser.preferredLanguage || 'English');

  // Preferences
  const [smsAlerts, setSmsAlerts] = useState(true);
  const [whatsappAlerts, setWhatsappAlerts] = useState(true);
  const [emailDigest, setEmailDigest] = useState(false);

  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: UserType = {
      ...currentUser,
      name,
      mobile,
      city,
      preferredLanguage,
      updatedAt: new Date().toISOString()
    };
    storage.updateUser(updated);
    onUpdateUser(updated);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-12">
      
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
          Profile & Alert Channels
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Manage your enterprise or consumer account identity, alert channels, and notification parameters.
        </p>
      </div>

      {saved && (
        <Alert type="success">
          Your profile and notification preferences have been saved successfully.
        </Alert>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        
        {/* Basic Details */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Account Identity</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              required
              value={name}
              onChange={e => setName(e.target.value)}
            />
            <Input
              label="Email Address"
              disabled
              value={currentUser.email}
              helperText="Managed by authentication identity"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Mobile Number"
              required
              value={mobile}
              onChange={e => setMobile(e.target.value)}
            />
            <Input
              label="City / Industrial Hub"
              required
              value={city}
              onChange={e => setCity(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Preferred Language"
              value={preferredLanguage}
              onChange={e => setPreferredLanguage(e.target.value)}
              options={[
                { value: 'English', label: 'English' },
                { value: 'Hindi', label: 'Hindi (हिंदी)' },
                { value: 'Kannada', label: 'Kannada (ಕನ್ನಡ)' },
                { value: 'Marathi', label: 'Marathi (मराठी)' },
                { value: 'Tamil', label: 'Tamil (தமிழ்)' },
                { value: 'Telugu', label: 'Telugu (తెలుగు)' }
              ]}
            />
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Assigned Platform Role</label>
              <div className="px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg font-mono text-sky-700 dark:text-sky-300 capitalize font-semibold">
                {currentUser.role}
              </div>
            </div>
          </div>
        </div>

        {/* Alert Channel Preferences */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Intelligent Alert Channels</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Configure how you wish to receive real-time feeder failure warnings, duration thresholds, and claim readiness receipts:
          </p>

          <div className="space-y-3 pt-1 text-xs">
            <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 cursor-pointer">
              <div>
                <div className="font-bold text-slate-800 dark:text-slate-200">SMS Outage Dispatch Alerts</div>
                <div className="text-slate-500 dark:text-slate-400 text-[11px]">Instant text alert when power drop is corroborated on your 11kV feeder.</div>
              </div>
              <input
                type="checkbox"
                checked={smsAlerts}
                onChange={e => setSmsAlerts(e.target.checked)}
                className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 cursor-pointer">
              <div>
                <div className="font-bold text-slate-800 dark:text-slate-200">WhatsApp Restoration & Claim Receipts</div>
                <div className="text-slate-500 dark:text-slate-400 text-[11px]">Delivers verified PDF dossiers directly to your WhatsApp.</div>
              </div>
              <input
                type="checkbox"
                checked={whatsappAlerts}
                onChange={e => setWhatsappAlerts(e.target.checked)}
                className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 cursor-pointer">
              <div>
                <div className="font-bold text-slate-800 dark:text-slate-200">Weekly Reliability & Downtime Digest</div>
                <div className="text-slate-500 dark:text-slate-400 text-[11px]">Summary of cumulative downtime and regulatory compensation eligibility.</div>
              </div>
              <input
                type="checkbox"
                checked={emailDigest}
                onChange={e => setEmailDigest(e.target.checked)}
                className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
              />
            </label>
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <Button type="submit" size="lg" icon={<Save className="w-4 h-4" />}>
            Save Profile & Preferences
          </Button>
        </div>

      </form>

    </div>
  );
};
