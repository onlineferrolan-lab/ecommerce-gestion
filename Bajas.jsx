import { useState, useMemo } from 'react';
import { Search, Plus, X, Upload, Filter } from 'lucide-react';
import { PrioBadge, Dias } from '../components/UI';
import { SortHeader, useSort, EditSelect, EditText } from '../components/EditableTable';
import { MultiFilter, ActiveFilters } from '../components/MultiFilter';
import { BulkBar, BulkStateChange, RowCheck, HeaderCheck, useSelection, ExportButton } from '../components/BulkActions';

const ESTADOS = ['Pendiente','Codificado ERP','Pendiente documentación','Subido web','Completado'];
const PRIORIDADES = ['Alta','Media','Baja'];
const EXPORT_COLS = [{header:'ID',key:'id'},{header:'Fabricante',key:'fabricante'},{header:'Producto',key:'producto'},{header:'Responsable',key:'responsable'},{header:'Estado',key:'estado'},{header:'Días',key:'dias'},{header:'Prioridad',key:'prioridad'},{header:'Notas',key:'notas'},{header:'Comentarios',key:'comentarios'}];

export default function Productos({ user, data, onAdd, onBulkAdd, onUpdate, onBulkUpdate, equipo, fabricantes }) {
  const [q, setQ] = useState('');
  const [fEst, setFEst] = useState([]);
  const [fResp, setFResp] = useState([]);
  const [fFab, setFFab] = useState([]);
  const [fPrio, setFPrio] = useState([]);
  const [showF, setShowF] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showBulk, setShowBulk] = useState(false);
  const { sort, onSort, sortFn } = useSort('id', 'desc');
  const sel = useSelection();

  const filtered = useMemo(() => {
    let r = data.filter(p => {
      if (fEst.length && !fEst.includes(p.estado)) return false;
      if (fResp.length && !fResp.includes(p.responsable)) return false;
      if (fFab.length && !fFab.includes(p.fabricante)) return false;
      if (fPrio.length && !fPrio.includes(p.prioridad)) return false;
      if (q) { const s=q.toLowerCase(); return [p.fabricante,p.producto,p.id,p.notas,p.comentarios].some(x=>(x||'').toLowerCase().includes(s)); }
      return true;
    });
    return sortFn(r);
  }, [data, q, fEst, fResp, fFab, fPrio, sort]);

  const totalFilters = fEst.length + fResp.length + fFab.length + fPrio.length;
  const nombres = equipo.map(p=>p.nombre);
  const fabNames = fabricantes.map(f=>f.nombre);
  const clearAll = () => { setFEst([]); setFResp([]); setFFab([]); setFPrio([]); };
  const handleEdit = (id, field, value) => { if (onUpdate) onUpdate('producto', id, field, value); };
  const handleBulkState = (estado) => { if (onBulkUpdate) onBulkUpdate('producto', [...sel.selected], 'estado', estado); sel.deselectAll(); };
  const allFiltered = filtered.map(p=>p.id);
  const allSelected = filtered.length > 0 && filtered.every(p => sel.isSelected(p.id));
  const someSelected = sel.count > 0;
  const filterDefs = [
    { key:'est', label:'Estado', values:fEst, onRemove:v=>setFEst(fEst.filter(x=>x!==v)) },
    { key:'resp', label:'Responsable', values:fResp, onRemove:v=>setFResp(fResp.filter(x=>x!==v)) },
    { key:'fab', label:'Fabricante', values:fFab, onRemove:v=>setFFab(fFab.filter(x=>x!==v)) },
    { key:'prio', label:'Prioridad', values:fPrio, onRemove:v=>setFPrio(fPrio.filter(x=>x!==v)) },
  ];

  return (
    <div className="space-y-4 fade-in">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h2 className="font-display text-lg font-bold text-dark-600">Productos <span className="text-dark-300 font-normal text-sm">{filtered.length}</span></h2>
        <div className="flex gap-2">
          <ExportButton data={filtered} columns={EXPORT_COLS} filename="productos" />
          <button onClick={()=>{setShowNew(true);setShowBulk(false)}} className="btn-red text-xs flex items-center gap-1.5"><Plus className="w-3.5 h-3.5"/>Nuevo</button>
          <button onClick={()=>{setShowBulk(true);setShowNew(false)}} className="btn-gray text-xs flex items-center gap-1.5"><Upload className="w-3.5 h-3.5"/>Carga masiva</button>
        </div>
      </div>
      {showNew && <SingleForm equipo={equipo} fabricantes={fabricantes} onAdd={p=>{onAdd('producto',p);setShowNew(false)}} onClose={()=>setShowNew(false)} />}
      {showBulk && <BulkForm equipo={equipo} fabricantes={fabricantes} onBulk={items=>{onBulkAdd(items);setShowBulk(false)}} onClose={()=>setShowBulk(false)} />}
      <div className="card p-3 space-y-3">
        <div className="flex gap-2">
          <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-300"/><input value={q} onChange={e=>setQ(e.target.value)} className="inp pl-9" placeholder="Buscar…"/></div>
          <button onClick={()=>setShowF(!showF)} className={`btn-gray text-xs flex items-center gap-1.5 ${totalFilters?'ring-2 ring-ferro-200':''}`}><Filter className="w-3.5 h-3.5"/>Filtros{totalFilters>0&&<span className="bg-ferro-500 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center">{totalFilters}</span>}</button>
          <button onClick={()=>fResp.includes(user)?setFResp(fResp.filter(x=>x!==user)):setFResp([...fResp,user])} className={`btn-gray text-xs ${fResp.includes(user)?'ring-2 ring-ferro-200':''}`}>Mis productos</button>
        </div>
        {showF && <div className="flex flex-wrap gap-2 pt-2 border-t border-dark-100 fade-in">
          <MultiFilter label="Estado" options={ESTADOS} selected={fEst} onChange={setFEst} />
          <MultiFilter label="Responsable" options={nombres} selected={fResp} onChange={setFResp} />
          <MultiFilter label="Fabricante" options={fabNames} selected={fFab} onChange={setFFab} />
          <MultiFilter label="Prioridad" options={PRIORIDADES} selected={fPrio} onChange={setFPrio} />
        </div>}
        {totalFilters > 0 && <ActiveFilters filters={filterDefs} onClear={clearAll} />}
      </div>
      {someSelected && <BulkBar count={sel.count} total={filtered.length} allSelected={allSelected} onSelectAll={()=>sel.selectAll(allFiltered)} onDeselectAll={sel.deselectAll}><BulkStateChange options={ESTADOS} onApply={handleBulkState} /></BulkBar>}
      <div className="card overflow-hidden"><div className="overflow-x-auto"><table className="w-full">
        <thead><tr>
          <HeaderCheck checked={allSelected} indeterminate={someSelected&&!allSelected} onChange={()=>allSelected?sel.deselectAll():sel.selectAll(allFiltered)} />
          <SortHeader label="ID" field="id" sort={sort} onSort={onSort} />
          <SortHeader label="Fabricante" field="fabricante" sort={sort} onSort={onSort} />
          <SortHeader label="Producto" field="producto" sort={sort} onSort={onSort} />
          <SortHeader label="Responsable" field="responsable" sort={sort} onSort={onSort} />
          <SortHeader label="Estado" field="estado" sort={sort} onSort={onSort} />
          <SortHeader label="Días" field="dias" sort={sort} onSort={onSort} center />
          <SortHeader label="Prioridad" field="prioridad" sort={sort} onSort={onSort} center />
          <th className="th">Notas</th>
          <th className="th">Comentarios</th>
        </tr></thead>
        <tbody>
          {filtered.length===0 ? <tr><td colSpan={10} className="td text-center text-dark-300 py-8">Sin productos</td></tr> :
            filtered.map(p => (
              <tr key={p.id} className={`hover:bg-dark-50/50 ${sel.isSelected(p.id)?'bg-ferro-50/40':''}`}>
                <td className="td text-center"><RowCheck checked={sel.isSelected(p.id)} onChange={()=>sel.toggle(p.id)} /></td>
                <td className="td font-mono text-[11px] text-dark-400">{p.id}</td>
                <td className="td text-xs">{p.fabricante}</td>
                <td className="td font-medium font-mono text-xs">{p.producto}</td>
                <td className="td text-sm"><EditSelect value={p.responsable} options={['', ...nombres]} onChange={v=>handleEdit(p.id,'responsable',v)} /></td>
                <td className="td"><EditSelect value={p.estado} options={ESTADOS} onChange={v=>handleEdit(p.id,'estado',v)} /></td>
                <td className="td text-center"><Dias v={p.dias}/></td>
                <td className="td text-center"><PrioBadge v={p.prioridad}/></td>
                <td className="td text-xs"><EditText value={p.notas} onChange={v=>handleEdit(p.id,'notas',v)} placeholder="Añadir nota…" /></td>
                <td className="td text-xs"><EditText value={p.comentarios} onChange={v=>handleEdit(p.id,'comentarios',v)} placeholder="Añadir…" /></td>
              </tr>
            ))
          }
        </tbody>
      </table></div></div>
    </div>
  );
}

