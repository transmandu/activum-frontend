import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { createAssetOperations } from './data/assetOperations';
import { createWorkflowOperations } from './data/workflowOperations';
import { createMaintenanceOperations } from './data/maintenanceOperations';
import { createConfigurationOperations } from './data/configurationOperations';
import { createCatalogOperations } from './data/catalogOperations';
import { createAdministrationOperations } from './data/administrationOperations';
import { createProfileOperations } from './data/profileOperations';
import { createInventoryOperations } from './data/inventoryOperations';
import { describeApiError } from '../utils/apiError';

const DataContext = createContext();

const ordenarPlataformasTest = (plataformas) => (
  [...(Array.isArray(plataformas) ? plataformas : [])].sort((a, b) => (
    (Number(a.orden) || 0) - (Number(b.orden) || 0) ||
    (Number(a.id) || 0) - (Number(b.id) || 0)
  ))
);

const carritoStorageKey = (usuarioId) => `transmandu_carrito_${usuarioId}`;

const cargarCarritoGuardado = (usuarioId) => {
  if (!usuarioId) return [];

  const key = carritoStorageKey(usuarioId);
  const guardado = localStorage.getItem(key);
  if (!guardado) return [];

  try {
    const carritoGuardado = JSON.parse(guardado);
    if (Array.isArray(carritoGuardado)) {
      return carritoGuardado
        .filter(item => (
          item &&
          Number.isInteger(Number(item.id)) &&
          Number.isInteger(Number(item.cantidad)) &&
          Number(item.cantidad) > 0 &&
          typeof item.nombre === 'string' &&
          (item.color === null || item.color === undefined || typeof item.color === 'string')
        ))
        .map(item => ({
          ...item,
          id: Number(item.id),
          cantidad: Number(item.cantidad),
          color: item.color || null,
        }));
    }
  } catch (error) {
    console.error('No se pudo recuperar el carrito guardado:', error);
  }

  localStorage.removeItem(key);
  return [];
};

const guardarCarritoGuardado = (usuarioId, carrito) => {
  if (!usuarioId) return;

  const key = carritoStorageKey(usuarioId);
  try {
    if (carrito.length === 0) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, JSON.stringify(carrito));
    }
  } catch (error) {
    console.error('No se pudo guardar el carrito para recuperarlo luego:', error);
  }
};

