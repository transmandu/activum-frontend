import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { Mail, Key, Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';

import logoActivum from '../../assets/logo-mark.png';
import logoTransmandu from '../../assets/Logo Transmandu.png';

const Login = () => {
  const navigate = useNavigate();
  const { iniciarSesion } = useData();
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!correo.trim() || !password.trim()) {
      setErrorMsg('Completa el correo y la contraseña.');
      return;
    }
    setIsSubmitting(true);
    try {
      const resultado = await iniciarSesion(correo, password);
      if (resultado.exito) {
        navigate('/dashboard', { replace: true });
      } else {
        setErrorMsg(resultado.mensaje);
      }
    } catch (err) {
      setErrorMsg('Error de conexión con el servidor.');
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen w-full bg-slate-50 antialiased lg:grid-cols-[1.08fr_0.92fr]">
      <section className="login-brand-panel relative hidden min-h-screen flex-col justify-between overflow-hidden px-12 py-10 text-white lg:flex xl:px-20">
        <div aria-hidden="true" className="login-grid-pattern pointer-events-none absolute inset-0" />
        <div aria-hidden="true" className="login-orbit login-orbit-one pointer-events-none absolute" />
        <div aria-hidden="true" className="login-orbit login-orbit-two pointer-events-none absolute" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center">
            <img src={logoActivum} alt="" aria-hidden="true" className="brand-logo-mark h-11 w-11 object-contain" />
          </div>
          <div>
            <p className="m-0 text-xs font-black tracking-[0.22em] text-white">ACTIVUM</p>
            <p className="m-0 mt-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-blue-100/70">Transmandu · Tecnología</p>
          </div>
        </div>

        <div className="relative z-10 mx-auto w-full max-w-xl">
          <h2 className="max-w-lg text-3xl font-semibold leading-tight tracking-tight text-white xl:text-4xl">
            Gestión de activos
          </h2>
          <p className="mt-4 max-w-lg text-sm leading-7 text-blue-100/75">
            Inventario, custodias y mantenimiento.
          </p>
        </div>

        <div className="relative z-10 space-y-1">
          <p className="m-0 text-[10px] font-semibold uppercase tracking-[0.12em] text-blue-100/80">Transmandu, C.A.</p>
          <p className="m-0 text-[10px] font-medium tracking-wide text-blue-100/60">Dirección de Informática, Tecnología y Publicaciones</p>
        </div>
      </section>

      <section className="flex min-h-screen items-center justify-center px-4 py-8 sm:px-8 lg:px-10">
        <div className="w-full max-w-[430px]">
          <div className="mb-6 flex items-center gap-3 lg:hidden">
            <div className="flex h-12 w-12 items-center justify-center">
              <img src={logoActivum} alt="" aria-hidden="true" className="brand-logo-mark h-11 w-11 object-contain" />
            </div>
            <div>
              <p className="m-0 text-xs font-black tracking-[0.18em] text-slate-900">ACTIVUM</p>
              <p className="m-0 mt-0.5 text-[10px] font-medium uppercase tracking-wider text-slate-500">Transmandu · Tecnología</p>
            </div>
          </div>

          <div className="mb-6 flex justify-center">
            <img
              src={logoTransmandu}
              alt="Transmandu, C.A."
              className="h-auto w-48 max-w-full object-contain"
            />
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-lg shadow-slate-900/[0.06] sm:p-9">
            <div className="mb-7">
              <h1 className="m-0 text-2xl font-semibold tracking-tight text-slate-900">Inicia sesión</h1>
            </div>

            {errorMsg && (
              <div role="alert" aria-live="polite" className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800">
                <AlertCircle size={17} className="mt-0.5 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700">Correo electrónico</label>
                <div className="relative">
                  <Mail size={16} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="username"
                    value={correo}
                    onChange={(e) => setCorreo(e.target.value)}
                    disabled={isSubmitting}
                    placeholder="nombre@transmandu.com"
                    className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-70"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700">Contraseña</label>
                <div className="relative">
                  <Key size={16} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="login-password"
                    type={mostrarPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isSubmitting}
                    placeholder="Escribe tu contraseña"
                    className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-12 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-70"
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarPassword(!mostrarPassword)}
                    disabled={isSubmitting}
                    aria-label={mostrarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    className="absolute inset-y-0 right-1.5 flex w-10 items-center justify-center rounded-lg border-0 bg-transparent text-slate-400 transition-colors hover:text-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-blue-600 disabled:cursor-not-allowed"
                  >
                    {mostrarPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl border-0 bg-blue-700 px-4 py-3.5 text-sm font-bold text-white shadow-md shadow-blue-900/15 transition-all hover:-translate-y-0.5 hover:bg-blue-800 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:translate-y-0 disabled:cursor-not-allowed disabled:bg-slate-400 disabled:shadow-none"
              >
                {isSubmitting ? (
                  <><Loader2 size={17} className="animate-spin" /> Verificando acceso...</>
                ) : (
                  'Ingresar al sistema'
                )}
              </button>
            </form>
          </div>

          <p className="mx-auto mt-5 max-w-sm text-center text-[10px] font-medium leading-5 tracking-wide text-slate-500 lg:hidden">
            Transmandu, C.A. · Dirección de Informática, Tecnología y Publicaciones
          </p>
        </div>
      </section>
    </div>
  );
};

export default Login;