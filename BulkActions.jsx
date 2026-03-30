import { useState, useRef, useEffect } from 'react';
import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';

// Sort icon
function SortIcon({ dir }) {
  if (dir === 'asc') return <ChevronUp className="w-3 h-3" />;
  if (dir === 'desc') return <ChevronDown className="w-3 h-3" />;
  return <ChevronsUpDown className="w-3 h-3 opacity-30" />;
}

// Sortable table header
export function SortHeader({ label, field, sort, onSort, center }) {
  const active = sort.field === field;
  return (
    <th
      className={`th cursor-pointer select-none hover:text-dark-600 transition-colors ${center ? 'text-center' : ''}`}
      onClick={() => onSort(field)}
    >
      <span className="inline-flex items-center gap-1">
        {label}
        <SortIcon dir={active ? sort.dir : null} />
      </span>
    </th>
  );
}

// Generic sort hook
export function useSort(defaultField, defaultDir = 'desc') {
  const [sort, setSort] = useState({ field: defaultField, dir: defaultDir });
  const onSort = (field) => {
    setSort(prev => ({
      field,
      dir: prev.field === field && prev.dir === 'desc' ? 'asc' : 'desc'
    }));
  };
  const sortFn = (data) => {
    return [...data].sort((a, b) => {
      let va = a[sort.field], vb = b[sort.field];
      // Handle nulls/empty
      if (va == null || va === '') va = sort.dir === 'desc' ? '' : 'zzz';
      if (vb == null || vb === '') vb = sort.dir === 'desc' ? '' : 'zzz';
      // Numeric
      if (typeof va === 'number' && typeof vb === 'number') {
        return sort.dir === 'desc' ? vb - va : va - vb;
      }
      // String
      const cmp = String(va).localeCompare(String(vb), 'es', { numeric: true });
      return sort.dir === 'desc' ? -cmp : cmp;
    });
  };
  return { sort, onSort, sortFn };
}

// Inline editable select cell
export function EditSelect({ value, options, onChange, className = '' }) {
  const [editing, setEditing] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (editing && ref.current) ref.current.focus();
  }, [editing]);

  if (editing) {
    return (
      <select
        ref={ref}
        defaultValue={value}
        onChange={(e) => { onChange(e.target.value); setEditing(false); }}
        onBlur={() => setEditing(false)}
        className={`sel py-1 text-xs ${className}`}
      >
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    );
  }

  return (
    <span onClick={() => setEditing(true)} className="cursor-pointer hover:ring-2 hover:ring-ferro-200 rounded px-1 -mx-1 transition-all">
      {value || <span className="text-dark-300 italic">—</span>}
    </span>
  );
}

// Inline editable text cell
export function EditText({ value, onChange, placeholder = '' }) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(value || '');
  const ref = useRef(null);

  useEffect(() => {
    if (editing && ref.current) { ref.current.focus(); ref.current.select(); }
  }, [editing]);

  useEffect(() => { setVal(value || ''); }, [value]);

  const save = () => {
    setEditing(false);
    if (val !== (value || '')) onChange(val);
  };

  if (editing) {
    return (
      <input
        ref={ref}
        value={val}
        onChange={(e) => setVal(e.target.value)}
        onBlur={save}
        onKeyDown={(e) => { if (e.key === 'Enter') save(); if (e.key === 'Escape') { setVal(value || ''); setEditing(false); } }}
        className="inp py-1 text-xs"
        placeholder={placeholder}
      />
    );
  }

  return (
    <span
      onClick={() => setEditing(true)}
      className="cursor-pointer hover:ring-2 hover:ring-ferro-200 rounded px-1 -mx-1 transition-all block truncate max-w-[200px]"
      title={value || ''}
    >
      {value || <span className="text-dark-300 italic">{placeholder || '—'}</span>}
    </span>
  );
}
