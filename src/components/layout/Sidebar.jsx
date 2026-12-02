// src/components/layout/Sidebar.jsx
import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, Laptop, UserCheck, Calendar, CheckSquare, 
  FolderOutput, Trash2, Users, BarChart3, Settings, LogOut, X,
  Package, Shield, Key, ChevronDown, ChevronRight,
  Tag, Building2, Activity, MapPin, Globe, HardDrive, Server
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import logoActivum from '../../assets/logo-mark.png';
import logoTransmandu from '../../assets/Logo Transmandu.png';

const Sidebar = ({ isOpen, onClose }) => {
  const { cerrarSesion, userPermissions, permissionsLoaded } = useData();
  const isAdmin = userPermissions.includes('*');

  // Estado para controlar la expansión del submenú de Usuarios
  const [usuariosExpanded, setUsuariosExpanded] = useState(false);
  // Estado para controlar la expansión del submenú de Configuración
  const [configuracionExpanded, setConfiguracionExpanded] = useState(false);

  // MAPA DE PERMISOS POR ÍTEM
  const menuPermissionMap = {
    dashboard: ['ver_dashboard'],
    activos: ['ver_activos'],
    inventario: ['ver_inventario'],
    asignaciones: ['ver_asignaciones'],
    bajas: ['ver_desincorporaciones'],
    salidas: ['ver_ordenes_salida'],
    cronogramas: ['ver_cronogramas'],
    tareas: ['ver_tareas'],
    proveedores: ['ver_proveedores'],
    reportes: ['ver_reportes'],
    configuracion: ['ver_configuracion'],
    usuarios: ['ver_usuarios', 'gestionar_roles'],
    admin_usuarios: ['ver_usuarios'],
    admin_roles: ['gestionar_roles'],
    config_general: ['ver_configuracion'],
    config_categorias: ['ver_catalogos'],
    config_marcas: ['ver_catalogos'],
    config_modelos: ['ver_catalogos'],
    config_departamentos: ['ver_catalogos'],
    config_personal: ['ver_catalogos'],
    config_ubicaciones: ['ver_catalogos'],
    config_plataformas: ['ver_catalogos'],
    config_destinos: ['ver_catalogos'],
    config_licencias: ['ver_catalogos'],
    config_dominios: ['ver_catalogos'],
    config_interfaces: ['ver_catalogos'],
    config_discos: ['ver_catalogos'],
    config_raid: ['ver_catalogos'],
    config_estados: ['ver_catalogos'],
  };

  // FUNCIÓN PARA VERIFICAR PERMISOS (solo si no es admin)
  const tienePermiso = (permisosNecesarios) => {
    if (isAdmin) return true;
    if (!permissionsLoaded) return false;
    if (!permisosNecesarios || permisosNecesarios.length === 0) return true;
    return permisosNecesarios.some(p => userPermissions.includes(p));
  };

  // Definición de secciones con títulos y elementos
  const secciones = [
    {
      titulo: null,
      items: [
        { id: 'dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} />, text: 'Dashboard' }
      ]
    },
    {
      titulo: 'Operaciones',
      items: [
        { id: 'activos', path: '/activos', icon: <Laptop size={20} />, text: 'Activos' },
        { id: 'inventario', path: '/inventario', icon: <Package size={20} />, text: 'Inventario' },
        { id: 'asignaciones', path: '/asignaciones', icon: <UserCheck size={20} />, text: 'Asignaciones' },
        { id: 'bajas', path: '/desincorporaciones', icon: <Trash2 size={20} />, text: 'Desincorporación' },
        { id: 'salidas', path: '/salidas', icon: <FolderOutput size={20} />, text: 'Órdenes de Salida' },
      ]
    },
    {
      titulo: 'Planificación',
      items: [
        { id: 'cronogramas', path: '/cronogramas', icon: <Calendar size={20} />, text: 'Cronogramas' },
        { id: 'tareas', path: '/tareas', icon: <CheckSquare size={20} />, text: 'Tareas' },
      ]
    },
    {
      titulo: 'Gestión',
      items: [
        { id: 'proveedores', path: '/proveedores', icon: <Users size={20} />, text: 'Proveedores C.A.' },
        { id: 'reportes', path: '/reportes', icon: <BarChart3 size={20} />, text: 'Reportes e Informes' },
      ]
    },
    {
      titulo: 'Sistema',
      items: [
        { 
          id: 'usuarios', 
          icon: <Users size={20} />, 
          text: 'Usuarios y Permisos',
          subItems: [
            { id: 'admin_usuarios', path: '/admin/usuarios', icon: <Users size={20} />, text: 'Administrar Usuarios' },
            { id: 'admin_roles', path: '/admin/roles', icon: <Shield size={20} />, text: 'Administrar Roles' },
          ]
        },
        { 
          id: 'configuracion', 
          icon: <Settings size={20} />, 
          text: 'Configuración',
          subItems: [
            { id: 'config_general', path: '/configuracion', icon: <Settings size={20} />, text: 'Parámetros Generales' },
            { id: 'config_categorias', path: '/admin/categorias', icon: <Tag size={20} />, text: 'Categorías' },
            { id: 'config_marcas', path: '/admin/marcas', icon: <Tag size={20} />, text: 'Marcas' },
            { id: 'config_modelos', path: '/admin/modelos', icon: <Tag size={20} />, text: 'Modelos' },
            { id: 'config_departamentos', path: '/admin/departamentos', icon: <Building2 size={20} />, text: 'Departamentos' },
            { id: 'config_personal', path: '/admin/personal', icon: <Users size={20} />, text: 'Personal' },
            { id: 'config_ubicaciones', path: '/admin/ubicaciones', icon: <MapPin size={20} />, text: 'Ubicaciones' },
            { id: 'config_plataformas', path: '/admin/plataformas-test', icon: <Activity size={20} />, text: 'Plataformas Test' },
            { id: 'config_destinos', path: '/admin/destinos', icon: <MapPin size={20} />, text: 'Destinos' },
            { id: 'config_licencias', path: '/admin/licencias', icon: <Key size={20} />, text: 'Licencias' },
            { id: 'config_dominios', path: '/admin/dominios', icon: <Globe size={20} />, text: 'Dominios' },
            { id: 'config_interfaces', path: '/admin/interfaces', icon: <Activity size={20} />, text: 'Interfaces' },
            { id: 'config_discos', path: '/admin/discos', icon: <HardDrive size={20} />, text: 'Discos' },
            { id: 'config_raid', path: '/admin/config-raid', icon: <Server size={20} />, text: 'Configuraciones RAID' },
            { id: 'config_estados', path: '/admin/estados', icon: <Tag size={20} />, text: 'Estados' },
          ]
        },
      ]
    }
  ];

  const seccionesFiltradas = secciones
    .map(seccion => {
      const itemsFiltrados = seccion.items.filter(item => {
        // Si es admin, mostrar todo sin filtrar
        if (isAdmin) return true;

        // Si no es admin, filtrar por permisos
        if (item.subItems) {
          const subItemsVisibles = item.subItems.filter(sub => 
            tienePermiso(menuPermissionMap[sub.id])
          );
          item.subItems = subItemsVisibles;
          return subItemsVisibles.length > 0;
        }

        const permisos = menuPermissionMap[item.id];
        return tienePermiso(permisos);
      });

      return { ...seccion, items: itemsFiltrados };
    })
    .filter(seccion => seccion.items.length > 0 || seccion.titulo === null);

  // Función para manejar el clic en el elemento "Usuarios y Permisos"
  const handleUsuariosClick = (e) => {
    e.preventDefault();
    setUsuariosExpanded(!usuariosExpanded);
  };

  // Función para manejar el clic en el elemento "Configuración"
  const handleConfiguracionClick = (e) => {
    e.preventDefault();
    setConfiguracionExpanded(!configuracionExpanded);
  };

  const navLinkClass = ({ isActive }) => `app-nav-link${isActive ? ' is-active' : ''}`;

  // Función para renderizar un elemento del menú (puede ser padre o hijo)
  const renderMenuItem = (item) => {
    // Si es el elemento "Usuarios y Permisos" (tiene subItems)
    if (item.id === 'usuarios' && item.subItems) {
      // Solo mostrar si el usuario es admin (o si tiene permisos, pero el filtro ya lo hizo)
      return (
        <div key={item.id} className="mb-1">
          <button
            type="button"
            aria-expanded={usuariosExpanded}
            onClick={handleUsuariosClick}
            className={`app-nav-link w-full justify-between ${usuariosExpanded ? 'is-expanded' : ''}`}
          >
            <div className="flex items-center gap-3">
              {item.icon}
              <span>{item.text}</span>
            </div>
            {usuariosExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>
          {usuariosExpanded && (
            <div className="ml-7 mt-1 space-y-1">
              {item.subItems.map(sub => (
                <NavLink
                  key={sub.id}
                  to={sub.path}
                  onClick={() => { if (window.innerWidth < 1024) onClose(); }}
                  className={navLinkClass}
                >
                  {sub.icon}
                  <span>{sub.text}</span>
                </NavLink>
              ))}
            </div>
          )}
        </div>
      );
    }

    // Elemento Configuración con subItems
    if (item.id === 'configuracion' && item.subItems) {
      return (
        <div key={item.id} className="mb-1">
          <button
            type="button"
            aria-expanded={configuracionExpanded}
            onClick={handleConfiguracionClick}
            className={`app-nav-link w-full justify-between ${configuracionExpanded ? 'is-expanded' : ''}`}
          >
            <div className="flex items-center gap-3">
              {item.icon}
              <span>{item.text}</span>
            </div>
            {configuracionExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>
          {configuracionExpanded && (
            <div className="ml-7 mt-1 space-y-1">
              {item.subItems.map(sub => (
                <NavLink
                  key={sub.id}
                  to={sub.path}
                  onClick={() => { if (window.innerWidth < 1024) onClose(); }}
                  className={navLinkClass}
                >
                  {sub.icon}
                  <span>{sub.text}</span>
                </NavLink>
              ))}
            </div>
          )}
        </div>
      );
    }

    // Elemento normal (sin subItems)
    return (
      <NavLink
        key={item.id}
        to={item.path}
        onClick={() => { if (window.innerWidth < 1024) onClose(); }}
        className={navLinkClass}
      >
        {item.icon}
        <span>{item.text}</span>
      </NavLink>
    );
  };

  return (
    <aside
      aria-label="Navegación principal"
      className={`app-sidebar fixed bottom-0 left-0 top-0 z-50 flex h-full w-64 flex-col border-0 border-r border-solid border-slate-800 text-slate-400 transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
    >
      <div className="app-sidebar-brand flex items-center justify-between gap-3 border-b border-slate-800 px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="app-brand-mark flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
            <img src={logoActivum} alt="" aria-hidden="true" className="h-7 w-7 object-contain" />
          </div>
          <div className="text-left">
            <span className="block text-sm font-black tracking-[0.12em] text-white">ACTIVUM</span>
            <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[0.16em] text-blue-300">Control tecnológico</span>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar menú de navegación"
          className="flex items-center justify-center rounded-lg border-0 bg-slate-800/60 p-2 text-slate-300 transition-colors hover:bg-slate-700 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 lg:hidden"
        >
          <X size={16} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-5">
        <nav aria-label="Módulos" className="space-y-5">
          {seccionesFiltradas.map((seccion, idx) => (
            <div key={idx}>
              {seccion.titulo && (
                <div className="px-3 py-2 text-[9px] font-bold uppercase tracking-[0.18em] text-slate-500">
                  {seccion.titulo}
                </div>
              )}
              <div className="space-y-1">
                {seccion.items.map(item => renderMenuItem(item))}
              </div>
            </div>
          ))}
        </nav>
      </div>

      <div className="border-t border-slate-800 p-4">
        <div className="mb-3 rounded-xl bg-white px-3 py-1.5">
          <img
            src={logoTransmandu}
            alt="Transmandu, C.A."
            className="mx-auto block h-auto w-full max-w-[180px]"
          />
        </div>
        <div className="mb-3 flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2.5">
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span className="absolute inline-flex h-full w-full rounded-full bg-cyan-400/40" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-cyan-400" />
          </span>
          <div>
            <span className="block text-[9px] font-bold uppercase tracking-[0.14em] text-slate-300">Operaciones IT</span>
            <span className="block text-[10px] text-slate-500">Gestión centralizada</span>
          </div>
        </div>
        <button
          type="button"
          onClick={cerrarSesion}
          className="flex w-full items-center gap-3 rounded-xl border border-transparent bg-transparent px-3 py-2.5 text-sm font-semibold text-slate-400 transition-colors hover:border-rose-400/10 hover:bg-rose-400/10 hover:text-rose-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
        >
          <LogOut size={18} />
          <span>Cerrar Sesión</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;