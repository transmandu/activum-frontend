import { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import CarritoPanel from '../common/CarritoPanel';
import { useData } from '../../context/DataContext';

const Layout = ({ children }) => {
  const [sidebarAbierto, setSidebarAbierto] = useState(false);
  const { carritoAbierto, toggleCarrito } = useData();

  return (
    <div className="relative flex min-h-screen bg-slate-50 text-slate-800">
      <Sidebar isOpen={sidebarAbierto} onClose={() => setSidebarAbierto(false)} />
      {sidebarAbierto && (
        <button
          type="button"
          aria-label="Cerrar menú de navegación"
          onClick={() => setSidebarAbierto(false)}
          className="fixed inset-0 z-40 cursor-default border-0 bg-slate-950/55 p-0 backdrop-blur-[2px] transition-opacity duration-200 lg:hidden"
        />
      )}
      <div className="flex min-h-screen w-full min-w-0 flex-1 flex-col lg:ml-64">
        <Header onMenuToggle={() => setSidebarAbierto(!sidebarAbierto)} />
        <main className="workspace-main min-w-0 flex-1 overflow-x-hidden px-4 py-6 sm:px-6 lg:px-9 lg:py-8">
          <div className="workspace-content">{children}</div>
        </main>
      </div>
      <CarritoPanel isOpen={carritoAbierto} onClose={() => toggleCarrito()} />
    </div>
  );
};

export default Layout;