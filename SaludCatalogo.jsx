const today = new Date().toISOString().slice(0,10);
const d = (n) => { const x = new Date(); x.setDate(x.getDate()-n); return x.toISOString().slice(0,10); };
const wk = () => { const d2=new Date(),u=new Date(Date.UTC(d2.getFullYear(),d2.getMonth(),d2.getDate())),dn=u.getUTCDay()||7;u.setUTCDate(u.getUTCDate()+4-dn);const ys=new Date(Date.UTC(u.getUTCFullYear(),0,1));return Math.ceil((((u-ys)/864e5)+1)/7); };
const todayFmt = () => { const x=new Date(); return x.getDate().toString().padStart(2,'0')+'/'+(x.getMonth()+1).toString().padStart(2,'0')+'/'+x.getFullYear(); };

export const EQUIPO = [
  { nombre:'Valeri', email:'vventura@ferrolan.com', rol:'Responsable' },
  { nombre:'Marc', email:'mpiedrafita@ferrolan.com', rol:'Técnico' },
  { nombre:'Judith', email:'jfabregas@ferrolan.com', rol:'Técnico' },
  { nombre:'Mar', email:'mlozano@ferrolan.com', rol:'Técnico' },
  { nombre:'Cristina', email:'cramiro@ferrolan.com', rol:'Técnico' },
];

export const FABRICANTES = [
  {codigo:'ROC',nombre:'Roca Tiles'},{codigo:'CIF',nombre:'Cifre Cerámica'},{codigo:'KER',nombre:'Keraben'},
  {codigo:'VIV',nombre:'Vives Azulejos'},{codigo:'POR',nombre:'Porcelanosa'},{codigo:'SAL',nombre:'Saloni'},
  {codigo:'PAM',nombre:'Pamesa'},{codigo:'BAL',nombre:'Baldocer'},{codigo:'GRE',nombre:'Grespania'},{codigo:'APA',nombre:'Aparici'},
];

export const TIPOS = ['Cerámica','Suelos','Baño','Ferretería','Climatización'];

export const COLECCIONES = [
  { _f:2,id:'COL-001',fabricante:'Keraben',coleccion:'Luxor',idCol:'KER-LUX-01',tipo:'Cerámica',responsable:'Valeri',estado:'Pendiente',fAsig:d(3),fUlt:d(3),fLim:'',dias:3,prioridad:'Alta',notas:'Colección nueva',comentarios:'' },
  { _f:3,id:'COL-002',fabricante:'Roca Tiles',coleccion:'Marble',idCol:'ROC-MAR-01',tipo:'Cerámica',responsable:'Marc',estado:'Codificado ERP',fAsig:d(5),fUlt:d(2),dias:2,prioridad:'Media',notas:'',comentarios:'Fichas recibidas' },
  { _f:4,id:'COL-003',fabricante:'Grespania',coleccion:'Nordic',idCol:'GRE-NOR-01',tipo:'Suelos',responsable:'Judith',estado:'Pendiente documentación',fAsig:d(7),fUlt:d(5),dias:5,prioridad:'Baja',notas:'Faltan fotos','comentarios':'' },
  { _f:5,id:'COL-004',fabricante:'Porcelanosa',coleccion:'Venice',idCol:'POR-VEN-01',tipo:'Cerámica',responsable:'Mar',estado:'Subido web',fAsig:d(10),fUlt:d(1),dias:1,prioridad:'Alta',notas:'',comentarios:'' },
  { _f:6,id:'COL-005',fabricante:'Baldocer',coleccion:'Urban',idCol:'BAL-URB-01',tipo:'Cerámica',responsable:'Cristina',estado:'Completado',fAsig:d(20),fUlt:d(3),dias:3,prioridad:'Media',notas:'',comentarios:'OK' },
  { _f:7,id:'COL-006',fabricante:'Cifre Cerámica',coleccion:'Terra',idCol:'CIF-TER-01',tipo:'Cerámica',responsable:'Valeri',estado:'Pendiente',fAsig:d(9),fUlt:d(9),dias:9,prioridad:'Alta',notas:'Urgente',comentarios:'' },
];

