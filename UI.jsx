import { useState, useEffect, useCallback } from 'react';
import { Routes, Route } from 'react-router-dom';
import Login, { getUser, clearUser } from './components/Login';
import Layout from './components/Layout';
import Inicio from './pages/Inicio';
import Colecciones from './pages/Colecciones';
import Productos from './pages/Productos';
import Bajas from './pages/Bajas';
import Mantenimiento from './pages/Mantenimiento';
import OtrasTareas from './pages/OtrasTareas';
import Incidencias from './pages/Incidencias';
import Changelog from './pages/Changelog';
import SaludCatalogo from './pages/SaludCatalogo';
import Seo from './pages/Seo';
import { api, isApiConfigured } from './api/client';
import { Spinner } from './components/UI';
import { EQUIPO, FABRICANTES, TIPOS, COLECCIONES, PRODUCTOS, BAJAS as BAJAS_INIT, OTRAS_TAREAS, INCIDENCIAS, LOG_MANT, TAREAS_MAESTRAS } from './api/demoData';

const CHANGELOG_DEMO = [];

export default function App() {
  const [user, setUser] = useState(getUser());
  const [loading, setLoading] = useState(true);
  const [config, setConfig] = useState({ equipo: EQUIPO, fabricantes: FABRICANTES, tipos: TIPOS, params: {} });
  const [colecciones, setColecciones] = useState([]);
  const [productos, setProductos] = useState([]);
  const [bajas, setBajas] = useState([]);
  const [otrasTareas, setOtrasTareas] = useState([]);
  const [incidencias, setIncidencias] = useState([]);
  const [logMant, setLogMant] = useState([]);
  const [maestras, setMaestras] = useState([]);
  const [changelog, setChangelog] = useState([]);

  const USE_API = isApiConfigured();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      if (USE_API) {
        const data = await api.getAll();
        setConfig(data.config);
        setColecciones(data.colecciones);
        setProductos(data.productos);
        setBajas(data.bajas);
        setOtrasTareas(data.otrasTareas);
        setIncidencias(data.incidencias);
        setLogMant(data.logMantenimiento);
        setMaestras(data.tareasMaestras);
        try { setChangelog(await api.getChangelog()); } catch(e) {}
      } else {
        setColecciones(COLECCIONES); setProductos(PRODUCTOS); setBajas(BAJAS_INIT);
        setOtrasTareas(OTRAS_TAREAS); setIncidencias(INCIDENCIAS); setLogMant(LOG_MANT);
        setMaestras(TAREAS_MAESTRAS); setChangelog(CHANGELOG_DEMO);
      }
    } catch (err) {
      console.error('Error loading:', err);
      setColecciones(COLECCIONES); setProductos(PRODUCTOS); setBajas(BAJAS_INIT);
      setOtrasTareas(OTRAS_TAREAS); setIncidencias(INCIDENCIAS); setLogMant(LOG_MANT);
      setMaestras(TAREAS_MAESTRAS); setChangelog(CHANGELOG_DEMO);
    } finally { setLoading(false); }
  }, [USE_API]);

  useEffect(() => { if (user) loadData(); }, [user, loadData]);

  if (!user) return <Login onSuccess={(name) => setUser(name)} />;
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-dark-50">
      <div className="text-center"><Spinner /><p className="text-dark-400 text-sm mt-2">Cargando datos…</p>
      {!USE_API && <p className="text-dark-300 text-xs mt-1">Modo demo</p>}</div>
    </div>
  );

  const today = new Date().toISOString().slice(0, 10);
  const equipo = config.equipo || EQUIPO;
  const fabricantes = config.fabricantes || FABRICANTES;
  const tipos = config.tipos || TIPOS;

  const handleAdd = async (type, item) => {
    try {
      if (type === 'coleccion') {
        if (USE_API) { await api.addColeccion(item, user); setColecciones(await api.getColecciones()); }
        else { setColecciones(prev => { const mx = Math.max(...prev.map(c=>parseInt((c.id||'').replace('COL-',''))||0),0); return [...prev, { _fila:prev.length+2, id:`COL-${String(mx+1).padStart(3,'0')}`, fabricante:item.fabricante, coleccion:item.coleccion||'', idCol:'', tipo:item.tipo||'', responsable:item.responsable||'', estado:'Pendiente', fAsig:item.responsable?today:'', fUlt:today, fLim:'', dias:0, prioridad:item.prioridad||'', notas:item.notas||'', comentarios:'' }]; }); }
      }
      if (type === 'producto') {
        if (USE_API) { await api.addProducto(item, user); setProductos(await api.getProductos()); }
        else { setProductos(prev => { const mx = Math.max(...prev.map(p=>parseInt((p.id||'').replace('ART-',''))||0),0); return [...prev, { _fila:prev.length+2, id:`ART-${String(mx+1).padStart(3,'0')}`, fabricante:item.fabricante, producto:item.producto, responsable:item.responsable||'', estado:'Pendiente', fAsig:item.responsable?today:'', fUlt:today, fLim:'', dias:0, prioridad:item.prioridad||'', notas:'', comentarios:'' }]; }); }
      }
      if (type === 'baja') {
        if (USE_API) { await api.addBaja({ ...item, solicitado:item.solicitado||user }, user); setBajas(await api.getBajas()); }
        else { setBajas(prev => { const mx = Math.max(...prev.map(b=>parseInt((b.id||'').replace('BAJA-',''))||0),0); return [...prev, { _fila:prev.length+2, id:`BAJA-${String(mx+1).padStart(3,'0')}`, tipo:item.tipo, fabricante:item.fabricante, referencia:item.referencia, motivo:item.motivo, solicitado:item.solicitado||user, responsable:item.responsable||'', estado:'Pendiente', fSolic:today, fEjec:'', notas:item.notas||'' }]; }); }
      }
    } catch (err) { console.error('Add error:', err); alert('Error: ' + err.message); }
  };

  const handleBulkAdd = async (items) => {
    try {
      if (USE_API) { await api.addProductosBulk(items, user); setProductos(await api.getProductos()); }
      else { setProductos(prev => { let mx = Math.max(...prev.map(p=>parseInt((p.id||'').replace('ART-',''))||0),0); return [...prev, ...items.map(item => { mx++; return { _fila:prev.length+mx, id:`ART-${String(mx).padStart(3,'0')}`, fabricante:item.fabricante, producto:item.producto, responsable:item.responsable||'', estado:'Pendiente', fAsig:item.responsable?today:'', fUlt:today, fLim:'', dias:0, prioridad:item.prioridad||'', notas:'', comentarios:'' }; })]; }); }
    } catch (err) { console.error('Bulk error:', err); alert('Error: ' + err.message); }
  };

  const handleUpdate = async (type, id, field, value) => {
    const upd = (item) => { const u = { ...item, [field]: value }; if (field === 'estado') { u.fUlt = today; u.dias = 0; } if (field === 'estado' && value === 'Ejecutada') u.fEjec = today; return u; };
    let fila;
    if (type === 'coleccion') setColecciones(prev => prev.map(c => { if (c.id === id) { fila = c._fila; return upd(c); } return c; }));
    if (type === 'producto') setProductos(prev => prev.map(p => { if (p.id === id) { fila = p._fila; return upd(p); } return p; }));
    if (type === 'baja') setBajas(prev => prev.map(b => { if (b.id === id) { fila = b._fila; return upd(b); } return b; }));
    if (USE_API && fila) {
      try { const m = { coleccion:'colecciones', producto:'productos', baja:'bajas' }; await api.updateField(m[type], fila, field, value, user); }
      catch (err) { console.error('Update error:', err); loadData(); }
    }
  };

  const handleBulkUpdate = async (type, ids, field, value) => {
    const upd = (item) => { const u = { ...item, [field]: value }; if (field === 'estado') { u.fUlt = today; u.dias = 0; } if (field === 'estado' && value === 'Ejecutada') u.fEjec = today; return u; };
    let filas = [];
    if (type === 'coleccion') setColecciones(prev => prev.map(c => { if (ids.includes(c.id)) { filas.push(c._fila); return upd(c); } return c; }));
    if (type === 'producto') setProductos(prev => prev.map(p => { if (ids.includes(p.id)) { filas.push(p._fila); return upd(p); } return p; }));
    if (type === 'baja') setBajas(prev => prev.map(b => { if (ids.includes(b.id)) { filas.push(b._fila); return upd(b); } return b; }));
    if (USE_API && filas.length) {
      try { const m = { coleccion:'colecciones', producto:'productos', baja:'bajas' }; await api.bulkUpdateEstado(m[type], filas, value, user); }
      catch (err) { console.error('Bulk update error:', err); loadData(); }
    }
  };

  return (
    <Routes>
      <Route element={<Layout user={user} onLogout={() => { clearUser(); setUser(null); }} />}>
        <Route index element={<Inicio user={user} colecciones={colecciones} productos={productos} logMant={logMant} bajas={bajas} otrasTareas={otrasTareas} incidencias={incidencias} equipo={equipo} />} />
        <Route path="colecciones" element={<Colecciones user={user} data={colecciones} onAdd={handleAdd} onUpdate={handleUpdate} onBulkUpdate={handleBulkUpdate} equipo={equipo} fabricantes={fabricantes} tipos={tipos} />} />
        <Route path="productos" element={<Productos user={user} data={productos} onAdd={handleAdd} onBulkAdd={handleBulkAdd} onUpdate={handleUpdate} onBulkUpdate={handleBulkUpdate} equipo={equipo} fabricantes={fabricantes} />} />
        <Route path="bajas" element={<Bajas user={user} data={bajas} onAdd={handleAdd} onUpdate={handleUpdate} onBulkUpdate={handleBulkUpdate} equipo={equipo} fabricantes={fabricantes} />} />
        <Route path="mantenimiento" element={<Mantenimiento user={user} logMant={logMant} maestras={maestras} />} />
        <Route path="otras-tareas" element={<OtrasTareas user={user} data={otrasTareas} />} />
        <Route path="incidencias" element={<Incidencias user={user} data={incidencias} />} />
        <Route path="changelog" element={<Changelog data={changelog} />} />
        <Route path="salud-catalogo" element={<SaludCatalogo />} />
        <Route path="seo" element={<Seo />} />
      </Route>
    </Routes>
  );
}
