import { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import CarritoPanel from '../common/CarritoPanel';
import { useData } from '../../context/DataContext';

const Layout = ({ children }) => {
  const [sidebarAbierto, setSidebarAbierto] = useState(false);
  const {
    carritoAbierto,
    toggleCarrito,
    errorGlobal,
    loading,
    reintentarCargaInicial,
  } = useData();

  return (
    <div className="relative flex min-h-screen bg-slate-50 text-slate-800">
      <Sidebar isOpen={sidebarAbierto} onClose={() => setSidebarAbierto(false)} />
      {sidebarAbierto && (
        <button
          type="button"
          aria-label="Cerrar menú de navegación"
          onClick={() => setSidebarAbierto(false)}
          className="ui-motion-backdrop fixed inset-0 z-40 cursor-default border-0 bg-slate-950/55 p-0 backdrop-blur-[2px] transition-opacity duration-200 lg:hidden"
        />
      )}
      <div className="flex min-h-screen w-full min-w-0 flex-1 flex-col lg:ml-64">
        <Header onMenuToggle={() => setSidebarAbierto(!sidebarAbierto)} />
        <main className="workspace-main min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-9 lg:py-8">
          <div className="workspace-content">{children}</div>
          {errorGlobal && (
            <section
              role="alert"
              className="mx-auto mt-5 flex max-w-4xl flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <h2 className="m-0 text-sm font-semibold text-slate-800">{errorGlobal.title}</h2>
                <p className="mb-0 mt-1 text-sm text-slate-600">{errorGlobal.message}</p>
              </div>
              {errorGlobal.retryable && (
                <button
                  type="button"
                  onClick={reintentarCargaInicial}
                  disabled={loading}
                  className="shrink-0 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? 'Reintentando…' : 'Reintentar carga'}
                </button>
              )}
            </section>
          )}
        </main>
      </div>
      <CarritoPanel isOpen={carritoAbierto} onClose={() => toggleCarrito()} />
    </div>
  );
};

export default Layout;