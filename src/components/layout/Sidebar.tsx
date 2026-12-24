import { useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, type LucideIcon } from 'lucide-react';

type SidebarProps<View extends string> = {
  sections: readonly (readonly [View, LucideIcon])[];
  currentView: View;
  onNavigate: (name: View) => void;
  activeCount: number;
  disabled: boolean;
};

export function Sidebar<View extends string>({sections, currentView, onNavigate, activeCount, disabled}: SidebarProps<View>) {
  const [collapsed, setCollapsed] = useState(false);
  const [expanded, setExpanded] = useState(true);
  const Toggle = collapsed ? ChevronRight : ChevronLeft;
  return <aside className={`shrink-0 bg-white border-r border-slate-200 min-h-[calc(100vh-4rem)] p-3 transition-all duration-200 ${collapsed ? 'w-20' : 'w-64'}`}>
    <div className="flex items-center justify-between px-2 pb-1 mb-4">
      {!collapsed && <span className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-slate-500 font-bold">
        <span className="w-2 h-2 rounded-full bg-sky-500"/>Energy Tech Console
      </span>}
      <button onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-50 ml-auto"><Toggle size={16}/></button>
    </div>
    <nav aria-label="Account" className="space-y-1 max-h-[calc(100vh-10rem)] overflow-y-auto pr-1">
      {!collapsed && <button aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono hover:bg-slate-50 rounded-lg">
        PowerGuard <ChevronDown size={14} className={expanded ? '' : '-rotate-90'}/>
      </button>}
      {(expanded || collapsed) && sections.map(([name, Icon]) => {
        const tag = name === 'Claim documents' ? 'PDF' : name === 'Compensation' ? 'MERC' : '';
        return <button key={name} disabled={disabled} aria-label={name} title={collapsed ? name : undefined}
          aria-current={currentView === name ? 'page' : undefined} onClick={()=>onNavigate(name)}
          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-xl text-slate-600 hover:bg-slate-50 aria-[current=page]:bg-sky-50 aria-[current=page]:text-sky-700 aria-[current=page]:border-l-2 aria-[current=page]:border-sky-600">
          <Icon size={16}/>
          {!collapsed && <>{name}
            {name === 'Outage log' && activeCount > 0 && <span className="ml-auto px-1.5 rounded-full text-[10px] bg-amber-100 text-amber-800 dark:bg-amber-950">{activeCount}</span>}
            {tag && <span className="ml-auto px-1.5 py-0.5 text-[9px] font-mono rounded bg-slate-100 text-slate-600">{tag}</span>}
          </>}
        </button>;
      })}
    </nav>
  </aside>;
}
