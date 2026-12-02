import { useState, useMemo, useEffect } from 'react';
import { 
  FileText, ShieldCheck, Trash2, Search, Calendar, Layers, 
  Users, Clock, FileSpreadsheet, CheckSquare, LogOut, Briefcase, 
  TrendingUp, Activity, AlertTriangle, Download, Printer, BarChart, 
  PieChart, Database, Zap, Eye, Filter, ChevronRight
} from 'lucide-react';
import { useData } from '../context/DataContext';
import TableEmptyState from '../components/common/TableEmptyState';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import logoEmpresa from '../assets/Logo Transmandu.png';

// ============================================================
// FUNCIÓN AUXILIAR PARA EXTRAER NOMBRE DE OBJETO O STRING
// ============================================================
const extraerNombre = (valor) => {
  if (!valor) return 'N/A';
  if (typeof valor === 'string') return valor;
  if (typeof valor === 'object' && valor !== null) {
    return valor.nombre_completo || valor.name || valor.nombre || 'N/A';
  }
  return String(valor);
};

// ============================================================
// COMPONENTE DE PAGINACIÓN SIMPLE
// ============================================================
const Paginacion = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let end = Math.min(totalPages, start + maxVisible - 1);
    if (end - start < maxVisible - 1) {
      start = Math.max(1, end - maxVisible + 1);
    }
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  };

  return (
    <div className="flex items-center justify-between px-4 py-3 bg-slate-50/80 border-t border-slate-200 rounded-b-xl">
      <div className="text-xs text-slate-500">
        Página {currentPage} de {totalPages}
      </div>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronRight className="rotate-180" size={16} />
        </button>
        {getPageNumbers().map((page) => (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            className={`px-3 py-1 text-xs font-bold rounded-lg transition-colors ${
              page === currentPage
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            {page}
          </button>
        ))}
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
};

const Reportes = () => {
  const { 
    activos = [], cronogramas = [], desincorporaciones = [], asignaciones = [],
    tareas = [], ordenesSalida = [], proveedores = [],
    userPermissions
  } = useData();

  const puedeExportar = userPermissions?.includes('exportar_datos');

  // ============================================================
  // ESTADO PARA EL LOGO EN BASE64
  // ============================================================
  const [logoBase64, setLogoBase64] = useState(null);

  useEffect(() => {
    const cargarLogo = async () => {
      try {
        const response = await fetch(logoEmpresa);
        const blob = await response.blob();
        const reader = new FileReader();
        reader.onloadend = () => {
          setLogoBase64(reader.result);
        };
        reader.readAsDataURL(blob);
      } catch (error) {
        console.warn('No se pudo cargar el logo para los PDFs:', error);
      }
    };
    cargarLogo();
  }, []);

  // ============================================================
  // ESTADO PARA BÚSQUEDA Y FILTROS
  // ============================================================
  const [busqueda, setBusqueda] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('');
  const [mensajeExportacion, setMensajeExportacion] = useState('');

  // ============================================================
  // ESTADO PARA PAGINACIÓN DE AUDITORÍA
  // ============================================================
  const [paginaActual, setPaginaActual] = useState(1);
  const registrosPorPagina = 10;

  // ============================================================
  // KPIs
  // ============================================================
  const totalActivos = activos.length;
  const activosSanos = activos.filter(act => act.estado === 'Operativo' || act.estado === 'Asignado').length;
  const saludActivos = totalActivos > 0 ? ((activosSanos / totalActivos) * 100).toFixed(1) : "100.0";

  // ============================================================
  // BITÁCORA CONSOLIDADA (CORREGIDA)
  // ============================================================
  const registrosAuditoria = useMemo(() => {
    const lista = [];

    activos.forEach(act => {
      lista.push({ 
        id: act.codigo || 'ACT-S/N', 
        equipo: act.nombre || 'Hardware', 
        tipo: 'Alta Inventario', 
        fecha: act.created_at ? new Date(act.created_at).toLocaleDateString('es-ES') : 'Fecha no disponible', 
        detalles: `Categoría: ${extraerNombre(act.categoria)} | Serial: ${act.serial || 'S/N'} | INAC: ${act.inac || 'No Declarado'}` 
      });
    });

    asignaciones.forEach(asig => {
      lista.push({
        id: asig.codigo || `ASG-${asig.id}`,
        equipo: asig.activo || 'Equipo Asignado',
        tipo: 'Asignación',
        fecha: asig.fecha_hora ? new Date(asig.fecha_hora).toLocaleDateString('es-ES') : asig.fecha || 'Fecha no disponible',
        detalles: `Custodio: ${extraerNombre(asig.responsable)} | Dpto: ${extraerNombre(asig.departamento)} | Estado: ${asig.estado_acta || 'Pendiente'}`
      });
    });

    cronogramas.forEach(cron => {
      lista.push({
        id: cron.codigo || `CRO-${cron.id}`,
        equipo: cron.area || 'Área Planificada',
        tipo: 'Mantenimiento',
        fecha: cron.fecha_cierre || cron.fecha || 'Fecha no disponible',
        detalles: `Frecuencia: ${cron.frecuencia || 'Gral'} | Planificación: ${cron.mes || 'Mes no definido'} (${cron.semana || 'S/N'}) | Estado: ${cron.estado || 'Programado'}`
      });
    });

    tareas.forEach(tar => {
      lista.push({
        id: tar.codigo || `TAR-${tar.id}`,
        equipo: tar.descripcion || 'Actividad de Soporte',
        tipo: 'Tarea',
        fecha: tar.fecha_inicio ? new Date(tar.fecha_inicio).toLocaleDateString('es-ES') : 'Fecha no disponible',
        detalles: `Prioridad: ${tar.prioridad || 'Media'} | Responsables: ${tar.responsables || 'Soporte'} | Límite: ${tar.fecha_fin ? new Date(tar.fecha_fin).toLocaleDateString('es-ES') : 'S/F'}`
      });
    });

    ordenesSalida.forEach(ord => {
      lista.push({ 
        id: ord.codigo || `OS-${ord.id}`, 
        equipo: ord.activo || 'Equipo de Salida', 
        tipo: 'Órdenes de Salida', 
        fecha: ord.fecha_salida || 'Fecha no disponible',
        detalles: `Código Ref: ${ord.codigo || 'S/C'} | Destino: ${extraerNombre(ord.destino)} | Solicitante: ${extraerNombre(ord.solicitante)}`
      });
    });

    proveedores.forEach(prov => {
      lista.push({ 
        id: prov.codigo || `PROV-${prov.id}`, 
        equipo: prov.nombre || 'Firma Proveedora', 
        tipo: 'Proveedores C.A.', 
        fecha: prov.created_at ? new Date(prov.created_at).toLocaleDateString('es-ES') : 'Fecha no disponible',
        detalles: `RIF: ${prov.rif || 'S/R'} | Ramo: ${prov.categoria || 'General'} | Contacto: ${prov.contacto || 'N/A'}`
      });
    });

    desincorporaciones.forEach(baja => {
      lista.push({ 
        id: baja.codigo_acta || `BAJ-${baja.id}`, 
        equipo: baja.activo || 'Activo de Baja', 
        tipo: 'Desincorporación', 
        fecha: baja.fecha_baja || 'Fecha no disponible',
        detalles: `Código Ref: ${baja.codigo || 'S/C'} | Informe: ${baja.informe || 'S/I'} | Autoriza: ${extraerNombre(baja.autorizado_por)}`
      });
    });

    return lista.sort((a, b) => String(b.id).localeCompare(String(a.id)));
  }, [activos, asignaciones, cronogramas, tareas, ordenesSalida, proveedores, desincorporaciones]);

  // ============================================================
  // FILTRADO DE REGISTROS
  // ============================================================
  const registrosFiltrados = useMemo(() => {
    return registrosAuditoria.filter(reg => {
      const cumpleBusqueda = reg.equipo.toLowerCase().includes(busqueda.toLowerCase()) || 
                             reg.id.toLowerCase().includes(busqueda.toLowerCase()) ||
                             reg.detalles.toLowerCase().includes(busqueda.toLowerCase());
      const cumpleFiltro = filtroTipo === '' || reg.tipo === filtroTipo;
      return cumpleBusqueda && cumpleFiltro;
    });
  }, [registrosAuditoria, busqueda, filtroTipo]);

  // ============================================================
  // PAGINACIÓN DE AUDITORÍA
  // ============================================================
  const totalPaginas = Math.ceil(registrosFiltrados.length / registrosPorPagina);
  const indiceInicio = (paginaActual - 1) * registrosPorPagina;
  const indiceFin = Math.min(indiceInicio + registrosPorPagina, registrosFiltrados.length);
  const registrosPaginados = registrosFiltrados.slice(indiceInicio, indiceFin);

  // Resetear página cuando cambian los filtros
  useEffect(() => {
    setPaginaActual(1);
  }, [busqueda, filtroTipo]);

  // ============================================================
  // EXPORTACIONES (CORREGIDAS CON LOGO)
  // ============================================================
  const exportarExcelApartado = (titulo, dataset, mapeoColumnas) => {
    if (!dataset || dataset.length === 0) {
      setMensajeExportacion(`No hay registros en "${titulo}" para exportar.`);
      return;
    }
    setMensajeExportacion('');
    const dataAcondicionada = dataset.map(mapeoColumnas);
    const hoja = XLSX.utils.json_to_sheet(dataAcondicionada);
    const libro = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(libro, hoja, titulo.substring(0, 31));
    XLSX.writeFile(libro, `Reporte_${titulo.replace(/\s+/g, '_')}_Transmandu.xlsx`);
  };

  const exportarPDFApartado = (titulo, cabeceras, filas, mapeoExtra = null) => {
    if (!filas || filas.length === 0) {
      setMensajeExportacion(`No hay registros en "${titulo}" para generar el PDF.`);
      return;
    }
    setMensajeExportacion('');

    const doc = new jsPDF({ orientation: 'landscape' });
    const pageWidth = doc.internal.pageSize.getWidth();

    // LOGO
    if (logoBase64) {
      try {
        doc.addImage(logoBase64, 'PNG', 14, 6, 45, 12);
      } catch (e) {
        console.warn('Error al agregar logo al PDF:', e);
      }
    }

    // Título
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text("TRANSMANDU, C.A. - CONTROL DE INFRAESTRUCTURA I.T.", 14, 22);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`REPORTE MAESTRO: ${titulo.toUpperCase()}`, 14, 28);
    doc.text(`Fecha de Extracción: ${new Date().toLocaleDateString()} | Auditor Responsable: Ing. Jesús Abraham`, 14, 34);

    // Tabla
    autoTable(doc, {
      startY: 40,
      head: [cabeceras],
      body: filas,
      theme: 'striped',
      headStyles: { fillColor: [15, 23, 42], fontStyle: 'bold' },
      styles: { fontSize: 8.5 },
      margin: { left: 14, right: 14 },
    });

    doc.save(`PDF_${titulo.replace(/\s+/g, '_')}_Transmandu.pdf`);
  };

  // ============================================================
  // RENDERIZADO
  // ============================================================
  return (
    <div className="space-y-6 text-left">
      <header className="page-header">
        <h1 className="page-header-title">Reportes</h1>
      </header>

      {/* KPIs */}
      <div className="operation-stats-grid">
        <article className="operation-stat-card">
          <div className="min-w-0">
            <span className="operation-stat-label flex items-center gap-1"><Database size={12} aria-hidden="true" /> Activos registrados</span>
            <p className="operation-stat-value mt-1">{totalActivos}</p>
          </div>
          <div className="operation-stat-icon bg-blue-50 text-blue-700"><Layers size={22} aria-hidden="true" /></div>
        </article>
        <article className="operation-stat-card">
          <div className="min-w-0">
            <span className="operation-stat-label flex items-center gap-1"><Activity size={12} aria-hidden="true" /> Disponibilidad</span>
            <p className="operation-stat-value mt-1">{saludActivos}%</p>
          </div>
          <div className="operation-stat-icon bg-blue-50 text-blue-700"><ShieldCheck size={22} aria-hidden="true" /></div>
        </article>
        <article className="operation-stat-card">
          <div className="min-w-0">
            <span className="operation-stat-label flex items-center gap-1"><Trash2 size={12} aria-hidden="true" /> Bajas</span>
            <p className="operation-stat-value mt-1">{desincorporaciones.length}</p>
          </div>
          <div className="operation-stat-icon bg-blue-50 text-blue-700"><Trash2 size={22} aria-hidden="true" /></div>
        </article>
      </div>

      {/* CENTRO DE DESCARGAS */}
      <div className="space-y-6">
        <h2 className="m-0 flex items-center gap-2 text-sm font-semibold text-slate-800">
          <Download size={16} className="text-blue-700" aria-hidden="true" /> Descargas
        </h2>

        {mensajeExportacion && (
          <p role="status" className="m-0 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            {mensajeExportacion}
          </p>
        )}

        <div className="report-download-grid grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* 1. ACTIVOS I.T. */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col transition-all hover:shadow-lg hover:-translate-y-0.5 group">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-blue-50 rounded-xl text-blue-600 group-hover:bg-blue-100 transition-colors"><Layers size={18} /></div>
              <div><h4 className="text-sm font-bold text-slate-800">Activos I.T.</h4><p className="text-[10px] text-slate-400 font-medium">{activos.length} registros</p></div>
            </div>
            <div className="flex gap-2 mt-auto">
              {puedeExportar && (
                <button onClick={() => exportarExcelApartado('Activos Tecnológicos', activos, a => ({ 'CÓDIGO': a.codigo, 'NOMBRE': a.nombre, 'CATEGORÍA': extraerNombre(a.categoria), 'SERIAL': a.serial, 'ESTADO': extraerNombre(a.estado), 'INAC': a.inac }))} className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 rounded-xl text-[11px] font-bold transition-all">
                  <FileSpreadsheet size={13} /> Excel
                </button>
              )}
              {puedeExportar && (
                <button onClick={() => exportarPDFApartado('Activos Tecnológicos', ['Código','Nombre','Categoría','Serial','Estado','INAC'], activos.map(a => [a.codigo, a.nombre, extraerNombre(a.categoria), a.serial, extraerNombre(a.estado), a.inac]))} className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-slate-50 hover:bg-slate-800 text-slate-700 hover:text-white rounded-xl text-[11px] font-bold transition-all">
                  <FileText size={13} /> PDF
                </button>
              )}
            </div>
          </div>

          {/* 2. ASIGNACIONES */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col transition-all hover:shadow-lg hover:-translate-y-0.5 group">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-purple-50 rounded-xl text-purple-600 group-hover:bg-purple-100 transition-colors"><Users size={18} /></div>
              <div><h4 className="text-sm font-bold text-slate-800">Asignaciones</h4><p className="text-[10px] text-slate-400 font-medium">{asignaciones.length} registros</p></div>
            </div>
            <div className="flex gap-2 mt-auto">
              {puedeExportar && (
                <button onClick={() => exportarExcelApartado('Asignaciones', asignaciones, as => ({ 'CÓDIGO': as.codigo, 'CUSTODIO': extraerNombre(as.responsable), 'DEPARTAMENTO': extraerNombre(as.departamento), 'FECHA': as.fecha_hora ? new Date(as.fecha_hora).toLocaleDateString('es-ES') : as.fecha, 'ESTADO': as.estado_acta }))} className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 rounded-xl text-[11px] font-bold transition-all">
                  <FileSpreadsheet size={13} /> Excel
                </button>
              )}
              {puedeExportar && (
                <button onClick={() => exportarPDFApartado('Asignaciones de Personal', ['Código','Custodio','Departamento','Fecha','Estado'], asignaciones.map(as => [as.codigo, extraerNombre(as.responsable), extraerNombre(as.departamento), as.fecha_hora ? new Date(as.fecha_hora).toLocaleDateString('es-ES') : as.fecha, as.estado_acta]))} className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-slate-50 hover:bg-slate-800 text-slate-700 hover:text-white rounded-xl text-[11px] font-bold transition-all">
                  <FileText size={13} /> PDF
                </button>
              )}
            </div>
          </div>

          {/* 3. CRONOGRAMAS */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col transition-all hover:shadow-lg hover:-translate-y-0.5 group">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-amber-50 rounded-xl text-amber-600 group-hover:bg-amber-100 transition-colors"><Clock size={18} /></div>
              <div><h4 className="text-sm font-bold text-slate-800">Cronogramas</h4><p className="text-[10px] text-slate-400 font-medium">{cronogramas.length} registros</p></div>
            </div>
            <div className="flex gap-2 mt-auto">
              {puedeExportar && (
                <button onClick={() => exportarExcelApartado('Cronogramas Mantenimiento', cronogramas, c => ({ 'CÓDIGO': c.codigo, 'ÁREA': c.area, 'FRECUENCIA': c.frecuencia, 'FECHA': c.fecha, 'ESTADO': c.estado }))} className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 rounded-xl text-[11px] font-bold transition-all">
                  <FileSpreadsheet size={13} /> Excel
                </button>
              )}
              {puedeExportar && (
                <button onClick={() => exportarPDFApartado('Cronogramas de Mantenimiento', ['Código','Área','Frecuencia','Fecha','Estado'], cronogramas.map(c => [c.codigo, c.area, c.frecuencia, c.fecha, c.estado]))} className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-slate-50 hover:bg-slate-800 text-slate-700 hover:text-white rounded-xl text-[11px] font-bold transition-all">
                  <FileText size={13} /> PDF
                </button>
              )}
            </div>
          </div>

          {/* 4. TAREAS */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col transition-all hover:shadow-lg hover:-translate-y-0.5 group">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-indigo-50 rounded-xl text-indigo-600 group-hover:bg-indigo-100 transition-colors"><CheckSquare size={18} /></div>
              <div><h4 className="text-sm font-bold text-slate-800">Tareas I.T.</h4><p className="text-[10px] text-slate-400 font-medium">{tareas.length} registros</p></div>
            </div>
            <div className="flex gap-2 mt-auto">
              {puedeExportar && (
                <button onClick={() => exportarExcelApartado('Tareas del Sistema', tareas, t => ({ 'CÓDIGO': t.codigo, 'DESCRIPCIÓN': t.descripcion, 'PROYECTO': t.proyecto, 'FECHA INICIO': t.fecha_inicio ? new Date(t.fecha_inicio).toLocaleDateString('es-ES') : '', 'PRIORIDAD': t.prioridad }))} className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 rounded-xl text-[11px] font-bold transition-all">
                  <FileSpreadsheet size={13} /> Excel
                </button>
              )}
              {puedeExportar && (
                <button onClick={() => exportarPDFApartado('Tareas y Soporte Técnico', ['Código','Descripción','Proyecto','Fecha Inicio','Prioridad'], tareas.map(t => [t.codigo, t.descripcion, t.proyecto, t.fecha_inicio ? new Date(t.fecha_inicio).toLocaleDateString('es-ES') : '', t.prioridad]))} className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-slate-50 hover:bg-slate-800 text-slate-700 hover:text-white rounded-xl text-[11px] font-bold transition-all">
                  <FileText size={13} /> PDF
                </button>
              )}
            </div>
          </div>

          {/* 5. ÓRDENES DE SALIDA */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col transition-all hover:shadow-lg hover:-translate-y-0.5 group">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-orange-50 rounded-xl text-orange-600 group-hover:bg-orange-100 transition-colors"><LogOut size={18} /></div>
              <div><h4 className="text-sm font-bold text-slate-800">Órdenes Salida</h4><p className="text-[10px] text-slate-400 font-medium">{ordenesSalida.length} pases</p></div>
            </div>
            <div className="flex gap-2 mt-auto">
              {puedeExportar && (
                <button onClick={() => exportarExcelApartado('Ordenes de Salida', ordenesSalida, os => ({ 'NRO ORDEN': os.codigo, 'MOTIVO': os.motivo, 'DESTINO': extraerNombre(os.destino), 'SOLICITANTE': extraerNombre(os.solicitante), 'FECHA SALIDA': os.fecha_salida, 'ESTADO': os.estado }))} className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 rounded-xl text-[11px] font-bold transition-all">
                  <FileSpreadsheet size={13} /> Excel
                </button>
              )}
              {puedeExportar && (
                <button onClick={() => exportarPDFApartado('Ordenes de Salida', ['Nro Orden','Motivo','Destino','Solicitante','Fecha Salida','Estado'], ordenesSalida.map(os => [os.codigo, os.motivo, extraerNombre(os.destino), extraerNombre(os.solicitante), os.fecha_salida, os.estado]))} className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-slate-50 hover:bg-slate-800 text-slate-700 hover:text-white rounded-xl text-[11px] font-bold transition-all">
                  <FileText size={13} /> PDF
                </button>
              )}
            </div>
          </div>

          {/* 6. DESINCORPORACIONES */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col transition-all hover:shadow-lg hover:-translate-y-0.5 group">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-rose-50 rounded-xl text-rose-600 group-hover:bg-rose-100 transition-colors"><Trash2 size={18} /></div>
              <div><h4 className="text-sm font-bold text-slate-800">Desincorporación</h4><p className="text-[10px] text-slate-400 font-medium">{desincorporaciones.length} bajas</p></div>
            </div>
            <div className="flex gap-2 mt-auto">
              {puedeExportar && (
                <button onClick={() => exportarExcelApartado('Desincorporaciones', desincorporaciones, d => ({ 'NRO ACTA': d.codigo_acta, 'ACTIVO': d.activo, 'MOTIVO': d.motivo, 'FECHA BAJA': d.fecha_baja, 'AUTORIZADO': extraerNombre(d.autorizado_por) }))} className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 rounded-xl text-[11px] font-bold transition-all">
                  <FileSpreadsheet size={13} /> Excel
                </button>
              )}
              {puedeExportar && (
                <button onClick={() => exportarPDFApartado('Desincorporaciones de hardware', ['Nro Acta','Activo','Motivo','Fecha Baja','Autorizado'], desincorporaciones.map(d => [d.codigo_acta, d.activo, d.motivo, d.fecha_baja, extraerNombre(d.autorizado_por)]))} className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-slate-50 hover:bg-slate-800 text-slate-700 hover:text-white rounded-xl text-[11px] font-bold transition-all">
                  <FileText size={13} /> PDF
                </button>
              )}
            </div>
          </div>

          {/* 7. PROVEEDORES */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 flex flex-col transition-all hover:shadow-lg hover:-translate-y-0.5 group">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-teal-50 rounded-xl text-teal-600 group-hover:bg-teal-100 transition-colors"><Briefcase size={18} /></div>
              <div><h4 className="text-sm font-bold text-slate-800">Proveedores C.A.</h4><p className="text-[10px] text-slate-400 font-medium">{proveedores.length} empresas registradas</p></div>
            </div>
            <div className="flex gap-2">
              {puedeExportar && (
                <button onClick={() => exportarExcelApartado('Proveedores Registrados', proveedores, p => ({ 'CÓDIGO': p.codigo, 'NOMBRE': p.nombre, 'RIF': p.rif, 'CATEGORÍA': p.categoria, 'CONTACTO': p.contacto, 'TELÉFONO': p.telefono, 'CORREO': p.correo, 'ESTADO': p.estado }))} className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 rounded-xl text-[11px] font-bold transition-all">
                  <FileSpreadsheet size={13} /> Excel
                </button>
              )}
              {puedeExportar && (
                <button onClick={() => exportarPDFApartado('Cartera de Proveedores Juridicos', ['Código','Razón Social','RIF','Categoría','Contacto','Teléfono','Correo','Estado'], proveedores.map(p => [p.codigo, p.nombre, p.rif, p.categoria, p.contacto, p.telefono, p.correo, p.estado]))} className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-slate-50 hover:bg-slate-800 text-slate-700 hover:text-white rounded-xl text-[11px] font-bold transition-all">
                  <FileText size={13} /> PDF
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <section aria-label="Auditoría" className="space-y-4">
        <div>
          <h2 className="m-0 flex items-center gap-2 text-sm font-semibold text-slate-800">
            <Activity size={16} className="text-blue-700" aria-hidden="true" /> Auditoría
          </h2>
          <p className="mb-0 mt-1 text-xs text-slate-500">Registros de actividad del sistema.</p>
        </div>

        <div aria-label="Filtros de auditoría" className="operation-filter-panel flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
            <Search aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="search"
              aria-label="Buscar en la auditoría"
              placeholder="Buscar registros"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
            />
          </div>
          <label htmlFor="auditoria-tipo" className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Filter size={14} aria-hidden="true" /> Tipo
          </label>
          <select
            id="auditoria-tipo"
            value={filtroTipo}
            onChange={(e) => setFiltroTipo(e.target.value)}
            className="min-h-10 w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 sm:w-auto"
          >
            <option value="">Todos</option>
            <option value="Alta Inventario">Activos</option>
            <option value="Asignación">Asignaciones</option>
            <option value="Mantenimiento">Cronogramas</option>
            <option value="Tarea">Tareas</option>
            <option value="Órdenes de Salida">Órdenes</option>
            <option value="Proveedores C.A.">Proveedores</option>
            <option value="Desincorporación">Desincorporaciones</option>
          </select>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[48rem]">
              <thead className="bg-slate-50">
                <tr className="text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                  <th className="p-3 pl-5 text-left">Código Log</th>
                  <th className="p-3 text-left">Activo</th>
                  <th className="p-3 text-left">Evento</th>
                  <th className="p-3 text-left">Detalles</th>
                  <th className="p-3 text-center w-28">Fecha</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {registrosPaginados.length > 0 ? (
                  registrosPaginados.map((reg, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/80 transition-colors group">
                      <td className="p-3 pl-5 text-xs font-mono font-bold text-slate-600">{reg.id}</td>
                      <td className="p-3 text-xs font-semibold text-slate-700">{reg.equipo}</td>
                      <td className="p-3 text-xs"><span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold">{reg.tipo}</span></td>
                      <td className="p-3 text-xs text-slate-500 max-w-md truncate">{reg.detalles}</td>
                      <td className="p-3 text-xs text-center text-slate-500 whitespace-nowrap">{reg.fecha}</td>
                    </tr>
                  ))
                ) : (
                  <TableEmptyState
                    colSpan="5"
                    emptyMessage="No hay registros que coincidan con los filtros."
                    className="p-8 text-center text-sm text-slate-400"
                  />
                )}
              </tbody>
            </table>
          </div>

          <Paginacion
            currentPage={paginaActual}
            totalPages={totalPaginas}
            onPageChange={setPaginaActual}
          />

          <div className="border-t border-slate-200 bg-slate-50/70 p-3 text-right text-xs text-slate-500">
            Mostrando {registrosPaginados.length} de {registrosFiltrados.length} registros
          </div>
        </div>
      </section>
    </div>
  );
};

export default Reportes;