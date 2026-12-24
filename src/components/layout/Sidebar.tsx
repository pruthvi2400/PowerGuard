import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Zap, 
  AlertCircle, 
  Clock, 
  History, 
  FileText, 
  BrainCircuit, 
  Scale, 
  Landmark, 
  BarChart3, 
  MapPin, 
  ShieldCheck, 
  ScrollText, 
  Settings, 
  HelpCircle, 
  ChevronLeft, 
  ChevronRight, 
  ChevronDown,
  TrendingUp, 
  DollarSign, 
  Bell, 
  Shield, 
  Flame, 
  Users, 
  Boxes, 
  Wrench, 
  FileSpreadsheet, 
  Layers, 
  Cpu, 
  Activity 
} from 'lucide-react';
import { 
  FINANCIAL_CONFIG_ITEMS, 
  WORKSPACE_ITEMS, 
  OPERATIONS_TOOLS_ITEMS, 
  POWERGUARD_PRIMARY_ITEMS,
  getParentSectionId
} from '../../constants/navigation';

interface SidebarProps {
  groups?: NavSection[];
  disabled?: boolean;
  currentView: string;
  onNavigate: (view: string) => void;
  activeOutageCount?: number;
  unreadNotificationsCount?: number;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

interface NavSection {
  id: string;
  heading: string;
  items: Array<{
    id: string;
    label: string;
    icon: React.ElementType;
    count?: number;
    tag?: string;
    highlight?: boolean;
  }>;
}

export const Sidebar: React.FC<SidebarProps> = ({
  groups,
  disabled,
  currentView,
  onNavigate,
  activeOutageCount = 0,
  unreadNotificationsCount = 0,
  isCollapsed = false,
  onToggleCollapse
}) => {
  const [collapsed, setCollapsed] = useState(isCollapsed);

  // Parent groups expand/collapse state
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    powerguard: true,
    financial_configuration: false,
    workspace: false,
    operations_tools: false
  });

  // Automatically expand the group containing the current page
  useEffect(() => {
    const parent = getParentSectionId(currentView);
    if (parent) {
      const sectionKey = parent === 'overview' || parent === 'outages' || parent === 'financial_impact' || parent === 'insurance' || parent === 'claims'
        ? 'powerguard'
        : parent;
      
      setExpandedSections(prev => ({
        ...prev,
        [sectionKey]: true
      }));
    }
  }, [currentView]);

  const toggleSidebar = () => {
    if (onToggleCollapse) {
      onToggleCollapse();
    } else {
      setCollapsed(!collapsed);
    }
  };

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }));
  };

  const navSections: NavSection[] = [
    {
      id: 'powerguard',
      heading: 'POWERGUARD',
      items: [
        { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
        { id: 'connections', label: 'Connections', icon: Zap },
        { 
          id: 'active_outages', 
          label: 'Outages', 
          icon: Clock, 
          count: activeOutageCount > 0 ? activeOutageCount : undefined 
        },
        { id: 'financial_impact', label: 'Financial Impact', icon: DollarSign },
        { id: 'risk_simulator', label: 'Risk Simulator', icon: Flame, tag: 'Industry' },
        { id: 'insurance', label: 'Insurance', icon: Shield },
        { id: 'claims', label: 'Claims', icon: FileText, tag: 'Dossiers' },
        { id: 'grievances', label: 'Grievances', icon: Landmark, tag: 'CGRF' }
      ]
    },
    {
      id: 'financial_configuration',
      heading: 'FINANCIAL CONFIGURATION',
      items: FINANCIAL_CONFIG_ITEMS
    },
    {
      id: 'workspace',
      heading: 'WORKSPACE',
      items: WORKSPACE_ITEMS.map(item => ({
        ...item,
        count: item.id === 'notifications' && unreadNotificationsCount > 0 ? unreadNotificationsCount : undefined
      }))
    },
    {
      id: 'operations_tools',
      heading: 'OPERATIONS & TOOLS',
      items: OPERATIONS_TOOLS_ITEMS.map(item => ({
        ...item,
        highlight: item.id === 'report_outage'
      }))
    }
  ];

  return (
    <aside 
      className={`shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800 min-h-[calc(100vh-4rem)] p-3 flex flex-col justify-between hidden md:flex transition-all duration-200 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      <div className="space-y-4">
        
        {/* Collapse toggle header button */}
        <div className="flex items-center justify-between px-2 pb-1">
          {!collapsed && (
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-sky-500 animate-pulse" />
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 dark:text-slate-500 font-bold">
                Energy Tech Console
              </span>
            </div>
          )}
          <button
            onClick={toggleSidebar}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer ml-auto"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Sections */}
        <div className="space-y-3 max-h-[calc(100vh-10rem)] overflow-y-auto pr-1">
          {(groups ?? navSections).map((section) => {
            const isExpanded = expandedSections[section.id] !== false;
            const hasActiveChild = section.items.some(i => i.id === currentView);

            return (
              <div key={section.id} className="space-y-1">
                
                {/* Section Header */}
                {!collapsed ? (
                  <button
                    onClick={() => toggleSection(section.id)}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 font-mono hover:text-slate-700 dark:hover:text-slate-300 transition-colors cursor-pointer rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <div className="flex items-center gap-1.5 truncate">
                      {hasActiveChild && (
                        <span className="w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0" />
                      )}
                      <span className="truncate">{section.heading}</span>
                    </div>
                    <ChevronDown className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${isExpanded ? '' : '-rotate-90'}`} />
                  </button>
                ) : (
                  <div className="h-px bg-slate-100 dark:bg-slate-800 my-2" />
                )}

                {/* Section Items */}
                {(collapsed || isExpanded) && (
                  <div className="space-y-0.5">
                    {section.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = currentView === item.id;

                      return (
                        <button
                          key={item.id}
                          disabled={disabled}
                          aria-label={item.label}
                          aria-current={isActive ? 'page' : undefined}
                          onClick={() => onNavigate(item.id)}
                          title={collapsed ? item.label : undefined}
                          className={`w-full flex items-center justify-between px-3 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer group ${
                            isActive
                              ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 font-bold shadow-2xs border-l-2 border-sky-600'
                              : item.highlight
                              ? 'text-sky-700 dark:text-sky-400 hover:bg-sky-50/60 dark:hover:bg-sky-950/40 font-bold'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                          } ${!collapsed && section.id !== 'powerguard' ? 'pl-3.5' : ''}`}
                        >
                          <div className="flex items-center gap-2.5 truncate">
                            <Icon className={`w-4 h-4 shrink-0 transition-colors ${
                              isActive 
                                ? 'text-sky-600 dark:text-sky-400' 
                                : item.highlight
                                ? 'text-sky-600 dark:text-sky-400'
                                : 'text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200'
                            }`} />
                            {!collapsed && <span className="truncate">{item.label}</span>}
                          </div>

                          {!collapsed && (
                            <div className="flex items-center gap-1.5 shrink-0 ml-2">
                              {item.count !== undefined && (
                                <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 animate-pulse">
                                  {item.count}
                                </span>
                              )}
                              {item.tag && (
                                <span className="px-1.5 py-0.5 text-[9px] font-mono font-semibold rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                                  {item.tag}
                                </span>
                              )}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Compliance / Status indicator at bottom */}
      {!collapsed && !groups && (
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 text-[11px] text-slate-600 dark:text-slate-400 space-y-1">
            <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>Electricity Rights 2020</span>
            </div>
            <p className="leading-tight text-[10px]">
              Independent telemetry conforming to Central & State SERC Regulations.
            </p>
          </div>
        </div>
      )}
    </aside>
  );
};
