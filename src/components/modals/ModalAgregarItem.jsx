// src/components/modals/ModalAgregarItem.jsx
import { useState, useEffect, useRef } from 'react';
import { HardDrive, Loader2, Plus, X } from 'lucide-react';

const DISPOSITIVO_VACIO = {
  tipo_dispositivo: '',
  fabricante: '',
  base_url: '',
  username: '',
  password: '',
  solicitar_almacenamiento: false,
  credenciales_configuradas: false,
};

const describirError = (error) => {
  const respuesta = error?.response?.data;
  const errorValidacion = Object.values(respuesta?.errors || {}).flat()[0];

  return errorValidacion || respuesta?.message || 'No se pudo guardar. Intenta nuevamente.';
};

const ModalAgregarItem = ({
  isOpen,
  onClose,
  onConfirm,
  titulo,
  valorInicial = '',
  placeholder = 'Ej: Servidor NAS-01',
  modo = 'agregar',
  itemId = null,
  permiteConfigurarDispositivo = false,
  cargarDispositivo,
}) => {
  const [nombre, setNombre] = useState(valorInicial);
  const [error, setError] = useState('');
  const [errorCargaDispositivo, setErrorCargaDispositivo] = useState('');
  const [dispositivo, setDispositivo] = useState(DISPOSITIVO_VACIO);
  const [cargandoDispositivo, setCargandoDispositivo] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [cambiarCredenciales, setCambiarCredenciales] = useState(true);
  const [reintento, setReintento] = useState(0);
  const cargarDispositivoRef = useRef(cargarDispositivo);

  cargarDispositivoRef.current = cargarDispositivo;

  useEffect(() => {
    if (isOpen) {
      setNombre(valorInicial);
      setError('');
      setErrorCargaDispositivo('');
      setDispositivo(DISPOSITIVO_VACIO);
      setCambiarCredenciales(true);
    }
  }, [isOpen, valorInicial, modo]);

  useEffect(() => {
    if (!isOpen || !permiteConfigurarDispositivo || modo !== 'editar' || !itemId) {
      setCargandoDispositivo(false);
      return undefined;
    }

    let cancelado = false;
    setCargandoDispositivo(true);
    setErrorCargaDispositivo('');
    cargarDispositivoRef.current(itemId)
      .then(configuracion => {
        if (cancelado) return;
        const datos = configuracion || DISPOSITIVO_VACIO;
        setDispositivo({ ...DISPOSITIVO_VACIO, ...datos });
        setCambiarCredenciales(!datos.credenciales_configuradas);
      })
      .catch(errorCarga => {
        if (!cancelado) setErrorCargaDispositivo(describirError(errorCarga));
      })
      .finally(() => {
        if (!cancelado) setCargandoDispositivo(false);
      });

    return () => {
      cancelado = true;
    };
  }, [isOpen, permiteConfigurarDispositivo, modo, itemId, reintento]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const valor = nombre.trim();
    if (!valor) {
      setError('El nombre no puede estar vacío.');
      return;
    }

    if (permiteConfigurarDispositivo && modo === 'editar' && dispositivo.tipo_dispositivo) {
      if (dispositivo.fabricante !== 'hikvision') {
        setError('Selecciona el fabricante Hikvision para configurar este grabador.');
        return;
      }

      if (!dispositivo.base_url.trim()) {
        setError('Ingresa la URL base o dirección IP del grabador.');
        return;
      }

      if (
        !dispositivo.credenciales_configuradas &&
        (!dispositivo.username.trim() || !dispositivo.password)
      ) {
        setError('Ingresa el usuario y la contraseña de lectura del grabador.');
        return;
      }

      if (cambiarCredenciales && (!dispositivo.username.trim() || !dispositivo.password)) {
        setError('Para cambiar las credenciales, ingresa ambos campos.');
        return;
      }
    }

    setGuardando(true);
    setError('');
    try {
      await onConfirm(valor, dispositivo);
      onClose();
    } catch (errorGuardado) {
      setError(describirError(errorGuardado));
    } finally {
      setGuardando(false);
    }
  };

  const mostrarCamposHikvision = dispositivo.tipo_dispositivo === 'grabador';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity">
      <div className="bg-white w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        <div className="px-6 py-4 bg-linear-to-r from-blue-50 to-indigo-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white rounded-xl shadow-sm text-blue-600">
              {permiteConfigurarDispositivo ? <HardDrive size={20} /> : <Plus size={20} />}
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800 tracking-tight">
                {titulo || 'Agregar Elemento'}
              </h2>
              <p className="text-xs text-slate-500">
                {permiteConfigurarDispositivo
                  ? modo === 'editar'
                    ? 'Edita el indicador y la integración del dispositivo'
                    : 'Agrega el indicador; después podrás configurar el grabador'
                  : 'Ingrese el nombre del nuevo sistema o dispositivo'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={guardando}
            aria-label="Cerrar"
            className="p-1.5 rounded-full hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="routine-item-name" className="text-xs font-bold text-slate-600 block">Nombre *</label>
            <input
              id="routine-item-name"
              type="text"
              value={nombre}
              onChange={(e) => {
                setNombre(e.target.value);
                if (error) setError('');
              }}
              placeholder={placeholder}
              className={`w-full px-3 py-2 bg-slate-50 border rounded-lg text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:border-blue-500 transition-all ${
                error ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200'
              }`}
              autoFocus={!permiteConfigurarDispositivo}
            />
          </div>

          {permiteConfigurarDispositivo && modo === 'editar' && (
            <section className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4" aria-labelledby="device-config-title">
              <div>
                <h3 id="device-config-title" className="text-sm font-bold text-slate-800">Integración del dispositivo</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Configura cada grabador aquí; las credenciales se guardan cifradas y no se vuelven a mostrar.
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Usa una cuenta dedicada de solo lectura y una dirección alcanzable desde el backend.
                </p>
              </div>

              {cargandoDispositivo ? (
                <div className="flex items-center gap-2 py-4 text-sm text-slate-500" role="status">
                  <Loader2 size={16} className="animate-spin" /> Cargando configuración...
                </div>
              ) : errorCargaDispositivo ? (
                <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700" role="alert">
                  <p>{errorCargaDispositivo}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setErrorCargaDispositivo('');
                      setReintento(valorActual => valorActual + 1);
                    }}
                    className="mt-2 font-semibold underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                  >
                    Reintentar carga
                  </button>
                </div>
              ) : (
                <>
                  <div className="space-y-1.5">
                    <label htmlFor="device-type" className="text-xs font-bold text-slate-600">Tipo de dispositivo</label>
                    <select
                      id="device-type"
                      value={dispositivo.tipo_dispositivo}
                      onChange={(e) => setDispositivo(actual => ({
                        ...actual,
                        tipo_dispositivo: e.target.value,
                        fabricante: e.target.value ? actual.fabricante || 'hikvision' : '',
                        solicitar_almacenamiento: e.target.value ? actual.solicitar_almacenamiento : false,
                      }))}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    >
                      <option value="">Sin integración de dispositivo</option>
                      <option value="grabador">Grabador</option>
                    </select>
                  </div>

                  {mostrarCamposHikvision && (
                    <>
                      <div className="space-y-1.5">
                        <label htmlFor="device-manufacturer" className="text-xs font-bold text-slate-600">Fabricante / protocolo</label>
                        <select
                          id="device-manufacturer"
                          value={dispositivo.fabricante}
                          onChange={(e) => setDispositivo(actual => ({ ...actual, fabricante: e.target.value }))}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                        >
                          <option value="">Selecciona un fabricante</option>
                          <option value="hikvision">Hikvision (ISAPI)</option>
                        </select>
                      </div>

                      {dispositivo.fabricante === 'hikvision' && (
                        <>
                          <div className="space-y-1.5">
                            <label htmlFor="device-base-url" className="text-xs font-bold text-slate-600">URL base o dirección IP *</label>
                            <input
                              id="device-base-url"
                              type="url"
                              required
                              value={dispositivo.base_url}
                              onChange={(e) => setDispositivo(actual => ({ ...actual, base_url: e.target.value }))}
                              placeholder="http://192.168.1.20"
                              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                            />
                          </div>

                          {dispositivo.credenciales_configuradas && (
                            <div className="flex items-start gap-2">
                              <input
                                id="change-device-credentials"
                                type="checkbox"
                                checked={cambiarCredenciales}
                                onChange={(e) => setCambiarCredenciales(e.target.checked)}
                                className="mt-0.5 rounded border-slate-300 text-blue-600 focus-visible:ring-blue-500"
                              />
                              <label htmlFor="change-device-credentials" className="text-xs text-slate-600">
                                Cambiar las credenciales almacenadas
                              </label>
                            </div>
                          )}

                          {(!dispositivo.credenciales_configuradas || cambiarCredenciales) && (
                            <div className="grid gap-3 sm:grid-cols-2">
                              <div className="space-y-1.5">
                                <label htmlFor="device-username" className="text-xs font-bold text-slate-600">Usuario ISAPI *</label>
                                <input
                                  id="device-username"
                                  type="text"
                                  autoComplete="username"
                                  required
                                  value={dispositivo.username}
                                  onChange={(e) => setDispositivo(actual => ({ ...actual, username: e.target.value }))}
                                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                />
                              </div>
                              <div className="space-y-1.5">
                                <label htmlFor="device-password" className="text-xs font-bold text-slate-600">Contraseña ISAPI *</label>
                                <input
                                  id="device-password"
                                  type="password"
                                  autoComplete="new-password"
                                  required
                                  value={dispositivo.password}
                                  onChange={(e) => setDispositivo(actual => ({ ...actual, password: e.target.value }))}
                                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                />
                              </div>
                            </div>
                          )}

                          <label className="flex items-start gap-2 rounded-lg border border-blue-100 bg-blue-50 p-3">
                            <input
                              type="checkbox"
                              checked={dispositivo.solicitar_almacenamiento}
                              onChange={(e) => setDispositivo(actual => ({
                                ...actual,
                                solicitar_almacenamiento: e.target.checked,
                              }))}
                              className="mt-0.5 rounded border-slate-300 text-blue-600 focus-visible:ring-blue-500"
                            />
                            <span>
                              <span className="block text-xs font-bold text-slate-700">Solicitar almacenamiento</span>
                              <span className="mt-0.5 block text-xs text-slate-500">
                                Leer automáticamente <code>freeSpace</code> cada día a las 07:00.
                              </span>
                            </span>
                          </label>
                        </>
                      )}
                    </>
                  )}
                  {error && <p className="text-xs text-rose-600" role="alert">{error}</p>}
                </>
              )}
            </section>
          )}

          {permiteConfigurarDispositivo && modo === 'agregar' && (
            <p className="rounded-lg bg-blue-50 p-3 text-xs text-blue-800">
              Después de agregar el indicador, usa <strong>Editar</strong> para seleccionar el tipo de dispositivo y configurar almacenamiento.
            </p>
          )}

          {error && !(permiteConfigurarDispositivo && modo === 'editar') && (
            <p className="text-xs text-rose-600" role="alert">{error}</p>
          )}

          <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={guardando}
              className="px-4 py-2 text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardando || cargandoDispositivo || Boolean(errorCargaDispositivo)}
              className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-md transition-colors disabled:cursor-not-allowed disabled:opacity-50"
            >
              {guardando ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
              {guardando ? 'Guardando...' : modo === 'editar' ? 'Guardar cambios' : 'Agregar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ModalAgregarItem;