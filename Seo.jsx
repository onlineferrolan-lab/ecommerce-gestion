import { Empty } from '../components/UI';

export default function Changelog({ data = [] }) {
  return (
    <div className="space-y-4 fade-in">
      <h2 className="font-display text-lg font-bold text-dark-600">Changelog</h2>
      <div className="card overflow-hidden"><div className="overflow-x-auto"><table className="w-full">
        <thead><tr><th className="th" style={{width:'140px'}}>Fecha</th><th className="th" style={{width:'90px'}}>Quién</th><th className="th" style={{width:'120px'}}>Hoja</th><th className="th" style={{width:'120px'}}>Acción</th><th className="th">Detalle</th></tr></thead>
        <tbody>{data.length === 0 ? <tr><td colSpan={5}><Empty msg="Sin registros en el changelog" /></td></tr> :
          data.map((c,i)=>(
            <tr key={i} className="hover:bg-dark-50/50">
              <td className="td text-dark-400 text-[11px] font-mono">{c.fecha}</td>
              <td className="td text-xs font-medium">{c.quien}</td>
              <td className="td text-xs text-dark-500">{c.hoja}</td>
              <td className="td text-xs text-dark-500">{c.accion}</td>
              <td className="td text-xs text-dark-400">{c.detalle}</td>
            </tr>
          ))
        }</tbody>
      </table></div></div>
    </div>
  );
}
