/**
 * PowerGuard - IndustryContextSelector
 * Standardized Organization, Facility & Industry context switcher mounted at the
 * top of Cost Master, Financial Impact, Production Cost Calculator, and Risk Simulator.
 * Synchronizes across components via facilityContextService.
 */

import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Factory, 
  Cpu, 
  ChevronDown, 
  Plus, 
  MapPin, 
  Zap, 
  Users, 
  Check, 
  SlidersHorizontal,
  X,
  Sparkles
} from 'lucide-react';
import { facilityContextService, ActiveFacilityContext } from '../../services/facilityContextService';
import { costConfigStorage } from '../../services/costConfigurationStorage';
import { IndustryProfile } from '../../types/industry';
import { Tooltip } from './Tooltip';

interface IndustryContextSelectorProps {
  onContextChange?: (context: ActiveFacilityContext) => void;
  showFacilityMetrics?: boolean;
  className?: string;
}

export const IndustryContextSelector: React.FC<IndustryContextSelectorProps> = ({
  onContextChange,
  showFacilityMetrics = true,
  className = ''
}) => {
  const [context, setContext] = useState<ActiveFacilityContext>(() => facilityContextService.getContext());
  const [isIndustryModalOpen, setIsIndustryModalOpen] = useState(false);
  const [isNewFacilityModalOpen, setIsNewFacilityModalOpen] = useState(false);
  const [isNewOrgModalOpen, setIsNewOrgModalOpen] = useState(false);
  const [industrySearchTerm, setIndustrySearchTerm] = useState('');

  // Form states for new facility
  const [newFacName, setNewFacName] = useState('');
  const [newFacIndustry, setNewFacIndustry] = useState('automotive');
  const [newFacCity, setNewFacCity] = useState('');
  const [newFacLoadKw, setNewFacLoadKw] = useState(800);

  // Form states for new org
  const [newOrgName, setNewOrgName] = useState('');
  const [newOrgCode, setNewOrgCode] = useState('');
  const [newOrgCity, setNewOrgCity] = useState('Pune');
  const [newOrgIndustry, setNewOrgIndustry] = useState('automotive');

  // Synchronize on mount and subscribe to global context changes
  useEffect(() => {
    const unsubscribe = facilityContextService.subscribe((updatedContext) => {
      setContext(updatedContext);
      if (onContextChange) {
        onContextChange(updatedContext);
      }
    });

    return unsubscribe;
  }, [onContextChange]);

  const handleOrganizationChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const updated = facilityContextService.setOrganization(e.target.value);
    setContext(updated);
    if (onContextChange) onContextChange(updated);
  };

  const handleFacilityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const updated = facilityContextService.setFacility(e.target.value);
    setContext(updated);
    if (onContextChange) onContextChange(updated);
  };

  const handleSelectIndustry = (industryId: string) => {
    const updated = facilityContextService.setIndustryForFacility(context.facility.id, industryId);
    costConfigStorage.ensureFacilityBaseline(context.facility.id);
    setContext(updated);
    setIsIndustryModalOpen(false);
    if (onContextChange) onContextChange(updated);
  };

  const handleCreateFacility = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFacName.trim()) return;

    const newFac = facilityContextService.createNewFacility({
      name: newFacName.trim(),
      industryId: newFacIndustry,
      city: newFacCity.trim() || context.organization.city,
      sanctionedLoadKw: Number(newFacLoadKw) || 800
    });

    costConfigStorage.ensureFacilityBaseline(newFac.id);
    setIsNewFacilityModalOpen(false);
    setNewFacName('');
  };

  const handleCreateOrg = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOrgName.trim() || !newOrgCode.trim()) return;

    const newOrg = facilityContextService.createNewOrganization({
      name: newOrgName.trim(),
      code: newOrgCode.trim(),
      city: newOrgCity.trim(),
      initialIndustryId: newOrgIndustry
    });

    setIsNewOrgModalOpen(false);
    setNewOrgName('');
    setNewOrgCode('');
  };

  const filteredIndustries = context.allIndustries.filter(ind => 
    ind.name.toLowerCase().includes(industrySearchTerm.toLowerCase()) ||
    ind.category.toLowerCase().includes(industrySearchTerm.toLowerCase()) ||
    ind.code.toLowerCase().includes(industrySearchTerm.toLowerCase())
  );

  return (
    <div className={`bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 shadow-sm transition-all ${className}`}>
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        
        {/* Left Side: Organization, Facility & Industry Selection Area */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* 1. ORGANIZATION SELECTOR */}
          <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 focus-within:ring-2 focus-within:ring-sky-500/50">
            <Building2 className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
            <div className="flex flex-col">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Company / Org</span>
              <div className="flex items-center gap-1">
                <select
                  value={context.organization.id}
                  onChange={handleOrganizationChange}
                  className="bg-transparent text-xs font-bold text-slate-800 dark:text-slate-100 outline-none cursor-pointer pr-1"
                >
                  {context.allOrganizations.map(org => (
                    <option key={org.id} value={org.id} className="dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                      {org.code} — {org.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setIsNewOrgModalOpen(true)}
                  className="p-1 text-slate-400 hover:text-sky-500 rounded hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                  title="Add New Organization"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* 2. FACILITY SELECTOR */}
          <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 focus-within:ring-2 focus-within:ring-sky-500/50">
            <Factory className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div className="flex flex-col">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Plant / Facility</span>
              <div className="flex items-center gap-1">
                <select
                  value={context.facility.id}
                  onChange={handleFacilityChange}
                  className="bg-transparent text-xs font-bold text-slate-800 dark:text-slate-100 outline-none cursor-pointer max-w-[210px] truncate"
                >
                  {context.facilitiesInOrganization.map(fac => (
                    <option key={fac.id} value={fac.id} className="dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                      {fac.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setIsNewFacilityModalOpen(true)}
                  className="p-1 text-slate-400 hover:text-emerald-500 rounded hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                  title="Add Facility to this Company"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* 3. ACTIVE INDUSTRY PROFILE CHIP & POPUP TRIGGER */}
          <div className="flex items-center gap-2 bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/60 rounded-xl px-3 py-1.5">
            <Cpu className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <div className="flex flex-col">
              <span className="text-[10px] font-semibold text-indigo-500 dark:text-indigo-300 uppercase tracking-wider">
                Industry Profile ({context.allIndustries.length} Supported)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsIndustryModalOpen(true)}
                  className="flex items-center gap-1.5 text-xs font-bold text-indigo-900 dark:text-indigo-100 hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors cursor-pointer group"
                  title="Click to change industry profile or view 20 supported industries"
                >
                  <span>{context.industry.name}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full font-mono bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300">
                    {context.industry.category.replace('_', ' ')}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-indigo-400 group-hover:translate-y-0.5 transition-transform" />
                </button>
              </div>
            </div>
          </div>

        </div>

        {/* Right Side: Plant Operational Quick Specs */}
        {showFacilityMetrics && (
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300 font-mono">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700">
              <Zap className="w-3 h-3 text-amber-500" />
              <span>{context.facility.sanctionedLoadKw || 800} kW Load</span>
            </span>

            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700">
              <Users className="w-3 h-3 text-sky-500" />
              <span>{context.facility.operatingShiftsPerDay || 3} Shifts/Day</span>
            </span>

            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700">
              <MapPin className="w-3 h-3 text-rose-500" />
              <span>{context.facility.city || context.organization.city}, {context.facility.state || 'MH'}</span>
            </span>
          </div>
        )}

      </div>

      {/* MODAL 1: CHANGE INDUSTRY PROFILE (ALL 20 SUPPORTED INDUSTRIES) */}
      {isIndustryModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-3xl max-h-[85vh] flex flex-col shadow-2xl animate-in fade-in duration-150">
            
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-indigo-500" />
                  Select Industry Profile for {context.facility.name}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Select from PowerGuard's 20 certified industrial sector profiles. Loading a profile configures verified labour rates, equipment assets, and production economics.
                </p>
              </div>
              <button 
                onClick={() => setIsIndustryModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Filter Search */}
            <div className="p-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50">
              <input
                type="text"
                placeholder="Search across all 20 industrial profiles (e.g., Pharmaceutical, Automotive, Cold Storage, Textile)..."
                value={industrySearchTerm}
                onChange={(e) => setIndustrySearchTerm(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 outline-none focus:border-indigo-500"
                autoFocus
              />
            </div>

            {/* Industry Grid */}
            <div className="p-4 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {filteredIndustries.map((ind) => {
                const isSelected = ind.id === context.industry.id;
                return (
                  <div
                    key={ind.id}
                    onClick={() => handleSelectIndustry(ind.id)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected 
                        ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40 shadow-xs' 
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900/60'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-xs text-slate-900 dark:text-slate-100">{ind.name}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded font-mono bg-slate-100 dark:bg-slate-800 text-slate-500">
                            {ind.code}
                          </span>
                        </div>
                        {isSelected && (
                          <span className="flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                            <Check className="w-3.5 h-3.5" />
                            Active
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                        {ind.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 dark:border-slate-800/60 text-[10px] text-slate-400">
                      <span className="capitalize">{ind.category.replace('_', ' ')}</span>
                      <span>₹{(ind.defaultDowntimeCostPerHour || 45000).toLocaleString('en-IN')}/hr baseline</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Modal Footer */}
            <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex items-center justify-between text-xs text-slate-500">
              <span>Showing {filteredIndustries.length} of {context.allIndustries.length} verified industrial sectors</span>
              <button
                type="button"
                onClick={() => setIsIndustryModalOpen(false)}
                className="px-4 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      {/* MODAL 2: ADD NEW FACILITY TO CURRENT ORG */}
      {isNewFacilityModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Factory className="w-4 h-4 text-emerald-500" />
                Add Facility to {context.organization.name}
              </h3>
              <button onClick={() => setIsNewFacilityModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateFacility} className="space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Plant / Facility Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Unit 3 - Chakan Precision Assembly Works"
                  value={newFacName}
                  onChange={(e) => setNewFacName(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Industry Profile *
                  </label>
                  <select
                    value={newFacIndustry}
                    onChange={(e) => setNewFacIndustry(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 outline-none cursor-pointer"
                  >
                    {context.allIndustries.map(ind => (
                      <option key={ind.id} value={ind.id}>{ind.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    City / MIDC Zone
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Pune, Chakan MIDC"
                    value={newFacCity}
                    onChange={(e) => setNewFacCity(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Sanctioned Connected Load (kW)
                </label>
                <input
                  type="number"
                  min="50"
                  max="10000"
                  value={newFacLoadKw}
                  onChange={(e) => setNewFacLoadKw(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsNewFacilityModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs"
                >
                  Create & Activate Facility
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: ADD NEW ORGANIZATION */}
      {isNewOrgModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-sky-500" />
                Register New Industrial Organization
              </h3>
              <button onClick={() => setIsNewOrgModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateOrg} className="space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Company / Organization Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Precision Bio-Chemicals Ltd"
                  value={newOrgName}
                  onChange={(e) => setNewOrgName(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 outline-none focus:border-sky-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Company Code *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. PBCL"
                    value={newOrgCode}
                    onChange={(e) => setNewOrgCode(e.target.value.toUpperCase())}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 outline-none uppercase font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Headquarters City
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Bengaluru"
                    value={newOrgCity}
                    onChange={(e) => setNewOrgCity(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Primary Sector Profile *
                </label>
                <select
                  value={newOrgIndustry}
                  onChange={(e) => setNewOrgIndustry(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 outline-none cursor-pointer"
                >
                  {context.allIndustries.map(ind => (
                    <option key={ind.id} value={ind.id}>{ind.name} ({ind.category})</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsNewOrgModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold shadow-xs"
                >
                  Register Company & Default Plant
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
