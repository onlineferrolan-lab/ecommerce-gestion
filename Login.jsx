import { useState, useRef, useEffect } from 'react';
import { X, ChevronDown, Check } from 'lucide-react';

export function MultiFilter({ label, options, selected, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);
  const toggle = (val) => {
    onChange(selected.includes(val) ? selected.filter(v => v !== val) : [...selected, val]);
  };
  const count = selected.length;
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)} className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all ${count > 0 ? 'bg-ferro-50 border-ferro-200 text-ferro-600' : 'bg-white border-dark-200 text-dark-500 hover:border-dark-300'}`}>
        <span>{label}</span>
        {count > 0 && <span className="bg-ferro-500 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center">{count}</span>}
        <ChevronDown className={`w-3 h-3 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 bg-white border border-dark-200 rounded-lg shadow-lg z-20 min-w-[180px] max-h-[240px] overflow-y-auto fade-in">
          {count > 0 && <button onClick={() => onChange([])} className="w-full text-left px-3 py-1.5 text-[11px] text-ferro-500 hover:bg-ferro-50 border-b border-dark-100">Limpiar selección</button>}
          {options.map(opt => {
            const val = typeof opt === 'string' ? opt : opt.value;
            const lbl = typeof opt === 'string' ? opt : opt.label;
            const active = selected.includes(val);
            return (
              <button key={val} onClick={() => toggle(val)} className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2 transition-colors ${active ? 'bg-ferro-50 text-ferro-700' : 'text-dark-600 hover:bg-dark-50'}`}>
                <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center flex-shrink-0 ${active ? 'bg-ferro-500 border-ferro-500' : 'border-dark-300'}`}>
                  {active && <Check className="w-2.5 h-2.5 text-white" />}
                </div>
                <span>{lbl || <i className="text-dark-300">Sin asignar</i>}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function ActiveFilters({ filters, onClear }) {
  const total = filters.reduce((s, f) => s + f.values.length, 0);
  if (total === 0) return null;
  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {filters.map(f => f.values.map(v => (
        <span key={`${f.key}-${v}`} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-ferro-50 text-ferro-600 text-[11px] font-medium">
          {f.label}: {v || 'Sin asignar'}
          <button onClick={() => f.onRemove(v)} className="hover:text-ferro-800"><X className="w-2.5 h-2.5" /></button>
        </span>
      )))}
      <button onClick={onClear} className="text-[11px] text-dark-400 hover:text-dark-600 ml-1">Limpiar todo</button>
    </div>
  );
}
