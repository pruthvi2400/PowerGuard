import React, { useState } from 'react';
import { 
  Wrench, 
  Cpu, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  Package, 
  Building2, 
  TrendingUp, 
  ShieldAlert, 
  Calendar, 
  ArrowRight,
  Filter,
  Check
} from 'lucide-react';
import { predictiveMaintenanceService } from '../../services/predictiveMaintenanceService';
import { EquipmentHealthProfile, SparePartItem, VendorRiskScorecard } from '../../types/intelligence';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { InfoTooltip } from '../../components/common/Tooltip';

export const PredictiveMaintenanceView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'health' | 'spares' | 'vendors'>('health');
  const [equipmentList, setEquipmentList] = useState<EquipmentHealthProfile[]>(
    predictiveMaintenanceService.getEquipmentHealthProfiles()
  );
  const [sparesList, setSparesList] = useState<SparePartItem[]>(
    predictiveMaintenanceService.getSpareParts()
  );
  const [vendorsList, setVendorsList] = useState<VendorRiskScorecard[]>(
    predictiveMaintenanceService.getVendorScorecards()
  );

  return (
    <div className="space-y-6 pb-16">
      
      {/* Header Banner */}
      <div className="p-6 bg-gradient-to-r from-sky-50 via-teal-50/40 to-white dark:from-slate-900 dark:via-slate-900 dark:to-sky-950/20 border border-sky-200 dark:border-slate-800 rounded-2xl shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-sky-600/10 border border-sky-600/20 flex items-center justify-center text-sky-600 dark:text-sky-400 shrink-0">
              <Wrench className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs uppercase font-mono tracking-wider text-sky-700 dark:text-sky-400 font-bold">
                Asset Health, Failure Risk & Supply Chain Intelligence
              </div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                  Predictive Maintenance & Critical Spares Hub
                </h1>
                <InfoTooltip
                  title="Predictive Maintenance"
                  content="Tracks cumulative thermal shocks from electrical interruptions, computes MTBF and MTTR metrics, monitors critical spare parts stock levels, and audits vendor procurement risks."
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="border-b border-slate-200 dark:border-slate-800 flex items-center gap-1 overflow-x-auto pb-1 text-xs">
        {[
          { id: 'health', label: '1. Machine Health & Failure Risk', icon: Cpu, count: equipmentList.length },
          { id: 'spares', label: '2. Critical Spare Parts Inventory', icon: Package, count: sparesList.length },
          { id: 'vendors', label: '3. Supplier & Vendor Risk Matrix', icon: Building2, count: vendorsList.length }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-3.5 py-2.5 rounded-lg font-medium whitespace-nowrap transition-colors cursor-pointer ${
                isActive 
                  ? 'bg-sky-50 dark:bg-sky-950/70 text-sky-800 dark:text-sky-300 font-bold border border-sky-200 dark:border-sky-800' 
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: EQUIPMENT HEALTH */}
      {activeTab === 'health' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {equipmentList.map(eq => (
              <div 
                key={eq.assetId}
                className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono uppercase font-bold text-sky-700 dark:text-sky-400 block">
                      {eq.assetTag} · {eq.category}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {eq.name}
                    </h3>
                    <span className="text-xs text-slate-500 font-mono">
                      Age: {eq.ageYears} yrs · Installed: {eq.installationDate}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="text-sm font-bold font-mono text-emerald-600 dark:text-emerald-400 block">
                      {eq.healthScore}/100
                    </span>
                    <span className="text-[10px] uppercase font-mono text-slate-400 font-bold">
                      Health Score
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 p-3 bg-slate-50 dark:bg-slate-950 rounded-lg text-xs font-mono">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase block">Outages Exposed</span>
                    <span className="font-bold text-slate-900 dark:text-slate-100">
                      {eq.totalOutagesExposed} Events
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase block">Thermal Shocks</span>
                    <span className="font-bold text-amber-700 dark:text-amber-400">
                      {eq.totalThermalShocks} Shocks
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase block">Failure Risk</span>
                    <span className={`font-bold ${eq.failureRiskPercent > 35 ? 'text-rose-600' : 'text-emerald-600'}`}>
                      {eq.failureRiskPercent}%
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase block">MTBF / MTTR</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      {eq.mtbfHours}h / {eq.mttrHours}h
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-mono uppercase font-bold text-slate-400 block">
                    Recommended Maintenance Action
                  </span>
                  <p className="text-xs text-slate-600 dark:text-slate-300 bg-sky-50/50 dark:bg-sky-950/30 p-2.5 rounded-lg border border-sky-200/80 dark:border-sky-800 leading-relaxed">
                    {eq.recommendedAction}
                  </p>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono pt-1">
                  <span>Due by: {eq.recommendedInspectionDate}</span>
                  <span className="uppercase font-semibold text-sky-700 dark:text-sky-400">Stage: {eq.lifecycleStage}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: CRITICAL SPARES */}
      {activeTab === 'spares' && (
        <div className="space-y-4">
          <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs divide-y divide-slate-200 dark:divide-slate-800">
                <thead className="bg-slate-50 dark:bg-slate-950 text-slate-400 font-mono text-[10px] uppercase font-bold">
                  <tr>
                    <th className="px-4 py-3">Part Number & Description</th>
                    <th className="px-4 py-3">Criticality</th>
                    <th className="px-4 py-3">Stock Level</th>
                    <th className="px-4 py-3">Lead Time</th>
                    <th className="px-4 py-3">Unit Price (INR)</th>
                    <th className="px-4 py-3">Preferred Supplier</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono">
                  {sparesList.map(sp => (
                    <tr key={sp.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3.5">
                        <span className="font-bold text-slate-900 dark:text-slate-100 block">
                          {sp.partNumber}
                        </span>
                        <span className="font-sans text-slate-500 text-[11px]">
                          {sp.name}
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          sp.criticality === 'critical' 
                            ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300' 
                            : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300'
                        }`}>
                          {sp.criticality.toUpperCase()}
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="font-bold text-slate-900 dark:text-slate-100">
                          {sp.currentStock} Units
                        </span>
                        <span className="text-[10px] text-slate-400 block">
                          Min Req: {sp.minimumStock}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-slate-600 dark:text-slate-400">
                        {sp.leadTimeDays} Days
                      </td>

                      <td className="px-4 py-3.5 font-bold text-slate-900 dark:text-slate-100">
                        ₹{sp.unitCostInr.toLocaleString('en-IN')}
                      </td>

                      <td className="px-4 py-3.5 font-sans text-slate-700 dark:text-slate-300">
                        {sp.supplierName}
                      </td>

                      <td className="px-4 py-3.5">
                        {sp.stockStatus === 'optimal' && (
                          <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-bold">
                            Optimal
                          </span>
                        )}
                        {sp.stockStatus === 'low_stock' && (
                          <span className="px-2 py-0.5 rounded text-[10px] bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 font-bold">
                            Low Stock
                          </span>
                        )}
                        {sp.stockStatus === 'stockout' && (
                          <span className="px-2 py-0.5 rounded text-[10px] bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 font-bold">
                            Stockout Alert
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: VENDORS */}
      {activeTab === 'vendors' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {vendorsList.map(ven => (
              <div 
                key={ven.vendorId}
                className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {ven.vendorName}
                    </h3>
                    <span className="text-xs text-slate-500 font-mono">
                      {ven.category}
                    </span>
                  </div>
                  <span className="text-sm font-mono font-bold text-teal-600 dark:text-teal-400">
                    {ven.reliabilityScore}/100
                  </span>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-lg text-xs font-mono space-y-1.5">
                  <div className="flex justify-between text-slate-500">
                    <span>Lead Time Variance:</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">±{ven.leadTimeVarianceDays} Days</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Emergency On-Call:</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{ven.emergencyProcurementAvailable ? 'Yes' : 'No'}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Emergency Surcharge:</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">+{ven.emergencySurchargePercent}%</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs">
                  <span className="text-slate-400 font-mono">Outages Caused: {ven.historicalOutagesCaused}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                    ven.riskRating === 'low' 
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' 
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                  }`}>
                    {ven.riskRating.toUpperCase()} RISK
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
