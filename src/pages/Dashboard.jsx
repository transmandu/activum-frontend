// src/pages/Dashboard.jsx
import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Laptop, CheckCircle, Wrench, ArrowUpRight,
  User, Clock, FileCheck, ArrowDownCircle, Activity, AlertTriangle
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { useData } from '../context/DataContext';

const COLORS_PIE = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];

const StatCard = ({ title, value, icon, detail, bgColor, linkTo }) => {
  return (
    <Link
      to={linkTo}
      aria-label={`${title}: ${value}. ${detail}`}
      className="group flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5 text-left no-underline shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:p-6"
    >
      <div className="min-w-0 space-y-2">
        <p className="m-0 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">{title}</p>
        <p className="m-0 text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">{value}</p>
        <p className="m-0 text-xs font-medium text-slate-500">{detail}</p>
      </div>
      <div className={`ml-3 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border shadow-sm transition-transform duration-200 group-hover:scale-105 sm:h-12 sm:w-12 ${bgColor}`}>{icon}</div>
    </Link>
  );
};

// Función auxiliar para extraer nombre de objeto o string
const extraerNombre = (valor) => {
  if (!valor) return 'N/A';
  if (typeof valor === 'string') return valor;
  if (typeof valor === 'object' && valor !== null) {
    return valor.nombre_completo || valor.name || valor.nombre || 'N/A';
  }
  return String(valor);
};

