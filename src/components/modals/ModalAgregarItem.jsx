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
  snmp_version: 'v1',
  snmp_port: 161,
  snmp_community: '',
  snmp_security_name: '',
  snmp_security_level: 'noAuthNoPriv',
  snmp_auth_protocol: 'SHA',
  snmp_auth_password: '',
  snmp_privacy_protocol: 'AES',
  snmp_privacy_password: '',
  configuracion_auth_protocol: null,
  configuracion_privacy_protocol: null,
  configuracion_security_level: null,
  solicitar_mediciones_sai: false,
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
  tiposDispositivoPermitidos = [],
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
        setDispositivo({
          ...DISPOSITIVO_VACIO,
          ...datos,
          configuracion_auth_protocol: datos.snmp_auth_protocol || null,
          configuracion_privacy_protocol: datos.snmp_privacy_protocol || null,
          configuracion_security_level: datos.snmp_security_level || null,
        });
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
      if (dispositivo.tipo_dispositivo === 'grabador') {
        if (dispositivo.fabricante !== 'hikvision') {
          setError('Selecciona Hikvision para configurar este grabador.');
          return;
        }

        if (!dispositivo.base_url.trim()) {
          setError('Ingresa la URL base o dirección IP del grabador.');
          return;
        }

        if (
          (!dispositivo.credenciales_configuradas || cambiarCredenciales) &&
          (!dispositivo.username.trim() || !dispositivo.password)
        ) {
          setError('Ingresa el usuario y la contraseña de lectura del grabador.');
          return;
        }
      }

      if (dispositivo.tipo_dispositivo === 'sai') {
        if (dispositivo.fabricante !== 'eaton') {
          setError('Selecciona Eaton para configurar este SAI.');
          return;
        }

        if (!dispositivo.base_url.trim()) {
          setError('Ingresa la IP o hostname del SAI.');
          return;
        }

        if (
          dispositivo.snmp_version === 'v1' &&
          (!dispositivo.credenciales_configuradas || cambiarCredenciales) &&
          !dispositivo.snmp_community.trim()
        ) {
          setError('Ingresa la comunidad SNMP de solo lectura.');
          return;
        }

        if (
          dispositivo.snmp_version === 'v3' &&
          (!dispositivo.credenciales_configuradas || cambiarCredenciales) &&
          !dispositivo.snmp_security_name.trim()
        ) {
          setError('Ingresa el nombre de seguridad SNMPv3.');
          return;
        }

        const nivelConAutenticacion = ['authNoPriv', 'authPriv'].includes(dispositivo.snmp_security_level);
        const necesitaNuevaAutenticacion = nivelConAutenticacion && (
          !dispositivo.credenciales_configuradas ||
          cambiarCredenciales ||
          !['authNoPriv', 'authPriv'].includes(dispositivo.configuracion_security_level) ||
          dispositivo.snmp_auth_protocol !== dispositivo.configuracion_auth_protocol
        );
        if (necesitaNuevaAutenticacion && !dispositivo.snmp_auth_password) {
          setError('Ingresa la contraseña de autenticación SNMPv3.');
          return;
        }

        const necesitaNuevaPrivacidad = dispositivo.snmp_security_level === 'authPriv' && (
          !dispositivo.credenciales_configuradas ||
          cambiarCredenciales ||
          dispositivo.configuracion_security_level !== 'authPriv' ||
          dispositivo.snmp_privacy_protocol !== dispositivo.configuracion_privacy_protocol
        );
        if (necesitaNuevaPrivacidad && !dispositivo.snmp_privacy_password) {
          setError('Ingresa la contraseña de privacidad SNMPv3.');
          return;
        }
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
  const mostrarCamposSai = dispositivo.tipo_dispositivo === 'sai';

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
                  Configura el dispositivo asociado a este indicador. Las credenciales se guardan cifradas y no se vuelven a mostrar.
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
                      onChange={(e) => setDispositivo(() => ({
                        ...DISPOSITIVO_VACIO,
                        tipo_dispositivo: e.target.value,
                        fabricante: e.target.value === 'grabador'
                          ? 'hikvision'
                          : e.target.value === 'sai' ? 'eaton' : '',
                      }))}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    >
                      <option value="">Sin integración de dispositivo</option>
                      {tiposDispositivoPermitidos.includes('grabador') && <option value="grabador">Grabador</option>}
                      {tiposDispositivoPermitidos.includes('sai') && <option value="sai">SAI</option>}
                    </select>
                  </div>

                  {(mostrarCamposHikvision || mostrarCamposSai) && (
                    <>
                      {mostrarCamposHikvision && (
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
                      )}

                      {(dispositivo.fabricante === 'hikvision' || dispositivo.fabricante === 'eaton') && (
                        <>
                          {mostrarCamposHikvision && (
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
                          )}

                          {mostrarCamposHikvision && dispositivo.credenciales_configuradas && (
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
                          {mostrarCamposSai && (
                            <>
                              <div className="space-y-1.5">
                                <label htmlFor="device-manufacturer" className="text-xs font-bold text-slate-600">Fabricante / protocolo</label>
                                <select
                                  id="device-manufacturer"
                                  value={dispositivo.fabricante}
                                  onChange={(e) => setDispositivo(actual => ({ ...actual, fabricante: e.target.value }))}
                                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                >
                                  <option value="eaton">Eaton / Powerware (SNMP)</option>
                                </select>
                              </div>

                              {dispositivo.fabricante === 'eaton' && (
                                <>
                                  <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
                                    <div className="space-y-1.5">
                                      <label htmlFor="device-base-url" className="text-xs font-bold text-slate-600">IP o hostname *</label>
                                      <input
                                        id="device-base-url"
                                        type="text"
                                        required
                                        value={dispositivo.base_url}
                                        onChange={(e) => setDispositivo(actual => ({ ...actual, base_url: e.target.value }))}
                                        placeholder="192.168.1.30"
                                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                      />
                                    </div>
                                    <div className="space-y-1.5">
                                      <label htmlFor="snmp-port" className="text-xs font-bold text-slate-600">Puerto</label>
                                      <input
                                        id="snmp-port"
                                        type="number"
                                        min="1"
                                        max="65535"
                                        required
                                        value={dispositivo.snmp_port}
                                        onChange={(e) => setDispositivo(actual => ({ ...actual, snmp_port: Number(e.target.value) }))}
                                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                      />
                                    </div>
                                  </div>

                                  <div className="space-y-1.5">
                                    <label htmlFor="snmp-version" className="text-xs font-bold text-slate-600">Versión SNMP</label>
                                    <select
                                      id="snmp-version"
                                      value={dispositivo.snmp_version}
                                      onChange={(e) => setDispositivo(actual => ({
                                        ...actual,
                                        snmp_version: e.target.value,
                                        snmp_security_level: 'noAuthNoPriv',
                                        configuracion_auth_protocol: actual.snmp_auth_protocol,
                                        configuracion_privacy_protocol: actual.snmp_privacy_protocol,
                                        credenciales_configuradas: false,
                                      }))}
                                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                    >
                                      <option value="v1">SNMPv1</option>
                                      <option value="v3">SNMPv3</option>
                                    </select>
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
                                        Cambiar las credenciales SNMP almacenadas
                                      </label>
                                    </div>
                                  )}

                                  {dispositivo.snmp_version === 'v1' ? (
                                    <div className="space-y-1.5">
                                      <label htmlFor="snmp-community" className="text-xs font-bold text-slate-600">Comunidad de solo lectura *</label>
                                      {(!dispositivo.credenciales_configuradas || cambiarCredenciales) && (
                                        <input
                                          id="snmp-community"
                                          type="password"
                                          autoComplete="new-password"
                                          required
                                          value={dispositivo.snmp_community}
                                          onChange={(e) => setDispositivo(actual => ({ ...actual, snmp_community: e.target.value }))}
                                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                        />
                                      )}
                                      {dispositivo.credenciales_configuradas && !cambiarCredenciales && (
                                        <p className="text-xs text-slate-500">La comunidad guardada se reutilizará.</p>
                                      )}
                                    </div>
                                  ) : (
                                    <>
                                      <div className="space-y-1.5">
                                        <label htmlFor="snmp-security-name" className="text-xs font-bold text-slate-600">Nombre de seguridad SNMPv3 *</label>
                                        {(!dispositivo.credenciales_configuradas || cambiarCredenciales) && (
                                          <input
                                            id="snmp-security-name"
                                            type="text"
                                            autoComplete="username"
                                            required
                                            value={dispositivo.snmp_security_name}
                                            onChange={(e) => setDispositivo(actual => ({ ...actual, snmp_security_name: e.target.value }))}
                                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                          />
                                        )}
                                      </div>

                                      <div className="space-y-1.5">
                                        <label htmlFor="snmp-security-level" className="text-xs font-bold text-slate-600">Nivel de seguridad</label>
                                        <select
                                          id="snmp-security-level"
                                          value={dispositivo.snmp_security_level}
                                          onChange={(e) => setDispositivo(actual => ({ ...actual, snmp_security_level: e.target.value }))}
                                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                        >
                                          <option value="noAuthNoPriv">Sin autenticación ni privacidad</option>
                                          <option value="authNoPriv">Autenticación, sin privacidad</option>
                                          <option value="authPriv">Autenticación y privacidad</option>
                                        </select>
                                      </div>

                                      {['authNoPriv', 'authPriv'].includes(dispositivo.snmp_security_level) && (
                                        <div className="grid gap-3 sm:grid-cols-2">
                                          <div className="space-y-1.5">
                                            <label htmlFor="snmp-auth-protocol" className="text-xs font-bold text-slate-600">Protocolo de autenticación</label>
                                            <select
                                              id="snmp-auth-protocol"
                                              value={dispositivo.snmp_auth_protocol}
                                              onChange={(e) => setDispositivo(actual => ({ ...actual, snmp_auth_protocol: e.target.value }))}
                                              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                            >
                                              <option value="SHA">SHA</option>
                                              <option value="MD5">MD5</option>
                                            </select>
                                          </div>
                                          <div className="space-y-1.5">
                                            <label htmlFor="snmp-auth-password" className="text-xs font-bold text-slate-600">Contraseña de autenticación</label>
                                            <input
                                              id="snmp-auth-password"
                                              type="password"
                                              autoComplete="new-password"
                                              value={dispositivo.snmp_auth_password}
                                              onChange={(e) => setDispositivo(actual => ({ ...actual, snmp_auth_password: e.target.value }))}
                                              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                            />
                                          </div>
                                        </div>
                                      )}

                                      {dispositivo.snmp_security_level === 'authPriv' && (
                                        <div className="grid gap-3 sm:grid-cols-2">
                                          <div className="space-y-1.5">
                                            <label htmlFor="snmp-privacy-protocol" className="text-xs font-bold text-slate-600">Protocolo de privacidad</label>
                                            <select
                                              id="snmp-privacy-protocol"
                                              value={dispositivo.snmp_privacy_protocol}
                                              onChange={(e) => setDispositivo(actual => ({ ...actual, snmp_privacy_protocol: e.target.value }))}
                                              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                            >
                                              <option value="AES">AES</option>
                                              <option value="DES">DES</option>
                                            </select>
                                          </div>
                                          <div className="space-y-1.5">
                                            <label htmlFor="snmp-privacy-password" className="text-xs font-bold text-slate-600">Contraseña de privacidad</label>
                                            <input
                                              id="snmp-privacy-password"
                                              type="password"
                                              autoComplete="new-password"
                                              value={dispositivo.snmp_privacy_password}
                                              onChange={(e) => setDispositivo(actual => ({ ...actual, snmp_privacy_password: e.target.value }))}
                                              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                            />
                                          </div>
                                        </div>
                                      )}
                                    </>
                                  )}

                                  {mostrarCamposSai && (
                                    <label className="flex items-start gap-2 rounded-lg border border-blue-100 bg-blue-50 p-3">
                                    <input
                                      type="checkbox"
                                      checked={dispositivo.solicitar_mediciones_sai}
                                      onChange={(e) => setDispositivo(actual => ({
                                        ...actual,
                                        solicitar_mediciones_sai: e.target.checked,
                                      }))}
                                      className="mt-0.5 rounded border-slate-300 text-blue-600 focus-visible:ring-blue-500"
                                    />
                                    <span>
                                      <span className="block text-xs font-bold text-slate-700">Registrar carga y autonomía</span>
                                      <span className="mt-0.5 block text-xs text-slate-500">
                                        Consultar el SAI cada día a las 07:00 y escribir las mediciones en observaciones.
                                      </span>
                                    </span>
                                    </label>
                                  )}
                                </>
                              )}
                            </>
                          )}

                          {mostrarCamposHikvision && (!dispositivo.credenciales_configuradas || cambiarCredenciales) && (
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

                          {mostrarCamposHikvision && (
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
                          )}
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