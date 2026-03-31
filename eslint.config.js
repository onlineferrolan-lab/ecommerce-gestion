import { useState, useCallback } from 'react';
import { ExternalLink, AlertTriangle, CheckCircle, XCircle, ChevronDown, ChevronUp, Download, RefreshCw, Package, Tag, Image, FileText, Store, Layers, DollarSign } from 'lucide-react';
import { Spinner } from '../components/UI';
import { exportToExcel } from '../components/BulkActions';

function getApiUrl() { return window.__FERROLAN__?.API_URL || ''; }

async function psGet(resource, params = {}) {
  const base = getApiUrl();
  if (!base) throw new Error('API no configurada');
  const url = new URL(base);
  url.searchParams.set('action', 'ps');
  url.searchParams.set('resource', resource);
  for (const [k, v] of Object.entries(params)) { if (v) url.searchParams.set(k, v); }
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function lang(f, id = 1) {
  if (!f) return '';
  if (typeof f === 'string') return f;
  if (Array.isArray(f)) { const m = f.find(x => String(x.id) === String(id)); return m ? m.value : (f[0]?.value || ''); }
  return String(f);
}
function stripHtml(s) { return (s||'').replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').trim(); }
function num(v) { const n = parseFloat(v); return isNaN(n) ? 0 : n; }

function analyzeAll(products, categories, specificPrices, shops) {
  const catMap = {}; (categories||[]).forEach(c => { catMap[c.id] = lang(c.name); });
  const shopMap = {}; (shops||[]).forEach(s => { shopMap[s.id] = s.name; });
  const shopIds = Object.keys(shopMap).map(Number);
  const tiendaId = shopIds[0] || 1, kioskoId = shopIds[1] || 2;
  const active = products.filter(p => String(p.active) === '1');

  // Products per category
  const catCount = {};
  active.forEach(p => { const cn = catMap[p.id_category_default] || `Cat #${p.id_category_default}`; catCount[cn] = (catCount[cn]||0)+1; });
  const catData = Object.entries(catCount).map(([name,count])=>({name,count})).sort((a,b)=>b.count-a.count);

  // Price stats per category
  const catPrices = {};
  active.forEach(p => { const pr = num(p.price); if (pr <= 0) return; const c = p.id_category_default; if (!catPrices[c]) catPrices[c]=[]; catPrices[c].push(pr); });
  const catAvg = {};
  for (const [c, prices] of Object.entries(catPrices)) { const avg = prices.reduce((s,p)=>s+p,0)/prices.length; const std = Math.sqrt(prices.reduce((s,p)=>s+(p-avg)**2,0)/prices.length); catAvg[c] = { avg, std }; }

  // 1. Precios mal
  const preciosMal = active.filter(p => { const pr = num(p.price); if (pr === 0) return true; const s = catAvg[p.id_category_default]; if (!s || s.std === 0) return false; return Math.abs(pr - s.avg) > 3 * s.std; }).map(p => ({ id:p.id, ref:p.reference, name:lang(p.name), price:num(p.price).toFixed(2), cat:catMap[p.id_category_default]||'—', reason:num(p.price)===0?'Precio 0€':'Outlier vs categoría' }));

  // 2. Sin IVA
  const sinIva = active.filter(p => !p.id_tax_rules_group || String(p.id_tax_rules_group)==='0').map(p => ({ id:p.id, ref:p.reference, name:lang(p.name), price:num(p.price).toFixed(2) }));

  // 3. Descuentos altos >40%
  const descAltos = (specificPrices||[]).filter(sp => sp.reduction_type==='percentage' && num(sp.reduction)>0.4).map(sp => { const prod = products.find(p => String(p.id)===String(sp.id_product)); return { id:sp.id_product, ref:prod?.reference||'—', name:prod?lang(prod.name):'—', descuento:(num(sp.reduction)*100).toFixed(0)+'%', tienda:sp.id_shop==0?'Todas':(shopMap[sp.id_shop]||`Shop ${sp.id_shop}`) }; });

  // 4. Descuentos fuera de categoría
  const descFueraCat = (specificPrices||[]).filter(sp => { if (!sp.id_product || String(sp.id_product)==='0' || !sp.id_category || String(sp.id_category)==='0') return false; const prod = products.find(p => String(p.id)===String(sp.id_product)); if (!prod) return false; const cats = prod.associations?.categories?.map(c=>String(c.id)) || [String(prod.id_category_default)]; return !cats.includes(String(sp.id_category)); }).map(sp => { const prod = products.find(p => String(p.id)===String(sp.id_product)); return { id:sp.id_product, ref:prod?.reference||'—', name:prod?lang(prod.name):'—', catProducto:catMap[prod?.id_category_default]||'—', catDescuento:catMap[sp.id_category]||`Cat #${sp.id_category}`, descuento:sp.reduction_type==='percentage'?(num(sp.reduction)*100).toFixed(0)+'%':num(sp.reduction).toFixed(2)+'€' }; });

  // 5. Descripción pobre
  const descPobre = active.filter(p => stripHtml(lang(p.description_short)).length < 50).map(p => ({ id:p.id, ref:p.reference, name:lang(p.name), chars:stripHtml(lang(p.description_short)).length, preview:stripHtml(lang(p.description_short)).slice(0,60)||'(vacía)' }));

  // 6. Sin imagen
  const sinImagen = active.filter(p => !p.id_default_image || String(p.id_default_image)==='' || String(p.id_default_image)==='0').map(p => ({ id:p.id, ref:p.reference, name:lang(p.name), cat:catMap[p.id_category_default]||'—' }));

  // 7. Duplicados
  const refCnt = {};
  products.forEach(p => { const r = String(p.reference||'').trim().toUpperCase(); if (!r) return; if (!refCnt[r]) refCnt[r]=[]; refCnt[r].push(p); });
  const duplicados = Object.entries(refCnt).filter(([,i])=>i.length>1).map(([ref,items])=>({ ref, count:items.length, items:items.map(p=>({ id:p.id, name:lang(p.name), active:String(p.active)==='1'?'Sí':'No' })) }));

  // Multitienda
  const shopProds = {}; shopIds.forEach(s => { shopProds[s] = new Set(); });
  products.forEach(p => { (p.associations?.stock_availables||[]).forEach(s => { const sid = Number(s.id_shop); if (shopProds[sid]) shopProds[sid].add(String(p.id)); }); });

  // 8. Solo tienda
  const soloTienda = [...(shopProds[tiendaId]||[])].filter(id => !(shopProds[kioskoId]||new Set()).has(id)).map(id => { const p = products.find(x=>String(x.id)===id); return p ? { id:p.id, ref:p.reference, name:lang(p.name), active:String(p.active)==='1'?'Sí':'No' } : null; }).filter(Boolean);

  // 9. Solo kiosko
  const soloKiosko = [...(shopProds[kioskoId]||[])].filter(id => !(shopProds[tiendaId]||new Set()).has(id)).map(id => { const p = products.find(x=>String(x.id)===id); return p ? { id:p.id, ref:p.reference, name:lang(p.name), active:String(p.active)==='1'?'Sí':'No' } : null; }).filter(Boolean);

  // 10. Diferencia precio entre tiendas
  const spByProd = {}; (specificPrices||[]).forEach(sp => { const pid = String(sp.id_product); if (!spByProd[pid]) spByProd[pid]=[]; spByProd[pid].push(sp); });
  const precioDif = [];
  for (const [pid, sps] of Object.entries(spByProd)) {
    const t = sps.find(s=>Number(s.id_shop)===tiendaId), k = sps.find(s=>Number(s.id_shop)===kioskoId);
    if (t && k && Math.abs(num(t.reduction)-num(k.reduction)) > 0.001) {
      const prod = products.find(p=>String(p.id)===pid);
      if (prod) precioDif.push({ id:prod.id, ref:prod.reference, name:lang(prod.name), precioBase:num(prod.price).toFixed(2), descTienda:t.reduction_type==='percentage'?(num(t.reduction)*100).toFixed(0)+'%':num(t.reduction).toFixed(2)+'€', descKiosko:k.reduction_type==='percentage'?(num(k.reduction)*100).toFixed(0)+'%':num(k.reduction).toFixed(2)+'€' });
    }
  }

  // 11. Categorías vacías
  const usedCats = new Set();
  active.forEach(p => { usedCats.add(String(p.id_category_default)); (p.associations?.categories||[]).forEach(c=>usedCats.add(String(c.id))); });
  const catsVacias = (categories||[]).filter(c => String(c.active)==='1' && !usedCats.has(String(c.id)) && Number(c.level_depth)>=2).map(c => ({ id:c.id, name:lang(c.name), level:c.level_depth }));

  return { total:products.length, activos:active.length, inactivos:products.length-active.length, catData, tiendaName:shopMap[tiendaId]||'Tienda', kioskoName:shopMap[kioskoId]||'Kiosko',
    checks: { preciosMal, sinIva, descAltos, descFueraCat, descPobre, sinImagen, duplicados, soloTienda, soloKiosko, precioDif, catsVacias } };
}

function CheckCard({ icon: Icon, title, items, columns, exportName }) {
  const [open, setOpen] = useState(false);
  const count = Array.isArray(items) ? items.length : 0;
  const badge = count===0?'bg-emerald-100 text-emerald-700':count<=10?'bg-amber-100 text-amber-700':'bg-red-100 text-red-700';
  const BadgeIcon = count===0?CheckCircle:count<=10?AlertTriangle:XCircle;
  const handleExport = () => {
    if (!columns||!items) return;
    const cols = columns.map(c=>({header:c.label,key:c.key}));
    const flat = items.flatMap(item => item.items ? item.items.map(sub=>({...sub,ref:item.ref,count:item.count})) : [item]);
    exportToExcel(flat.length?flat:items, cols, exportName||title);
  };
  return (
    <div className="card overflow-hidden">
      <button onClick={()=>count>0&&setOpen(!open)} className="w-full p-4 flex items-center gap-3 hover:bg-dark-50/50 transition-colors text-left">
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${count===0?'bg-emerald-50':'bg-red-50'}`}><Icon className={`w-4.5 h-4.5 ${count===0?'text-emerald-500':'text-red-500'}`} /></div>
        <div className="flex-1 min-w-0"><h4 className="text-sm font-medium text-dark-600">{title}</h4></div>
        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${badge}`}><BadgeIcon className="w-3 h-3" />{count}</span>
        {count>0&&(open?<ChevronUp className="w-4 h-4 text-dark-400"/>:<ChevronDown className="w-4 h-4 text-dark-400"/>)}
      </button>
      {open&&count>0&&(
        <div className="border-t border-dark-100 fade-in">
          <div className="px-4 py-2 flex justify-end"><button onClick={handleExport} className="btn-ghost text-[11px] flex items-center gap-1"><Download className="w-3 h-3"/>Excel</button></div>
          <div className="overflow-x-auto max-h-[300px] overflow-y-auto"><table className="w-full">
            <thead><tr>{columns.map(c=><th key={c.key} className="th text-[11px]">{c.label}</th>)}</tr></thead>
            <tbody>
              {items.slice(0,100).map((item,i)=>(<tr key={i} className="hover:bg-dark-50/50">{columns.map(c=><td key={c.key} className="td text-xs text-dark-500">{c.render?c.render(item):item[c.key]}</td>)}</tr>))}
              {items.length>100&&<tr><td colSpan={columns.length} className="td text-xs text-dark-400 text-center py-2">… y {items.length-100} más</td></tr>}
            </tbody>
          </table></div>
        </div>
      )}
    </div>
  );
}

const COLORS = ['#C40731','#E04A5E','#F97316','#EAB308','#10B981','#3B82F6','#8B5CF6','#EC4899','#6366F1','#14B8A6'];

export default function SaludCatalogo() {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState(null);
  const [results, setResults] = useState(null);

  const run = useCallback(async () => {
    setLoading(true); setError(null); setResults(null);
    try {
      setProgress('Cargando tiendas…');
      const shops = (await psGet('shops')).shops || [];
      setProgress('Cargando categorías…');
      const categories = (await psGet('categories', { limit:'0,5000' })).categories || [];
      let allProducts = [], offset = 0, hasMore = true;
      while (hasMore) {
        setProgress(`Cargando productos… ${allProducts.length}`);
        const prods = (await psGet('products', { limit:`${offset},500` })).products || [];
        allProducts = allProducts.concat(prods);
        hasMore = prods.length === 500; offset += 500;
      }
      setProgress('Cargando precios especiales…');
      let prices = [];
      try { prices = (await psGet('specific_prices', { limit:'0,5000' })).specific_prices || []; } catch(e) {}
      setProgress(`Analizando ${allProducts.length} productos…`);
      await new Promise(r => setTimeout(r, 100));
      setResults(analyzeAll(allProducts, categories, prices, shops));
    } catch (err) { setError(err.message); }
    finally { setLoading(false); setProgress(''); }
  }, []);

  return (
    <div className="space-y-4 fade-in">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-bold text-dark-600">Salud del Catálogo</h2>
        <div className="flex gap-2">
          <a href="https://ferrolan.es/backecommsistema/" target="_blank" rel="noopener" className="btn-gray text-xs flex items-center gap-1.5"><ExternalLink className="w-3.5 h-3.5"/>Back-office</a>
          <button onClick={run} disabled={loading} className="btn-red text-xs flex items-center gap-1.5"><RefreshCw className={`w-3.5 h-3.5 ${loading?'animate-spin':''}`}/>{results?'Reanalizar':'Analizar catálogo'}</button>
        </div>
      </div>

      {loading && <div className="card p-8 text-center"><Spinner /><p className="text-dark-500 text-sm mt-3">{progress}</p><p className="text-dark-300 text-xs mt-1">Conectando con PrestaShop API…</p></div>}
      {error && !loading && <div className="card p-4 border-red-200 bg-red-50"><p className="text-red-700 text-sm font-medium">Error: {error}</p><p className="text-red-500 text-xs mt-1">Verifica el proxy PrestaShop en Apps Script.</p></div>}
      {!results && !loading && !error && <div className="card p-12 text-center"><Package className="w-12 h-12 text-dark-200 mx-auto mb-3"/><h3 className="font-display font-semibold text-dark-500">Análisis del catálogo</h3><p className="text-dark-400 text-sm mt-1">Pulsa "Analizar catálogo" para ejecutar los 14 checks de salud.</p></div>}

      {results && !loading && (<>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="card p-4 text-center"><p className="text-2xl font-bold text-ferro-600">{results.total.toLocaleString()}</p><p className="text-xs text-dark-400 mt-1">Total productos</p></div>
          <div className="card p-4 text-center"><p className="text-2xl font-bold text-emerald-600">{results.activos.toLocaleString()}</p><p className="text-xs text-dark-400 mt-1">Activos</p></div>
          <div className="card p-4 text-center"><p className="text-2xl font-bold text-dark-400">{results.inactivos.toLocaleString()}</p><p className="text-xs text-dark-400 mt-1">Inactivos</p></div>
          <div className="card p-4 text-center"><p className="text-2xl font-bold text-dark-600">{results.catData.length}</p><p className="text-xs text-dark-400 mt-1">Categorías con productos</p></div>
        </div>

        {(()=>{ const c=results.checks; const t=c.preciosMal.length+c.sinIva.length+c.descAltos.length+c.descFueraCat.length+c.descPobre.length+c.sinImagen.length+c.duplicados.length+c.soloTienda.length+c.soloKiosko.length+c.precioDif.length+c.catsVacias.length; return <div className={`card p-4 ${t===0?'border-emerald-200 bg-emerald-50/50':'border-amber-200 bg-amber-50/50'}`}><div className="flex items-center gap-2">{t===0?<><CheckCircle className="w-5 h-5 text-emerald-600"/><span className="text-sm font-medium text-emerald-700">Catálogo sano — 0 problemas</span></>:<><AlertTriangle className="w-5 h-5 text-amber-600"/><span className="text-sm font-medium text-amber-700">{t.toLocaleString()} problemas detectados</span></>}</div></div>; })()}

        <div className="card p-4">
          <h3 className="font-display font-semibold text-dark-600 text-sm mb-3">Productos activos por categoría (top 15)</h3>
          <div className="space-y-1.5">{results.catData.slice(0,15).map((c,i)=>{ const mx=results.catData[0]?.count||1; return (
            <div key={c.name} className="flex items-center gap-2 text-xs">
              <span className="w-32 text-dark-500 truncate text-right" title={c.name}>{c.name}</span>
              <div className="flex-1 bg-dark-100 rounded-full h-4 overflow-hidden"><div className="h-full rounded-full flex items-center px-2 text-[10px] font-semibold text-white" style={{width:`${Math.max((c.count/mx)*100,8)}%`,backgroundColor:COLORS[i%COLORS.length]}}>{c.count>50&&c.count.toLocaleString()}</div></div>
              <span className="text-dark-400 w-12 text-right">{c.count.toLocaleString()}</span>
            </div>);})}</div>
        </div>

        <h3 className="font-display font-semibold text-dark-500 text-xs uppercase tracking-wider pt-2">💰 Precios</h3>
        <div className="space-y-2">
          <CheckCard icon={DollarSign} title="Precios probablemente mal" items={results.checks.preciosMal} columns={[{key:'id',label:'ID'},{key:'ref',label:'Ref'},{key:'name',label:'Producto'},{key:'price',label:'Precio'},{key:'cat',label:'Categoría'},{key:'reason',label:'Motivo'}]} exportName="precios_mal"/>
          <CheckCard icon={Tag} title="Sin IVA configurado" items={results.checks.sinIva} columns={[{key:'id',label:'ID'},{key:'ref',label:'Ref'},{key:'name',label:'Producto'},{key:'price',label:'Precio'}]} exportName="sin_iva"/>
          <CheckCard icon={AlertTriangle} title="Descuentos muy altos (>40%)" items={results.checks.descAltos} columns={[{key:'id',label:'ID'},{key:'ref',label:'Ref'},{key:'name',label:'Producto'},{key:'descuento',label:'Dto.'},{key:'tienda',label:'Tienda'}]} exportName="desc_altos"/>
          <CheckCard icon={Layers} title="Descuentos fuera de categoría" items={results.checks.descFueraCat} columns={[{key:'id',label:'ID'},{key:'ref',label:'Ref'},{key:'name',label:'Producto'},{key:'catProducto',label:'Cat. prod.'},{key:'catDescuento',label:'Cat. dto.'},{key:'descuento',label:'Dto.'}]} exportName="desc_fuera_cat"/>
          <CheckCard icon={DollarSign} title={`Diferencia precio ${results.tiendaName} / ${results.kioskoName}`} items={results.checks.precioDif} columns={[{key:'id',label:'ID'},{key:'ref',label:'Ref'},{key:'name',label:'Producto'},{key:'precioBase',label:'Base'},{key:'descTienda',label:'Dto. Tienda'},{key:'descKiosko',label:'Dto. Kiosko'}]} exportName="dif_precio"/>
        </div>

        <h3 className="font-display font-semibold text-dark-500 text-xs uppercase tracking-wider pt-2">📝 Contenido</h3>
        <div className="space-y-2">
          <CheckCard icon={FileText} title="Descripción pobre (<50 chars)" items={results.checks.descPobre} columns={[{key:'id',label:'ID'},{key:'ref',label:'Ref'},{key:'name',label:'Producto'},{key:'chars',label:'Chars'},{key:'preview',label:'Preview'}]} exportName="desc_pobre"/>
          <CheckCard icon={Image} title="Sin imagen principal" items={results.checks.sinImagen} columns={[{key:'id',label:'ID'},{key:'ref',label:'Ref'},{key:'name',label:'Producto'},{key:'cat',label:'Categoría'}]} exportName="sin_imagen"/>
          <CheckCard icon={Package} title="Productos duplicados (misma ref)" items={results.checks.duplicados} columns={[{key:'ref',label:'Ref'},{key:'count',label:'Veces'},{key:'items',label:'Productos',render:item=>item.items?.map(p=>`#${p.id} ${p.name}`).join(' | ').slice(0,100)||''}]} exportName="duplicados"/>
        </div>

        <h3 className="font-display font-semibold text-dark-500 text-xs uppercase tracking-wider pt-2">🏪 Multitienda</h3>
        <div className="space-y-2">
          <CheckCard icon={Store} title={`Solo en ${results.tiendaName}`} items={results.checks.soloTienda} columns={[{key:'id',label:'ID'},{key:'ref',label:'Ref'},{key:'name',label:'Producto'},{key:'active',label:'Activo'}]} exportName="solo_tienda"/>
          <CheckCard icon={Store} title={`Solo en ${results.kioskoName}`} items={results.checks.soloKiosko} columns={[{key:'id',label:'ID'},{key:'ref',label:'Ref'},{key:'name',label:'Producto'},{key:'active',label:'Activo'}]} exportName="solo_kiosko"/>
        </div>

        <h3 className="font-display font-semibold text-dark-500 text-xs uppercase tracking-wider pt-2">📂 Estructura</h3>
        <div className="space-y-2">
          <CheckCard icon={Layers} title="Categorías vacías (activas sin productos)" items={results.checks.catsVacias} columns={[{key:'id',label:'ID'},{key:'name',label:'Categoría'},{key:'level',label:'Nivel'}]} exportName="cats_vacias"/>
        </div>

        <p className="text-[11px] text-dark-300 text-center pt-2">Datos de ferrolan.es/api · {results.total.toLocaleString()} productos</p>
      </>)}
    </div>
  );
}