export const PRODUCTOS = [
  { _f:2,id:'ART-001',fabricante:'Keraben',producto:'KER-LUX-60X60-BLA',responsable:'Marc',estado:'Pendiente',fAsig:today,fUlt:today,dias:0,prioridad:'Alta',notas:'Lote Luxor',comentarios:'' },
  { _f:3,id:'ART-002',fabricante:'Keraben',producto:'KER-LUX-60X60-GRI',responsable:'Marc',estado:'Pendiente',fAsig:today,fUlt:today,dias:0,prioridad:'Alta',notas:'Lote Luxor',comentarios:'' },
  { _f:4,id:'ART-003',fabricante:'Keraben',producto:'KER-LUX-60X60-NEG',responsable:'Marc',estado:'Pendiente',fAsig:today,fUlt:today,dias:0,prioridad:'Alta',notas:'Lote Luxor',comentarios:'' },
  { _f:5,id:'ART-004',fabricante:'Keraben',producto:'KER-LUX-30X60-BLA',responsable:'Judith',estado:'Codificado ERP',fAsig:d(3),fUlt:d(1),dias:1,prioridad:'Media',notas:'Lote Luxor',comentarios:'Revisar medidas' },
  { _f:6,id:'ART-005',fabricante:'Roca Tiles',producto:'ROC-MAR-45X45-CRE',responsable:'Judith',estado:'Codificado ERP',fAsig:d(3),fUlt:d(1),dias:1,prioridad:'Media',notas:'Lote Marble',comentarios:'' },
  { _f:7,id:'ART-006',fabricante:'Roca Tiles',producto:'ROC-MAR-45X45-BEI',responsable:'Mar',estado:'Pendiente documentación',fAsig:d(5),fUlt:d(4),dias:4,prioridad:'Baja',notas:'',comentarios:'' },
  { _f:8,id:'ART-007',fabricante:'Porcelanosa',producto:'POR-VEN-60X120-BL',responsable:'Mar',estado:'Subido web',fAsig:d(8),fUlt:d(1),dias:1,prioridad:'Alta',notas:'',comentarios:'' },
  { _f:9,id:'ART-008',fabricante:'Saloni',producto:'SAL-COS-30X90-AZU',responsable:'Cristina',estado:'Completado',fAsig:d(15),fUlt:d(2),dias:2,prioridad:'Media',notas:'',comentarios:'Todo bien' },
  { _f:10,id:'ART-009',fabricante:'Pamesa',producto:'PAM-HAV-60X60-GRI',responsable:'Valeri',estado:'Pendiente',fAsig:d(6),fUlt:d(6),dias:6,prioridad:'Alta',notas:'',comentarios:'' },
  { _f:11,id:'ART-010',fabricante:'Aparici',producto:'APA-ZIN-45X45-OXI',responsable:'Cristina',estado:'Pendiente',fAsig:d(2),fUlt:d(2),dias:2,prioridad:'Baja',notas:'',comentarios:'' },
];

export const BAJAS = [
  { _f:2,id:'BAJA-001',tipo:'Producto',fabricante:'Baldocer',referencia:'BAL-URB-30X30-BLA',motivo:'Descatalogado',solicitado:'Valeri',responsable:'Marc',estado:'Pendiente',fSolic:today,fEjec:'',notas:'Retirar de la web' },
  { _f:3,id:'BAJA-002',tipo:'Colección',fabricante:'Saloni',referencia:'SAL-OLD-COMPLETA',motivo:'Sin stock',solicitado:'Marc',responsable:'Judith',estado:'Pendiente',fSolic:today,fEjec:'',notas:'Ya no se fabrica' },
];

export const OTRAS_TAREAS = [
  { _f:2,id:'TAREA-001',tarea:'Actualizar política de envíos',desc:'Revisar condiciones de envío',solicitado:'Valeri',responsable:'Mar',estado:'Pendiente',prioridad:'Media',fCreacion:today,fLimite:'',notas:'' },
  { _f:3,id:'TAREA-002',tarea:'Preparar banners primavera',desc:'Banners para home y categorías',solicitado:'Valeri',responsable:'',estado:'Pendiente',prioridad:'Alta',fCreacion:today,fLimite:'',notas:'Sin asignar' },
  { _f:4,id:'TAREA-003',tarea:'Revisar traducciones francés',desc:'Comprobar traducciones automáticas',solicitado:'Marc',responsable:'Cristina',estado:'En curso',prioridad:'Baja',fCreacion:d(3),fLimite:'',notas:'' },
];

export const INCIDENCIAS = [
  { _f:2,id:'INC-001',incidencia:'Precio incorrecto en Azulejos',desc:'Varios productos muestran 0€',area:'Precios',detectado:'Marc',responsable:'Mar',estado:'Abierta',prioridad:'Alta',fDeteccion:today,fResolucion:'',notas:'Cliente lo detectó' },
  { _f:3,id:'INC-002',incidencia:'Imagen rota BAL-URB-30X30',desc:'Error 404 en imagen principal',area:'Contenido',detectado:'Judith',responsable:'Judith',estado:'En curso',prioridad:'Media',fDeteccion:d(1),fResolucion:'',notas:'Imagen re-subida' },
  { _f:4,id:'INC-003',incidencia:'Filtro color no funciona móvil',desc:'No despliega opciones',area:'Técnico',detectado:'Valeri',responsable:'',estado:'Abierta',prioridad:'Baja',fDeteccion:today,fResolucion:'',notas:'Sin asignar' },
];

