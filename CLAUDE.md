import { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import { EstadoBadge, PrioBadge, DataTable } from '../components/UI';

export default function Incidencias({ user, data }) {
  const [q, setQ] = useState('');
  const [fEst, setFEst] = useState('');
  const filtered = useMemo(() => data.filter(inc => {
    if (fEst && inc.estado !== fEst) return false;
    if (q) return [inc.incidencia,inc.area,inc.desc].some(x=>(x||'').toLowerCase().includes(q.toLowerCase()));
    return true;
  }), [data, q, fEst]);

  const abiertas = data.filter(i=>i.estado==='Abierta').length;
  const enCurso = data.filter(i=>i.estado==='En curso').length;

  return (
    <div className="space-y-4 fade-in">
      <h2 className="font-display text-lg font-bold text-dark-600">
        Incidencias
        {abiertas>0&&<span className="badge p-alta ml-2">{abiertas} abierta{abiertas>1?'s':''}</span>}
        {enCurso>0&&<span className="badge e-curso ml-1">{enCurso} en curso</span>}
      </h2>
      <div className="card p-3 flex gap-2">
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-300"/><input value={q} onChange={e=>setQ(e.target.value)} className="inp pl-9 text-xs" placeholder="Buscar…"/></div>
        <select value={fEst} onChange={e=>setFEst(e.target.value)} className="sel text-xs w-auto"><option value="">Todos</option><option>Abierta</option><option>En curso</option><option>Resuelta</option></select>
      </div>
      <DataTable headers={[{label:'ID',w:'75px'},{label:'Incidencia'},{label:'Área',w:'80px'},{label:'Detectado'},{label:'Responsable'},{label:'Estado'},{label:'Prioridad',center:true},{label:'Notas'}]} empty="Sin incidencias"
        rows={filtered.map((inc,i)=>(
          <tr key={inc.id||i} className="hover:bg-dark-50/50">
            <td className="td font-mono text-[11px] text-dark-400">{inc.id}</td>
            <td className="td font-medium text-xs">{inc.incidencia}</td>
            <td className="td text-xs">{inc.area}</td>
            <td className="td text-xs">{inc.detectado}</td>
            <td className="td text-xs">{inc.responsable||<span className="text-dark-300 italic">Sin asignar</span>}</td>
            <td className="td"><EstadoBadge v={inc.estado}/></td>
            <td className="td text-center"><PrioBadge v={inc.prioridad}/></td>
            <td className="td text-dark-400 text-xs max-w-[160px] truncate">{inc.notas||'—'}</td>
          </tr>
        ))} />
    </div>
  );
}
