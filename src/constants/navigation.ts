import React from 'react';
import { 
  LayoutDashboard, 
  Clock, 
  DollarSign, 
  Layers, 
  Shield, 
  FileText, 
  FolderKanban, 
  Wrench,
  Users,
  Cpu,
  Boxes,
  FileSpreadsheet,
  History,
  Scale,
  ScrollText,
  Bell,
  Settings,
  HelpCircle,
  AlertCircle,
  Flame,
  Activity,
  Zap,
  MapPin,
  ShieldCheck,
  Landmark
} from 'lucide-react';

export interface NavChildItem {
  id: string;
  label: string;
  icon: React.ElementType;
  description?: string;
  tag?: string;
  count?: number;
  isAction?: boolean;
}

export interface NavParentGroup {
  id: string;
  label: string;
  icon: React.ElementType;
  items: NavChildItem[];
}

export const FINANCIAL_CONFIG_ITEMS: NavChildItem[] = [
  { id: 'cost_master', label: 'Cost & Value Master', icon: Layers, description: 'Core financial baseline and itemized losses' },
  { id: 'labour_rates', label: 'Labour Rates', icon: Users, description: 'Crew wages, overtime multipliers, and idle rates' },
  { id: 'equipment_assets', label: 'Equipment Assets', icon: Cpu, description: 'Heavy machinery, injection presses, and CNC lines' },
  { id: 'material_prices', label: 'Material Prices', icon: Boxes, description: 'Raw polymer resin, scrap rates, and bill of materials' },
  { id: 'tooling_assets', label: 'Tooling & Moulds', icon: Wrench, description: 'Injection moulds, hot runners, and cavity tooling' },
  { id: 'production_rates', label: 'Production Rates', icon: FileSpreadsheet, description: 'Line throughput speed and shift output yields' },
  { id: 'evidence_library', label: 'Evidence Library', icon: FileText, tag: 'Proof', description: 'Certified supplier invoices and utility power bills' },
  { id: 'value_history', label: 'Value History', icon: History, description: 'Audit trail of financial overrides and updates' },
  { id: 'calculation_audit', label: 'Calculation Audit', icon: Scale, description: 'Deterministic step-by-step mathematical traces' },
];

export const WORKSPACE_ITEMS: NavChildItem[] = [
  { id: 'reports', label: 'Auditable Reports', icon: FileText, tag: 'Dossier', description: 'Official PDF reports and insurance statements' },
  { id: 'evidence', label: 'Evidence Vault', icon: ScrollText, description: 'Tamper-evident photographic and document proof' },
  { id: 'notifications', label: 'Notifications', icon: Bell, description: 'Live alerts, threshold warnings, and claim updates' },
  { id: 'settings', label: 'Settings', icon: Settings, description: 'Profile, credentials, and notification preferences' },
  { id: 'consumer_rights', label: 'Help', icon: HelpCircle, description: 'SERC rules, consumer charter, and documentation' },
];

export const OPERATIONS_TOOLS_ITEMS: NavChildItem[] = [
  { id: 'report_outage', label: 'Report Outage', icon: AlertCircle, isAction: true, description: 'Log a sudden power drop or feeder trip' },
  { id: 'what_if_simulator', label: 'What-If Simulator', icon: Flame, tag: 'Twin', description: 'Simulate BESS and diesel generator continuity scenarios' },
  { id: 'incident_command', label: 'Incident Command', icon: Activity, description: 'Real-time timeline, severity score, and root cause' },
  { id: 'power_quality', label: 'Power Quality', icon: Zap, description: 'Waveform telemetry, frequency stability, and IEEE-519 THD' },
  { id: 'predictive_maintenance', label: 'Predictive Spares', icon: Wrench, description: 'Equipment MTBF, thermal shocks, and spare parts stock' },
  { id: 'resilience_map', label: 'Resilience Map', icon: MapPin, description: '8-pillar industrial score, plant HT topology, and carbon' },
  { id: 'outage_map', label: 'Grid Topology Map', icon: MapPin, description: 'Geographical substation and 11kV feeder map' },
  { id: 'admin_portal', label: 'DISCOM Operator', icon: ShieldCheck, tag: 'Console', description: 'Utility operations and corroboration cluster feed' },
  { id: 'audit_logs', label: 'Audit Trail', icon: FileText, description: 'Cryptographic SHA-256 system ledger' },
];

export const POWERGUARD_PRIMARY_ITEMS: NavChildItem[] = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'connections', label: 'Connections', icon: Zap },
  { id: 'active_outages', label: 'Outages', icon: Clock },
  { id: 'financial_impact', label: 'Financial Impact', icon: DollarSign },
  { id: 'risk_simulator', label: 'Risk Simulator', icon: Flame, tag: 'Industry' },
  { id: 'insurance', label: 'Insurance', icon: Shield },
  { id: 'claims', label: 'Claims', icon: FileText, tag: 'Dossiers' },
  { id: 'grievances', label: 'Grievances', icon: Landmark, tag: 'CGRF' },
];

/**
 * Returns the parent section ID for a given route/view.
 */
export function getParentSectionId(view: string): string {
  if (['dashboard'].includes(view)) return 'overview';
  if (['active_outages', 'outages', 'outage_history', 'outage_details'].includes(view)) return 'outages';
  if (['financial_impact', 'compensation'].includes(view)) return 'financial_impact';
  if (['insurance'].includes(view)) return 'insurance';
  if (['claims'].includes(view)) return 'claims';
  
  if (FINANCIAL_CONFIG_ITEMS.some(item => item.id === view) || ['cost_configuration', 'supplier_prices'].includes(view)) {
    return 'financial_configuration';
  }
  if (WORKSPACE_ITEMS.some(item => item.id === view) || ['profile'].includes(view)) {
    return 'workspace';
  }
  if (OPERATIONS_TOOLS_ITEMS.some(item => item.id === view) || ['what_if'].includes(view)) {
    return 'operations_tools';
  }
  
  return 'overview';
}

/**
 * Checks whether a parent navigation item is active based on currentView.
 */
export function isParentNavActive(parentId: string, currentView: string): boolean {
  switch (parentId) {
    case 'overview':
      return currentView === 'dashboard';
    case 'outages':
      return ['active_outages', 'outage_history', 'outage_details'].includes(currentView);
    case 'financial_impact':
      return ['financial_impact', 'compensation'].includes(currentView);
    case 'financial_configuration':
      return FINANCIAL_CONFIG_ITEMS.some(i => i.id === currentView) || ['cost_configuration', 'supplier_prices'].includes(currentView);
    case 'insurance':
      return currentView === 'insurance';
    case 'claims':
      return currentView === 'claims';
    case 'workspace':
      return WORKSPACE_ITEMS.some(i => i.id === currentView) || ['profile'].includes(currentView);
    case 'operations_tools':
      return OPERATIONS_TOOLS_ITEMS.some(i => i.id === currentView) || ['what_if'].includes(currentView);
    default:
      return false;
  }
}