function SingleForm({ equipo, fabricantes, onAdd, onClose }) {
  const [f, setF] = useState({fabricante:'',producto:'',responsable:'',prioridad:'',notas:''});
  const u = (k,v) => setF(p=>({...p,[k]:v}));
  return (
    <div className="card p-4 border-ferro-200 bg-ferro-50/30 fade-in space-y-3">
      <div className="flex justify-between"><h3 className="font-display font-semibold text-sm">Nuevo producto</h3><button onClick={onClose}><X className="w-4 h-4 text-dark-400"/></button></div>
      <div className="grid sm:grid-cols-4 gap-3">
        <div><label className="text-xs text-dark-400 mb-1 block">Fabricante *</label><select value={f.fabricante} onChange={e=>u('fabricante',e.target.value)} className="sel text-xs"><option value="">Seleccionar…</option>{fabricantes.map(x=><option key={x.nombre}>{x.nombre}</option>)}</select></div>
        <div><label className="text-xs text-dark-400 mb-1 block">Código *</label><input value={f.producto} onChange={e=>u('producto',e.target.value)} className="inp text-xs font-mono"/></div>
        <div><label className="text-xs text-dark-400 mb-1 block">Responsable</label><select value={f.responsable} onChange={e=>u('responsable',e.target.value)} className="sel text-xs"><option value="">Sin asignar</option>{equipo.map(p=><option key={p.nombre}>{p.nombre}</option>)}</select></div>
        <div><label className="text-xs text-dark-400 mb-1 block">Prioridad</label><select value={f.prioridad} onChange={e=>u('prioridad',e.target.value)} className="sel text-xs"><option value="">—</option><option>Alta</option><option>Media</option><option>Baja</option></select></div>
      </div>
      <div className="flex gap-2"><button onClick={onClose} className="btn-gray text-xs">Cancelar</button><button onClick={()=>onAdd(f)} disabled={!f.fabricante||!f.producto} className="btn-red text-xs">Crear</button></div>
    </div>
  );
}

