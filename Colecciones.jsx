import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { AlertTriangle, Layers, ShoppingBag, Trash2, ClipboardList, ListTodo } from 'lucide-react';
import { Kpi, Progress, EstadoBadge, Dias } from '../components/UI';

const EST_COL = { 'Pendiente':'#EF4444','Codificado ERP':'#F97316','Pendiente documentación':'#EAB308','Subido web':'#3B82F6','Completado':'#10B981' };
const ESTADOS = Object.keys(EST_COL);

export default function Inicio({ user, colecciones, productos, logMant, bajas, otrasTareas, incidencias, equipo }) {
  const nav = useNavigate();

  const misCols = colecciones.filter(c => c.responsable === user && c.estado !== 'Completado');
  const misProds = productos.filter(p => p.responsable === user && p.estado !== 'Completado');
  const misMant = logMant.filter(t => t.responsable === user && t.estado !== 'Completada');
  const misBajas = bajas.filter(b => b.responsable === user && b.estado === 'Pendiente');
  const misTareas = otrasTareas.filter(t => t.responsable === user && t.estado !== 'Completada');
  const misInc = incidencias.filter(i => i.responsable === user && i.estado !== 'Resuelta');
  const totalMio = misCols.length + misProds.length + misMant.length + misBajas.length + misTareas.length + misInc.length;

  const colComp = colecciones.filter(c => c.estado === 'Completado').length;
  const prodComp = productos.filter(p => p.estado === 'Completado').length;
  const mantComp = logMant.filter(t => t.estado === 'Completada').length;

  const chartEstados = ESTADOS.map(e => ({ name: e==='Pendiente documentación'?'Pend. doc':e, value: colecciones.filter(c=>c.estado===e).length + productos.filter(p=>p.estado===e).length, color: EST_COL[e] }));
  const pieData = [
    { name:'Completadas', value:mantComp, color:'#10B981' },
    { name:'En curso', value:logMant.filter(t=>t.estado==='En curso').length, color:'#EAB308' },
    { name:'Pendientes', value:logMant.filter(t=>t.estado==='Pendiente').length, color:'#EF4444' },
  ].filter(d=>d.value>0);

  const estancados = [
    ...colecciones.filter(c=>c.dias>3&&c.estado!=='Completado').map(c=>({nombre:`${c.fabricante} — ${c.coleccion}`,resp:c.responsable,dias:c.dias})),
    ...productos.filter(p=>p.dias>3&&p.estado!=='Completado').map(p=>({nombre:`${p.fabricante} — ${p.producto}`,resp:p.responsable,dias:p.dias}))
  ].sort((a,b)=>b.dias-a.dias);

  const PItem = ({icon:I, label, count, color, to}) => count > 0 ? (
    <button onClick={()=>nav(to)} className="flex items-center gap-3 p-3 rounded-lg bg-dark-50 hover:bg-dark-100 transition-all w-full text-left group">
      <I className={`w-4 h-4 ${color}`} />
      <span className="text-sm flex-1 group-hover:text-dark-700">{label}</span>
      <span className="font-bold text-sm">{count}</span>
    </button>
  ) : null;

  return (
    <div className="space-y-5 fade-in">
      <div className="card">
        <div className="p-4 border-b border-dark-100">
          <h2 className="font-display font-semibold text-dark-600">
            Hola {user} <span className="text-dark-300 font-normal text-sm">— {totalMio > 0 ? `${totalMio} pendiente${totalMio>1?'s':''}` : 'todo al día'}</span>
          </h2>
        </div>
        {totalMio > 0 ? (
          <div className="p-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
            <PItem icon={Layers} label="Colecciones" count={misCols.length} color="text-ferro-500" to="/colecciones" />
            <PItem icon={ShoppingBag} label="Productos" count={misProds.length} color="text-orange-500" to="/productos" />
            <PItem icon={ClipboardList} label="Mantenimiento" count={misMant.length} color="text-emerald-500" to="/mantenimiento" />
            <PItem icon={Trash2} label="Bajas" count={misBajas.length} color="text-red-500" to="/bajas" />
            <PItem icon={ListTodo} label="Otras tareas" count={misTareas.length} color="text-purple-500" to="/otras-tareas" />
            <PItem icon={AlertTriangle} label="Incidencias" count={misInc.length} color="text-amber-500" to="/incidencias" />
          </div>
        ) : (
          <div className="p-4 text-center text-dark-400 text-sm">No tienes pendientes asignados.</div>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Kpi label="Colecciones" value={`${colComp}/${colecciones.length}`} sub={colecciones.length>0?`${Math.round(colComp/colecciones.length*100)}%`:''} />
        <Kpi label="Productos" value={`${prodComp}/${productos.length}`} sub={productos.length>0?`${Math.round(prodComp/productos.length*100)}%`:''} />
        <Kpi label="Mantenimiento" value={`${mantComp}/${logMant.length}`} sub={logMant.length>0?`${Math.round(mantComp/logMant.length*100)}%`:''} />
        <Kpi label="Incidencias abiertas" value={incidencias.filter(i=>i.estado!=='Resuelta').length} red />
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <div className="card p-4">
          <h3 className="font-display font-semibold text-dark-600 text-sm mb-3">Pipeline codificación</h3>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartEstados} layout="vertical" margin={{left:0,right:12}}>
                <XAxis type="number" hide /><YAxis type="category" dataKey="name" width={72} tick={{fontSize:11,fill:'#636E72'}} />
                <Tooltip contentStyle={{borderRadius:8,border:'1px solid #eee',fontSize:12}} />
                <Bar dataKey="value" radius={[0,4,4,0]} barSize={20}>{chartEstados.map((e,i)=><Cell key={i} fill={e.color}/>)}</Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card p-4">
          <h3 className="font-display font-semibold text-dark-600 text-sm mb-3">Mantenimiento</h3>
          <div className="flex items-center gap-6">
            <div className="w-32 h-32">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart><Pie data={pieData} cx="50%" cy="50%" innerRadius={34} outerRadius={52} dataKey="value" strokeWidth={2} stroke="#fff">{pieData.map((e,i)=><Cell key={i} fill={e.color}/>)}</Pie></PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 text-sm">{pieData.map(d=><div key={d.name} className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full" style={{background:d.color}}/><span className="text-dark-400">{d.name}</span><span className="font-semibold ml-auto">{d.value}</span></div>)}</div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <div className="card">
          <div className="p-4 border-b border-dark-100"><h3 className="font-display font-semibold text-dark-600 text-sm">Equipo</h3></div>
          <div className="overflow-x-auto"><table className="w-full"><thead><tr><th className="th">Persona</th><th className="th text-center">Col.</th><th className="th text-center">Prod.</th><th className="th text-center">Mant.</th><th className="th text-center">%</th></tr></thead><tbody>
            {equipo.map(p => {
              const cT=colecciones.filter(c=>c.responsable===p.nombre).length,cC=colecciones.filter(c=>c.responsable===p.nombre&&c.estado==='Completado').length;
              const pT=productos.filter(x=>x.responsable===p.nombre).length,pC=productos.filter(x=>x.responsable===p.nombre&&x.estado==='Completado').length;
              const tC=logMant.filter(t=>t.responsable===p.nombre&&t.estado==='Completada').length,tP=logMant.filter(t=>t.responsable===p.nombre&&t.estado!=='Completada').length;
              const tot=cT+pT+tC+tP,comp=cC+pC+tC,idx=tot>0?Math.round(comp/tot*100):100;
              const dot=idx>=70?'bg-emerald-500':idx>=40?'bg-amber-500':'bg-red-500';
              return <tr key={p.nombre} className="border-t border-dark-50"><td className="td font-medium">{p.nombre}</td><td className="td text-center text-xs">{cC}/{cT}</td><td className="td text-center text-xs">{pC}/{pT}</td><td className="td text-center text-xs">{tC}/{tC+tP}</td><td className="td text-center"><div className="flex items-center justify-center gap-1"><div className={`w-2 h-2 rounded-full ${dot}`}/><span className="text-xs font-semibold">{idx}%</span></div></td></tr>;
            })}
          </tbody></table></div>
        </div>
        <div className="card">
          <div className="p-4 border-b border-dark-100 flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-ferro-500"/><h3 className="font-display font-semibold text-dark-600 text-sm">Alertas {estancados.length>0&&<span className="badge p-alta ml-1">{estancados.length}</span>}</h3></div>
          <div className="p-3 max-h-64 overflow-y-auto space-y-1.5">
            {estancados.length===0?<p className="text-dark-400 text-sm text-center py-6">Sin alertas</p>:
              estancados.slice(0,10).map((a,i)=><div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-red-50 text-xs"><div className="flex-1 truncate"><span className="font-medium text-dark-600">{a.nombre}</span> <span className="text-dark-400">({a.resp})</span></div><span className="text-red-600 font-bold">{a.dias}d</span></div>)}
          </div>
        </div>
      </div>
    </div>
  );
}
