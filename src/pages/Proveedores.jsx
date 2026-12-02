// src/pages/Proveedores.jsx
import { useState } from 'react';
import { Plus, Building2, Phone, Mail, Search, Filter, Edit2, Trash2, AlertCircle } from 'lucide-react';
import ModalProveedor from '../components/modals/ModalProveedor';
import { useData } from '../context/DataContext';
import LoadingState from '../components/common/LoadingState';
import ConfirmDialog from '../components/common/ConfirmDialog';

const Proveedores = () => {
  const { 
    proveedores, 
    actualizarProveedor, 
    eliminarProveedor,
    userPermissions,
    cargaInicialCompleta,
  } = useData();

  // VERIFICAR PERMISOS
  const puedeCrear = userPermissions.includes('crear_proveedores');
  const puedeEditar = userPermissions.includes('editar_proveedores');
  const puedeEliminar = userPermissions.includes('eliminar_proveedores');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [proveedorAEditar, setProveedorAEditar] = useState(null);
  const [proveedorAEliminar, setProveedorAEliminar] = useState(null);
  const [eliminandoProveedor, setEliminandoProveedor] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('');
  const [mensaje, setMensaje] = useState(null);

  const dataProveedores = Array.isArray(proveedores) ? proveedores : [];

  const toggleEstadoProveedor = async (proveedor) => {
    if (!actualizarProveedor) return;
    const nuevoEstado = proveedor.estado === "Activo" ? "Inactivo" : "Activo";
    try {
      await actualizarProveedor(proveedor.codigo, { ...proveedor, estado: nuevoEstado });
    } catch (error) {
      console.error('Error actualizando estado:', error);
      setMensaje({ tipo: 'error', texto: error.response?.data?.message || 'No se pudo actualizar el estado del proveedor.' });
    }
  };

  const handleEliminar = async () => {
    if (!proveedorAEliminar) return;
    setEliminandoProveedor(true);
    try {
      await eliminarProveedor(proveedorAEliminar.codigo);
      setMensaje({ tipo: 'success', texto: 'Proveedor eliminado.' });
    } catch (error) {
      console.error('Error eliminando proveedor:', error);
      setMensaje({ tipo: 'error', texto: error.response?.data?.message || 'No se pudo eliminar el proveedor.' });
    } finally {
      setProveedorAEliminar(null);
      setEliminandoProveedor(false);
    }
  };

  const especialidadesDisponibles = Array.from(new Set(dataProveedores.map(p => p.categoria).filter(Boolean)));

  const proveedoresFiltrados = dataProveedores.filter(prov => {
    const cumpleBusqueda = 
      (prov.nombre?.toLowerCase() || '').includes(busqueda.toLowerCase()) ||
      (prov.rif?.toLowerCase() || '').includes(busqueda.toLowerCase()) ||
      (prov.categoria?.toLowerCase() || '').includes(busqueda.toLowerCase()) ||
      (prov.tipo?.toLowerCase() || '').includes(busqueda.toLowerCase()) ||
      (prov.contacto?.toLowerCase() || '').includes(busqueda.toLowerCase()) ||
      (prov.correo?.toLowerCase() || '').includes(busqueda.toLowerCase());
    const cumpleCategoria = categoriaSeleccionada === '' || prov.categoria === categoriaSeleccionada;
    return cumpleBusqueda && cumpleCategoria;
  });

  const abrirEditar = (proveedor) => {
    setProveedorAEditar(proveedor);
    setIsModalOpen(true);
  };

  const cerrarModal = () => {
    setIsModalOpen(false);
    setProveedorAEditar(null);
  };

  const getTipoBadge = (tipo) => {
    const colores = {
      'Venezolano': 'bg-blue-50 text-blue-700 border-blue-200',
      'Extranjero': 'bg-purple-50 text-purple-700 border-purple-200',
      'Jurídico': 'bg-emerald-50 text-emerald-700 border-emerald-200',
      'Gobierno': 'bg-amber-50 text-amber-700 border-amber-200',
    };
    return colores[tipo] || 'bg-slate-50 text-slate-700 border-slate-200';
  };

  return (
    <div className="space-y-6 text-left">
      <header className="page-header">
        <h1 className="page-header-title">Proveedores</h1>
        <div className="page-header-actions">
          {puedeCrear && (
            <button type="button" onClick={() => setIsModalOpen(true)} className="page-action-button border border-blue-700 bg-blue-700 text-white shadow-sm transition-colors hover:border-blue-800 hover:bg-blue-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
              <Plus size={16} /> Nuevo proveedor
            </button>
          )}
        </div>
      </header>

      {mensaje && (
        <div
          role={mensaje.tipo === 'error' ? 'alert' : 'status'}
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            mensaje.tipo === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-700'
              : 'border-emerald-200 bg-emerald-50 text-emerald-700'
          }`}
        >
          <AlertCircle size={16} aria-hidden="true" />
          <span>{mensaje.texto}</span>
        </div>
      )}

      {/* Filtros */}
      <section aria-label="Filtros de proveedores" className="operation-filter-panel flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
          <Search aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="search"
            aria-label="Buscar proveedores"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre, RIF o contacto"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
          />
        </div>
        <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
          <label htmlFor="proveedor-especialidad" className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Filter size={14} aria-hidden="true" /> Especialidad
          </label>
          <select
            id="proveedor-especialidad"
            value={categoriaSeleccionada}
            onChange={(e) => setCategoriaSeleccionada(e.target.value)}
            className="min-h-10 w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 sm:w-auto"
          >
            <option value="">Todas</option>
            {especialidadesDisponibles.map(esp => <option key={esp} value={esp}>{esp}</option>)}
          </select>
        </div>
      </section>

      {/* Grid de tarjetas */}
      {proveedoresFiltrados.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {proveedoresFiltrados.map((prov) => {
            const isInactive = prov.estado === "Inactivo";
            return (
              <article key={prov.codigo} className={`relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition-shadow hover:shadow-md ${isInactive ? 'bg-slate-50/70' : ''}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className={`flex shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 p-2.5 text-blue-700 ${isInactive ? 'opacity-70' : ''}`}>
                      <Building2 size={20} />
                    </div>
                    <div className="min-w-0">
                      <h2 className={`m-0 truncate text-sm font-semibold ${isInactive ? 'text-slate-500' : 'text-slate-800'}`}>{prov.nombre}</h2>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <span className="inline-block rounded-md border border-blue-100 bg-blue-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-blue-800">{prov.rif}</span>
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getTipoBadge(prov.tipo)}`}>
                          {prov.tipo || 'Sin clasificar'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    {puedeEditar && (
                      <button
                        type="button"
                        onClick={() => abrirEditar(prov)}
                        aria-label={`Editar proveedor ${prov.nombre}`}
                        className="page-action-button page-action-icon-button border border-slate-200 bg-white text-slate-500 shadow-sm transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                      >
                        <Edit2 size={16} />
                      </button>
                    )}
                    {puedeEliminar && (
                      <button
                        type="button"
                        onClick={() => setProveedorAEliminar(prov)}
                        aria-label={`Eliminar proveedor ${prov.nombre}`}
                        className="page-action-button page-action-icon-button border border-slate-200 bg-white text-slate-500 shadow-sm transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                    {puedeEditar && (
                      <button
                        type="button"
                        onClick={() => toggleEstadoProveedor(prov)}
                        aria-label={`Cambiar estado de ${prov.nombre}`}
                        aria-pressed={prov.estado === 'Activo'}
                        className={`min-h-10 rounded-full border px-3 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${prov.estado === 'Activo' ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100' : 'border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                      >
                        {prov.estado || 'Activo'}
                      </button>
                    )}
                  </div>
                </div>

                <div className="my-4 space-y-2 border-y border-slate-100 py-4 text-sm">
                  <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
                    <span className="text-xs font-medium text-slate-500">Especialidad</span>
                    <span className="text-right text-xs font-semibold text-slate-700">{prov.categoria || '—'}</span>
                  </div>
                  <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
                    <span className="text-xs font-medium text-slate-500">Contacto</span>
                    <span className="text-right text-xs font-semibold text-slate-700">{prov.contacto || '—'}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 text-xs font-medium text-slate-600 sm:grid-cols-2">
                  <div className="flex min-w-0 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                    <Phone size={14} className="shrink-0 text-slate-400" aria-hidden="true" />
                    <span className="truncate">{prov.telefono || '—'}</span>
                  </div>
                  <div className="flex min-w-0 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                    <Mail size={14} className="shrink-0 text-slate-400" aria-hidden="true" />
                    <span className="truncate">{prov.correo || '—'}</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : !cargaInicialCompleta ? (
        <LoadingState label="Cargando proveedores..." className="min-h-[12rem] rounded-2xl border border-slate-200 bg-white" />
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-500 shadow-sm">
          No hay proveedores que coincidan con los filtros.
        </div>
      )}

      <ModalProveedor isOpen={isModalOpen} onClose={cerrarModal} proveedorAEditar={proveedorAEditar} />
      <ConfirmDialog
        isOpen={Boolean(proveedorAEliminar)}
        title="Eliminar proveedor"
        message={`¿Eliminar a ${proveedorAEliminar?.nombre}? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        isPending={eliminandoProveedor}
        onCancel={() => setProveedorAEliminar(null)}
        onConfirm={handleEliminar}
      />
    </div>
  );
};

export default Proveedores;