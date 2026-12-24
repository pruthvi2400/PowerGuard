import { useState } from 'react';
import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react';

const names = ['Summary', 'Costs', 'Charts', 'Insurance', 'Claims'] as const;
type Name = typeof names[number];
type Widget = {name: Name; show: boolean; wide: boolean};
export type Trend = {style: 'Area' | 'Bar'; metric: 'Reports' | 'Restorations'; months: number};
type Layout = {widgets: Widget[]; trend: Trend};

function defaults(): Layout {
  return {
    widgets: names.map(name => ({name, show:true, wide:name !== 'Insurance' && name !== 'Claims'})),
    trend: {style:'Area', metric:'Reports', months:6},
  };
}

function read(key: string): Layout {
  try {
    const data: Layout = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (Array.isArray(data?.widgets) && data.widgets.length === names.length &&
        names.every(name => data.widgets.some(w => w.name === name &&
          typeof w.show === 'boolean' && typeof w.wide === 'boolean')) &&
        ['Area','Bar'].includes(data.trend.style) &&
        ['Reports','Restorations'].includes(data.trend.metric) &&
        [3,6,12].includes(data.trend.months)) return data;
  } catch { /* Invalid or unavailable browser storage. */ }
  return defaults();
}

export function useDashboardLayout(account: string) {
  const key = 'powerguard_layout_v1_' + account;
  const [saved, setSaved] = useState(() => read(key));
  const [draft, edit] = useState<Layout | null>(null);
  const [error, setError] = useState('');
  const layout = draft ?? saved;
  function save(next: Layout) {
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setError('');
    } catch { setError('Browser storage unavailable. Changes apply until you leave the dashboard.'); }
    setSaved(next);
    edit(null);
  }
  function changeTrend(change: Partial<Trend>) {
    const next = {...layout, trend:{...layout.trend, ...change}};
    if (draft) edit(next);
    else save(next);
  }
  function move(from: number, to: number) {
    const widgets = [...layout.widgets];
    if (!widgets[from] || !widgets[to] || from === to) return;
    widgets.splice(to, 0, widgets.splice(from, 1)[0]);
    edit({...layout, widgets});
  }
  function update(name: Name, change: Partial<Widget>) {
    edit({...layout, widgets:layout.widgets.map(w => w.name === name ? {...w,...change} : w)});
  }
  const btn = 'rounded-lg border border-slate-200 p-2 hover:bg-sky-50 disabled:opacity-40';
  const editor = draft && <section aria-label="Layout editor" className="rounded-2xl bg-white border border-sky-200 p-5 space-y-4 text-sm">
    <div className="flex flex-wrap justify-between gap-3">
      <div><h2 className="font-bold text-base">Arrange your dashboard</h2>
        <p className="text-xs text-slate-600">Drag rows or use the arrows. Half-width cards stack on small screens. Saved for this account on this browser.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button className={btn} onClick={()=>edit(defaults())}>Reset layout</button>
        <button className={btn} onClick={()=>edit(null)}>Cancel</button>
        <button className="rounded-lg bg-sky-700 text-white font-semibold px-3 py-2" onClick={()=>save(layout)}>Save layout</button>
      </div>
    </div>
    <div className="space-y-2">
      {layout.widgets.map(({name,show,wide},i) =>
        <div key={name} draggable onDragStart={e=>e.dataTransfer.setData('application/x-powerguard-widget',name)}
          onDragOver={e=>e.preventDefault()} onDrop={e=>{
            e.preventDefault();
            move(layout.widgets.findIndex(w=>w.name===e.dataTransfer.getData('application/x-powerguard-widget')), i);
          }} className="flex flex-wrap items-center gap-2 rounded-xl bg-slate-50 p-2 border border-slate-200 hover:border-sky-400">
          <GripVertical size={16} className="cursor-grab text-slate-500"/>
          <label className="flex items-center gap-2 font-semibold flex-1"><input type="checkbox" checked={show}
            onChange={()=>update(name,{show:!show})}/>{name}</label>
          <select aria-label={name+' width'} className={btn+' bg-white'} value={wide?'Full':'Half'}
            onChange={e=>update(name,{wide:e.target.value==='Full'})}><option>Full</option><option>Half</option></select>
          <button className={btn} aria-label={'Move '+name+' up'} disabled={!i} onClick={()=>move(i,i-1)}><ArrowUp size={16}/></button>
          <button className={btn} aria-label={'Move '+name+' down'} disabled={i===layout.widgets.length-1} onClick={()=>move(i,i+1)}><ArrowDown size={16}/></button>
        </div>)}
    </div>
    <div className="flex flex-wrap gap-4">
      <label>Chart style <select className={btn+' bg-white'} value={layout.trend.style}
        onChange={e=>changeTrend({style:e.target.value as Trend['style']})}><option>Area</option><option>Bar</option></select></label>
      <label>Monthly metric <select className={btn+' bg-white'} value={layout.trend.metric}
        onChange={e=>changeTrend({metric:e.target.value as Trend['metric']})}><option>Reports</option><option>Restorations</option></select></label>
    </div>
  </section>;
  return {layout, editor, error, changeTrend, customize:()=>edit(saved), editing:!!draft};
}