const sem = `Sem ${wk()} - Mar 2026`;
export const LOG_MANT = [
  { _f:2,idReg:'LOG-00001',idTarea:'MANT-001',nombre:'Revisar stock productos destacados',categoria:'Stock',periodo:todayFmt(),responsable:'Marc',estado:'Pendiente',fComp:'',dias:0,notas:'' },
  { _f:3,idReg:'LOG-00002',idTarea:'MANT-002',nombre:'Verificar pedidos pendientes',categoria:'Pedidos',periodo:todayFmt(),responsable:'Judith',estado:'En curso',fComp:'',dias:0,notas:'3 pedidos ayer' },
  { _f:4,idReg:'LOG-00003',idTarea:'MANT-003',nombre:'Comprobar precios promociones',categoria:'Precios',periodo:sem,responsable:'Mar',estado:'Pendiente',fComp:'',dias:2,notas:'' },
  { _f:5,idReg:'LOG-00004',idTarea:'MANT-004',nombre:'Revisar productos sin categorizar',categoria:'Contenido',periodo:sem,responsable:'Valeri',estado:'Completada',fComp:d(0),dias:0,notas:'OK' },
  { _f:6,idReg:'LOG-00005',idTarea:'MANT-007',nombre:'Revisar carritos abandonados',categoria:'Pedidos',periodo:sem,responsable:'Valeri',estado:'Pendiente',fComp:'',dias:4,notas:'' },
];

export const TAREAS_MAESTRAS = [
  { id:'MANT-001',nombre:'Revisar stock destacados',categoria:'Stock',periodicidad:'Diaria',responsable:'Marc',activa:'Sí',tiempo:10 },
  { id:'MANT-002',nombre:'Verificar pedidos pendientes',categoria:'Pedidos',periodicidad:'Diaria',responsable:'Judith',activa:'Sí',tiempo:15 },
  { id:'MANT-003',nombre:'Comprobar precios promociones',categoria:'Precios',periodicidad:'Semanal',responsable:'Mar',activa:'Sí',tiempo:20 },
  { id:'MANT-004',nombre:'Revisar sin categorizar',categoria:'Contenido',periodicidad:'Semanal',responsable:'Valeri',activa:'Sí',tiempo:15 },
  { id:'MANT-005',nombre:'Auditoría SEO fichas',categoria:'SEO',periodicidad:'Quincenal',responsable:'Cristina',activa:'Sí',tiempo:30 },
  { id:'MANT-006',nombre:'Backup PS',categoria:'Técnico',periodicidad:'Mensual',responsable:'Marc',activa:'Sí',tiempo:10 },
  { id:'MANT-007',nombre:'Revisar carritos',categoria:'Pedidos',periodicidad:'Semanal',responsable:'Valeri',activa:'Sí',tiempo:20 },
  { id:'MANT-008',nombre:'Actualizar banners',categoria:'Contenido',periodicidad:'Quincenal',responsable:'Mar',activa:'Sí',tiempo:15 },
];

export const CHANGELOG = [
  { fecha:'14/03/2026 09:15',quien:'Marc',hoja:'Cod. Productos',accion:'Estado cambiado',detalle:'ART-004 → Codificado ERP' },
  { fecha:'14/03/2026 09:10',quien:'Valeri',hoja:'Cod. Colecciones',accion:'Nueva colección',detalle:'COL-001: Keraben - Luxor' },
  { fecha:'14/03/2026 09:05',quien:'Judith',hoja:'Incidencias',accion:'Incidencia creada',detalle:'INC-002: Imagen rota' },
  { fecha:'13/03/2026 17:30',quien:'Marc',hoja:'Mantenimiento',accion:'Tarea completada',detalle:'MANT-001: Revisar stock' },
  { fecha:'13/03/2026 16:45',quien:'Mar',hoja:'Bajas',accion:'Baja solicitada',detalle:'BAJA-001: BAL-URB-30X30-BLA' },
];

export const SEO_PAGES = [
  { url:'/',clicks:4210,impressions:52000,ctr:0.081,position:1.2 },
  { url:'/azulejos',clicks:1820,impressions:89000,ctr:0.020,position:6.3 },
  { url:'/porcelanico',clicks:1540,impressions:67000,ctr:0.023,position:7.1 },
  { url:'/griferia',clicks:890,impressions:34000,ctr:0.026,position:8.4 },
  { url:'/mamparas-ducha',clicks:760,impressions:28000,ctr:0.027,position:5.9 },
  { url:'/suelos-laminados',clicks:620,impressions:42000,ctr:0.015,position:12.3 },
];

export const SEO_KEYWORDS = [
  { kw:'ferrolan',clicks:3326,impressions:8900,ctr:0.374,position:1.0 },
  { kw:'azulejos baratos',clicks:890,impressions:125000,ctr:0.007,position:8.4 },
  { kw:'porcelanico rectificado',clicks:640,impressions:45000,ctr:0.014,position:6.8 },
  { kw:'mamparas de ducha',clicks:520,impressions:67000,ctr:0.008,position:9.1 },
  { kw:'griferia monomando',clicks:410,impressions:23000,ctr:0.018,position:7.3 },
];

export function genTrends(n) {
  const r = [];
  for (let i=n;i>=0;i--) {
    const x=new Date(); x.setDate(x.getDate()-i);
    r.push({ date:x.toISOString().slice(0,10), clicks:Math.floor(1800+Math.random()*600), impressions:Math.floor(100000+Math.random()*30000) });
  }
  return r;
}