const Dashboard = () => {
  const navigate = useNavigate();
  const { 
    activos = [], 
    asignaciones = [], 
    cronogramas = [], 
    desincorporaciones = []
  } = useData();

  // ============================================================
  // KPIs CORREGIDOS (usando extraerNombre para relaciones)
  // ============================================================
  const totalActivos = activos.length;
  
  // ✅ Extraer el nombre del estado correctamente
  const activosOperativos = activos.filter(a => extraerNombre(a.estado) === 'Operativo').length;
  const activosMantenimiento = activos.filter(a => {
    const estado = extraerNombre(a.estado);
    return estado === 'Mantenimiento' || estado === 'En Mantenimiento';
  }).length;
  
  const actasActivas = asignaciones.filter(a => a.estado_acta !== 'Anulada').length;
  
  const tasaDisponibilidad = totalActivos > 0 ? `${((activosOperativos / totalActivos) * 100).toFixed(1)}%` : '—';

  // ============================================================
  // GRÁFICO DE BARRAS (Categorías) CORREGIDO
  // ============================================================
  const categoriasMap = {};
  activos.forEach(act => {
    const cat = extraerNombre(act.categoria) || 'Otros';
    categoriasMap[cat] = (categoriasMap[cat] || 0) + 1;
  });
  const dataCategoriasBar = Object.entries(categoriasMap)
    .map(([name, cantidad]) => ({ name, cantidad }))
    .sort((a, b) => b.cantidad - a.cantidad);

  // ============================================================
  // GRÁFICO DE PASTEL (Estados) CORREGIDO
  // ============================================================
  const estadosMap = {
    Operativo: activos.filter(a => extraerNombre(a.estado) === 'Operativo').length,
    Asignado: activos.filter(a => extraerNombre(a.estado) === 'Asignado').length,
    Mantenimiento: activos.filter(a => {
      const estado = extraerNombre(a.estado);
      return estado === 'Mantenimiento' || estado === 'En Mantenimiento';
    }).length,
    Inactivo: activos.filter(a => extraerNombre(a.estado) === 'Inactivo').length,
    Crítico: activos.filter(a => extraerNombre(a.estado) === 'Crítico').length
  };
  const dataEstadosPie = Object.entries(estadosMap)
    .filter(([, value]) => value > 0)
    .map(([name, value], idx) => ({ name, value, color: COLORS_PIE[idx % COLORS_PIE.length] }));

  // ============================================================
  // EVENTOS DE AUDITORÍA (sin cambios, ya usan extraerNombre)
  // ============================================================
  const eventosAuditoria = useMemo(() => {
    const eventos = [];

    activos.forEach(act => {
      const estado = extraerNombre(act.estado);
      if (estado === 'Mantenimiento' || estado === 'En Mantenimiento') {
        eventos.push({
          id: `mtto-${act.codigo || act.id}`,
          descripcion: `Equipo [${act.codigo || act.id}] en Mantenimiento.`,
          usuario: extraerNombre(act.responsable),
          fecha: 'Activo',
          tipo: 'Mantenimiento',
          prioridad: 'Media',
          badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
          linkTo: '/cronogramas'
        });
      }
    });

    [...asignaciones]
      .sort((a, b) => new Date(b.fecha_hora || b.fecha) - new Date(a.fecha_hora || a.fecha))
      .slice(0, 3)
      .forEach(asg => {
        const custodioNombre = extraerNombre(asg.responsable) || extraerNombre(asg.custodio) || 'Personal';
        eventos.push({
          id: `asig-${asg.codigo || asg.id}`,
          descripcion: `Acta N° ${asg.codigo || asg.id} generada para ${custodioNombre}.`,
          usuario: 'Admin I.T.',
          fecha: asg.fecha_hora ? new Date(asg.fecha_hora).toLocaleDateString() : (asg.fecha || 'Reciente'),
          tipo: asg.estado_acta === 'Anulada' ? 'Anulación' : 'Asignación',
          prioridad: asg.estado_acta === 'Anulada' ? 'Alta' : 'Baja',
          badgeColor: asg.estado_acta === 'Anulada' 
            ? 'bg-rose-50 text-rose-700 border-rose-200'
            : 'bg-blue-50 text-blue-700 border-blue-200',
          linkTo: '/asignaciones'
        });
      });

    cronogramas
      .filter(c => c.estado === 'Completado')
      .slice(0, 2)
      .forEach(c => {
        eventos.push({
          id: `cro-${c.codigo || c.id}`,
          descripcion: `Mantenimiento preventivo completado en: ${c.area || c.titulo || 'Área general'}.`,
          usuario: Array.isArray(c.personal) ? c.personal[0] : (c.personal || 'Soporte I.T.'),
          fecha: c.fecha_cierre || c.fecha || 'Reciente',
          tipo: 'Cierre Técnico',
          prioridad: 'Baja',
          badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          linkTo: '/cronogramas'
        });
      });

    if (desincorporaciones.length > 0) {
      const ultimaBaja = desincorporaciones[0];
      eventos.push({
        id: `baja-${ultimaBaja.codigo_acta || ultimaBaja.id}`,
        descripcion: `Activo ${ultimaBaja.activo} ha sido desincorporado (${ultimaBaja.motivo}).`,
        usuario: extraerNombre(ultimaBaja.autorizado_por) || 'Auditoría',
        fecha: ultimaBaja.fecha_baja || 'Reciente',
        tipo: 'Desincorporación',
        prioridad: 'Alta',
        badgeColor: 'bg-rose-50 text-rose-700 border-rose-200',
        linkTo: '/desincorporaciones'
      });
    }

    return eventos.sort((a, b) => {
      if (a.fecha === 'Activo' && b.fecha !== 'Activo') return -1;
      if (a.fecha !== 'Activo' && b.fecha === 'Activo') return 0;
      return 0;
    }).slice(0, 5);
  }, [activos, asignaciones, cronogramas, desincorporaciones]);

  const getEventIcon = (tipo) => {
    switch (tipo) {
      case 'Mantenimiento': return <Wrench size={14} className="text-amber-500" />;
      case 'Asignación': return <FileCheck size={14} className="text-blue-500" />;
      case 'Anulación': return <AlertTriangle size={14} className="text-rose-500" />;
      case 'Cierre Técnico': return <CheckCircle size={14} className="text-emerald-500" />;
      case 'Desincorporación': return <ArrowDownCircle size={14} className="text-rose-500" />;
      default: return <Activity size={14} className="text-slate-500" />;
    }
  };

  return (
    <div className="space-y-6 sm:space-y-7">
      <section className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 px-6 py-7 text-left text-white shadow-lg sm:px-8 sm:py-9">
        <div aria-hidden="true" className="pointer-events-none absolute -right-14 -top-20 h-72 w-72 rounded-full border border-blue-200/10">
          <div className="absolute inset-8 rounded-full border border-blue-200/[0.08]" />
          <div className="absolute inset-16 rounded-full border border-blue-200/[0.07]" />
        </div>
        <Laptop aria-hidden="true" size={148} className="pointer-events-none absolute -bottom-11 right-4 hidden rotate-[-12deg] text-white/[0.045] sm:block" />
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-200/15 bg-blue-300/[0.09] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-blue-100">
            <span className="h-1.5 w-1.5 rounded-full bg-sky-300 shadow-[0_0_10px_rgba(125,211,252,0.8)]" />
            Panel operativo
          </span>
          <h1 className="mb-0 mt-4 text-2xl font-semibold tracking-tight text-white sm:text-3xl">Resumen de operaciones</h1>
          <p className="mb-0 mt-2 max-w-xl text-sm leading-6 text-blue-100/70">
            Consulta el estado del inventario y la actividad reciente de gestión de activos.
          </p>
          <Link to="/activos" className="mt-5 inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.08] px-3.5 py-2 text-xs font-semibold text-white no-underline transition-colors hover:bg-white/[0.14] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
            Abrir inventario <ArrowUpRight size={14} />
          </Link>
        </div>
      </section>

      {/* TARJETAS MÉTRICAS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Inventario" value={totalActivos} detail="Activos registrados" icon={<Laptop className="text-blue-600" size={18} />} bgColor="bg-blue-50/50 border-blue-100" linkTo="/activos" />
        <StatCard title="Disponibilidad Operativa" value={tasaDisponibilidad} detail={totalActivos > 0 ? `${activosOperativos} de ${totalActivos} activos operativos` : 'Sin activos registrados'} icon={<CheckCircle className="text-emerald-600" size={18} />} bgColor="bg-emerald-50/50 border-emerald-100" linkTo="/activos" />
        <StatCard title="Equipos en Taller" value={activosMantenimiento} detail="Activos en mantenimiento" icon={<Wrench className="text-amber-600" size={18} />} bgColor="bg-amber-50/50 border-amber-100" linkTo="/cronogramas" />
        <StatCard title="Actas de Custodia" value={actasActivas} detail="Actas no anuladas" icon={<FileCheck className="text-indigo-600" size={18} />} bgColor="bg-indigo-50/50 border-indigo-100" linkTo="/asignaciones" />
      </div>

      {/* GRÁFICOS */}
      <div className="grid grid-cols-1 gap-5 2xl:grid-cols-5">
        {/* Gráfico de Barras */}
        <div className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-sm sm:p-6 2xl:col-span-3">
          <div className="mb-5">
            <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-blue-700">Inventario</p>
            <h2 className="m-0 text-base font-semibold tracking-tight text-slate-800">Activos por categoría</h2>
            <p className="m-0 mt-1 text-xs font-medium text-slate-500">Cantidad registrada en cada tipo de activo</p>
          </div>
          <div aria-label="Gráfico de activos agrupados por categoría" role="img" className="w-full" style={{ height: 300, minHeight: 300 }}>
            {dataCategoriasBar.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%" minWidth={200} minHeight={200}>
                <BarChart data={dataCategoriasBar} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#94a3b8" tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} />
                  <Tooltip cursor={{ fill: '#f5f8fb' }} contentStyle={{ background: '#fff', borderRadius: '10px', border: '1px solid #d8e2eb', boxShadow: '0 8px 24px rgb(16 42 67 / 0.1)' }} />
                  <Bar dataKey="cantidad" fill="#2676c9" radius={[6, 6, 0, 0]} barSize={30} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-5 text-center">
                <Laptop size={22} className="mb-2 text-slate-400" />
                <p className="m-0 text-sm font-semibold text-slate-700">Aún no hay activos</p>
                <p className="mb-0 mt-1 text-xs text-slate-500">Registra activos para consultar la distribución por categoría.</p>
              </div>
            )}
          </div>
        </div>

        {/* Gráfico de Pastel */}
        <div className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-sm sm:p-6 2xl:col-span-2">
          <div className="mb-2">
            <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-blue-700">Condición</p>
            <h2 className="m-0 text-base font-semibold tracking-tight text-slate-800">Estado de los activos</h2>
            <p className="m-0 mt-1 text-xs font-medium text-slate-500">Distribución según estado registrado</p>
          </div>
          <div aria-label="Gráfico de distribución de activos por estado" role="img" className="w-full" style={{ height: 250, minHeight: 250 }}>
            {dataEstadosPie.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%" minWidth={200} minHeight={200}>
                <PieChart>
                  <Pie data={dataEstadosPie} cx="50%" cy="50%" innerRadius={65} outerRadius={85} paddingAngle={4} dataKey="value">
                    {dataEstadosPie.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} stroke="transparent" />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <Activity size={22} className="mb-2 text-slate-400" />
                <p className="m-0 text-sm font-semibold text-slate-700">Sin datos de estado</p>
                <p className="mb-0 mt-1 text-xs text-slate-500">La distribución aparecerá al registrar activos.</p>
              </div>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-center sm:grid-cols-3">
            {dataEstadosPie.map((item, idx) => (
              <div key={idx} className="flex flex-col items-center">
                <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase text-slate-500">
                  <span className="block h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
                  {item.name}
                </span>
                <strong className="mt-0.5 text-sm font-semibold text-slate-800 tabular-nums">{item.value}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* BITÁCORA DE AUDITORÍA */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white text-left shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 bg-slate-50/60 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-blue-700">Actividad reciente</p>
            <h2 className="m-0 text-base font-semibold tracking-tight text-slate-800">Bitácora operativa</h2>
            <p className="mb-0 mt-1 text-xs font-medium text-slate-500">Últimos movimientos de asignaciones, mantenimiento y bajas</p>
          </div>
          <button onClick={() => navigate('/reportes')} className="inline-flex min-h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-800 transition-colors hover:bg-blue-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">
            Ver reportes <ArrowUpRight size={14} />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-white text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                <th scope="col" className="px-5 py-3 sm:px-6">Movimiento</th>
                <th scope="col" className="px-4 py-3">Responsable</th>
                <th scope="col" className="px-4 py-3">Fecha</th>
                <th scope="col" className="w-28 px-5 py-3 text-center sm:px-6">Prioridad</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-600">
              {eventosAuditoria.length > 0 ? (
                eventosAuditoria.map((ev) => (
                  <tr key={ev.id} className="transition-colors hover:bg-slate-50/70">
                    <td className="px-5 py-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-100 bg-slate-50">
                          {getEventIcon(ev.tipo)}
                        </div>
                        <div className="flex flex-col">
                          {ev.linkTo ? (
                            <Link to={ev.linkTo} className="text-xs font-semibold leading-5 text-slate-800 no-underline hover:text-blue-700 focus-visible:rounded-sm">{ev.descripcion}</Link>
                          ) : (
                            <span className="text-xs font-semibold leading-5 text-slate-800">{ev.descripcion}</span>
                          )}
                          <span className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-slate-400">{ev.tipo}</span>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap p-4 font-medium text-slate-600">
                      <div className="flex items-center gap-1.5">
                        <User size={13} className="text-slate-400" />
                        {ev.usuario}
                      </div>
                    </td>
                    <td className="whitespace-nowrap p-4 text-slate-500 tabular-nums">
                      <div className="flex items-center gap-1.5 font-medium">
                        <Clock size={13} className="text-slate-400" />
                        {ev.fecha}
                      </div>
                    </td>
                    <td className="whitespace-nowrap p-4 text-center sm:pr-6">
                      <span className={`inline-block rounded-full border px-2.5 py-1 text-[10px] font-semibold ${ev.badgeColor}`}>
                        {ev.prioridad}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="p-10 text-center">
                    <Activity size={22} className="mx-auto mb-2 text-slate-400" />
                    <p className="m-0 text-sm font-semibold text-slate-700">Sin actividad reciente</p>
                    <p className="mb-0 mt-1 text-xs text-slate-500">Las operaciones registradas aparecerán en esta bitácora.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;