export const DataProvider = ({ children }) => {
  // ============================================================
  // ESTADOS GLOBALES
  // ============================================================
  const [activos, setActivos] = useState([]);
  const [asignaciones, setAsignaciones] = useState([]);
  const [cronogramas, setCronogramas] = useState([]);
  const [tareas, setTareas] = useState([]);
  const [desincorporaciones, setDesincorporaciones] = useState([]);
  const [proveedores, setProveedores] = useState([]);
  const [ordenesSalida, setOrdenesSalida] = useState([]);
  const [incidencias, setIncidencias] = useState([]);
  const [mantenimientosActivos, setMantenimientosActivos] = useState(() => {
    const saved = localStorage.getItem('transmandu_mantenimientos');
    return saved ? JSON.parse(saved) : {};
  });
  const [historialSemanas, setHistorialSemanas] = useState([]);
  const [usuarioLogueado, setUsuarioLogueado] = useState(() => {
    const sesionGuardada = localStorage.getItem('transmandu_sesion');
    return sesionGuardada ? JSON.parse(sesionGuardada) : null;
  });
  const [loading, setLoading] = useState(false);
  const [configuracion, setConfiguracion] = useState({});
  const [errorGlobal, setErrorGlobal] = useState(null);

  // Catálogos
  const [categorias, setCategorias] = useState([]);
  const [marcas, setMarcas] = useState([]);
  const [modelos, setModelos] = useState([]);
  const [departamentos, setDepartamentos] = useState([]);
  const [personal, setPersonal] = useState([]);
  const [ubicaciones, setUbicaciones] = useState([]);
  const [plataformasTest, setPlataformasTest] = useState([]);
  const [destinos, setDestinos] = useState([]);
  const [licencias, setLicencias] = useState([]);
  const [dominios, setDominios] = useState([]);
  const [interfaces, setInterfaces] = useState([]);
  const [tiposDisco, setTiposDisco] = useState([]);
  const [configuracionesRaid, setConfiguracionesRaid] = useState([]);
  const [estados, setEstados] = useState([]);
  const [interfacesDisco, setInterfacesDisco] = useState([]);
  const [tamanosDisco, setTamanosDisco] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [roles, setRoles] = useState([]);
  const [userPermissions, setUserPermissions] = useState([]);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);
  const [permissionsError, setPermissionsError] = useState(null);

  // ============================================================
  // CONSUMIBLES Y MOVIMIENTOS
  // ============================================================
  const [consumibles, setConsumibles] = useState([]);
  const [categoriasConsumibles, setCategoriasConsumibles] = useState([]);
  const [carrito, setCarrito] = useState(() => cargarCarritoGuardado(usuarioLogueado?.id));
  const [movimientos, setMovimientos] = useState([]);
  const [consumiblesPagination, setConsumiblesPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 15,
    total: 0,
  });
  const [movimientosPagination, setMovimientosPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 15,
    total: 0,
  });

  // ============================================================
  // NUEVO: MODELOS DE CONSUMIBLES Y CARRITO
  // ============================================================
  const [modelosConsumibles, setModelosConsumibles] = useState([]);
  const [carritoAbierto, setCarritoAbierto] = useState(false);

  // ============================================================
  // NUEVO: CARGA INICIAL COMPLETA
  // ============================================================
  const [cargaInicialCompleta, setCargaInicialCompleta] = useState(false);

  const assetOperations = createAssetOperations({ activos, setActivos, asignaciones, setAsignaciones, personal, departamentos, estados, userPermissions });
  const workflowOperations = createWorkflowOperations({
    cronogramas, setCronogramas, setTareas, setProveedores, setOrdenesSalida, setActivos,
    setDesincorporaciones, setIncidencias,
  });
  const maintenanceOperations = createMaintenanceOperations({ mantenimientosActivos, setMantenimientosActivos });
  const configurationOperations = createConfigurationOperations({ setConfiguracion });
  const { cargarConfiguracion } = configurationOperations;
  const catalogOperations = createCatalogOperations({
    setCategorias, setMarcas, setModelos, setDepartamentos, setPersonal, setPlataformasTest,
    setDestinos, setLicencias, setDominios, setInterfaces, setTiposDisco, setConfiguracionesRaid,
    setEstados, setInterfacesDisco, setTamanosDisco,
    setModelosConsumibles, ordenarPlataformasTest,
  });
  const administrationOperations = createAdministrationOperations({ setUsuarios, setRoles });
  const profileOperations = createProfileOperations({ usuarioLogueado, setUsuarioLogueado });
  const inventoryOperations = createInventoryOperations({
    consumibles, setConsumibles, setCategoriasConsumibles, carrito, setCarrito,
    setMovimientos, consumiblesPagination, setConsumiblesPagination,
    movimientosPagination, setMovimientosPagination, usuarioLogueado, userPermissions,
    setCarritoAbierto, guardarCarritoGuardado,
  });

  // ============================================================
  // CARGAR DATOS INICIALES
  // ============================================================
  useEffect(() => {
    const cargarDatos = async () => {
      if (usuarioLogueado && !cargaInicialCompleta) {
        setLoading(true);
        setErrorGlobal(null);
        try {
          const permisos = await cargarPermisosUsuario();
          if (!permisos) return;

          await cargarDatosIniciales(permisos);
          const tienePermiso = (nombre) => permisos.includes('*') || permisos.includes(nombre);

          if (tienePermiso('ver_configuracion')) {
            await cargarConfiguracion();
          }
          if (tienePermiso('ver_usuarios')) {
            await cargarUsuarios();
          }
          if (tienePermiso('gestionar_roles')) {
            await cargarRoles();
          }
          if (tienePermiso('ver_catalogos')) {
            await cargarModelos();
            await cargarUbicaciones();
          }
          if (tienePermiso('ver_inventario')) {
            await cargarModelosConsumibles();
          }
        } catch (error) {
          console.error(' Error cargando datos iniciales:', error);
          setErrorGlobal(describeApiError(error));
        } finally {
          setLoading(false);
          setCargaInicialCompleta(true);
        }
      }
    };
    cargarDatos();
  }, [usuarioLogueado, cargaInicialCompleta]);

  const cargarDatosIniciales = async (permisos = userPermissions) => {
    setLoading(true);
    setErrorGlobal(null);
    try {
      const tienePermiso = (nombre) => permisos.includes('*') || permisos.includes(nombre);
      const solicitudes = [
        ['ver_activos', () => api.get('/activos'), setActivos],
        ['ver_asignaciones', () => api.get('/asignaciones'), setAsignaciones],
        ['ver_cronogramas', () => api.get('/cronogramas'), setCronogramas],
        ['ver_tareas', () => api.get('/tareas'), setTareas],
        ['ver_desincorporaciones', () => api.get('/desincorporaciones'), setDesincorporaciones],
        ['ver_proveedores', () => api.get('/proveedores'), setProveedores],
        ['ver_ordenes_salida', () => api.get('/ordenes-salida'), setOrdenesSalida],
        ['ver_incidencias', () => api.get('/incidencias'), setIncidencias],
        ['ver_catalogos', () => api.get('/categorias'), setCategorias],
        ['ver_catalogos', () => api.get('/marcas'), setMarcas],
        ['ver_catalogos', () => api.get('/departamentos'), setDepartamentos],
        ['ver_catalogos', () => api.get('/personal'), setPersonal],
        ['ver_catalogos', () => api.get('/plataformas-test'), (data) => setPlataformasTest(ordenarPlataformasTest(data))],
        ['ver_catalogos', () => api.get('/destinos'), setDestinos],
        ['ver_catalogos', () => api.get('/licencias'), setLicencias],
        ['ver_catalogos', () => api.get('/dominios'), setDominios],
        ['ver_catalogos', () => api.get('/interfaces'), setInterfaces],
        ['ver_catalogos', () => api.get('/tipos-disco'), setTiposDisco],
        ['ver_catalogos', () => api.get('/configuraciones-raid'), setConfiguracionesRaid],
        ['ver_catalogos', () => api.get('/estados'), setEstados],
        ['ver_catalogos', () => api.get('/interfaces-disco'), setInterfacesDisco],
        ['ver_catalogos', () => api.get('/tamanos-disco'), setTamanosDisco],
        ['ver_inventario', () => api.get('/categorias-consumibles'), setCategoriasConsumibles],
        ['ver_inventario', () => api.get('/consumibles'), (data) => setConsumibles(Array.isArray(data) ? data : [])],
      ];

      const resultados = await Promise.allSettled(
        solicitudes
          .filter(([permiso]) => tienePermiso(permiso))
          .map(async ([, cargar, guardar]) => {
            const response = await cargar();
            guardar(response.data);
          })
      );
      const fallos = resultados.filter((resultado) => resultado.status === 'rejected');
      if (fallos.length > 0) {
        fallos.forEach((fallo) => console.error('Error cargando datos autorizados:', fallo.reason));
        const errores = fallos.map((fallo) => describeApiError(fallo.reason));
        setErrorGlobal({
          title: errores[0].title,
          message: [...new Set(errores.map((error) => error.message))].join(' '),
          retryable: errores.some((error) => error.retryable),
        });
      }
    } catch (error) {
      console.error(' Error cargando datos:', error);
      setErrorGlobal(describeApiError(error));
    } finally {
      setLoading(false);
    }
  };

  const cargarModelos = async () => {
    try {
      const response = await api.get('/modelos');
      setModelos(response.data);
    } catch (error) {
      console.error(' Error cargando modelos:', error);
    }
  };

  const cargarModelosConsumibles = async () => {
    try {
      const response = await api.get('/modelos-consumibles');
      setModelosConsumibles(response.data);
    } catch (error) {
      console.error(' Error cargando modelos de consumibles:', error);
    }
  };

  const cargarUbicaciones = async () => {
    try {
      const response = await api.get('/ubicaciones');
      setUbicaciones(response.data);
    } catch (error) {
      console.error('Error cargando ubicaciones:', error);
    }
  };

  const agregarUbicacion = async (ubicacion) => {
    try {
      const response = await api.post('/ubicaciones', ubicacion);
      setUbicaciones(prev => [...prev, response.data]);
    } catch (error) {
      console.error('Error agregando ubicación:', error);
      throw error;
    }
  };

  const actualizarUbicacion = async (id, ubicacionActualizada) => {
    try {
      const response = await api.put(`/ubicaciones/${id}`, ubicacionActualizada);
      setUbicaciones(prev => prev.map(u => (u.id === id ? response.data : u)));
    } catch (error) {
      console.error('Error actualizando ubicación:', error);
      throw error;
    }
  };

  const eliminarUbicacion = async (id) => {
    try {
      await api.delete(`/ubicaciones/${id}`);
      setUbicaciones(prev => prev.filter(u => u.id !== id));
    } catch (error) {
      console.error('Error eliminando ubicación:', error);
      throw error;
    }
  };

  const cargarUsuarios = async () => {
    try {
      const response = await api.get('/users');
      setUsuarios(response.data);
    } catch (error) {
      console.error(' Error cargando usuarios:', error);
    }
  };

  const cargarRoles = async () => {
    try {
      const response = await api.get('/roles');
      setRoles(response.data);
    } catch (error) {
      console.error(' Error cargando roles:', error);
    }
  };

  const cargarPermisosUsuario = async () => {
    setPermissionsLoaded(false);
    setPermissionsError(null);
    try {
      const response = await api.get('/user/permissions');
      const permisos = Array.isArray(response.data) ? response.data : [];
      setUserPermissions(permisos);
      setPermissionsLoaded(true);
      setCargaInicialCompleta(false);
      return permisos;
    } catch (error) {
      console.error(' Error cargando permisos del usuario:', error);
      setUserPermissions([]);
      setPermissionsError(describeApiError(error));
      setPermissionsLoaded(true);
      return null;
    }
  };

  const reintentarCargaInicial = () => {
    setErrorGlobal(null);
    setCargaInicialCompleta(false);
  };

  // ============================================================
  // AUTENTICACIÓN
  // ============================================================
  const iniciarSesion = async (correo, password) => {
  try {
    const response = await api.post('/login', { email: correo, password });
    const { user, token } = response.data;
    localStorage.setItem('token', token);
    const usuario = {
      id: user.id,
      nombre: user.name,
      correo: user.email,
      rol: user.rol,
      role_id: user.role_id,
      role: user.role,
    };
    localStorage.setItem('transmandu_sesion', JSON.stringify(usuario));
    setUsuarioLogueado(usuario);
    setCarrito(cargarCarritoGuardado(usuario.id));
    
    return { exito: true };
  } catch (error) {
    const { message } = describeApiError(error, { login: true });
    return { exito: false, mensaje: message };
  }
 };

  const cerrarSesion = async () => {
    try {
      await api.post('/logout');
    } catch (error) {
      console.error('Error en logout:', error);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('transmandu_sesion');
      setUsuarioLogueado(null);
      setCargaInicialCompleta(false);
      setUserPermissions([]);
      setPermissionsLoaded(false);
      setPermissionsError(null);
      // Limpiar todos los estados
      setActivos([]);
      setAsignaciones([]);
      setCronogramas([]);
      setTareas([]);
      setDesincorporaciones([]);
      setProveedores([]);
      setOrdenesSalida([]);
      setIncidencias([]);
      setCategorias([]);
      setMarcas([]);
      setModelos([]);
      setDepartamentos([]);
      setPersonal([]);
      setPlataformasTest([]);
      setDestinos([]);
      setLicencias([]);
      setDominios([]);
      setInterfaces([]);
      setTiposDisco([]);
      setConfiguracionesRaid([]);
      setEstados([]);
      setInterfacesDisco([]);
      setTamanosDisco([]);
      setUsuarios([]);
      setRoles([]);
      setUbicaciones([]);
      setConfiguracion({});
      setConsumibles([]);
      setCategoriasConsumibles([]);
      setModelosConsumibles([]);
      setCarrito([]);
      setMovimientos([]);
    }
  };

  // ============================================================
  // VALOR DEL CONTEXTO
  // ============================================================
  const value = {
    ...assetOperations,
    ...workflowOperations,
    ...maintenanceOperations,
    ...configurationOperations,
    ...catalogOperations,
    ...administrationOperations,
    ...profileOperations,
    ...inventoryOperations,
    activos,
    asignaciones,
    cronogramas,
    tareas,
    desincorporaciones,
    proveedores,
    ordenesSalida,
    setOrdenesSalida,
    incidencias,
    mantenimientosActivos,
    usuarioLogueado,
    historialSemanas,
    setHistorialSemanas,
    configuracion,
    loading,
    errorGlobal,
    categorias,
    marcas,
    modelos,
    departamentos,
    personal,
    ubicaciones,
    plataformasTest,
    destinos,
    licencias,
    dominios,
    interfaces,
    tiposDisco,
    configuracionesRaid,
    estados,
    interfacesDisco,
    tamanosDisco,
    usuarios,
    roles,
    userPermissions,
    permissionsLoaded,
    permissionsError,
    consumibles,
    categoriasConsumibles,
    carrito,
    movimientos,
    consumiblesPagination,
    movimientosPagination,
    modelosConsumibles,
    carritoAbierto,
    cargaInicialCompleta,
    iniciarSesion,
    cerrarSesion,
    cargarDatosIniciales,
    cargarPermisosUsuario,
    reintentarCargaInicial,
    cargarUsuarios,
    cargarRoles,
    cargarModelos,
    cargarModelosConsumibles,
    cargarUbicaciones,
    agregarUbicacion,
    actualizarUbicacion,
    eliminarUbicacion,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

export const useData = () => useContext(DataContext);