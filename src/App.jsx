import { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Login from './components/auth/Login';
import LoadingState from './components/common/LoadingState';
import Dashboard from './pages/Dashboard';
import Activos from './pages/Activos';
import Asignaciones from './pages/Asignaciones';
import Incidencias from './pages/Incidencias';
import Cronogramas from './pages/Cronogramas';
import Tareas from './pages/Tareas';
import OrdenesSalida from './pages/OrdenesSalida';
import Desincorporaciones from './pages/Desincorporaciones';
import Proveedores from './pages/Proveedores';
import Reportes from './pages/Reportes';
import Configuracion from './pages/Configuracion';
import Perfil from './pages/Perfil';
import AdminUsuarios from './pages/AdminUsuarios';
import AdminRoles from './pages/AdminRoles';

import AdminCategorias from './pages/AdminCategorias';
import AdminMarcas from './pages/AdminMarcas';
import AdminModelos from './pages/AdminModelos';
import AdminDepartamentos from './pages/AdminDepartamentos';
import AdminPersonal from './pages/AdminPersonal';
import AdminUbicaciones from './pages/AdminUbicaciones';
import AdminPlataformasTest from './pages/AdminPlataformasTest';
import AdminDestinos from './pages/AdminDestinos';
import AdminLicencias from './pages/AdminLicencias';
import AdminDominios from './pages/AdminDominios';
import AdminInterfaces from './pages/AdminInterfaces';
import AdminDiscos from './pages/AdminDiscos';
import AdminConfigRaid from './pages/AdminConfigRaid';
import AdminEstados from './pages/AdminEstados';

// ===== NUEVO: INVENTARIO =====
import Inventario from './pages/Inventario';

import { DataProvider, useData } from './context/DataContext';

function RutaProtegida({ permiso, children }) {
  const {
    userPermissions,
    permissionsLoaded,
    permissionsError,
    cargarPermisosUsuario,
  } = useData();

  if (!permissionsLoaded) {
    return <LoadingState label="Verificando permisos..." />;
  }

  if (permissionsError) {
    const tone = permissionsError.retryable
      ? 'border-amber-200 bg-amber-50'
      : 'border-rose-200 bg-rose-50';

    return (
      <section role="alert" className={`mx-auto mt-12 max-w-lg rounded-xl border p-6 text-center ${tone}`}>
        <h1 className="text-lg font-semibold text-slate-800">{permissionsError.title}</h1>
        <p className="mt-2 text-sm text-slate-600">{permissionsError.message}</p>
        {permissionsError.retryable && (
          <button
            type="button"
            onClick={cargarPermisosUsuario}
            className="mt-4 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            Reintentar
          </button>
        )}
      </section>
    );
  }

  const autorizado = userPermissions.includes('*') || userPermissions.includes(permiso);
  if (!autorizado) {
    return (
      <section role="alert" className="mx-auto mt-12 max-w-lg rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm">
        <h1 className="text-lg font-semibold text-slate-800">Acceso denegado</h1>
        <p className="mt-2 text-sm text-slate-600">Tu cuenta no tiene permiso para acceder a esta sección.</p>
      </section>
    );
  }

  return children;
}

function ContenidoSistema() {
  const { usuarioLogueado } = useData();
  const { pathname } = useLocation();

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: 0,
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
  }, [pathname]);

  if (!usuarioLogueado) {
    return <Login />;
  }

  return (
    <Layout>
      <Routes>
        {/* Ruta principal */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<RutaProtegida permiso="ver_dashboard"><Dashboard /></RutaProtegida>} />

        {/* Módulos principales */}
        <Route path="/activos" element={<RutaProtegida permiso="ver_activos"><Activos /></RutaProtegida>} />
        <Route path="/asignaciones" element={<RutaProtegida permiso="ver_asignaciones"><Asignaciones /></RutaProtegida>} />
        <Route path="/incidencias" element={<RutaProtegida permiso="ver_incidencias"><Incidencias /></RutaProtegida>} />
        <Route path="/cronogramas" element={<RutaProtegida permiso="ver_cronogramas"><Cronogramas /></RutaProtegida>} />
        <Route path="/tareas" element={<RutaProtegida permiso="ver_tareas"><Tareas /></RutaProtegida>} />
        <Route path="/salidas" element={<RutaProtegida permiso="ver_ordenes_salida"><OrdenesSalida /></RutaProtegida>} />
        <Route path="/desincorporaciones" element={<RutaProtegida permiso="ver_desincorporaciones"><Desincorporaciones /></RutaProtegida>} />
        <Route path="/proveedores" element={<RutaProtegida permiso="ver_proveedores"><Proveedores /></RutaProtegida>} />
        <Route path="/reportes" element={<RutaProtegida permiso="ver_reportes"><Reportes /></RutaProtegida>} />
        <Route path="/configuracion" element={<RutaProtegida permiso="ver_configuracion"><Configuracion /></RutaProtegida>} />
        <Route path="/perfil" element={<Perfil />} />

        {/* ===== NUEVO: MÓDULO DE INVENTARIO ===== */}
        <Route path="/inventario" element={<RutaProtegida permiso="ver_inventario"><Inventario /></RutaProtegida>} />

        {/* ===== ADMINISTRACIÓN DE USUARIOS Y ROLES ===== */}
        <Route path="/admin/usuarios" element={<RutaProtegida permiso="ver_usuarios"><AdminUsuarios /></RutaProtegida>} />
        <Route path="/admin/roles" element={<RutaProtegida permiso="gestionar_roles"><AdminRoles /></RutaProtegida>} />

        {/* ===== ADMINISTRACIÓN DE CATÁLOGOS ===== */}
        <Route path="/admin/categorias" element={<RutaProtegida permiso="ver_catalogos"><AdminCategorias /></RutaProtegida>} />
        <Route path="/admin/marcas" element={<RutaProtegida permiso="ver_catalogos"><AdminMarcas /></RutaProtegida>} />
        <Route path="/admin/modelos" element={<RutaProtegida permiso="ver_catalogos"><AdminModelos /></RutaProtegida>} />
        <Route path="/admin/departamentos" element={<RutaProtegida permiso="ver_catalogos"><AdminDepartamentos /></RutaProtegida>} />
        <Route path="/admin/personal" element={<RutaProtegida permiso="ver_catalogos"><AdminPersonal /></RutaProtegida>} />
        <Route path="/admin/ubicaciones" element={<RutaProtegida permiso="ver_catalogos"><AdminUbicaciones /></RutaProtegida>} />
        <Route path="/admin/plataformas-test" element={<RutaProtegida permiso="ver_catalogos"><AdminPlataformasTest /></RutaProtegida>} />
        <Route path="/admin/destinos" element={<RutaProtegida permiso="ver_catalogos"><AdminDestinos /></RutaProtegida>} />
        <Route path="/admin/licencias" element={<RutaProtegida permiso="ver_catalogos"><AdminLicencias /></RutaProtegida>} />
        <Route path="/admin/dominios" element={<RutaProtegida permiso="ver_catalogos"><AdminDominios /></RutaProtegida>} />
        <Route path="/admin/interfaces" element={<RutaProtegida permiso="ver_catalogos"><AdminInterfaces /></RutaProtegida>} />
        <Route path="/admin/discos" element={<RutaProtegida permiso="ver_catalogos"><AdminDiscos /></RutaProtegida>} />
        <Route path="/admin/config-raid" element={<RutaProtegida permiso="ver_catalogos"><AdminConfigRaid /></RutaProtegida>} />
        <Route path="/admin/estados" element={<RutaProtegida permiso="ver_catalogos"><AdminEstados /></RutaProtegida>} />

        {/* Ruta comodín */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Layout>
  );
}

function App() {
  return (
    <DataProvider>
      <ContenidoSistema />
    </DataProvider>
  );
}

export default App;