function BulkForm({ equipo, fabricantes, onBulk, onClose }) {
  const [fab, setFab] = useState('');
  const [resp, setResp] = useState('');
  const [prio, setPrio] = useState('Media');
  const [codes, setCodes] = useState('');
  const lines = codes.split('\n').map(l=>l.trim()).filter(Boolean);
  return (
    <div className="card p-4 border-ferro-200 bg-ferro-50/30 fade-in space-y-3">
      <div className="flex justify-between"><h3 className="font-display font-semibold text-sm">Carga masiva</h3><button onClick={onClose}><X className="w-4 h-4 text-dark-400"/></button></div>
      <div className="grid sm:grid-cols-3 gap-3">
        <div><label className="text-xs text-dark-400 mb-1 block">Fabricante *</label><select value={fab} onChange={e=>setFab(e.target.value)} className="sel text-xs"><option value="">Seleccionar…</option>{fabricantes.map(f=><option key={f.nombre}>{f.nombre}</option>)}</select></div>
        <div><label className="text-xs text-dark-400 mb-1 block">Responsable</label><select value={resp} onChange={e=>setResp(e.target.value)} className="sel text-xs"><option value="">Sin asignar</option>{equipo.map(p=><option key={p.nombre}>{p.nombre}</option>)}</select></div>
        <div><label className="text-xs text-dark-400 mb-1 block">Prioridad</label><select value={prio} onChange={e=>setPrio(e.target.value)} className="sel text-xs"><option>Alta</option><option>Media</option><option>Baja</option></select></div>
      </div>
      <div><label className="text-xs text-dark-400 mb-1 block">Códigos (uno por línea)</label><textarea value={codes} onChange={e=>setCodes(e.target.value)} className="inp font-mono text-xs" rows={6}/>{lines.length>0&&<p className="text-xs text-dark-400 mt-1">{lines.length} detectados</p>}</div>
      <div className="flex gap-2"><button onClick={onClose} className="btn-gray text-xs">Cancelar</button><button onClick={()=>onBulk(lines.map(code=>({fabricante:fab,producto:code,responsable:resp,prioridad:prio})))} disabled={!fab||!lines.length} className="btn-red text-xs">Importar {lines.length}</button></div>
    </div>
  );
}
