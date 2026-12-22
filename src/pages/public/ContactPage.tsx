import React, { useState } from 'react';
import { Phone, Mail, MapPin, Building, Search, ExternalLink, CheckCircle } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Input, Textarea } from '../../components/common/FormFields';
import { Alert } from '../../components/common/Alert';

const DISCOM_HELPLINES = [
  { discom: 'BESCOM', state: 'Karnataka', helpline: '1912 / 080-22873333', area: 'Bengaluru Urban & Rural, Kolar, Tumakuru, Chitradurga' },
  { discom: 'Tata Power DDL', state: 'Delhi', helpline: '19124 / 011-66404040', area: 'North & North West Delhi' },
  { discom: 'BSES Rajdhani (BRPL)', state: 'Delhi', helpline: '19123 / 011-39999707', area: 'South & West Delhi' },
  { discom: 'BSES Yamuna (BYPL)', state: 'Delhi', helpline: '19122 / 011-39999808', area: 'East & Central Delhi' },
  { discom: 'MSEDCL (Mahavitaran)', state: 'Maharashtra', helpline: '1912 / 1800-212-3435', area: 'All Maharashtra except Mumbai city' },
  { discom: 'Adani Electricity Mumbai', state: 'Maharashtra', helpline: '19122 / 022-50745000', area: 'Mumbai Suburbs' },
  { discom: 'UPPCL (MVVNL / PVVNL)', state: 'Uttar Pradesh', helpline: '1912', area: 'Lucknow, Noida, Ghaziabad, Meerut, Agra' },
  { discom: 'TANGEDCO', state: 'Tamil Nadu', helpline: '94987 94987 / 1912', area: 'Chennai, Coimbatore, Madurai, all TN' },
  { discom: 'TSSPDCL', state: 'Telangana', helpline: '1912', area: 'Hyderabad, Rangareddy, Medchal, Mahabubnagar' },
  { discom: 'WBSEDCL', state: 'West Bengal', helpline: '19121', area: 'Kolkata outskirts, Howrah, all West Bengal' }
];

export const ContactPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', discom: '', message: '' });

  const filteredHelplines = DISCOM_HELPLINES.filter(d => 
    d.discom.toLowerCase().includes(search.toLowerCase()) || 
    d.state.toLowerCase().includes(search.toLowerCase()) ||
    d.area.toLowerCase().includes(search.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setForm({ name: '', email: '', discom: '', message: '' });
    }, 2000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-12">
      
      <div className="text-center space-y-3">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
          DISCOM Directory & Platform Support
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
          Official 24x7 electrical outage helplines for Indian distribution licensees and PowerGuard platform support.
        </p>
      </div>

      {/* National 1912 Highlight */}
      <div className="p-6 sm:p-7 bg-gradient-to-r from-sky-50 via-blue-50/60 to-white dark:from-slate-900 dark:to-slate-800 border border-sky-200 dark:border-slate-700 rounded-2xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs uppercase font-mono text-sky-700 dark:text-sky-300 font-bold">National Electricity Toll-Free Emergency</div>
          <div className="text-3xl font-extrabold font-mono text-slate-900 dark:text-slate-100">DIAL 1912</div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            Available 24x7 nationwide across all state and private distribution utilities for immediate electrical emergency reporting.
          </p>
        </div>
        <div className="text-right shrink-0">
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400 font-semibold px-3 py-1.5 bg-white dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800 shadow-2xs">
            All India Coverage
          </span>
        </div>
      </div>

      {/* DISCOM Directory */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Utility Helplines & CGRF Desks</h2>
          <div className="w-full sm:w-72">
            <Input
              placeholder="Search by state, city, or DISCOM..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredHelplines.map((item, idx) => (
            <div key={idx} className="p-5 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl space-y-2 shadow-2xs hover:shadow-xs transition-shadow">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">{item.discom}</span>
                <span className="text-xs font-mono font-semibold text-sky-600 dark:text-sky-400 px-2 py-0.5 rounded bg-sky-50 dark:bg-sky-950/60 border border-sky-100 dark:border-sky-900">
                  {item.state}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono text-slate-800 dark:text-slate-200 font-medium">
                <Phone className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                <span>{item.helpline}</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-tight">
                {item.area}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Platform Contact Form */}
      <div className="p-6 sm:p-8 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-sm space-y-6">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Submit a Regulatory or Technical Inquiry</h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Questions regarding SERC compensation calculations, CGRF claim dossiers, or multi-tenant utility integrations.
          </p>
        </div>

        {submitted && (
          <Alert type="success">
            Thank you. Your inquiry has been submitted. Our regulatory assistance team will review and reply within 1 business day.
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Your Name"
              required
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Ramesh Kumar"
            />
            <Input
              label="Email Address"
              type="email"
              required
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              placeholder="e.g. ramesh@example.com"
            />
          </div>

          <Input
            label="Relevant DISCOM or State"
            value={form.discom}
            onChange={e => setForm({ ...form, discom: e.target.value })}
            placeholder="e.g. BESCOM (Bengaluru) or Tata Power DDL"
          />

          <Textarea
            label="Inquiry / Message Details"
            required
            rows={4}
            value={form.message}
            onChange={e => setForm({ ...form, message: e.target.value })}
            placeholder="Describe your query or feedback regarding outage corroboration or regulatory filings..."
          />

          <div className="flex justify-end pt-2">
            <Button type="submit">
              Submit Inquiry
            </Button>
          </div>
        </form>
      </div>

    </div>
  );
};
