import React, { useState, useEffect, useRef } from 'react';
import { 
  Zap, 
  Bell, 
  User as UserIcon, 
  LogOut, 
  RotateCcw,
  Sun,
  Moon,
  ChevronDown,
  ChevronRight,
  Factory,
  Building2,
  Check,
  Menu,
  X,
  Layers,
  FileText,
  Shield,
  Activity,
  Flame,
  Wrench,
  BarChart3,
  HelpCircle,
  Settings,
  FolderKanban,
  AlertCircle,
  LayoutDashboard,
  Clock,
  DollarSign
} from 'lucide-react';
import { User } from '../../types';
import { storage } from '../../services/storage';
import { 
  FINANCIAL_CONFIG_ITEMS, 
  WORKSPACE_ITEMS, 
  OPERATIONS_TOOLS_ITEMS,
  isParentNavActive
} from '../../constants/navigation';

interface HeaderProps {
  currentUser: User | null;
  currentView: string;
  onNavigate: (view: string) => void;
  onLogout: () => void;
  unreadCount?: number;
  onResetDemo?: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  isFactoryMode: boolean;
  onToggleFactoryMode: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  currentView,
  onNavigate,
  onLogout,
  unreadCount = 0,
  onResetDemo,
  theme,
  onToggleTheme,
  isFactoryMode,
  onToggleFactoryMode
}) => {
  const [profileOpen, setProfileOpen] = useState(false);
  const [roleSwitcherOpen, setRoleSwitcherOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<'fin_config' | 'workspace' | 'ops_tools' | null>(null);

  const navRef = useRef<HTMLElement>(null);
  const allUsers = storage.getUsers();

  // Close dropdowns on Escape or outside click
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveDropdown(null);
        setProfileOpen(false);
        setRoleSwitcherOpen(false);
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setActiveDropdown(null);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSwitchUser = (u: User) => {
    storage.setCurrentUser(u);
    setRoleSwitcherOpen(false);
    setMobileMenuOpen(false);
    window.location.reload();
  };

  const handleNavClick = (view: string) => {
    onNavigate(view);
    setActiveDropdown(null);
    setMobileMenuOpen(false);
  };

  const toggleDropdown = (name: 'fin_config' | 'workspace' | 'ops_tools') => {
    setActiveDropdown(prev => (prev === name ? null : name));
  };

  const isFinConfigActive = isParentNavActive('financial_configuration', currentView);
  const isWorkspaceActive = isParentNavActive('workspace', currentView);
  const isOpsToolsActive = isParentNavActive('operations_tools', currentView);

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-slate-900/95 border-b border-slate-200/80 dark:border-slate-800 backdrop-blur-md transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        
        {/* Zone 1: Wordmark Logo */}
        <div className="flex items-center gap-3">
          <button 
            onClick={() => handleNavClick(currentUser ? 'dashboard' : 'landing')}
            className="flex items-center gap-2.5 text-left group focus:outline-none cursor-pointer"
            aria-label="PowerGuard Home"
          >
            <div className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/80 border border-sky-200 dark:border-sky-800 flex items-center justify-center text-sky-600 dark:text-sky-400 group-hover:bg-sky-100 dark:group-hover:bg-sky-900 transition-colors shadow-2xs">
              <Zap className="w-4 h-4 fill-sky-500/20 text-sky-600 dark:text-sky-400" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 font-sans">
                PowerGuard
              </span>
              <span className="text-xs font-semibold text-sky-600 dark:text-sky-400 font-mono">
                INDIA
              </span>
            </div>
          </button>
        </div>

        {/* Zone 2: Primary Top Navigation */}
        <nav ref={navRef} className="hidden lg:flex items-center gap-1 xl:gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
          {!currentUser ? (
            <div className="flex items-center gap-5">
              <button 
                onClick={() => handleNavClick('landing')}
                className={`hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer ${currentView === 'landing' ? 'text-sky-600 dark:text-sky-400 font-bold' : ''}`}
              >
                Overview
              </button>
              <button 
                onClick={() => handleNavClick('how_it_works')}
                className={`hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer ${currentView === 'how_it_works' ? 'text-sky-600 dark:text-sky-400 font-bold' : ''}`}
              >
                How It Works
              </button>
              <button 
                onClick={() => handleNavClick('consumer_rights')}
                className={`hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer ${currentView === 'consumer_rights' ? 'text-sky-600 dark:text-sky-400 font-bold' : ''}`}
              >
                Consumer Rights
              </button>
              <button 
                onClick={() => handleNavClick('about')}
                className={`hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer ${currentView === 'about' ? 'text-sky-600 dark:text-sky-400 font-bold' : ''}`}
              >
                About Platform
              </button>
              <button 
                onClick={() => handleNavClick('contact')}
                className={`hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer ${currentView === 'contact' ? 'text-sky-600 dark:text-sky-400 font-bold' : ''}`}
              >
                DISCOM Directory
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1 xl:gap-1.5">
              
              {/* 1. Overview */}
              <button 
                onClick={() => handleNavClick('dashboard')}
                className={`px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  currentView === 'dashboard' 
                    ? 'text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/60 font-bold' 
                    : 'hover:text-sky-600 dark:hover:text-sky-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                Overview
              </button>

              {/* 2. Outages */}
              <button 
                onClick={() => handleNavClick('active_outages')}
                className={`px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  ['active_outages', 'outage_history', 'outage_details'].includes(currentView)
                    ? 'text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/60 font-bold' 
                    : 'hover:text-sky-600 dark:hover:text-sky-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                Outages
              </button>

              {/* 3. Financial Impact */}
              <button 
                onClick={() => handleNavClick('financial_impact')}
                className={`px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  currentView === 'financial_impact'
                    ? 'text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/60 font-bold' 
                    : 'hover:text-sky-600 dark:hover:text-sky-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                Financial Impact
              </button>

              {/* 4. Financial Configuration Dropdown */}
              <div className="relative">
                <button
                  onClick={() => toggleDropdown('fin_config')}
                  aria-expanded={activeDropdown === 'fin_config'}
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    isFinConfigActive
                      ? 'text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/60 font-bold'
                      : 'hover:text-sky-600 dark:hover:text-sky-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <span>Financial Configuration</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-150 ${activeDropdown === 'fin_config' ? 'rotate-180' : ''}`} />
                </button>

                {activeDropdown === 'fin_config' && (
                  <div className="absolute left-0 mt-1.5 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl py-1.5 z-50 animate-in fade-in slide-in-from-top-1 text-xs">
                    <div className="px-3.5 py-2 border-b border-slate-100 dark:border-slate-800 font-mono text-[10px] uppercase font-bold text-slate-400">
                      Financial Configuration & Rates
                    </div>
                    <div className="py-1 max-h-[360px] overflow-y-auto">
                      {FINANCIAL_CONFIG_ITEMS.map(item => {
                        const Icon = item.icon;
                        const isChildActive = currentView === item.id;
                        return (
                          <button
                            key={item.id}
                            onClick={() => handleNavClick(item.id)}
                            className={`w-full flex items-center justify-between px-3.5 py-2 text-left transition-colors cursor-pointer ${
                              isChildActive
                                ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 font-bold border-l-2 border-sky-600'
                                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 truncate">
                              <Icon className={`w-4 h-4 shrink-0 ${isChildActive ? 'text-sky-600 dark:text-sky-400' : 'text-slate-400'}`} />
                              <div className="truncate">
                                <div className="truncate">{item.label}</div>
                                {item.description && (
                                  <div className="text-[10px] text-slate-400 font-normal truncate max-w-[200px]">
                                    {item.description}
                                  </div>
                                )}
                              </div>
                            </div>
                            {item.tag && (
                              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 ml-2 shrink-0">
                                {item.tag}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* 5. Insurance */}
              <button 
                onClick={() => handleNavClick('insurance')}
                className={`px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  currentView === 'insurance'
                    ? 'text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/60 font-bold' 
                    : 'hover:text-sky-600 dark:hover:text-sky-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                Insurance
              </button>

              {/* 6. Claims */}
              <button 
                onClick={() => handleNavClick('claims')}
                className={`px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  currentView === 'claims'
                    ? 'text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/60 font-bold' 
                    : 'hover:text-sky-600 dark:hover:text-sky-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                Claims
              </button>

              {/* 7. Workspace Dropdown */}
              <div className="relative">
                <button
                  onClick={() => toggleDropdown('workspace')}
                  aria-expanded={activeDropdown === 'workspace'}
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    isWorkspaceActive
                      ? 'text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/60 font-bold'
                      : 'hover:text-sky-600 dark:hover:text-sky-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <span>Workspace</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-150 ${activeDropdown === 'workspace' ? 'rotate-180' : ''}`} />
                </button>

                {activeDropdown === 'workspace' && (
                  <div className="absolute left-0 xl:right-0 xl:left-auto mt-1.5 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl py-1.5 z-50 animate-in fade-in slide-in-from-top-1 text-xs">
                    <div className="px-3.5 py-2 border-b border-slate-100 dark:border-slate-800 font-mono text-[10px] uppercase font-bold text-slate-400">
                      Workspace & Documents
                    </div>
                    <div className="py-1">
                      {WORKSPACE_ITEMS.map(item => {
                        const Icon = item.icon;
                        const isChildActive = currentView === item.id;
                        return (
                          <button
                            key={item.id}
                            onClick={() => handleNavClick(item.id)}
                            className={`w-full flex items-center justify-between px-3.5 py-2 text-left transition-colors cursor-pointer ${
                              isChildActive
                                ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 font-bold border-l-2 border-sky-600'
                                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 truncate">
                              <Icon className={`w-4 h-4 shrink-0 ${isChildActive ? 'text-sky-600 dark:text-sky-400' : 'text-slate-400'}`} />
                              <div className="truncate">
                                <div>{item.label}</div>
                                {item.description && (
                                  <div className="text-[10px] text-slate-400 font-normal truncate max-w-[170px]">
                                    {item.description}
                                  </div>
                                )}
                              </div>
                            </div>
                            {item.tag && (
                              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 shrink-0">
                                {item.tag}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* 8. Operations & Tools Dropdown */}
              <div className="relative">
                <button
                  onClick={() => toggleDropdown('ops_tools')}
                  aria-expanded={activeDropdown === 'ops_tools'}
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    isOpsToolsActive
                      ? 'text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/60 font-bold'
                      : 'hover:text-sky-600 dark:hover:text-sky-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <span>Operations & Tools</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-150 ${activeDropdown === 'ops_tools' ? 'rotate-180' : ''}`} />
                </button>

                {activeDropdown === 'ops_tools' && (
                  <div className="absolute right-0 mt-1.5 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl py-1.5 z-50 animate-in fade-in slide-in-from-top-1 text-xs">
                    <div className="px-3.5 py-2 border-b border-slate-100 dark:border-slate-800 font-mono text-[10px] uppercase font-bold text-slate-400">
                      Operations, Analytics & Diagnostics
                    </div>
                    <div className="py-1 max-h-[360px] overflow-y-auto">
                      {OPERATIONS_TOOLS_ITEMS.map(item => {
                        const Icon = item.icon;
                        const isChildActive = currentView === item.id;
                        return (
                          <button
                            key={item.id}
                            onClick={() => handleNavClick(item.id)}
                            className={`w-full flex items-center justify-between px-3.5 py-2 text-left transition-colors cursor-pointer ${
                              isChildActive
                                ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 font-bold border-l-2 border-sky-600'
                                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 truncate">
                              <Icon className={`w-4 h-4 shrink-0 ${isChildActive ? 'text-sky-600 dark:text-sky-400' : item.isAction ? 'text-amber-500' : 'text-slate-400'}`} />
                              <div className="truncate">
                                <div className={item.isAction ? 'font-bold text-sky-700 dark:text-sky-300' : ''}>{item.label}</div>
                                {item.description && (
                                  <div className="text-[10px] text-slate-400 font-normal truncate max-w-[190px]">
                                    {item.description}
                                  </div>
                                )}
                              </div>
                            </div>
                            {item.tag && (
                              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 ml-2 shrink-0">
                                {item.tag}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

            </div>
          )}
        </nav>

        {/* Zone 3: Controls, Mode Toggle, Theme, Persona & Profile */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          
          {/* Direct CTA: Report Outage Button */}
          {currentUser && (
            <button
              onClick={() => handleNavClick('report_outage')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-white bg-sky-600 hover:bg-sky-500 transition-colors cursor-pointer font-bold text-xs shadow-2xs"
            >
              <AlertCircle className="w-3.5 h-3.5" />
              <span>Report Outage</span>
            </button>
          )}

          {/* Operating Mode Switcher (Industrial vs Commercial) */}
          {currentUser && (
            <button
              onClick={onToggleFactoryMode}
              title="Toggle between Commercial and Industrial context"
              aria-label="Toggle between Commercial and Industrial context"
              className={`hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                isFactoryMode
                  ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 shadow-2xs'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              {isFactoryMode ? (
                <>
                  <Factory className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span className="hidden xl:inline">Industrial Mode</span>
                </>
              ) : (
                <>
                  <Building2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  <span className="hidden xl:inline">Commercial Mode</span>
                </>
              )}
            </button>
          )}

          {/* Theme Toggle (Light / Dark) */}
          <button
            onClick={onToggleTheme}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Toggle visual theme"
            title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} mode`}
          >
            {theme === 'light' ? (
              <Moon className="w-4 h-4 text-slate-600" />
            ) : (
              <Sun className="w-4 h-4 text-amber-400" />
            )}
          </button>

          {currentUser ? (
            <div className="flex items-center gap-1 sm:gap-1.5">
              
              {/* Notification icon */}
              <button
                onClick={() => handleNavClick('notifications')}
                className="relative p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="View notifications"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-sky-600 ring-2 ring-white dark:ring-slate-900" />
                )}
              </button>

              {/* Persona Switcher */}
              <div className="relative">
                <button
                  onClick={() => setRoleSwitcherOpen(!roleSwitcherOpen)}
                  className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 transition-colors cursor-pointer shadow-2xs"
                  aria-label="Switch User Persona"
                  title="Switch Persona"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="hidden sm:inline max-w-[90px] truncate font-semibold">{currentUser.name}</span>
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                </button>

                {roleSwitcherOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg py-1.5 z-50 text-xs">
                    <div className="px-3.5 py-2 border-b border-slate-100 dark:border-slate-800">
                      <p className="font-semibold text-slate-800 dark:text-slate-200">Switch Persona (Interactive Demo)</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">Evaluate consumer, industrial, and staff viewpoints</p>
                    </div>
                    {allUsers.map(u => (
                      <button
                        key={u.id}
                        onClick={() => handleSwitchUser(u)}
                        className={`w-full text-left px-3.5 py-2 hover:bg-slate-50 dark:hover:bg-slate-800/80 flex items-center justify-between cursor-pointer ${
                          u.id === currentUser.id ? 'bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 font-semibold' : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <div>
                          <div>{u.name}</div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400">{u.city} · {u.role}</div>
                        </div>
                        {u.id === currentUser.id && <Check className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />}
                      </button>
                    ))}
                    <div className="border-t border-slate-100 dark:border-slate-800 p-2">
                      <button
                        onClick={() => {
                          if (onResetDemo) onResetDemo();
                          setRoleSwitcherOpen(false);
                        }}
                        className="w-full flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/30 transition-colors text-left font-medium cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reset All Sample Data</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Profile Menu */}
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  aria-label="User profile menu"
                  title="Profile menu"
                >
                  <UserIcon className="w-4 h-4" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg py-1.5 z-50 text-xs">
                    <div className="px-3.5 py-2 border-b border-slate-100 dark:border-slate-800">
                      <p className="font-semibold text-slate-900 dark:text-slate-100">{currentUser.name}</p>
                      <p className="text-slate-500 dark:text-slate-400 truncate text-[11px]">{currentUser.email}</p>
                    </div>
                    <button
                      onClick={() => {
                        handleNavClick('profile');
                        setProfileOpen(false);
                      }}
                      className="w-full text-left px-3.5 py-2 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      Profile & Preferences
                    </button>
                    <button
                      onClick={() => {
                        handleNavClick('settings');
                        setProfileOpen(false);
                      }}
                      className="w-full text-left px-3.5 py-2 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      Settings
                    </button>
                    <div className="border-t border-slate-100 dark:border-slate-800 my-1" />
                    <button
                      onClick={() => {
                        setProfileOpen(false);
                        onLogout();
                      }}
                      className="w-full text-left px-3.5 py-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center gap-2 cursor-pointer font-medium"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>

              {/* Mobile Hamburger Toggle */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleNavClick('login')}
                className="px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
              >
                Sign In
              </button>
              <button
                onClick={() => handleNavClick('register')}
                className="px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg shadow-sm shadow-sky-600/20 transition-all cursor-pointer"
              >
                Register
              </button>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          )}
        </div>

      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 pt-3 pb-6 space-y-4 max-h-[calc(100vh-4rem)] overflow-y-auto animate-in slide-in-from-top-2 duration-150 shadow-xl">
          {currentUser ? (
            <div className="space-y-4">
              
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-xs font-bold font-mono uppercase text-slate-400">Navigation</span>
                <button
                  onClick={onToggleFactoryMode}
                  className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                >
                  {isFactoryMode ? '🏭 Industrial Context' : '🏢 Commercial Context'}
                </button>
              </div>

              {/* Primary Section */}
              <div className="space-y-1">
                <div className="text-[10px] font-bold uppercase font-mono tracking-wider text-slate-400">
                  Primary Views
                </div>
                <div className="grid grid-cols-2 gap-1.5 text-xs">
                  <button
                    onClick={() => handleNavClick('dashboard')}
                    className={`p-2 rounded-lg text-left transition-colors ${currentView === 'dashboard' ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 font-bold' : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'}`}
                  >
                    Overview
                  </button>
                  <button
                    onClick={() => handleNavClick('active_outages')}
                    className={`p-2 rounded-lg text-left transition-colors ${['active_outages', 'outage_history', 'outage_details'].includes(currentView) ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 font-bold' : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'}`}
                  >
                    Outages
                  </button>
                  <button
                    onClick={() => handleNavClick('financial_impact')}
                    className={`p-2 rounded-lg text-left transition-colors ${currentView === 'financial_impact' ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 font-bold' : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'}`}
                  >
                    Financial Impact
                  </button>
                  <button
                    onClick={() => handleNavClick('insurance')}
                    className={`p-2 rounded-lg text-left transition-colors ${currentView === 'insurance' ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 font-bold' : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'}`}
                  >
                    Insurance
                  </button>
                  <button
                    onClick={() => handleNavClick('claims')}
                    className={`p-2 rounded-lg text-left transition-colors ${currentView === 'claims' ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 font-bold' : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'}`}
                  >
                    Claims
                  </button>
                  <button
                    onClick={() => handleNavClick('report_outage')}
                    className="p-2 rounded-lg text-left bg-sky-600 text-white font-bold"
                  >
                    + Report Outage
                  </button>
                </div>
              </div>

              {/* Financial Configuration Section */}
              <div className="space-y-1 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="text-[10px] font-bold uppercase font-mono tracking-wider text-slate-400">
                  Financial Configuration
                </div>
                <div className="grid grid-cols-2 gap-1.5 text-xs">
                  {FINANCIAL_CONFIG_ITEMS.map(item => (
                    <button
                      key={item.id}
                      onClick={() => handleNavClick(item.id)}
                      className={`p-2 rounded-lg text-left truncate transition-colors ${currentView === item.id ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 font-bold' : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'}`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Workspace Section */}
              <div className="space-y-1 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="text-[10px] font-bold uppercase font-mono tracking-wider text-slate-400">
                  Workspace
                </div>
                <div className="grid grid-cols-2 gap-1.5 text-xs">
                  {WORKSPACE_ITEMS.map(item => (
                    <button
                      key={item.id}
                      onClick={() => handleNavClick(item.id)}
                      className={`p-2 rounded-lg text-left truncate transition-colors ${currentView === item.id ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 font-bold' : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'}`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Operations & Tools Section */}
              <div className="space-y-1 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="text-[10px] font-bold uppercase font-mono tracking-wider text-slate-400">
                  Operations & Tools
                </div>
                <div className="grid grid-cols-2 gap-1.5 text-xs">
                  {OPERATIONS_TOOLS_ITEMS.map(item => (
                    <button
                      key={item.id}
                      onClick={() => handleNavClick(item.id)}
                      className={`p-2 rounded-lg text-left truncate transition-colors ${currentView === item.id ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 font-bold' : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'}`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Account Controls */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs">
                <button
                  onClick={() => handleNavClick('profile')}
                  className="font-semibold text-slate-600 dark:text-slate-300"
                >
                  Profile & Preferences
                </button>
                <button
                  onClick={onLogout}
                  className="font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>

            </div>
          ) : (
            <div className="space-y-2 text-xs font-medium">
              <button
                onClick={() => handleNavClick('landing')}
                className="w-full p-2.5 rounded-lg text-left hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200"
              >
                Overview
              </button>
              <button
                onClick={() => handleNavClick('how_it_works')}
                className="w-full p-2.5 rounded-lg text-left hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200"
              >
                How It Works
              </button>
              <button
                onClick={() => handleNavClick('consumer_rights')}
                className="w-full p-2.5 rounded-lg text-left hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200"
              >
                Consumer Rights
              </button>
              <button
                onClick={() => handleNavClick('about')}
                className="w-full p-2.5 rounded-lg text-left hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200"
              >
                About Platform
              </button>
              <button
                onClick={() => handleNavClick('contact')}
                className="w-full p-2.5 rounded-lg text-left hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200"
              >
                DISCOM Directory
              </button>
              <div className="pt-2 flex gap-2">
                <button
                  onClick={() => handleNavClick('login')}
                  className="flex-1 py-2 text-center rounded-lg border border-slate-200 dark:border-slate-800 font-bold"
                >
                  Sign In
                </button>
                <button
                  onClick={() => handleNavClick('register')}
                  className="flex-1 py-2 text-center rounded-lg bg-sky-600 text-white font-bold"
                >
                  Register
                </button>
              </div>
            </div>
          )}
        </div>
      )}

    </header>
  );
};
