import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useData } from '../context/DataContext';
import { Calendar, Clock, Plus, Edit2, Trash2, X, Settings2, ChevronDown } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import ModalTarea from '../components/modals/ModalTarea';
import ModalAgregarItem from '../components/modals/ModalAgregarItem';
import logoEmpresa from '../assets/Logo Transmandu.png';

const PDF_REPORT_BLUE = '#3159a4';
const PDF_REPORT_BLUE_RGB = [49, 89, 164];
const ITEMS_VELOCIDAD_POR_PAGINA = 5;

const dividirEnGrupos = (items, tamano) => {
  const grupos = [];
  for (let indice = 0; indice < items.length; indice += tamano) {
    grupos.push(items.slice(indice, indice + tamano));
  }
  return grupos;
};

const extraerTextoPdf = (celda) => {
  if (!celda) return '';
  const texto = String(celda.innerText || celda.textContent || '')
    .replace(/\u00a0/g, ' ')
    .replace(/\r/g, '');
  const lineas = texto.split('\n').map((linea) => linea.replace(/[ \t]+/g, ' ').trim());
  while (lineas.length && !lineas[0]) lineas.shift();
  while (lineas.length && !lineas[lineas.length - 1]) lineas.pop();

  if (celda.querySelector('.print-speed-spacer') && lineas.length) {
    lineas.unshift('');
  }
  return lineas.join('\n');
};

const PDF_EXPORT_STYLES = `
  .pdf-export {
    display: block !important;
    position: relative !important;
    width: 249.4mm !important;
    margin: 0 !important;
    padding: 0 !important;
    box-sizing: border-box !important;
    background: #fff !important;
    color: #111827 !important;
    font: 9px Arial, sans-serif !important;
  }
  .pdf-export .print-header,
  .pdf-export .routine-print-responsible {
    display: none !important;
  }
  .pdf-export .print-content-main {
    display: block;
    width: 100%;
    padding: 0;
  }
  .pdf-export .space-y-2 > :not([hidden]) ~ :not([hidden]) {
    margin-top: 2mm;
  }
  .pdf-export table {
    width: 100%;
    margin: 1mm 0 0;
    border-collapse: collapse;
    table-layout: fixed;
  }
  .pdf-export th,
  .pdf-export td {
    padding: 0.6mm 1.4mm 1.8mm;
    border: 0.25mm solid #b8c5e0;
    font-size: 9px;
    line-height: 1.25;
    text-align: center;
    text-transform: uppercase;
    vertical-align: middle !important;
    overflow-wrap: anywhere;
  }
  .pdf-export .routine-print-section {
    margin-bottom: 2mm;
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .pdf-export .routine-print-section-speed-test tr {
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .pdf-export .routine-print-speed-page {
    margin-bottom: 2mm;
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .pdf-export .routine-print-section-new-page {
    break-before: page;
    page-break-before: always;
  }
  .pdf-export .pdf-page-break-after {
    break-after: page;
    page-break-after: always;
  }
  .pdf-export .routine-print-table th:first-child,
  .pdf-export .routine-print-table td:first-child {
    padding-left: 1.5mm;
    text-align: left;
    white-space: normal;
    overflow-wrap: anywhere;
  }
  .pdf-export .routine-print-table thead th {
    background: #f0f3f8;
    color: ${PDF_REPORT_BLUE};
  }
  .pdf-export .routine-print-table .bg-gray-50 {
    background: #f9fafb;
  }
  .pdf-export .routine-print-table .bg-gray-100 {
    background: #f3f4f6;
  }
  .pdf-export .text-left-print {
    text-align: left;
  }
  .pdf-export .routine-print-section-title,
  .pdf-export .print-section-title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 2mm;
    padding: 1.5mm 2mm;
    border: 0.25mm solid ${PDF_REPORT_BLUE};
    background: ${PDF_REPORT_BLUE};
    color: #fff;
    font-size: 10px;
    font-weight: bold;
    text-transform: uppercase;
  }
  .pdf-export .print-speed-legend {
    display: flex;
    flex-wrap: wrap;
    gap: 1mm 2mm;
    color: #e8edff;
    font-size: 7px;
    font-weight: 600;
  }
  .pdf-export .print-speed-units {
    color: #fff;
    font-size: 8px;
    font-weight: 700;
  }
  .pdf-export .routine-print-section-speed-test .routine-print-table th,
  .pdf-export .routine-print-section-speed-test .routine-print-table td {
    padding: 0.5mm 1.1mm 1.5mm;
    font-size: 10px;
  }
  .pdf-export .routine-print-section-speed-test .print-section-title {
    padding: 2mm 2.5mm;
    font-size: 12px;
  }
  .pdf-export .print-speed-device {
    margin-bottom: 1.4mm;
    font-size: 10px;
    font-weight: bold;
    line-height: 1.4;
    white-space: normal;
    overflow-wrap: anywhere;
  }
  .pdf-export .print-speed-labels,
  .pdf-export .print-speed-values {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.6mm;
    line-height: 1.35;
    text-transform: none;
  }
  .pdf-export .print-speed-label {
    display: flex;
    width: fit-content;
    max-width: 100%;
    min-width: 8mm;
    min-height: 5mm;
    align-items: center;
    box-sizing: border-box;
    padding: 0 1.2mm;
    border-left: 0.6mm solid ${PDF_REPORT_BLUE};
    border-radius: 0.5mm;
    background: #f0f3f8;
    color: ${PDF_REPORT_BLUE};
    font-size: 9px;
    line-height: 1.35;
    white-space: normal;
    overflow-wrap: anywhere;
  }
  .pdf-export .print-speed-spacer,
  .pdf-export .print-speed-row {
    min-height: 5mm;
    line-height: 1.35;
  }
  .pdf-export .print-speed-row {
    font-size: 9px;
    white-space: nowrap;
  }
  .pdf-export .routine-print-section-speed-test .print-speed-device {
    font-size: 11px;
  }
  .pdf-export .routine-print-section-speed-test .print-speed-labels,
  .pdf-export .routine-print-section-speed-test .print-speed-values {
    gap: 0.5mm;
  }
  .pdf-export .routine-print-section-speed-test .print-speed-labels {
    margin-top: 0.6mm;
  }
  .pdf-export .routine-print-section-speed-test .print-speed-row,
  .pdf-export .routine-print-section-speed-test .print-speed-label {
    min-height: 4.8mm;
    line-height: 1.3;
    font-size: 10px;
  }
  .pdf-export .routine-print-section-speed-test .print-speed-label {
    height: 4.8mm;
  }
  .pdf-export .print-status-values {
    line-height: 1.3;
  }
  .pdf-export .print-observation {
    margin-top: 0.3mm;
    font-size: 8px;
    font-style: italic;
    line-height: 1.2;
    text-transform: none;
    white-space: normal;
  }
  .pdf-export .print-disk-lines {
    display: flex;
    flex-direction: column;
    gap: 0.6mm;
    line-height: 1.4;
  }
  .pdf-export .nonroutine-print-table th:first-child,
  .pdf-export .nonroutine-print-table td:first-child {
    width: 28%;
    text-align: left;
  }
  .pdf-export .print-footer {
    display: flex;
    justify-content: center;
    margin-top: 3mm;
    padding-top: 2mm;
    border-top: 0.25mm solid #111;
    page-break-inside: avoid;
  }
  .pdf-export .print-footer div {
    width: 33.33%;
    text-align: center;
  }
  .pdf-export .print-footer .firma-nombre {
    font-size: 10px;
    font-weight: bold;
    text-transform: uppercase;
  }
  .pdf-export .print-footer .firma-cargo {
    font-size: 8px;
    font-weight: bold;
    text-transform: uppercase;
  }
`;

// IDs de las secciones fijas (solo para referencia)
const IDS_FIJOS = [
  'conexion_servidores',
  'espacio_disco',
  'sistema_camaras',
  'test_velocidad',
  'respaldo_correos_avpro'
];

// Constante de configuración con nombres exactos de dispositivos
const SECCIONES_BITACORA_INICIAL = [
  {
    id: 'conexion_servidores',
    titulo: '1. Revisión de Conexión de Servidores (08:00 A.M.)',
    tipoContenido: 'status_check',
    items: [
      { id: 'sv-0001-orion', nombre: 'SV-0001 ORION' },
      { id: 'sv-0002-cetus', nombre: 'SV-0002 CETUS' },
      { id: 'sv-0003-vpn-0001', nombre: 'SV-0003-VPN-0001' },
      { id: 'sv-0004-sec-0001', nombre: 'SV-0004-SEC-0001' },
      { id: 'revision-sai', nombre: 'Revisión de Estado del SAI' }
    ]
  },
  {
    id: 'espacio_disco',
    titulo: '2. Revisión de Espacio en Disco (09:00 A.M.)',
    tipoContenido: 'disk_space',
    items: [
      { id: 'sv-0001-orion-disk', nombre: 'SV-0001 ORION', discos: ['C', 'D', 'E'] },
      { id: 'sv-0002-cetus-disk', nombre: 'SV-0002 CETUS', discos: ['C', 'D', 'E'] },
      { id: 'nb-0001-nas-synology', nombre: 'NB-0001 NAS SYNOLOGY', discos: ['VOL 1'] },
      { id: 'nvr-0001-ds-7616ni-q2-disk', nombre: 'NVR-0001-DS-7616NI-Q2', discos: ['HDD1', 'HDD2'] },
      { id: 'dvr-0001-ds-7116hghi-f1n-disk', nombre: 'DVR-0001-DS-7116HGHI-F1/N', discos: ['HDD1'] },
      { id: 'dske-0001', nombre: 'DSKE-0001', discos: ['HDD1'] },
      { id: 'dske-0002', nombre: 'DSKE-0002', discos: ['HDD1'] }
    ]
  },
  {
    id: 'sistema_camaras',
    titulo: '3. Revisión de Sistema de Cámaras (09:30 A.M.)',
    tipoContenido: 'status_check',
    items: [
      { id: 'nvr-0001-ds-7616ni-q2-cam', nombre: 'NVR-0001-DS-7616NI-Q2' },
      { id: 'dvr-0001-ds-7116hghi-f1n-cam', nombre: 'DVR-0001-DS-7116HGHI-F1/N' }
    ]
  },
  {
    id: 'test_velocidad',
    titulo: '4. Test de Velocidad Internet (08:30 A.M.)',
    tipoContenido: 'speed_test',
    items: [
      { id: 'ont-tv-zamora', nombre: 'ONT TV ZAMORA' },
      { id: 'ont-cantv', nombre: 'ONT CANTV' },
      { id: 'ont-starlink', nombre: 'ONT STARLINK' },
      { id: 'nodo-eth-compras', nombre: 'NODO ETH H13BE1N2 (COMPRAS)' },
      { id: 'nodo-eth-almacen', nombre: 'NODO ETH H1718CE1N1 (ALMACÉN)' },
      { id: 'nodo-eth-hidraulica', nombre: 'NODO ETH H1718CE2N1 (HIDRAULICA)' },
      { id: 'nodo-eth-it', nombre: 'NODO ETH H1718CE2N3 (IT)' },
      { id: 'ssid-tmdh7413b', nombre: 'SSID TMDH7413B' },
      { id: 'ssid-tmdh741718c', nombre: 'SSID TMDH741718C' },
      { id: 'ssid-starlink', nombre: 'SSID STARLINK' }
    ]
  },
  {
    id: 'respaldo_correos_avpro',
    titulo: '5. Respaldo de Correos Corporativos',
    tipoContenido: 'mixed_backups',
    subtablas: [
      {
        id: 'correos_corp',
        tituloSub: 'RESPALDO DE CORREOS CORPORATIVOS',
        tipo: 'status_check',
        items: [
          { id: 'backup-transmandu', nombre: 'TRANSMANDU' },
          { id: 'backup-hangar74', nombre: 'HANGAR 74' }
        ]
      }
    ]
  }
];

const DIAS_SEMANA = [
  { clave: 'lunes', nombre: 'LUNES' },
  { clave: 'martes', nombre: 'MARTES' },
  { clave: 'miercoles', nombre: 'MIÉRCOLES' },
  { clave: 'jueves', nombre: 'JUEVES' },
  { clave: 'viernes', nombre: 'VIERNES' },
  { clave: 'sabado', nombre: 'SÁBADO' },
  { clave: 'domingo', nombre: 'DOMINGO' }
];

const ChevronDownIcon = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="m6 9 6 6 6-6" />
  </svg>
);

const STORAGE_KEY_VALORES = 'tareas_valores_rutinarias';
const STORAGE_KEY_VALORES_POR_SEMANA = 'tareas_valores_rutinarias_por_semana';
const STORAGE_KEY_SEMANA_VALORES = 'tareas_rutinarias_semana_valores';
const STORAGE_KEY_SINCRONIZACION = 'tareas_rutinarias_backend_sincronizadas';
const STORAGE_KEY_MIGRACION_SENTIDO_VELOCIDAD = 'tareas_rutinarias_migracion_sentido_velocidad_v1';
const ID_RESPONSABLE_RUTINARIO = 'responsable_rutinario';
const ID_SECCION_RESPONSABLE_LEGACY = 'respaldo_correos_avpro';

const leerJsonLocal = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return { value: fallback, stored: false };
    return { value: JSON.parse(raw), stored: true };
  } catch (error) {
    console.error(`No se pudo leer ${key} desde el almacenamiento local:`, error);
    return { value: fallback, stored: true };
  }
};

const invertirCamposVelocidad = (valores) => {
  if (!valores || typeof valores !== 'object' || Array.isArray(valores)) return valores;

  const resultado = { ...valores };
  const bases = new Set(
    Object.keys(valores)
      .filter(key => key.endsWith('_bajada') || key.endsWith('_subida'))
      .map(key => key.slice(0, -7))
  );

  bases.forEach(base => {
    const claveBajada = `${base}_bajada`;
    const claveSubida = `${base}_subida`;
    const tieneBajada = Object.prototype.hasOwnProperty.call(valores, claveBajada);
    const tieneSubida = Object.prototype.hasOwnProperty.call(valores, claveSubida);

    if (tieneSubida) resultado[claveBajada] = valores[claveSubida];
    else delete resultado[claveBajada];
    if (tieneBajada) resultado[claveSubida] = valores[claveBajada];
    else delete resultado[claveSubida];
  });

  return resultado;
};

const invertirVelocidadesPorSemana = (valoresPorSemana) => {
  if (!valoresPorSemana || typeof valoresPorSemana !== 'object' || Array.isArray(valoresPorSemana)) {
    return valoresPorSemana;
  }

  return Object.fromEntries(
    Object.entries(valoresPorSemana).map(([semana, valores]) => [
      semana,
      invertirCamposVelocidad(valores),
    ])
  );
};

const invertirVelocidadesEnReportes = (reportes) => (
  Array.isArray(reportes)
    ? reportes.map(reporte => (
      reporte && typeof reporte === 'object' && !Array.isArray(reporte) && reporte.datos
        ? { ...reporte, datos: invertirCamposVelocidad(reporte.datos) }
        : reporte
    ))
    : reportes
);

const normalizarMedicionVelocidad = (valor) => {
  const texto = String(valor ?? '').trim();
  if (!texto) return '';
  if (!/^[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(texto)) return texto;

  const numero = Number(texto.replace(',', '.'));
  return Number.isFinite(numero) ? numero.toFixed(1).replace('.', ',') : texto;
};

const normalizarPing = (valor) => {
  const texto = String(valor ?? '').trim();
  if (!texto) return '';
  if (!/^[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(texto)) return texto;

  const numero = Number(texto.replace(',', '.'));
  return Number.isFinite(numero) ? String(Math.round(numero)) : texto;
};

const normalizarValoresVelocidad = (valores) => {
  if (!valores || typeof valores !== 'object' || Array.isArray(valores)) return valores;

  return Object.fromEntries(
    Object.entries(valores).map(([clave, valor]) => [
      clave,
      clave.endsWith('_ping')
        ? normalizarPing(valor)
        : /_(bajada|subida)$/.test(clave)
          ? normalizarMedicionVelocidad(valor)
          : valor,
    ])
  );
};

const migrarVelocidadesLocales = () => {
  let originales = [];

  try {
    if (localStorage.getItem(STORAGE_KEY_MIGRACION_SENTIDO_VELOCIDAD) === 'true') return;

    const claves = [
      STORAGE_KEY_VALORES,
      STORAGE_KEY_VALORES_POR_SEMANA,
      'tareas_historico_reportes',
    ];
    originales = claves.map(clave => [clave, localStorage.getItem(clave)]);
    const valores = originales[0][1] === null ? null : JSON.parse(originales[0][1]);
    const valoresPorSemana = originales[1][1] === null ? null : JSON.parse(originales[1][1]);
    const reportes = originales[2][1] === null ? null : JSON.parse(originales[2][1]);
    const migrados = [
      [STORAGE_KEY_VALORES, valores, invertirCamposVelocidad],
      [STORAGE_KEY_VALORES_POR_SEMANA, valoresPorSemana, invertirVelocidadesPorSemana],
      ['tareas_historico_reportes', reportes, invertirVelocidadesEnReportes],
    ];

    migrados.forEach(([clave, datos, transformar]) => {
      if (datos !== null) localStorage.setItem(clave, JSON.stringify(transformar(datos)));
    });
    localStorage.setItem(STORAGE_KEY_MIGRACION_SENTIDO_VELOCIDAD, 'true');
  } catch (error) {
    originales.forEach(([clave, valor]) => {
      try {
        if (valor === null) localStorage.removeItem(clave);
        else localStorage.setItem(clave, valor);
      } catch (errorAlRestaurar) {
        console.error(`No se pudo restaurar ${clave} tras fallar la migración local:`, errorAlRestaurar);
      }
    });
    console.error('No se pudieron invertir las velocidades locales de las tareas rutinarias:', error);
  }
};

const fusionarPorId = (remotos = [], locales = []) => {
  const resultado = new Map(remotos.map(item => [String(item.id), item]));

  locales.forEach(local => {
    const key = String(local.id);
    const remoto = resultado.get(key);
    if (!remoto) {
      resultado.set(key, local);
      return;
    }

    const combinado = { ...remoto, ...local };
    if (Array.isArray(remoto.items) || Array.isArray(local.items)) {
      combinado.items = fusionarPorId(remoto.items || [], local.items || []);
    }
    if (Array.isArray(remoto.subtablas) || Array.isArray(local.subtablas)) {
      combinado.subtablas = fusionarPorId(remoto.subtablas || [], local.subtablas || []);
    }
    resultado.set(key, combinado);
  });

  return [...resultado.values()];
};

const contarItemsSecciones = (secciones = []) => secciones.reduce((total, seccion) => (
  total +
  (Array.isArray(seccion.items) ? seccion.items.length : 0) +
  (Array.isArray(seccion.subtablas)
    ? seccion.subtablas.reduce(
      (totalSubtabla, subtabla) => totalSubtabla + (Array.isArray(subtabla.items) ? subtabla.items.length : 0),
      0
    )
    : 0)
), 0);

const fusionarValoresPorSemana = (remotos = {}, locales = {}) => {
  const resultado = { ...remotos };
  Object.entries(locales).forEach(([semana, valores]) => {
    resultado[semana] = {
      ...(resultado[semana] || {}),
      ...(valores || {}),
    };
  });
  return resultado;
};

const fusionarDatosRutinarios = (remotos, locales) => ({
  secciones_rutinarias: fusionarPorId(
    remotos.secciones_rutinarias || [],
    locales.secciones_rutinarias || []
  ),
  valores_rutinarias: {
    ...(remotos.valores_rutinarias || {}),
    ...(locales.valores_rutinarias || {}),
  },
  valores_por_semana: fusionarValoresPorSemana(
    remotos.valores_por_semana || {},
    locales.valores_por_semana || {}
  ),
  semana_valores: locales.semana_valores || remotos.semana_valores || '',
  historico_reportes: fusionarPorId(
    remotos.historico_reportes || [],
    locales.historico_reportes || []
  ),
  inicializado: true,
});

const normalizarListaDiscos = (valor) => (
  String(valor || '')
    .split(',')
    .map(disco => disco.trim().toUpperCase())
    .filter(Boolean)
);

const obtenerInicioSemanaTimestamp = (semanaTexto) => {
  const coincidencia = String(semanaTexto || '').match(/(\d{2})\/(\d{2})\/(\d{4})/);
  if (!coincidencia) return 0;
  return new Date(
    Number(coincidencia[3]),
    Number(coincidencia[2]) - 1,
    Number(coincidencia[1])
  ).getTime();
};

const obtenerRangoSemana = () => {
  const hoy = new Date();
  const diaActual = hoy.getDay();
  const distanciaAlLunes = diaActual === 0 ? -6 : 1 - diaActual;
  const lunes = new Date(hoy);
  lunes.setDate(hoy.getDate() + distanciaAlLunes);
  const domingo = new Date(lunes);
  domingo.setDate(lunes.getDate() + 6);
  const fFmt = (d) => d.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
  return `Semana del ${fFmt(lunes)} al ${fFmt(domingo)}`;
};

const NOMBRES_TIPOS_SECCION = {
  solo_observacion: 'Observaciones',
  status_check: 'Estado',
  success_check: 'Resultado',
  disk_space: 'Espacio en disco',
  speed_test: 'Prueba de velocidad',
  mixed_backups: 'Respaldos mixtos',
};

const OPCIONES_ESTADO_SECCION = {
  status_check: [
    { valor: 'linea', etiqueta: 'En línea', claseTexto: 'text-emerald-800', claseRadio: 'text-emerald-600' },
    { valor: 'offline', etiqueta: 'Fuera de línea', claseTexto: 'text-rose-800', claseRadio: 'text-rose-600' },
  ],
  success_check: [
    { valor: 'exitoso', etiqueta: 'Exitoso', claseTexto: 'text-emerald-800', claseRadio: 'text-emerald-600' },
    { valor: 'fallido', etiqueta: 'Fallido', claseTexto: 'text-rose-800', claseRadio: 'text-rose-600' },
  ],
};

export default function Tareas() {
  const { 
    configuracion, 
    cargarConfiguracion, 
    tareas, 
    agregarTarea, 
    eliminarTarea, 
    cargarTareasRutinarias,
    guardarTareasRutinarias,
    probarPingTareaRutinaria,
    cargarDispositivoTareaRutinaria,
    guardarDispositivoTareaRutinaria,
    eliminarDispositivoTareaRutinaria,
    personal,
    plataformasTest,
    userPermissions
  } = useData();

  const puedeCrear = userPermissions.includes('crear_tareas');
  const puedeEditar = userPermissions.includes('editar_tareas');
  const puedeEliminar = userPermissions.includes('eliminar_tareas');

  const datosLocalesRef = useRef(null);
  if (datosLocalesRef.current === null) {
    migrarVelocidadesLocales();
    const valoresLocales = leerJsonLocal(STORAGE_KEY_VALORES, {});
    const valoresPorSemanaLocales = leerJsonLocal(STORAGE_KEY_VALORES_POR_SEMANA, {});
    const semanaValoresLocal = leerJsonLocal(STORAGE_KEY_SEMANA_VALORES, '');
    const seccionesLocales = leerJsonLocal('tareas_secciones_rutinarias', SECCIONES_BITACORA_INICIAL);
    const reportesLocales = leerJsonLocal('tareas_historico_reportes', []);
    datosLocalesRef.current = {
      valores_rutinarias: valoresLocales.value && typeof valoresLocales.value === 'object' && !Array.isArray(valoresLocales.value)
        ? valoresLocales.value
        : {},
      valores_por_semana: valoresPorSemanaLocales.value && typeof valoresPorSemanaLocales.value === 'object' && !Array.isArray(valoresPorSemanaLocales.value)
        ? valoresPorSemanaLocales.value
        : {},
      semana_valores: typeof semanaValoresLocal.value === 'string' ? semanaValoresLocal.value : '',
      secciones_rutinarias: Array.isArray(seccionesLocales.value) ? seccionesLocales.value : SECCIONES_BITACORA_INICIAL,
      historico_reportes: Array.isArray(reportesLocales.value) ? reportesLocales.value : [],
      hayDatosLocales: valoresLocales.stored || valoresPorSemanaLocales.stored || seccionesLocales.stored || reportesLocales.stored,
    };
  }

  const [tabActiva, setTabActiva] = useState('rutinarias');
  const [valores, setValores] = useState(datosLocalesRef.current.valores_rutinarias);
  const [valoresPorSemana, setValoresPorSemana] = useState(datosLocalesRef.current.valores_por_semana);
  const [loading, setLoading] = useState(false);
  const [historicoReportes, setHistoricoReportes] = useState(datosLocalesRef.current.historico_reportes);
  const [correlativoRutinarias, setCorrelativoRutinarias] = useState('');
  const [correlativoNoRutinarias, setCorrelativoNoRutinarias] = useState('');
  const [errorCorrelativoRutinarias, setErrorCorrelativoRutinarias] = useState('');
  const [errorCorrelativoNoRutinarias, setErrorCorrelativoNoRutinarias] = useState('');
  const [pingEnEjecucion, setPingEnEjecucion] = useState(null);
  const [erroresPing, setErroresPing] = useState({});
  const [errorAlmacenamiento, setErrorAlmacenamiento] = useState('');
  const [restaurandoSecciones, setRestaurandoSecciones] = useState(false);
  const [errorRestauracionSecciones, setErrorRestauracionSecciones] = useState('');
  const [semanaSeleccionada, setSemanaSeleccionada] = useState('');
  const [valoresHistoricosEnEdicion, setValoresHistoricosEnEdicion] = useState(null);
  const [estadoPersistencia, setEstadoPersistencia] = useState('cargando');
  const [rutinasHidratadas, setRutinasHidratadas] = useState(false);
  const [intentoCargaRutinas, setIntentoCargaRutinas] = useState(0);
  const [reporteParaImprimir, setReporteParaImprimir] = useState(null);
  const [pdfGenerando, setPdfGenerando] = useState(false);
  const [pdfPreview, setPdfPreview] = useState(null);
  const [nodosDesplegados, setNodosDesplegados] = useState({});
  const [tareasNoRutinarias, setTareasNoRutinarias] = useState([]);
  const [nuevaTarea, setNuevaTarea] = useState({
    descripcion: '',
    diaAsignado: 'lunes',
    fechaInicio: '',
    fechaFin: '',
    prioridad: 'media',
    responsables: []
  });
  const [responsableSeleccionado, setResponsableSeleccionado] = useState('');

  const [seccionesRutinarias, setSeccionesRutinarias] = useState(datosLocalesRef.current.secciones_rutinarias);

  const [modalTareaOpen, setModalTareaOpen] = useState(false);
  const [tareaAEditar, setTareaAEditar] = useState(null);
  const [modalTareaSoloRutinaria, setModalTareaSoloRutinaria] = useState(false);

  const [modalAgregar, setModalAgregar] = useState({
    isOpen: false,
    seccionId: null,
    nombre: '',
    modo: 'agregar',
    itemId: null,
    permiteConfigurarDispositivo: false,
    tiposDispositivoPermitidos: [],
  });

  const plataforma1 = configuracion?.test_plataforma_1 || 'speedtest';
  const plataforma2 = configuracion?.test_plataforma_2 || 'gfiber';
  const plataforma3 = configuracion?.test_plataforma_3 || 'nperf';
  const plataformasRutina = useMemo(() => {
    const posiciones = new Map();
    (Array.isArray(plataformasTest) ? plataformasTest : []).forEach((plataforma, index) => {
      const nombre = String(plataforma?.nombre || '').trim().toLowerCase();
      if (nombre && !posiciones.has(nombre)) posiciones.set(nombre, index);
    });

    return [plataforma1, plataforma2, plataforma3]
      .map((nombre, index) => ({
        nombre,
        index,
        posicion: posiciones.get(String(nombre).trim().toLowerCase()) ?? Number.MAX_SAFE_INTEGER
      }))
      .sort((a, b) => a.posicion - b.posicion || a.index - b.index)
      .map(plataforma => plataforma.nombre);
  }, [plataformasTest, plataforma1, plataforma2, plataforma3]);
  const colaGuardadoRutinasRef = useRef(Promise.resolve());
  const temporizadorGuardadoRutinasRef = useRef(null);
  const saltarSiguienteAutoSyncRef = useRef(false);
  const guardarTareasRutinariasRef = useRef(guardarTareasRutinarias);
  const cargarTareasRutinariasRef = useRef(cargarTareasRutinarias);
  const valoresPorSemanaRef = useRef(valoresPorSemana);

  useEffect(() => {
    if (!pdfPreview) return undefined;

    const manejarEscape = (event) => {
      if (event.key === 'Escape') setPdfPreview(null);
    };
    window.addEventListener('keydown', manejarEscape);

    return () => {
      window.removeEventListener('keydown', manejarEscape);
      URL.revokeObjectURL(pdfPreview.url);
    };
  }, [pdfPreview]);

  useEffect(() => {
    valoresPorSemanaRef.current = valoresPorSemana;
  }, [valoresPorSemana]);

  useEffect(() => {
    guardarTareasRutinariasRef.current = guardarTareasRutinarias;
  }, [guardarTareasRutinarias]);

  useEffect(() => {
    cargarTareasRutinariasRef.current = cargarTareasRutinarias;
  }, [cargarTareasRutinarias]);

  const guardarRutinasEnCola = useCallback((datos) => {
    const semanaValores = datos.semana_valores || obtenerRangoSemana();
    const valoresActuales = datos.valores_rutinarias || {};
    const valoresPorSemanaActualizados = {
      ...valoresPorSemanaRef.current,
      ...(datos.valores_por_semana || {}),
      [semanaValores]: valoresActuales,
    };
    const guardado = colaGuardadoRutinasRef.current
      .catch(() => undefined)
      .then(() => guardarTareasRutinariasRef.current({
        ...datos,
        valores_rutinarias: valoresActuales,
        valores_por_semana: valoresPorSemanaActualizados,
        semana_valores: semanaValores,
        inicializado: true,
      }));
    colaGuardadoRutinasRef.current = guardado;
    return guardado;
  }, []);

  const guardarMarcaSincronizacion = () => {
    try {
      localStorage.setItem(STORAGE_KEY_SINCRONIZACION, 'true');
    } catch (error) {
      console.error('No se pudo actualizar la marca de sincronización local:', error);
    }
  };

  const limpiarMarcaSincronizacion = () => {
    try {
      localStorage.removeItem(STORAGE_KEY_SINCRONIZACION);
    } catch (error) {
      console.error('No se pudo invalidar la marca de sincronización local:', error);
    }
  };

  const marcarDatosLocales = () => {
    datosLocalesRef.current.hayDatosLocales = true;
  };

  const sincronizarSnapshotRutinas = async (datos) => {
    if (temporizadorGuardadoRutinasRef.current) {
      clearTimeout(temporizadorGuardadoRutinasRef.current);
      temporizadorGuardadoRutinasRef.current = null;
    }
    setEstadoPersistencia('guardando');
    try {
      await guardarRutinasEnCola(datos);
      guardarMarcaSincronizacion();
      setEstadoPersistencia('guardado');
    } catch (error) {
      limpiarMarcaSincronizacion();
      setEstadoPersistencia('error');
      throw error;
    }
  };

  const analistasSoporte = useMemo(() => {
    if (!personal || personal.length === 0) return [];
    const normalize = (str) => {
      if (!str) return '';
      return str.toUpperCase().trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    };

    return personal.filter(p => {
      const cargo = normalize(p.cargo || '');
      const esAnalista = cargo.includes('ANALISTA DE SOPORTE') && 
                         (cargo.includes('TECNICO') || cargo.includes('TECNICO')); 
      let deptoNombre = '';
      if (p.departamento) {
        if (typeof p.departamento === 'object') deptoNombre = p.departamento.nombre || '';
        else deptoNombre = p.departamento;
      }
      const depto = normalize(deptoNombre);
      const esJefatura = depto.includes('JEFATURA') && depto.includes('SOPORTE');

      if (!esJefatura && p.jefatura) {
        let jefaturaNombre = '';
        if (typeof p.jefatura === 'object') jefaturaNombre = p.jefatura.nombre || '';
        else jefaturaNombre = p.jefatura;
        const jefatura = normalize(jefaturaNombre);
        if (jefatura.includes('JEFATURA') && jefatura.includes('SOPORTE')) return esAnalista;
      }
      return esAnalista && esJefatura;
    });
  }, [personal]);

  const personalResponsable = analistasSoporte;

  useEffect(() => {
    if (cargarConfiguracion) cargarConfiguracion();
  }, []);

  useEffect(() => {
    const noRutinarias = (tareas || []).filter(t => t.tipo === 'no-rutinaria' && !t.completada);
    setTareasNoRutinarias(noRutinarias);
  }, [tareas]);

  useEffect(() => {
    let cancelado = false;

    const hidratarRutinas = async () => {
      setEstadoPersistencia('cargando');
      try {
        const remoto = await cargarTareasRutinariasRef.current();
        if (cancelado) return;

        const local = datosLocalesRef.current;
        const sincronizadoAntes = localStorage.getItem(STORAGE_KEY_SINCRONIZACION) === 'true';
        let datos;
        let debeGuardar = false;
        const semanaActual = obtenerRangoSemana();

        if (remoto.inicializado) {
          if (!sincronizadoAntes && local.hayDatosLocales) {
            datos = fusionarDatosRutinarios(remoto, local);
            debeGuardar = true;
          } else {
            datos = {
              secciones_rutinarias: Array.isArray(remoto.secciones_rutinarias) ? remoto.secciones_rutinarias : [],
              valores_rutinarias: remoto.valores_rutinarias || {},
              valores_por_semana: remoto.valores_por_semana || {},
              semana_valores: remoto.semana_valores || '',
              historico_reportes: Array.isArray(remoto.historico_reportes) ? remoto.historico_reportes : [],
              inicializado: true,
            };
          }
          if (!remoto.valores_por_semana || remoto.semana_valores !== semanaActual) {
            debeGuardar = true;
          }
        } else {
          datos = fusionarDatosRutinarios(
            remoto,
            local.hayDatosLocales
              ? local
              : { ...local, secciones_rutinarias: SECCIONES_BITACORA_INICIAL }
          );
          debeGuardar = true;
        }

        const valoresPorSemanaDatos = { ...(datos.valores_por_semana || {}) };
        const semanaValoresAnterior = datos.semana_valores || semanaActual;
        const valoresAnteriores = datos.valores_rutinarias || {};
        if (
          !Object.prototype.hasOwnProperty.call(valoresPorSemanaDatos, semanaValoresAnterior) &&
          Object.keys(valoresAnteriores).length > 0
        ) {
          valoresPorSemanaDatos[semanaValoresAnterior] = valoresAnteriores;
        }

        const valoresSemanaActual = Object.prototype.hasOwnProperty.call(valoresPorSemanaDatos, semanaActual)
          ? valoresPorSemanaDatos[semanaActual]
          : (semanaValoresAnterior === semanaActual ? valoresAnteriores : {});
        const datosHidratados = {
          ...datos,
          valores_rutinarias: valoresSemanaActual,
          valores_por_semana: valoresPorSemanaDatos,
          semana_valores: semanaActual,
        };

        setSeccionesRutinarias(datosHidratados.secciones_rutinarias);
        setValores(valoresSemanaActual);
        setValoresPorSemana(valoresPorSemanaDatos);
        setHistoricoReportes(datosHidratados.historico_reportes);
        setRutinasHidratadas(true);

        if (debeGuardar) {
          setEstadoPersistencia('guardando');
          await guardarRutinasEnCola(datosHidratados);
          if (cancelado) return;
        }

        guardarMarcaSincronizacion();
        setEstadoPersistencia('guardado');
      } catch (error) {
        if (cancelado) return;
        limpiarMarcaSincronizacion();
        console.error('No se pudieron cargar o inicializar las tareas rutinarias del servidor:', error);
        setEstadoPersistencia('error');
      }
    };

    hidratarRutinas();
    return () => {
      cancelado = true;
    };
  }, [intentoCargaRutinas, guardarRutinasEnCola]);

  useEffect(() => {
    if (!rutinasHidratadas) return;
    const semanaActual = obtenerRangoSemana();
    setValoresPorSemana(prev => ({
      ...prev,
      [semanaActual]: valores,
    }));
  }, [valores, rutinasHidratadas]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_VALORES, JSON.stringify(valores));
      localStorage.setItem(STORAGE_KEY_VALORES_POR_SEMANA, JSON.stringify(valoresPorSemana));
      localStorage.setItem(STORAGE_KEY_SEMANA_VALORES, JSON.stringify(obtenerRangoSemana()));
      localStorage.setItem('tareas_secciones_rutinarias', JSON.stringify(seccionesRutinarias));
      localStorage.setItem('tareas_historico_reportes', JSON.stringify(historicoReportes));
    } catch (error) {
      limpiarMarcaSincronizacion();
      console.error('No se pudo guardar la copia local de las tareas rutinarias:', error);
      setEstadoPersistencia('error');
    }

    datosLocalesRef.current = {
      valores_rutinarias: valores,
      valores_por_semana: valoresPorSemana,
      semana_valores: obtenerRangoSemana(),
      secciones_rutinarias: seccionesRutinarias,
      historico_reportes: historicoReportes,
      hayDatosLocales: datosLocalesRef.current.hayDatosLocales,
    };
  }, [valores, valoresPorSemana, seccionesRutinarias, historicoReportes, rutinasHidratadas]);

  useEffect(() => () => {
    if (temporizadorGuardadoRutinasRef.current === null) return;

    clearTimeout(temporizadorGuardadoRutinasRef.current);
    temporizadorGuardadoRutinasRef.current = null;
    const snapshotLocal = datosLocalesRef.current;
    guardarRutinasEnCola({
      secciones_rutinarias: snapshotLocal.secciones_rutinarias,
      valores_rutinarias: snapshotLocal.valores_rutinarias,
      valores_por_semana: snapshotLocal.valores_por_semana,
      semana_valores: snapshotLocal.semana_valores,
      historico_reportes: snapshotLocal.historico_reportes,
    })
      .then(guardarMarcaSincronizacion)
      .catch(error => console.error('No se pudieron guardar los cambios pendientes al salir:', error));
  }, [guardarRutinasEnCola]);

  useEffect(() => {
    if (!rutinasHidratadas) return undefined;
    if (saltarSiguienteAutoSyncRef.current) {
      saltarSiguienteAutoSyncRef.current = false;
      return undefined;
    }

    const temporizador = setTimeout(async () => {
      if (temporizadorGuardadoRutinasRef.current === temporizador) {
        temporizadorGuardadoRutinasRef.current = null;
      }
      setEstadoPersistencia('guardando');
      try {
        await guardarRutinasEnCola({
          secciones_rutinarias: seccionesRutinarias,
          valores_rutinarias: valores,
          valores_por_semana: valoresPorSemana,
          semana_valores: obtenerRangoSemana(),
          historico_reportes: historicoReportes,
        });
        guardarMarcaSincronizacion();
        setEstadoPersistencia('guardado');
      } catch (error) {
        limpiarMarcaSincronizacion();
        console.error('No se pudieron sincronizar las tareas rutinarias:', error);
        setEstadoPersistencia('error');
      }
    }, 700);
    temporizadorGuardadoRutinasRef.current = temporizador;

    return () => {
      clearTimeout(temporizador);
      if (temporizadorGuardadoRutinasRef.current === temporizador) {
        temporizadorGuardadoRutinasRef.current = null;
      }
    };
  }, [seccionesRutinarias, valores, valoresPorSemana, historicoReportes, rutinasHidratadas, guardarRutinasEnCola]);

  const toggleNodo = (id) => {
    setNodosDesplegados(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleStatus = (itemId, dia, campo, valor) => {
    const key = `${itemId}_${dia}_${campo}`;
    if (esSemanaActualSeleccionada) {
      marcarDatosLocales();
      setValores(prev => ({ ...prev, [key]: prev[key] === valor ? '' : valor }));
      return;
    }
    if (!valoresHistoricosEnEdicion) return;
    setValoresHistoricosEnEdicion(prev => {
      const actual = prev || valoresVisibles;
      return { ...actual, [key]: actual[key] === valor ? '' : valor };
    });
  };

  const handleInputChange = (itemId, dia, campo, valor) => {
    const key = `${itemId}_${dia}_${campo}`;
    if (esSemanaActualSeleccionada) {
      marcarDatosLocales();
      setValores(prev => ({ ...prev, [key]: valor }));
      return;
    }
    if (!valoresHistoricosEnEdicion) return;
    setValoresHistoricosEnEdicion(prev => ({ ...(prev || valoresVisibles), [key]: valor }));
  };

  const actualizarConfiguracionPing = (seccionId, itemId, campo, valor) => {
    marcarDatosLocales();
    setErroresPing(prev => ({ ...prev, [itemId]: '' }));
    setSeccionesRutinarias(prev => prev.map(seccion => (
      seccion.id !== seccionId
        ? seccion
        : {
          ...seccion,
          items: (seccion.items || []).map(item => (
            item.id === itemId ? { ...item, [campo]: valor } : item
          )),
        }
    )));
  };

  const handleProbarPing = async (itemId) => {
    if (!rutinasHidratadas) return;

    const item = seccionesRutinarias
      .filter(seccion => seccion.tipoContenido === 'status_check')
      .flatMap(seccion => seccion.items || [])
      .find(elemento => elemento.id === itemId);
    if (!item || typeof item.pingHost !== 'string' || !item.pingHost.trim()) {
      setErroresPing(prev => ({
        ...prev,
        [itemId]: 'Configure una IP o hostname antes de probar el ping.',
      }));
      return;
    }

    setPingEnEjecucion(itemId);
    setErroresPing(prev => ({ ...prev, [itemId]: '' }));
    try {
      await sincronizarSnapshotRutinas({
        secciones_rutinarias: seccionesRutinarias,
        valores_rutinarias: valores,
        valores_por_semana: valoresPorSemana,
        semana_valores: obtenerRangoSemana(),
        historico_reportes: historicoReportes,
      });
      const resultado = await probarPingTareaRutinaria(itemId);
      setSeccionesRutinarias(resultado.secciones_rutinarias);
      setValores(resultado.valores_rutinarias);
      setValoresPorSemana(resultado.valores_por_semana);
    } catch (error) {
      console.error(`No se pudo ejecutar el ping para ${itemId}:`, error);
      const mensaje = error.response?.data?.errors?.pingHost?.[0]
        || error.response?.data?.message
        || 'No se pudo ejecutar el ping. Verifique la conexión e intente de nuevo.';
      setErroresPing(prev => ({ ...prev, [itemId]: mensaje }));
    } finally {
      setPingEnEjecucion(null);
    }
  };

  const handleRestaurarSeccionesDesdeReporte = async (reporte) => {
    if (!reporte || restaurandoSecciones) return;

    const itemsActuales = contarItemsSecciones(seccionesRutinarias);
    const itemsDelReporte = contarItemsSecciones(reporte.seccionesSnapshot);
    if (itemsDelReporte <= itemsActuales) {
      setErrorRestauracionSecciones('El reporte seleccionado no contiene más elementos que la estructura actual.');
      return;
    }

    const confirmar = window.confirm(
      `Se restaurarán ${itemsDelReporte} elementos desde el reporte de ${reporte.semanaTexto || 'la semana seleccionada'}. Se conservarán los valores semanales y la configuración ping actual. ¿Continuar?`
    );
    if (!confirmar) return;

    const seccionesRecuperadas = fusionarPorId(reporte.seccionesSnapshot, seccionesRutinarias);
    setRestaurandoSecciones(true);
    setErrorRestauracionSecciones('');

    try {
      await sincronizarSnapshotRutinas({
        secciones_rutinarias: seccionesRecuperadas,
        valores_rutinarias: valores,
        valores_por_semana: valoresPorSemana,
        semana_valores: obtenerRangoSemana(),
        historico_reportes: historicoReportes,
      });
      setSeccionesRutinarias(seccionesRecuperadas);
      marcarDatosLocales();
    } catch (error) {
      console.error('No se pudo restaurar la estructura desde el reporte rutinario:', error);
      setErrorRestauracionSecciones(
        'No se pudo guardar la estructura recuperada. La copia del reporte sigue disponible para volver a intentarlo.'
      );
    } finally {
      setRestaurandoSecciones(false);
    }
  };

  const obtenerResponsableRutinario = (valoresFuente, dia) => (
    valoresFuente[`responsable_${ID_RESPONSABLE_RUTINARIO}_${dia}_nombre`]
    || valoresFuente[`responsable_${ID_SECCION_RESPONSABLE_LEGACY}_${dia}_nombre`]
    || ''
  );

  const handleResponsableChange = (dia, nombre) => {
    const key = `responsable_${ID_RESPONSABLE_RUTINARIO}_${dia}_nombre`;
    if (esSemanaActualSeleccionada) {
      marcarDatosLocales();
      setValores(prev => ({ ...prev, [key]: nombre }));
      return;
    }
    if (!valoresHistoricosEnEdicion) return;
    setValoresHistoricosEnEdicion(prev => ({ ...(prev || valoresVisibles), [key]: nombre }));
  };

  const agregarItemASeccion = (seccionId, nombreItem) => {
    if (!nombreItem || !nombreItem.trim()) { alert('El nombre no puede estar vacío.'); return; }
    marcarDatosLocales();
    setSeccionesRutinarias(prev => prev.map(seccion => {
      if (seccion.id !== seccionId) return seccion;
      const nuevoId = `${seccion.id}-${Date.now()}`;
      if (seccion.tipoContenido === 'mixed_backups') {
        const nuevasSubtablas = seccion.subtablas.map((sub, idx) => {
          if (idx === 0) return { ...sub, items: [...sub.items, { id: `${sub.id}-${Date.now()}`, nombre: nombreItem.trim() }] };
          return sub;
        });
        return { ...seccion, subtablas: nuevasSubtablas };
      } else {
        const nuevoItem = { id: nuevoId, nombre: nombreItem.trim() };
        if (seccion.tipoContenido === 'disk_space') {
          nuevoItem.discos = Array.isArray(seccion.discosPredeterminados) && seccion.discosPredeterminados.length
            ? seccion.discosPredeterminados
            : ['C', 'D', 'E'];
        }
        return { ...seccion, items: [...(seccion.items || []), nuevoItem] };
      }
    }));
  };

  const editarItem = (seccionId, itemId, nuevoNombre, configuracionDispositivo = null) => {
    if (!nuevoNombre || !nuevoNombre.trim()) { alert('El nombre no puede estar vacío.'); return; }
    marcarDatosLocales();
    setSeccionesRutinarias(prev => prev.map(seccion => {
      if (seccion.id !== seccionId) return seccion;
      if (seccion.tipoContenido === 'mixed_backups') {
        const nuevasSubtablas = seccion.subtablas.map(sub => ({
          ...sub,
          items: sub.items.map(item => item.id === itemId ? { ...item, nombre: nuevoNombre.trim() } : item)
        }));
        return { ...seccion, subtablas: nuevasSubtablas };
      } else {
        return {
          ...seccion,
          items: seccion.items.map(item => {
            if (item.id !== itemId) return item;
            const itemActualizado = { ...item, nombre: nuevoNombre.trim() };
            if (
              item.almacenamientoOrigen === 'hikvision' &&
              !configuracionDispositivo?.solicitar_almacenamiento
            ) {
              delete itemActualizado.almacenamientoAutomatico;
              delete itemActualizado.almacenamientoUltimaLectura;
              delete itemActualizado.almacenamientoOrigen;
            }
            if (
              item.saiAutomatico &&
              !configuracionDispositivo?.solicitar_mediciones_sai
            ) {
              delete itemActualizado.saiAutomatico;
              delete itemActualizado.saiUltimaLectura;
            }
            return itemActualizado;
          })
        };
      }
    }));
  };

  const eliminarItem = (seccionId, itemId) => {
    if (!window.confirm('¿Está seguro de eliminar este elemento?')) return;
    marcarDatosLocales();
    setValores(prev => Object.fromEntries(
      Object.entries(prev).filter(([key]) => !key.startsWith(`${itemId}_`))
    ));
    setSeccionesRutinarias(prev => prev.map(seccion => {
      if (seccion.id !== seccionId) return seccion;
      if (seccion.tipoContenido === 'mixed_backups') {
        const nuevasSubtablas = seccion.subtablas.map(sub => ({
          ...sub,
          items: sub.items.filter(item => item.id !== itemId)
        }));
        return { ...seccion, subtablas: nuevasSubtablas };
      } else {
        return { ...seccion, items: seccion.items.filter(item => item.id !== itemId) };
      }
    }));
  };

  const abrirModalAgregar = (seccionId) => {
    const seccion = seccionesRutinarias.find(item => item.id === seccionId);
    setModalAgregar({
      isOpen: true,
      seccionId,
      nombre: '',
      modo: 'agregar',
      itemId: null,
      permiteConfigurarDispositivo: seccion?.tipoContenido === 'disk_space',
      tiposDispositivoPermitidos: seccion?.tipoContenido === 'disk_space' ? ['grabador'] : [],
    });
  };

  const abrirModalEditar = (seccionId, item) => {
    const seccion = seccionesRutinarias.find(actual => actual.id === seccionId);
    setModalAgregar({
      isOpen: true,
      seccionId,
      nombre: item.nombre,
      modo: 'editar',
      itemId: item.id,
      permiteConfigurarDispositivo: seccion?.tipoContenido === 'disk_space' ||
        (seccion?.tipoContenido === 'status_check' && item.id === 'revision-sai'),
      tiposDispositivoPermitidos: seccion?.tipoContenido === 'disk_space'
        ? ['grabador']
        : seccion?.tipoContenido === 'status_check' && item.id === 'revision-sai' ? ['sai'] : [],
    });
  };

  const confirmarAccionItem = async (nombre, configuracionDispositivo) => {
    const { seccionId, modo, itemId, permiteConfigurarDispositivo } = modalAgregar;
    if (modo === 'agregar') agregarItemASeccion(seccionId, nombre);
    else if (modo === 'editar' && itemId) {
      if (permiteConfigurarDispositivo) {
        if (configuracionDispositivo.tipo_dispositivo) {
          const datosDispositivo = configuracionDispositivo.tipo_dispositivo === 'sai'
            ? {
              tipo_dispositivo: configuracionDispositivo.tipo_dispositivo,
              fabricante: configuracionDispositivo.fabricante,
              base_url: configuracionDispositivo.base_url,
              snmp_version: configuracionDispositivo.snmp_version,
              snmp_port: configuracionDispositivo.snmp_port,
              snmp_community: configuracionDispositivo.snmp_community,
              snmp_security_name: configuracionDispositivo.snmp_security_name,
              snmp_security_level: configuracionDispositivo.snmp_security_level,
              snmp_auth_protocol: configuracionDispositivo.snmp_auth_protocol,
              snmp_auth_password: configuracionDispositivo.snmp_auth_password,
              snmp_privacy_protocol: configuracionDispositivo.snmp_privacy_protocol,
              snmp_privacy_password: configuracionDispositivo.snmp_privacy_password,
              solicitar_mediciones_sai: configuracionDispositivo.solicitar_mediciones_sai,
            }
            : {
              tipo_dispositivo: configuracionDispositivo.tipo_dispositivo,
              fabricante: configuracionDispositivo.fabricante,
              base_url: configuracionDispositivo.base_url,
              username: configuracionDispositivo.username,
              password: configuracionDispositivo.password,
              solicitar_almacenamiento: configuracionDispositivo.solicitar_almacenamiento,
            };
          await guardarDispositivoTareaRutinaria(itemId, datosDispositivo);
        } else {
          await eliminarDispositivoTareaRutinaria(itemId);
        }
      }
      editarItem(seccionId, itemId, nombre, configuracionDispositivo);
    }
  };

  const abrirModalEditarSeccion = (seccion) => {
    setTareaAEditar({
      ...seccion,
      seccionId: seccion.id,
      descripcion: seccion.titulo,
    });
    setModalTareaSoloRutinaria(true);
    setModalTareaOpen(true);
  };

  const eliminarSeccion = (seccionId) => {
    if (!window.confirm('¿Está seguro de eliminar esta tarea y todos sus elementos?')) return;
    marcarDatosLocales();
    const seccion = seccionesRutinarias.find(item => item.id === seccionId);
    const idsItems = (seccion?.items || []).map(item => item.id);
    (seccion?.subtablas || []).forEach(subtabla => {
      idsItems.push(...(subtabla.items || []).map(item => item.id));
    });
    setSeccionesRutinarias(prev => prev.filter(seccion => seccion.id !== seccionId));
    setValores(prev => Object.fromEntries(
      Object.entries(prev).filter(([key]) => (
        !idsItems.some(itemId => key.startsWith(`${itemId}_`))
      ))
    ));
  };

  const handleGuardarTarea = async (payload) => {
    if (payload.tipo !== 'rutinaria') {
      await agregarTarea(payload);
      setModalTareaOpen(false);
      setTareaAEditar(null);
      return;
    }

    if (!rutinasHidratadas) {
      throw new Error('Las tareas rutinarias aún no se han cargado desde el servidor.');
    }

    const tipoContenido = payload.tipoContenido || 'solo_observacion';
    const discosPredeterminados = normalizarListaDiscos(payload.discosPredeterminados);
    let seccionesActualizadas;

    if (tareaAEditar?.seccionId) {
      seccionesActualizadas = seccionesRutinarias.map(seccion => {
        if (seccion.id !== tareaAEditar.seccionId) return seccion;

        const itemsActuales = seccion.tipoContenido === 'mixed_backups'
          ? (seccion.subtablas || []).flatMap(subtabla => subtabla.items || [])
          : (seccion.items || []);
        const seccionActualizada = {
          ...seccion,
          titulo: payload.descripcion.trim(),
          proyecto: payload.proyecto.trim() || seccion.proyecto || '',
          tipoContenido,
        };

        if (tipoContenido === 'mixed_backups') return seccionActualizada;

        delete seccionActualizada.subtablas;
        seccionActualizada.items = itemsActuales.map(item => (
          tipoContenido === 'disk_space' && (!Array.isArray(item.discos) || item.discos.length === 0)
            ? { ...item, discos: discosPredeterminados.length ? discosPredeterminados : ['C', 'D', 'E'] }
            : item
        ));

        if (tipoContenido === 'disk_space') {
          seccionActualizada.discosPredeterminados = discosPredeterminados.length
            ? discosPredeterminados
            : ['C', 'D', 'E'];
        }

        return seccionActualizada;
      });
    } else {
      const nuevaSeccion = {
        id: `seccion-${Date.now()}`,
        titulo: payload.descripcion.trim(),
        proyecto: payload.proyecto.trim(),
        tipoContenido,
        items: [],
      };
      if (tipoContenido === 'disk_space') {
        nuevaSeccion.discosPredeterminados = discosPredeterminados.length
          ? discosPredeterminados
          : ['C', 'D', 'E'];
      }
      seccionesActualizadas = [...seccionesRutinarias, nuevaSeccion];
    }

    await sincronizarSnapshotRutinas({
      secciones_rutinarias: seccionesActualizadas,
      valores_rutinarias: valores,
      historico_reportes: historicoReportes,
    });
    marcarDatosLocales();
    setSeccionesRutinarias(seccionesActualizadas);
    setModalTareaOpen(false);
    setTareaAEditar(null);
  };

  const abrirModalNuevaTareaRutinaria = () => {
    setTareaAEditar(null);
    setModalTareaSoloRutinaria(true);
    setModalTareaOpen(true);
  };

  const agregarResponsable = () => {
    if (!responsableSeleccionado) { alert('Seleccione un responsable de la lista.'); return; }
    const responsable = analistasSoporte.find(p => p.id === parseInt(responsableSeleccionado));
    if (!responsable) return;
    if (nuevaTarea.responsables.some(r => r.id === responsable.id)) { alert('Este responsable ya está agregado.'); return; }
    setNuevaTarea(prev => ({
      ...prev,
      responsables: [...prev.responsables, { id: responsable.id, nombre: responsable.nombre_completo }]
    }));
    setResponsableSeleccionado('');
  };

  const eliminarResponsable = (id) => {
    setNuevaTarea(prev => ({ ...prev, responsables: prev.responsables.filter(r => r.id !== id) }));
  };

  const handleAgregarTareaNoRutinaria = async (e) => {
    e.preventDefault();
    if (!nuevaTarea.descripcion.trim()) { alert("Por favor, ingrese la descripción de la tarea."); return; }
    if (nuevaTarea.responsables.length === 0) { alert("Debe agregar al menos un responsable."); return; }
    try {
      const responsablesStr = nuevaTarea.responsables.map(r => r.nombre).join(', ');
      const payload = {
        codigo: `TAR-${Date.now()}`,
        descripcion: nuevaTarea.descripcion,
        proyecto: 'No Rutinaria',
        clasificacion: 'no-rutinaria',
        prioridad: nuevaTarea.prioridad,
        dia_asignado: nuevaTarea.diaAsignado,
        fecha_inicio: nuevaTarea.fechaInicio || new Date().toISOString().split('T')[0],
        fecha_fin: nuevaTarea.fechaFin || null,
        responsables: responsablesStr,
        personal: 'SOPORTE IT',
        tipo: 'no-rutinaria',
        completada: false,
        categoria: 'Mantenimiento'
      };
      const nuevaTareaCreada = await agregarTarea(payload);
      setTareasNoRutinarias(prev => [...prev, nuevaTareaCreada]);
      setNuevaTarea({ descripcion: '', diaAsignado: 'lunes', fechaInicio: '', fechaFin: '', prioridad: 'media', responsables: [] });
      setResponsableSeleccionado('');
    } catch (error) {
      console.error('Error al agregar tarea no rutinaria:', error);
      alert('Error al guardar la tarea. Intente de nuevo.');
    }
  };

  const handleEliminarTareaNoRutinaria = async (id) => {
    if (!window.confirm('¿Está seguro de eliminar esta tarea?')) return;
    try {
      await eliminarTarea(id);
      setTareasNoRutinarias(prev => prev.filter(t => t.id !== id));
    } catch (error) {
      console.error('Error al eliminar tarea:', error);
      alert('Error al eliminar la tarea.');
    }
  };

  // ============================================================
  // FUNCIÓN PARA GENERAR CÓDIGO CORRELATIVO
  // ============================================================
  const obtenerPrefijoCronograma = (tipo) => (
    tipo === 'rutinarias' ? 'TMD-DIP-TRU' : 'TMD-DIP-CRO'
  );

  const obtenerCorrelativosUsados = (tipo) => {
    const prefijo = obtenerPrefijoCronograma(tipo);
    const prefijosValidos = tipo === 'rutinarias'
      ? [`${prefijo}-D-`, `${prefijo}-`]
      : [`${prefijo}-`];

    return historicoReportes.flatMap((reporte) => {
      if (reporte.tipoReporte !== tipo) return [];
      const codigo = String(reporte.codigo || '');
      const prefijoUsado = prefijosValidos.find((valor) => codigo.startsWith(valor));
      if (!prefijoUsado) return [];
      const numero = codigo.slice(prefijoUsado.length);
      return /^\d+$/.test(numero) ? [Number(numero)] : [];
    });
  };

  const obtenerSiguienteCorrelativo = (tipo) => (
    Math.max(0, ...obtenerCorrelativosUsados(tipo)) + 1
  );

  const validarCorrelativo = (tipo, numero) => {
    const numeroNormalizado = String(numero).trim();
    const numeroNumerico = Number(numeroNormalizado);
    if (!numeroNormalizado || !Number.isSafeInteger(numeroNumerico) || numeroNumerico < 1) {
      return 'Ingrese un número correlativo entero mayor que cero.';
    }
    if (obtenerCorrelativosUsados(tipo).includes(numeroNumerico)) {
      return `El número ${numeroNumerico} ya está asignado a un reporte de este tipo.`;
    }
    return '';
  };

  const generarCodigoCronograma = (tipo, numero) => (
    `${obtenerPrefijoCronograma(tipo)}-${String(Number(numero)).padStart(5, '0')}`
  );

  const bloquearEnvioConEnter = (e) => {
    if (e.key === 'Enter') e.preventDefault();
  };

  const guardarEdicionHistorica = async () => {
    if (!rutinasHidratadas || !valoresHistoricosEnEdicion) return;

    const valoresActualizados = normalizarValoresVelocidad(valoresHistoricosEnEdicion);
    const valoresPorSemanaActualizados = {
      ...valoresPorSemana,
      [semanaVisible]: valoresActualizados,
    };
    const reportesActualizados = reporteSemanaVisible
      ? historicoReportes.map(reporte => (
        String(reporte.id) === String(reporteSemanaVisible.id)
          ? { ...reporte, datos: valoresActualizados }
          : reporte
      ))
      : historicoReportes;

    setLoading(true);
    try {
      await sincronizarSnapshotRutinas({
        secciones_rutinarias: seccionesRutinarias,
        valores_rutinarias: valores,
        valores_por_semana: valoresPorSemanaActualizados,
        semana_valores: obtenerRangoSemana(),
        historico_reportes: reportesActualizados,
      });
      marcarDatosLocales();
      saltarSiguienteAutoSyncRef.current = true;
      setValoresPorSemana(valoresPorSemanaActualizados);
      setHistoricoReportes(reportesActualizados);
      setValoresHistoricosEnEdicion(null);
    } catch (error) {
      console.error('No se pudieron guardar los cambios de la semana histórica:', error);
      alert('No se pudieron guardar los cambios. La semana continúa en modo de edición.');
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // GUARDAR REPORTE RUTINARIO
  // ============================================================
  const handleGuardarRutinarias = async (e) => {
    e.preventDefault();
    if (!esSemanaActualSeleccionada) {
      await guardarEdicionHistorica();
      return;
    }
    if (!rutinasHidratadas) {
      alert('Las tareas rutinarias aún no se han sincronizado. Reintente cuando se restablezca la conexión.');
      return;
    }
    const numero = correlativoRutinarias || String(obtenerSiguienteCorrelativo('rutinarias'));
    const errorCorrelativo = validarCorrelativo('rutinarias', numero);
    if (errorCorrelativo) {
      setErrorCorrelativoRutinarias(errorCorrelativo);
      return;
    }
    setLoading(true);
    try {
      const valoresReportados = normalizarValoresVelocidad(valores);
      const codigo = generarCodigoCronograma('rutinarias', numero);
      const nuevoReporte = {
        id: Date.now(),
        tipoReporte: 'rutinarias',
        semanaTexto: obtenerRangoSemana(),
        hora: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        codigo: codigo,
        datos: valoresReportados,
        seccionesSnapshot: JSON.parse(JSON.stringify(seccionesRutinarias)),
        tareasNoRutinarias: []
      };
      const reportesActualizados = [nuevoReporte, ...historicoReportes];
      await sincronizarSnapshotRutinas({
        secciones_rutinarias: seccionesRutinarias,
        valores_rutinarias: valoresReportados,
        historico_reportes: reportesActualizados,
      });
      marcarDatosLocales();
      setValores(valoresReportados);
      setHistoricoReportes(reportesActualizados);
      setCorrelativoRutinarias('');
      setErrorCorrelativoRutinarias('');
      alert("¡Reporte de Tareas Rutinarias guardado con éxito! Los valores se conservaron y el reporte quedó disponible en el historial.");
    } catch (error) {
      console.error('Error al guardar el reporte rutinario:', error);
      alert('No se pudo guardar el reporte. Los datos se conservaron; intente de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // GUARDAR REPORTE NO RUTINARIO
  // ============================================================
  const handleGuardarNoRutinarias = async (e) => {
    e.preventDefault();
    if (tareasNoRutinarias.length === 0) { alert("Debe agregar al menos una tarea no rutinaria antes de guardar el reporte."); return; }
    if (!rutinasHidratadas) {
      alert('Las tareas rutinarias aún no se han sincronizado. Reintente cuando se restablezca la conexión.');
      return;
    }
    const numero = correlativoNoRutinarias || String(obtenerSiguienteCorrelativo('no_rutinarias'));
    const errorCorrelativo = validarCorrelativo('no_rutinarias', numero);
    if (errorCorrelativo) {
      setErrorCorrelativoNoRutinarias(errorCorrelativo);
      return;
    }
    setLoading(true);
    try {
      const codigo = generarCodigoCronograma('no_rutinarias', numero);
      const nuevoReporte = {
        id: Date.now(),
        tipoReporte: 'no_rutinarias',
        semanaTexto: obtenerRangoSemana(),
        hora: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        codigo: codigo,
        datos: {},
        tareasNoRutinarias: [...tareasNoRutinarias]
      };
      const reportesActualizados = [nuevoReporte, ...historicoReportes];
      await sincronizarSnapshotRutinas({
        secciones_rutinarias: seccionesRutinarias,
        valores_rutinarias: valores,
        historico_reportes: reportesActualizados,
      });
      marcarDatosLocales();
      setHistoricoReportes(reportesActualizados);
      setCorrelativoNoRutinarias('');
      setErrorCorrelativoNoRutinarias('');
      alert("¡Reporte de Tareas No Rutinarias guardado con éxito!");
    } catch (error) {
      console.error('Error al guardar el reporte no rutinario:', error);
      alert('No se pudo guardar el reporte. Los datos se conservaron; intente de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const handleEliminarReporte = async (reporteId) => {
    if (!window.confirm('¿Está seguro de eliminar este reporte? Esta acción no se puede deshacer.')) return;

    const reportesActualizados = historicoReportes.filter(reporte => String(reporte.id) !== String(reporteId));
    setLoading(true);
    try {
      await sincronizarSnapshotRutinas({
        secciones_rutinarias: seccionesRutinarias,
        valores_rutinarias: valores,
        historico_reportes: reportesActualizados,
      });
      marcarDatosLocales();
      setHistoricoReportes(reportesActualizados);
    } catch (error) {
      console.error('Error al eliminar el reporte:', error);
      alert('No se pudo eliminar el reporte. Intente de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const previsualizarPDF = (reporte) => {
    if (pdfGenerando) return;

    setPdfGenerando(true);
    setReporteParaImprimir(reporte);
    window.setTimeout(async () => {
      const element = document.querySelector('.print-content');
      if (!element) {
        setPdfGenerando(false);
        setReporteParaImprimir(null);
        alert('No se pudo preparar el reporte para generar el PDF.');
        return;
      }

      const originalStyle = element.getAttribute('style');
      const exportStyle = document.createElement('style');
      exportStyle.textContent = PDF_EXPORT_STYLES;

      try {
        document.head.appendChild(exportStyle);
        element.classList.remove('hidden');
        element.classList.add('pdf-export');
        element.style.setProperty('display', 'block', 'important');
        element.style.setProperty('position', 'fixed', 'important');
        element.style.setProperty('left', '-10000px', 'important');
        element.style.setProperty('top', '0', 'important');
        element.style.setProperty('visibility', 'visible', 'important');
        element.style.setProperty('opacity', '0', 'important');

        if (document.fonts && document.fonts.ready) {
          await document.fonts.ready;
        }

        const logo = element.querySelector('.print-header-left img');
        if (!logo) throw new Error('No se encontró el logo del reporte.');
        if (logo.decode) {
          await logo.decode();
        } else if (!logo.complete) {
          await new Promise((resolve, reject) => {
            logo.onload = resolve;
            logo.onerror = () => reject(new Error('No se pudo cargar el logo del reporte.'));
          });
        }
        if (!logo.naturalWidth || !logo.naturalHeight) {
          throw new Error('El logo del reporte no está disponible.');
        }

        const logoCanvas = document.createElement('canvas');
        logoCanvas.width = logo.naturalWidth;
        logoCanvas.height = logo.naturalHeight;
        const logoContext = logoCanvas.getContext('2d');
        if (!logoContext) throw new Error('No se pudo preparar el logo del reporte.');
        logoContext.drawImage(logo, 0, 0);
        const logoData = logoCanvas.toDataURL('image/png');

        const esRutinario = reporte.tipoReporte === 'rutinarias';
        const titulo = esRutinario
          ? 'REGISTRO DE TAREAS RUTINARIAS'
          : 'CRONOGRAMA DE ACTIVIDADES NO RUTINARIAS';
        const codigo = reporte.codigo || (esRutinario
          ? 'TMD-DIP-TRU-00001'
          : 'TMD-DIP-CRO-00001');
        const nombreArchivo = `${String(codigo).replace(/[<>:"/\\|?*]/g, '-')}.pdf`;
        const pdf = new jsPDF({
          unit: 'mm',
          format: 'letter',
          orientation: 'landscape',
          compress: true,
        });
        const anchoPagina = pdf.internal.pageSize.getWidth();
        const altoPagina = pdf.internal.pageSize.getHeight();
        const margen = 15;
        const margenSuperior = 30;
        const margenInferior = 22;
        const anchoContenido = anchoPagina - (margen * 2);
        const contenido = element.querySelector('.print-content-main');
        if (!contenido) throw new Error('No se encontró el contenido del reporte.');

        pdf.setProperties({
          title: titulo,
          subject: reporte.semanaTexto || '',
          author: 'Transmandu',
          creator: 'Activum',
        });

        let posicionY = margenSuperior;
        const extraerFilas = (tabla, selector, esCuerpo, esVelocidad, compactarAltura = false) => (
          Array.from(tabla.querySelectorAll(selector), (fila) => (
            Array.from(fila.cells, (celda) => {
              const alineacionIzquierda = celda.classList.contains('text-left-print') ||
                celda.cellIndex === 0;
              const estiloCelda = {
                halign: alineacionIzquierda || esVelocidad ? 'left' : 'center',
                valign: 'middle',
              };

              if (esCuerpo) {
                if (celda.querySelector('.print-status-values')) {
                  estiloCelda.minCellHeight = compactarAltura ? 7.2 : 11;
                }
                const lineasDisco = celda.querySelectorAll('.print-disk-lines > div').length;
                if (lineasDisco) {
                  estiloCelda.minCellHeight = compactarAltura
                    ? Math.max(7.2, (lineasDisco * 3) + 1.8)
                    : Math.max(9, (lineasDisco * 4.5) + 2.6);
                }
                if (celda.classList.contains('bg-gray-50')) {
                  estiloCelda.fillColor = [249, 250, 251];
                } else if (celda.classList.contains('bg-gray-100') || fila.classList.contains('bg-gray-100')) {
                  estiloCelda.fillColor = [243, 244, 246];
                }
                if (
                  celda.classList.contains('font-bold') ||
                  fila.classList.contains('font-bold')
                ) {
                  estiloCelda.fontStyle = 'bold';
                }
                if (celda.classList.contains('italic')) estiloCelda.fontStyle = 'italic';
              }

              const textoCelda = extraerTextoPdf(celda);
              const celdaPdf = {
                content: textoCelda,
                styles: estiloCelda,
              };
              if (esCuerpo && esVelocidad) {
                if (celda.cellIndex === 0) {
                  celdaPdf.speedDevice = extraerTextoPdf(celda.querySelector('.print-speed-device'));
                  celdaPdf.speedPlatforms = Array.from(
                    celda.querySelectorAll('.print-speed-label'),
                    extraerTextoPdf
                  );
                } else {
                  celdaPdf.speedMeasurements = Array.from(
                    celda.querySelectorAll('.print-speed-row'),
                    (medicion) => {
                      const textoMedicion = extraerTextoPdf(medicion);
                      const valoresMedicion = textoMedicion.match(
                        /^↓\s*(.*?)\s*\|\s*↑\s*(.*?)\s*\|\s*(.*?)$/
                      );
                      return valoresMedicion
                        ? {
                          bajada: valoresMedicion[1].trim(),
                          subida: valoresMedicion[2].trim(),
                          ping: valoresMedicion[3].trim(),
                        }
                        : null;
                    }
                  );
                }
                celdaPdf.content = '';
              }
              if (celda.colSpan > 1) celdaPdf.colSpan = celda.colSpan;
              return celdaPdf;
            })
          ))
        );

        const dibujarTabla = (tabla, {
          tituloSeccion = '',
          leyenda = '',
          esVelocidad = false,
          esTablaRutinaria = true,
          altoFilaMinimo = 0,
          compactarPrimeraPagina = false,
        } = {}) => {
          if (!tabla || !tabla.tHead || !tabla.tHead.rows.length) {
            throw new Error('Una sección del reporte no contiene encabezados de tabla.');
          }

          const filasEncabezado = extraerFilas(tabla, 'thead tr', false, false);
          const columnas = filasEncabezado[0].reduce(
            (total, celda) => total + (celda.colSpan || 1),
            0
          );
          const encabezado = tituloSeccion
            ? [[{ content: tituloSeccion, colSpan: columnas }], ...filasEncabezado]
            : filasEncabezado;
          const cuerpo = extraerFilas(
            tabla,
            'tbody tr',
            true,
            esVelocidad,
            compactarPrimeraPagina
          );
          const anchoPrimeraColumna = anchoContenido * (esTablaRutinaria ? 0.18 : 0.28);
          const anchosColumna = [
            anchoPrimeraColumna,
            ...Array.from(
              { length: columnas - 1 },
              () => (anchoContenido - anchoPrimeraColumna) / (columnas - 1)
            ),
          ];
          const estilosColumna = Object.fromEntries(
            anchosColumna.map((ancho, indice) => [
              indice,
              {
                cellWidth: ancho,
                halign: esVelocidad && indice > 0 ? 'left' : indice === 0 ? 'left' : 'center',
              },
            ])
          );
          const altoFilaVelocidad = esVelocidad
            ? Math.min(
              37,
              Math.max(
                27,
                (altoPagina - margenSuperior - margenInferior - 18) / Math.max(cuerpo.length, 1)
              )
            )
            : 0;

          if (esVelocidad) {
            pdf.setFont('helvetica', 'bold');
            pdf.setFontSize(8.5);
            cuerpo.forEach((fila) => {
              const celdaDispositivo = fila[0];
              const lineasDispositivo = pdf.splitTextToSize(
                String(celdaDispositivo.speedDevice || ''),
                Math.max(anchoPrimeraColumna - 5, 1)
              );
              celdaDispositivo.speedDeviceLines = lineasDispositivo;
              fila.slice(1).forEach((celda) => {
                celda.speedDeviceLines = lineasDispositivo;
                celda.speedPlatforms = celdaDispositivo.speedPlatforms;
              });
            });
          }

          autoTable(pdf, {
            startY: posicionY,
            margin: {
              top: margenSuperior,
              right: margen,
              bottom: margenInferior,
              left: margen,
            },
            tableWidth: anchoContenido,
            theme: 'grid',
            head: encabezado,
            body: cuerpo,
            columnStyles: estilosColumna,
            pageBreak: 'avoid',
            rowPageBreak: 'avoid',
            showHead: 'everyPage',
            styles: {
              font: 'helvetica',
              fontSize: esVelocidad ? 7.5 : 7,
              textColor: [17, 24, 39],
              lineColor: [184, 197, 224],
              lineWidth: 0.25,
              cellPadding: { top: 1.3, right: 1.4, bottom: 1.3, left: 1.4 },
              overflow: 'linebreak',
              valign: 'middle',
              minCellHeight: 7,
            },
            headStyles: {
              fillColor: [240, 243, 248],
              textColor: PDF_REPORT_BLUE_RGB,
              fontStyle: 'bold',
              fontSize: 7,
              halign: 'center',
              valign: 'middle',
              minCellHeight: 7,
            },
            didParseCell: (datosCelda) => {
              if (datosCelda.section === 'body' && esVelocidad) {
                datosCelda.cell.text = [];
                datosCelda.cell.styles.minCellHeight = Math.max(
                  datosCelda.cell.styles.minCellHeight,
                  altoFilaVelocidad
                );
                return;
              }
              if (datosCelda.section === 'body' && altoFilaMinimo) {
                datosCelda.cell.styles.minCellHeight = Math.max(
                  datosCelda.cell.styles.minCellHeight,
                  altoFilaMinimo
                );
                datosCelda.cell.styles.valign = 'top';
                datosCelda.cell.styles.cellPadding = {
                  top: 2.5,
                  right: 1.4,
                  bottom: 2.5,
                  left: 1.4,
                };
              }
              if (datosCelda.section !== 'head') return;

              if (tituloSeccion && datosCelda.row.index === 0) {
                datosCelda.cell.styles.fillColor = PDF_REPORT_BLUE_RGB;
                datosCelda.cell.styles.textColor = [255, 255, 255];
                datosCelda.cell.styles.fontStyle = 'bold';
                datosCelda.cell.styles.fontSize = esVelocidad ? 9 : 8;
                datosCelda.cell.styles.halign = 'left';
                datosCelda.cell.styles.valign = 'middle';
                datosCelda.cell.styles.minCellHeight = esVelocidad ? 9 : 8;
                datosCelda.cell.styles.cellPadding = { top: 2, right: 2.5, bottom: 2, left: 2.5 };
              } else {
                datosCelda.cell.styles.fillColor = [240, 243, 248];
                datosCelda.cell.styles.textColor = PDF_REPORT_BLUE_RGB;
                datosCelda.cell.styles.fontStyle = 'bold';
                datosCelda.cell.styles.fontSize = esVelocidad ? 7.5 : 7;
                datosCelda.cell.styles.halign = datosCelda.column.index === 0 ? 'left' : 'center';
                datosCelda.cell.styles.valign = 'middle';
                datosCelda.cell.styles.minCellHeight = 7;
              }
            },
            didDrawCell: (datosCelda) => {
              if (esVelocidad && datosCelda.section === 'body') {
                const { cell } = datosCelda;
                const raw = cell.raw || {};
                const padding = cell.styles.cellPadding;
                const lineasDispositivo = raw.speedDeviceLines || [];
                const altoTextoDispositivo = (8.5 / pdf.internal.scaleFactor) * 1.15;
                const inicioPlataformas = cell.y + padding.top +
                  (lineasDispositivo.length * altoTextoDispositivo) + 1.2;
                const finPlataformas = cell.y + cell.height - padding.bottom - 0.8;
                const plataformas = raw.speedPlatforms || [];
                const altoPlataforma = (finPlataformas - inicioPlataformas) /
                  Math.max(plataformas.length, 1);
                const anchoUtil = cell.width - padding.left - padding.right;

                if (Object.prototype.hasOwnProperty.call(raw, 'speedDevice')) {
                  pdf.setFont('helvetica', 'bold');
                  pdf.setFontSize(8.5);
                  pdf.setTextColor(31, 41, 55);
                  pdf.text(
                    lineasDispositivo,
                    cell.x + padding.left + 1,
                    cell.y + padding.top + (8.5 / pdf.internal.scaleFactor),
                    { lineHeightFactor: 1.15 }
                  );

                  pdf.setFont('helvetica', 'normal');
                  pdf.setFontSize(6.5);
                  pdf.setTextColor(...PDF_REPORT_BLUE_RGB);
                  plataformas.forEach((plataforma, indice) => {
                    pdf.text(
                      String(plataforma).toUpperCase(),
                      cell.x + padding.left + 1.5,
                      inicioPlataformas + (altoPlataforma * (indice + 0.5)),
                      { baseline: 'middle' }
                    );
                  });
                } else {
                  const mediciones = raw.speedMeasurements || [];
                  const anchoSeparador = 1.8;
                  const anchoCampo = (anchoUtil - (anchoSeparador * 2)) / 3;
                  const inicioDescarga = cell.x + padding.left;
                  const inicioSeparadorUno = inicioDescarga + anchoCampo;
                  const inicioSubida = inicioSeparadorUno + anchoSeparador;
                  const inicioSeparadorDos = inicioSubida + anchoCampo;
                  const inicioPing = inicioSeparadorDos + anchoSeparador;

                  const dibujarMedicionConFlecha = (valor, inicioCampo, centroY, direccion) => {
                    pdf.setFont('helvetica', 'normal');
                    pdf.setFontSize(7);
                    const anchoFlecha = 1.5;
                    const separacion = 0.45;
                    const anchoValorDisponible = anchoCampo - anchoFlecha - separacion - 0.3;
                    if (pdf.getTextWidth(valor) > anchoValorDisponible) {
                      pdf.setFontSize(Math.max(
                        5.5,
                        7 * (anchoValorDisponible / pdf.getTextWidth(valor))
                      ));
                    }
                    const centroFlecha = inicioCampo + (anchoFlecha / 2);
                    const sentido = direccion === 'down' ? 1 : -1;
                    const color = direccion === 'down' ? [37, 99, 235] : [5, 150, 105];
                    pdf.setDrawColor(...color);
                    pdf.setLineWidth(0.25);
                    pdf.line(
                      centroFlecha,
                      centroY - (sentido * 0.75),
                      centroFlecha,
                      centroY + (sentido * 0.75)
                    );
                    pdf.line(
                      centroFlecha,
                      centroY + (sentido * 0.75),
                      centroFlecha - 0.5,
                      centroY + (sentido * 0.2)
                    );
                    pdf.line(
                      centroFlecha,
                      centroY + (sentido * 0.75),
                      centroFlecha + 0.5,
                      centroY + (sentido * 0.2)
                    );
                    pdf.setTextColor(17, 24, 39);
                    pdf.text(
                      valor,
                      inicioCampo + anchoFlecha + separacion + (anchoValorDisponible / 2),
                      centroY,
                      { align: 'center', baseline: 'middle' }
                    );
                  };

                  mediciones.forEach((medicion, indice) => {
                    if (!medicion) return;
                    const centroY = inicioPlataformas + (altoPlataforma * (indice + 0.5));
                    dibujarMedicionConFlecha(medicion.bajada, inicioDescarga, centroY, 'down');
                    dibujarMedicionConFlecha(medicion.subida, inicioSubida, centroY, 'up');
                    pdf.setFont('helvetica', 'normal');
                    pdf.setFontSize(7);
                    pdf.setTextColor(17, 24, 39);
                    pdf.text('|', inicioSeparadorUno + (anchoSeparador / 2), centroY, {
                      align: 'center',
                      baseline: 'middle',
                    });
                    pdf.text('|', inicioSeparadorDos + (anchoSeparador / 2), centroY, {
                      align: 'center',
                      baseline: 'middle',
                    });
                    const ping = medicion.ping || '—';
                    const anchoPing = pdf.getTextWidth(ping);
                    if (anchoPing > anchoCampo) {
                      pdf.setFontSize(Math.max(5.5, 7 * (anchoCampo / anchoPing)));
                    }
                    pdf.text(
                      ping,
                      inicioPing + (anchoCampo / 2),
                      centroY,
                      { align: 'center', baseline: 'middle' }
                    );
                  });
                }
              }

              if (
                !leyenda ||
                datosCelda.section !== 'head' ||
                datosCelda.row.index !== 0 ||
                datosCelda.column.index !== 0
              ) return;

              pdf.setFont('helvetica', 'bold');
              pdf.setFontSize(6.5);
              pdf.setTextColor(255, 255, 255);
              pdf.text(
                leyenda,
                datosCelda.cell.x + datosCelda.cell.width - 2.5,
                datosCelda.cell.y + (datosCelda.cell.height / 2),
                { align: 'right', baseline: 'middle' }
              );
            },
          });
          posicionY = pdf.lastAutoTable.finalY + 2;
        };

        if (esRutinario) {
          const contenedorSecciones = contenido.querySelector('.space-y-2');
          if (!contenedorSecciones) throw new Error('No se encontraron las secciones rutinarias.');
          const secciones = Array.from(contenedorSecciones.children)
            .filter((seccion) => seccion.classList.contains('routine-print-section'));
          const seccionObservacionesGenerales = secciones.find((seccion) => {
            if (
              seccion.classList.contains('routine-print-section-speed-test') ||
              !seccion.querySelector('tbody tr')
            ) return false;
            const titulo = seccion.querySelector('.print-section-title')?.textContent || '';
            const dispositivos = Array.from(
              seccion.querySelectorAll('tbody tr td:first-child'),
              (celda) => celda.textContent || ''
            ).join(' ');
            return /observaciones?\s+generales?/i.test(`${titulo} ${dispositivos}`);
          });
          const seccionesPrincipales = secciones.filter(
            (seccion) => seccion !== seccionObservacionesGenerales
          );
          let nuevaPaginaAntesDeSeccion = false;

          seccionesPrincipales.forEach((seccion, indice) => {
            if (nuevaPaginaAntesDeSeccion) {
              pdf.addPage();
              posicionY = margenSuperior;
              nuevaPaginaAntesDeSeccion = false;
            }

            if (seccion.classList.contains('routine-print-section-speed-test')) {
              const paginasVelocidad = Array.from(seccion.querySelectorAll('.routine-print-speed-page'));
              paginasVelocidad.forEach((paginaVelocidad) => {
                if (paginaVelocidad.classList.contains('routine-print-section-new-page')) {
                  pdf.addPage();
                  posicionY = margenSuperior;
                }
                const tituloElemento = paginaVelocidad.querySelector('.print-section-title');
                const nodoTitulo = tituloElemento && Array.from(tituloElemento.children)
                  .find((hijo) => !hijo.classList.contains('print-speed-legend'));
                const leyenda = paginaVelocidad.querySelector('.print-speed-units');
                dibujarTabla(paginaVelocidad.querySelector('table'), {
                  tituloSeccion: extraerTextoPdf(nodoTitulo),
                  leyenda: extraerTextoPdf(leyenda),
                  esVelocidad: true,
                });
              });
              nuevaPaginaAntesDeSeccion = indice < seccionesPrincipales.length - 1;
            } else {
              const tituloElemento = seccion.querySelector('.print-section-title');
              const nodoTitulo = tituloElemento && Array.from(tituloElemento.children)
                .find((hijo) => !hijo.classList.contains('print-speed-legend'));
              dibujarTabla(seccion.querySelector('table.routine-print-table'), {
                tituloSeccion: extraerTextoPdf(nodoTitulo),
                compactarPrimeraPagina: indice < 2,
              });
            }
          });

          if (seccionObservacionesGenerales) {
            const tituloElemento = seccionObservacionesGenerales.querySelector('.print-section-title');
            const nodoTitulo = tituloElemento && Array.from(tituloElemento.children)
              .find((hijo) => !hijo.classList.contains('print-speed-legend'));
            dibujarTabla(
              seccionObservacionesGenerales.querySelector('table.routine-print-table'),
              {
                tituloSeccion: extraerTextoPdf(nodoTitulo),
                altoFilaMinimo: 90,
              }
            );
          } else {
            const altoTituloObservaciones = 8;
            const altoCampoObservaciones = 100;
            let inicioObservaciones = posicionY + 2;
            if (
              altoPagina - margenInferior - inicioObservaciones <
              altoTituloObservaciones + altoCampoObservaciones
            ) {
              pdf.addPage();
              posicionY = margenSuperior;
              inicioObservaciones = posicionY + 2;
            }

            pdf.setFillColor(...PDF_REPORT_BLUE_RGB);
            pdf.setDrawColor(...PDF_REPORT_BLUE_RGB);
            pdf.rect(margen, inicioObservaciones, anchoContenido, altoTituloObservaciones, 'FD');
            pdf.setFont('helvetica', 'bold');
            pdf.setFontSize(8);
            pdf.setTextColor(255, 255, 255);
            pdf.text(
              'OBSERVACIONES GENERALES',
              margen + 2.5,
              inicioObservaciones + (altoTituloObservaciones / 2),
              { baseline: 'middle' }
            );

            const inicioCampoObservaciones = inicioObservaciones + altoTituloObservaciones;
            const altoDisponible = altoPagina - margenInferior - inicioCampoObservaciones;
            pdf.setFillColor(255, 255, 255);
            pdf.setDrawColor(184, 197, 224);
            pdf.setLineWidth(0.25);
            pdf.rect(margen, inicioCampoObservaciones, anchoContenido, altoDisponible, 'FD');
          }
        } else {
          const tablaNoRutinaria = contenido.querySelector('.nonroutine-print-table');
          dibujarTabla(tablaNoRutinaria, { esTablaRutinaria: false });
        }

        if (!esRutinario && pdf.lastAutoTable) {
          const firmaY = Math.min(pdf.lastAutoTable.finalY + 14, altoPagina - 30);
          const firmaX = anchoPagina / 2;
          pdf.setDrawColor(17, 24, 39);
          pdf.setLineWidth(0.3);
          pdf.line(firmaX - 25, firmaY, firmaX + 25, firmaY);
          pdf.setFont('helvetica', 'bold');
          pdf.setFontSize(8);
          pdf.setTextColor(17, 24, 39);
          pdf.text('JONATHAN MORILLO', firmaX, firmaY + 4, { align: 'center', baseline: 'middle' });
          pdf.setFontSize(7);
          pdf.text('AUTORIZADO POR', firmaX, firmaY + 9, { align: 'center', baseline: 'middle' });
        }

        const totalPaginas = pdf.internal.getNumberOfPages();
        for (let pagina = 1; pagina <= totalPaginas; pagina += 1) {
          pdf.setPage(pagina);
          pdf.setFillColor(255, 255, 255);
          pdf.rect(0, 0, anchoPagina, 27, 'F');
          const proporcionLogo = logo.naturalWidth / logo.naturalHeight;
          const anchoLogo = Math.min(62, 18 * proporcionLogo);
          const altoLogo = anchoLogo / proporcionLogo;
          pdf.addImage(logoData, 'PNG', margen, 4.5, anchoLogo, altoLogo);

          pdf.setFont('helvetica', 'bold');
          pdf.setTextColor(0, 0, 0);
          pdf.setFontSize(16);
          pdf.text(titulo, anchoPagina / 2, 9.5, { align: 'center', baseline: 'middle' });
          pdf.setFontSize(9);
          pdf.text('JEFATURA DE SOPORTE TÉCNICO', anchoPagina / 2, 15.5, { align: 'center', baseline: 'middle' });
          pdf.setFont('helvetica', 'normal');
          pdf.setFontSize(9);
          pdf.text(String(reporte.semanaTexto || ''), anchoPagina / 2, 21, { align: 'center', baseline: 'middle' });
          pdf.setFont('helvetica', 'bold');
          pdf.setFontSize(8);
          pdf.text(String(codigo), anchoPagina - margen, 10, { align: 'right', baseline: 'middle' });
          pdf.setFont('helvetica', 'normal');
          pdf.setFontSize(7);
          pdf.text(`Página ${pagina} de ${totalPaginas}`, anchoPagina - margen, 16, {
            align: 'right',
            baseline: 'middle',
          });

          pdf.setDrawColor(...PDF_REPORT_BLUE_RGB);
          pdf.setLineWidth(0.35);
          pdf.line(margen, 25, anchoPagina - margen, 25);

          if (esRutinario) {
            const inicioFila = altoPagina - 12;
            const altoFila = 8;
            const anchosColumnas = [anchoContenido * 0.18];
            const anchoDia = (anchoContenido - anchosColumnas[0]) / DIAS_SEMANA.length;
            anchosColumnas.push(...DIAS_SEMANA.map(() => anchoDia));

            pdf.setDrawColor(184, 197, 224);
            pdf.setFontSize(8);

            let x = margen;
            const etiquetas = ['RESPONSABLE:', ...DIAS_SEMANA.map((dia) => (
              obtenerResponsableRutinario(reporte.datos || {}, dia.clave) || '-'
            ))];
            etiquetas.forEach((etiqueta, indice) => {
              pdf.setFont('helvetica', indice === 0 ? 'bold' : 'normal');
              const anchoCelda = anchosColumnas[indice];
              pdf.setFillColor(246, 248, 251);
              pdf.rect(x, inicioFila, anchoCelda, altoFila, 'FD');
              pdf.setTextColor(48, 58, 77);
              const lineas = pdf.splitTextToSize(String(etiqueta), Math.max(anchoCelda - 2, 1));
              pdf.text(lineas, x + (anchoCelda / 2), inicioFila + (altoFila / 2), {
                align: 'center',
                baseline: 'middle',
                lineHeightFactor: 1.15,
                maxWidth: anchoCelda - 2,
              });
              x += anchoCelda;
            });
          }
        }

        const archivoPDF = pdf.output('blob');
        if (!archivoPDF || archivoPDF.size === 0) {
          throw new Error('El PDF generado está vacío.');
        }
        setPdfPreview({
          url: URL.createObjectURL(archivoPDF),
          nombreArchivo,
        });
      } catch (error) {
        console.error('Error al generar el PDF del reporte:', error);
        alert('No se pudo generar el PDF. Intente de nuevo.');
      } finally {
        exportStyle.remove();
        if (originalStyle === null) {
          element.removeAttribute('style');
        } else {
          element.setAttribute('style', originalStyle);
        }
        element.classList.remove('pdf-export');
        element.classList.add('hidden');
        setReporteParaImprimir(null);
        setPdfGenerando(false);
      }
    }, 200);
  };

  const semanaActual = obtenerRangoSemana();
  const semanasDisponibles = useMemo(() => {
    const semanas = new Set([semanaActual, ...Object.keys(valoresPorSemana)]);
    historicoReportes
      .filter(reporte => reporte.tipoReporte === 'rutinarias' && reporte.semanaTexto)
      .forEach(reporte => semanas.add(reporte.semanaTexto));

    return [...semanas].sort((a, b) => obtenerInicioSemanaTimestamp(b) - obtenerInicioSemanaTimestamp(a));
  }, [semanaActual, historicoReportes, valoresPorSemana]);
  const semanaVisible = semanasDisponibles.includes(semanaSeleccionada)
    ? semanaSeleccionada
    : semanaActual;
  const esSemanaActualSeleccionada = semanaVisible === semanaActual;
  const reporteSemanaVisible = esSemanaActualSeleccionada
    ? null
    : historicoReportes.find(reporte => (
      reporte.tipoReporte === 'rutinarias' && reporte.semanaTexto === semanaVisible
    ));
  const edicionHistoricaActiva = !esSemanaActualSeleccionada && valoresHistoricosEnEdicion !== null;
  const valoresVisibles = esSemanaActualSeleccionada
    ? valores
    : edicionHistoricaActiva
      ? valoresHistoricosEnEdicion
      : reporteSemanaVisible?.datos || valoresPorSemana[semanaVisible] || {};
  const seccionesVisibles = esSemanaActualSeleccionada
    ? seccionesRutinarias
    : reporteSemanaVisible?.seccionesSnapshot || seccionesRutinarias;
  const indiceSemanaVisible = semanasDisponibles.indexOf(semanaVisible);
  const semanaHistoricaEditable = !esSemanaActualSeleccionada && (
    Boolean(reporteSemanaVisible) ||
    Object.prototype.hasOwnProperty.call(valoresPorSemana, semanaVisible)
  );
  const seleccionarSemana = (semana) => {
    setSemanaSeleccionada(semana);
    setValoresHistoricosEnEdicion(null);
  };

  useEffect(() => {
    if (!rutinasHidratadas || !esSemanaActualSeleccionada) return undefined;

    let cancelado = false;
    let solicitudEnCurso = false;

    const actualizarMediciones = async () => {
      if (cancelado || solicitudEnCurso || document.visibilityState !== 'visible') return;

      solicitudEnCurso = true;
      try {
        const remoto = await cargarTareasRutinariasRef.current();
        if (cancelado) return;

        const todosLosItems = (remoto.secciones_rutinarias || [])
          .flatMap(seccion => seccion.items || [])
        const itemsAutomaticos = todosLosItems.filter(item => item.almacenamientoAutomatico);
        const itemsSaiAutomaticos = todosLosItems.filter(item => item.saiAutomatico);
        if (itemsAutomaticos.length === 0 && itemsSaiAutomaticos.length === 0) {
          setErrorAlmacenamiento('');
          return;
        }

        const valoresRemotos = remoto.valores_por_semana?.[semanaActual]
          || (remoto.semana_valores === semanaActual ? remoto.valores_rutinarias : {})
          || {};
        const prefijosAutomaticos = [
          ...new Set(
            itemsAutomaticos.flatMap(({ id: itemId }) => (
              DIAS_SEMANA.map(dia => `${itemId}_${dia.clave}_disk_`)
            ))
          ),
        ];
        const clavesObservacionSai = new Set(
          itemsSaiAutomaticos.flatMap(({ id: itemId }) => (
            DIAS_SEMANA.map(dia => `${itemId}_${dia.clave}_obs`)
          ))
        );
        const mediciones = Object.fromEntries(
          Object.entries(valoresRemotos).filter(([clave]) => (
            prefijosAutomaticos.some(prefijo => clave.startsWith(prefijo)) ||
            clavesObservacionSai.has(clave)
          ))
        );

        const automaticosPorId = new Map(itemsAutomaticos.map(item => [item.id, item]));
        const saisAutomaticosPorId = new Map(itemsSaiAutomaticos.map(item => [item.id, item]));
        setSeccionesRutinarias(actuales => {
          let seccionesActualizadas = false;
          const resultado = actuales.map(seccion => {
            let itemsActualizados = false;
            const items = (seccion.items || []).map(item => {
              const remotoAutomatico = automaticosPorId.get(item.id);
              const remotoSai = saisAutomaticosPorId.get(item.id);
              if (!remotoAutomatico && !remotoSai) return item;

              const discos = remotoAutomatico
                ? [...new Set([...(item.discos || []), ...(remotoAutomatico.discos || [])])]
                : item.discos;
              const mismaLista = !remotoAutomatico || (
                discos.length === (item.discos || []).length &&
                discos.every((disco, indice) => disco === item.discos[indice])
              );
              if (
                (!remotoAutomatico || (
                  item.almacenamientoAutomatico &&
                  item.almacenamientoUltimaLectura === remotoAutomatico.almacenamientoUltimaLectura
                )) &&
                (!remotoSai || (
                  item.saiAutomatico &&
                  item.saiUltimaLectura === remotoSai.saiUltimaLectura
                )) &&
                mismaLista
              ) {
                return item;
              }

              itemsActualizados = true;
              return {
                ...item,
                ...(remotoAutomatico ? {
                  almacenamientoAutomatico: true,
                  almacenamientoUltimaLectura: remotoAutomatico.almacenamientoUltimaLectura,
                  discos,
                } : {}),
                ...(remotoSai ? {
                  saiAutomatico: true,
                  saiUltimaLectura: remotoSai.saiUltimaLectura,
                } : {}),
              };
            });
            if (!itemsActualizados) return seccion;
            seccionesActualizadas = true;
            return { ...seccion, items };
          });
          return seccionesActualizadas ? resultado : actuales;
        });
        if (Object.keys(mediciones).length > 0) {
          setValores(actuales => {
            const cambios = Object.fromEntries(
              Object.entries(mediciones).filter(([clave, valor]) => actuales[clave] !== valor)
            );
            return Object.keys(cambios).length > 0 ? { ...actuales, ...cambios } : actuales;
          });
          setValoresPorSemana(actuales => {
            const semanaGuardada = actuales[semanaActual] || {};
            const cambios = Object.fromEntries(
              Object.entries(mediciones).filter(([clave, valor]) => semanaGuardada[clave] !== valor)
            );
            return Object.keys(cambios).length > 0
              ? { ...actuales, [semanaActual]: { ...semanaGuardada, ...cambios } }
              : actuales;
          });
        }
        setErrorAlmacenamiento('');
      } catch (error) {
        if (cancelado) return;
        console.error('No se pudieron actualizar las mediciones automáticas de disco:', error);
        setErrorAlmacenamiento(
          'No se pudieron actualizar los discos automáticamente. Verifique la conexión y vuelva a cargar la página.'
        );
      } finally {
        solicitudEnCurso = false;
      }
    };

    const intervalo = window.setInterval(actualizarMediciones, 60000);
    return () => {
      cancelado = true;
      window.clearInterval(intervalo);
    };
  }, [rutinasHidratadas, esSemanaActualSeleccionada, semanaActual]);

  const renderEstadoImpresion = (estado, observacion) => {
    if (!estado && !observacion) return '';

    return (
      <div className="print-status-values">
        <div>{estado || '\u00a0'}</div>
        {observacion && (
          <div className="print-observation">{observacion}</div>
        )}
      </div>
    );
  };

  // Función auxiliar para renderizar los datos correctos en la vista de impresión
  const renderDataImpresion = (seccion, item, dia, sub, reporteDatos) => {
    const baseKey = `${item.id}_${dia.clave}`;
    const tipo = sub ? sub.tipo : seccion.tipoContenido;
    const s = reporteDatos[`${baseKey}_status`];
    const o = reporteDatos[`${baseKey}_obs`];

    if (tipo === 'solo_observacion') {
      return o || '';
    }
    if (tipo === 'status_check') {
      const estado = s === 'linea' ? 'EN LÍNEA' : s === 'offline' ? 'FUERA DE LÍNEA' : '';
      return renderEstadoImpresion(estado, o);
    }
    if (tipo === 'success_check') {
      const estado = s === 'exitoso' ? 'EXITOSO' : s === 'fallido' ? 'FALLIDO' : '';
      return renderEstadoImpresion(estado, o);
    }
    if (tipo === 'avpro_check') {
      const estado = s === 'correcto' ? 'CORRECTO' : s === 'fallido' ? 'FALLIDO' : '';
      return renderEstadoImpresion(estado, o);
    }
    if (tipo === 'disk_space') {
      const discosConValor = item.discos.map(d => {
        const val = reporteDatos[`${baseKey}_disk_${d}`];
        return val ? { disco: d, valor: val } : null;
      }).filter(Boolean);

      return discosConValor.length > 0 ? (
        <div className="print-disk-lines">
          {discosConValor.map(({ disco, valor }) => (
            <div key={disco}>{disco}: {valor}</div>
          ))}
        </div>
      ) : '';
    }
    if (tipo === 'speed_test') {
      const mediciones = plataformasRutina.map((plataforma) => {
        const bajada = normalizarMedicionVelocidad(
          reporteDatos[`${baseKey}_${plataforma}_bajada`] || ''
        );
        const subida = normalizarMedicionVelocidad(
          reporteDatos[`${baseKey}_${plataforma}_subida`] || ''
        );
        const ping = normalizarPing(
          reporteDatos[`${baseKey}_${plataforma}_ping`] || ''
        );
        return (
          <div key={plataforma} className="print-speed-row">
            {bajada || subida || ping
              ? `↓ ${bajada || '—'} | ↑ ${subida || '—'} | ${ping || '—'}`
              : ''}
          </div>
        );
      });

      return (
        <div className="print-speed-values">
          <div className="print-speed-spacer" aria-hidden="true">&nbsp;</div>
          {mediciones}
        </div>
      );
    }
    return '';
  };

  const seccionesConfigurablesPing = seccionesRutinarias.filter(
    seccion => seccion.tipoContenido === 'status_check'
  );
  const cantidadItemsActuales = contarItemsSecciones(seccionesRutinarias);
  const reporteParaRestaurarSecciones = rutinasHidratadas
    ? historicoReportes.find(reporte => (
      reporte.tipoReporte === 'rutinarias' &&
      Array.isArray(reporte.seccionesSnapshot) &&
      contarItemsSecciones(reporte.seccionesSnapshot) > cantidadItemsActuales
    ))
    : null;

  return (
    <div className="space-y-6 text-left">
      <div className="block print:hidden space-y-6">
        <header className="page-header planning-page-header">
          <div>
            <h1 className="page-header-title">Tareas</h1>
            <p className="page-header-description">
              Registro y seguimiento semanal de tareas rutinarias y no rutinarias.
            </p>
          </div>
          <div className="page-header-actions">
            <span className="planning-week-badge">
              <Calendar size={14} />
              <span>{semanaActual}</span>
            </span>
          </div>
        </header>

        <div role="group" aria-label="Tipo de tarea" className="planning-tabs">
          <button
            type="button"
            aria-pressed={tabActiva === 'rutinarias'}
            onClick={() => setTabActiva('rutinarias')}
            className="planning-tab-button"
          >
            Tareas rutinarias
          </button>
          <button
            type="button"
            aria-pressed={tabActiva === 'no_rutinarias'}
            onClick={() => setTabActiva('no_rutinarias')}
            className="planning-tab-button"
          >
            Tareas no rutinarias
          </button>
        </div>

        {errorAlmacenamiento && (
          <div role="alert" className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            {errorAlmacenamiento}
          </div>
        )}

        {tabActiva === 'rutinarias' && puedeEditar && reporteParaRestaurarSecciones && (
          <section
            aria-labelledby="restaurar-estructura-rutinaria"
            className="rounded-xl border border-amber-300 bg-amber-50 p-4 shadow-sm sm:p-5"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 id="restaurar-estructura-rutinaria" className="text-sm font-bold text-amber-950">
                  Falta la estructura de tareas rutinarias
                </h2>
                <p className="mt-1 max-w-3xl text-xs leading-relaxed text-amber-900">
                  El reporte de {reporteParaRestaurarSecciones.semanaTexto || 'una semana anterior'} conserva {contarItemsSecciones(reporteParaRestaurarSecciones.seccionesSnapshot)} elementos; la estructura actual tiene {cantidadItemsActuales}. Puedes recuperarla sin reemplazar los valores semanales.
                </p>
                {errorRestauracionSecciones && (
                  <p role="alert" className="mt-2 text-xs font-medium text-rose-700">
                    {errorRestauracionSecciones}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => handleRestaurarSeccionesDesdeReporte(reporteParaRestaurarSecciones)}
                disabled={restaurandoSecciones || !rutinasHidratadas}
                className="shrink-0 rounded-md border border-amber-800 bg-amber-800 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-amber-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {restaurandoSecciones ? 'Restaurando…' : 'Restaurar desde el reporte'}
              </button>
            </div>
          </section>
        )}

        {tabActiva === 'rutinarias' && puedeEditar && (
          <details className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 bg-slate-50/80 px-4 py-4 transition-colors hover:bg-slate-100/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-slate-500 sm:px-5">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600">
                  <Settings2 size={18} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                    Ajustes externos
                  </p>
                  <h2 className="mt-0.5 text-sm font-bold text-slate-800">
                    Automatización por ping
                  </h2>
                  <p className="mt-1 text-xs text-slate-600">
                    Configuración independiente del registro semanal y del reporte.
                  </p>
                </div>
              </div>
              <span className="flex shrink-0 items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700">
                Configurar
                <ChevronDown
                  size={14}
                  aria-hidden="true"
                  className="transition-transform group-open:rotate-180"
                />
              </span>
            </summary>
            <div className="space-y-4 border-t border-slate-200 bg-slate-50/50 p-4 sm:p-5">
              <p className="max-w-3xl text-xs leading-relaxed text-slate-600">
                Configure un destino por elemento. Los elementos habilitados se comprobarán cada día a las 7:00 a. m. (hora de Caracas) y actualizarán el estado diario actual.
              </p>
              {seccionesConfigurablesPing.length === 0 ? (
                <p className="rounded-lg border border-dashed border-slate-300 bg-white p-3 text-xs text-slate-500">
                  No hay elementos de línea/fuera de línea para configurar.
                </p>
              ) : (
                <div className="space-y-4">
                  {seccionesConfigurablesPing.map((seccion) => (
                    <div key={seccion.id} className="space-y-2">
                      <h3 className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                        {seccion.titulo}
                      </h3>
                      {(seccion.items || []).length === 0 ? (
                        <p className="text-xs text-slate-500">Esta sección no tiene elementos.</p>
                      ) : (
                        <div className="space-y-2">
                          {seccion.items.map((item) => {
                            const hostConfigurado = typeof item.pingHost === 'string'
                              ? item.pingHost.trim()
                              : '';
                            const resultadoPing = item.pingUltimoResultado === 'linea'
                              ? 'En línea'
                              : item.pingUltimoResultado === 'offline'
                                ? 'Fuera de línea'
                                : 'Sin comprobaciones';

                            return (
                              <div key={item.id} className="grid gap-3 rounded-lg border border-slate-200 bg-white p-3 shadow-sm lg:grid-cols-[minmax(12rem,1fr)_minmax(16rem,1.3fr)_auto_auto] lg:items-end">
                                <div>
                                  <p className="text-xs font-semibold text-slate-800">{item.nombre}</p>
                                  <p
                                    role="status"
                                    aria-live="polite"
                                    className={`mt-1 text-[11px] ${
                                      item.pingUltimoResultado === 'linea'
                                        ? 'text-emerald-700'
                                        : item.pingUltimoResultado === 'offline'
                                          ? 'text-rose-700'
                                          : 'text-slate-500'
                                    }`}
                                  >
                                    {resultadoPing}
                                    {item.pingUltimaEjecucion && (
                                      <span className="ml-1 text-slate-500">
                                        · {new Date(item.pingUltimaEjecucion).toLocaleString('es-ES')}
                                      </span>
                                    )}
                                  </p>
                                </div>
                                <label className="block text-[11px] font-medium text-slate-600">
                                  IP o hostname
                                  <input
                                    type="text"
                                    value={item.pingHost || ''}
                                    onChange={(e) => actualizarConfiguracionPing(
                                      seccion.id,
                                      item.id,
                                      'pingHost',
                                      e.target.value
                                    )}
                                    onBlur={(e) => actualizarConfiguracionPing(
                                      seccion.id,
                                      item.id,
                                      'pingHost',
                                      e.target.value.trim()
                                    )}
                                    placeholder="192.168.1.10 o servidor.local"
                                    autoComplete="off"
                                    spellCheck={false}
                                    aria-label={`Destino de ping para ${item.nombre}`}
                                    disabled={loading || !rutinasHidratadas || pingEnEjecucion === item.id}
                                    className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-2 text-xs text-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-slate-600 disabled:bg-slate-100"
                                  />
                                </label>
                                <label className="flex items-center gap-2 text-[11px] font-medium text-slate-700">
                                  <input
                                    type="checkbox"
                                    checked={Boolean(item.pingAutomatico)}
                                    onChange={(e) => actualizarConfiguracionPing(
                                      seccion.id,
                                      item.id,
                                      'pingAutomatico',
                                      e.target.checked
                                    )}
                                    disabled={loading || !rutinasHidratadas || !hostConfigurado || pingEnEjecucion === item.id}
                                    className="h-4 w-4 rounded border-slate-300 text-slate-700 focus-visible:ring-2 focus-visible:ring-slate-500 focus-visible:ring-offset-2"
                                  />
                                  <span>Automático · 7:00 a. m.</span>
                                </label>
                                <button
                                  type="button"
                                  onClick={() => handleProbarPing(item.id)}
                                  disabled={loading || !rutinasHidratadas || !hostConfigurado || pingEnEjecucion === item.id}
                                  className="rounded-md border border-slate-600 bg-slate-700 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  {pingEnEjecucion === item.id ? 'Probando…' : 'Probar ping'}
                                </button>
                                {erroresPing[item.id] && (
                                  <p role="alert" className="text-xs text-rose-700 lg:col-start-2 lg:col-span-3">
                                    {erroresPing[item.id]}
                                  </p>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </details>
        )}

        {/* TAREAS RUTINARIAS */}
        {tabActiva === 'rutinarias' && (
          <form onSubmit={handleGuardarRutinarias} onKeyDown={bloquearEnvioConEnter} className="planning-panel space-y-8 p-5 sm:p-6">
            <div className="space-y-10">
              <div className="planning-section-header">
                <div>
                  <h2 className="planning-section-title">Tareas rutinarias</h2>
                  <p
                    role="status"
                    aria-live="polite"
                    className={`mt-1 text-xs font-semibold ${
                      estadoPersistencia === 'error'
                        ? 'text-rose-600'
                        : estadoPersistencia === 'guardado'
                          ? 'text-emerald-600'
                          : 'text-slate-500'
                    }`}
                  >
                    {estadoPersistencia === 'cargando' && 'Cargando desde el servidor...'}
                    {estadoPersistencia === 'guardando' && 'Sincronizando cambios...'}
                    {estadoPersistencia === 'guardado' && 'Cambios sincronizados'}
                    {estadoPersistencia === 'error' && 'Error de conexión. Los cambios siguen guardados localmente.'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {estadoPersistencia === 'error' && (
                    <button
                      type="button"
                      onClick={() => setIntentoCargaRutinas(valor => valor + 1)}
                      className="px-3 py-2 text-xs font-bold text-rose-700 border border-rose-200 rounded-lg hover:bg-rose-50"
                    >
                      Reintentar sincronización
                    </button>
                  )}
                  {puedeEditar && esSemanaActualSeleccionada && (
                    <button
                      type="button"
                      onClick={abrirModalNuevaTareaRutinaria}
                      disabled={!rutinasHidratadas}
                      className="page-action-button border border-blue-700 bg-blue-700 text-white shadow-sm transition-colors hover:border-blue-800 hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Plus size={16} /> Agregar Sección
                    </button>
                  )}
                </div>
              </div>

              <div className="planning-control-panel">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => seleccionarSemana(semanasDisponibles[indiceSemanaVisible + 1])}
                    disabled={indiceSemanaVisible < 0 || indiceSemanaVisible >= semanasDisponibles.length - 1}
                    className="planning-control-button"
                  >
                    ← Semana anterior
                  </button>
                  <select
                    aria-label="Semana mostrada en tareas rutinarias"
                    value={semanaVisible}
                    onChange={(e) => seleccionarSemana(e.target.value)}
                    className="planning-control-select"
                  >
                    {semanasDisponibles.map(semana => (
                      <option key={semana} value={semana}>{semana}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => seleccionarSemana(semanasDisponibles[indiceSemanaVisible - 1])}
                    disabled={indiceSemanaVisible <= 0}
                    className="planning-control-button"
                  >
                    Semana siguiente →
                  </button>
                  {!esSemanaActualSeleccionada && (
                    <button
                      type="button"
                      onClick={() => seleccionarSemana(semanaActual)}
                      className="planning-control-link"
                    >
                      Volver a semana actual
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {semanaHistoricaEditable && puedeEditar && (
                    <button
                      type="button"
                      onClick={() => (
                        edicionHistoricaActiva
                          ? setValoresHistoricosEnEdicion(null)
                          : setValoresHistoricosEnEdicion({ ...valoresVisibles })
                      )}
                      disabled={!rutinasHidratadas || loading}
                      aria-pressed={edicionHistoricaActiva}
                      className="planning-control-button planning-control-button-accent"
                    >
                      <Edit2 size={14} />
                      {edicionHistoricaActiva ? 'Cancelar edición' : 'Editar semana'}
                    </button>
                  )}
                  <span className={`text-xs font-semibold ${esSemanaActualSeleccionada ? 'text-emerald-700' : 'text-slate-600'}`}>
                    {esSemanaActualSeleccionada
                      ? 'Semana actual · editable'
                      : edicionHistoricaActiva ? 'Histórico · edición' : 'Histórico · solo lectura'}
                  </span>
                </div>
              </div>

              {!esSemanaActualSeleccionada && !reporteSemanaVisible && (
                <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                  No se encontró un reporte rutinario guardado para esta semana.
                </p>
              )}

              <fieldset
                disabled={
                  (!esSemanaActualSeleccionada && !edicionHistoricaActiva) ||
                  (edicionHistoricaActiva && loading)
                }
                className="min-w-0 space-y-10 border-0 p-0"
              >
              {seccionesVisibles.map((seccion) => {
                const esSoloObservacion = seccion.tipoContenido === 'solo_observacion';
                const opcionesEstado = OPCIONES_ESTADO_SECCION[seccion.tipoContenido];
                return (
                  <div key={seccion.id} className="overflow-x-auto border border-slate-200 rounded-lg shadow-inner bg-white">
                    <table className="w-full min-w-[79rem] table-fixed border-collapse text-left">
                      <colgroup>
                        <col style={{ width: '16rem' }} />
                        {DIAS_SEMANA.map((dia) => <col key={dia.clave} style={{ width: '9rem' }} />)}
                      </colgroup>
                      <thead>
                        <tr className="bg-slate-100 border-b border-slate-200">
                          <th colSpan={DIAS_SEMANA.length + 1} className="p-4 text-sm font-bold text-slate-700 uppercase tracking-wider">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <div>
                                  <span>{seccion.titulo}</span>
                                  {seccion.proyecto && (
                                    <span className="block mt-1 text-[10px] font-medium normal-case text-slate-500">
                                      {seccion.proyecto}
                                    </span>
                                  )}
                                </div>
                                <span className="rounded-full bg-blue-50 px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-blue-700">
                                  {NOMBRES_TIPOS_SECCION[seccion.tipoContenido] || 'Personalizada'}
                                </span>
                                {puedeEditar && esSemanaActualSeleccionada && (
                                  <button type="button" onClick={() => abrirModalEditarSeccion(seccion)} className="text-slate-400 hover:text-blue-600 transition-colors p-1 rounded hover:bg-blue-50" title="Editar sección">
                                    <Edit2 size={14} />
                                  </button>
                                )}
                                {puedeEliminar && esSemanaActualSeleccionada && (
                                  <button type="button" onClick={() => eliminarSeccion(seccion.id)} className="text-slate-400 hover:text-rose-600 transition-colors p-1 rounded hover:bg-rose-50" title="Eliminar esta tarea">
                                    <Trash2 size={14} />
                                  </button>
                                )}
                              </div>
                              {puedeCrear && esSemanaActualSeleccionada && (
                                <button type="button" onClick={() => abrirModalAgregar(seccion.id)} className="text-xs bg-blue-100 hover:bg-blue-200 text-blue-700 px-2 py-1 rounded flex items-center gap-1">
                                  <Plus size={14} /> Agregar
                                </button>
                              )}
                            </div>
                          </th>
                        </tr>
                        <tr className="bg-slate-50 border-b border-slate-200 text-center text-xs font-bold text-slate-500 uppercase">
                          <th className="p-3 text-left w-64 border-r border-slate-200">SISTEMA / DISPOSITIVO / INDICADOR</th>
                          {DIAS_SEMANA.map(dia => (
                            <th key={dia.clave} className="p-2 border-r last:border-r-0 border-slate-200 w-36">{dia.nombre}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 text-xs">
                        {seccion.tipoContenido !== 'mixed_backups' ? (
                          seccion.items.map((item) => {
                            const estaAbierto = !!nodosDesplegados[item.id];
                            return (
                              <tr key={item.id} className="hover:bg-slate-50/50 transition-colors group">
                                <td className="p-3 font-semibold text-slate-700 bg-slate-50/20 border-r border-slate-200 uppercase">
                                  <div className="flex items-center justify-between">
                                    <span>{item.nombre}</span>
                                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                      {puedeCrear && esSemanaActualSeleccionada && (
                                        <button type="button" onClick={() => abrirModalEditar(seccion.id, item)} className="p-1 text-slate-400 hover:text-blue-600 rounded" title="Editar"><Edit2 size={12} /></button>
                                      )}
                                      {puedeEliminar && esSemanaActualSeleccionada && (
                                        <button type="button" onClick={() => eliminarItem(seccion.id, item.id)} className="p-1 text-slate-400 hover:text-rose-600 rounded" title="Eliminar"><Trash2 size={12} /></button>
                                      )}
                                    </div>
                                  </div>
                                  {seccion.tipoContenido === 'speed_test' && (
                                    <button type="button" onClick={() => toggleNodo(item.id)} className="mt-1 text-[10px] text-blue-600 hover:underline flex items-center gap-1">
                                      {estaAbierto ? 'Ocultar tests' : 'Mostrar tests'}
                                      <ChevronDownIcon className={`w-3 h-3 transition-transform ${estaAbierto ? 'rotate-180' : ''}`} />
                                    </button>
                                  )}
                                </td>
                                {DIAS_SEMANA.map((dia) => {
                                  const cellKey = `${item.id}_${dia.clave}`;
                                  return (
                                    <td key={dia.clave} className="p-2 border-r last:border-r-0 border-slate-200 align-middle">
                                      {esSoloObservacion ? (
                                        <input type="text" placeholder="Obs..." className="w-full px-1.5 py-0.5 border border-slate-200 rounded text-[10px] focus:outline-none focus:border-blue-400 bg-white" value={valoresVisibles[`${cellKey}_obs`] || ''} onChange={(e) => handleInputChange(item.id, dia.clave, 'obs', e.target.value)} />
                                      ) : opcionesEstado ? (
                                        <div className="flex flex-col space-y-1 py-1 text-left font-medium text-[11px]">
                                          {opcionesEstado.map((opcion) => (
                                            <label key={opcion.valor} className={`flex items-center space-x-2 ${opcion.claseTexto} cursor-pointer`}>
                                              <input
                                                type="radio"
                                                name={cellKey}
                                                className={`w-3.5 h-3.5 ${opcion.claseRadio} focus-visible:ring-2 focus-visible:ring-offset-1`}
                                                checked={valoresVisibles[`${cellKey}_status`] === opcion.valor}
                                                onChange={() => toggleStatus(item.id, dia.clave, 'status', opcion.valor)}
                                              />
                                              <span>{opcion.etiqueta}</span>
                                            </label>
                                          ))}
                                          <input
                                            type="text"
                                            placeholder="Obs..."
                                            readOnly={Boolean(item.saiAutomatico)}
                                            title={item.saiAutomatico ? `Medición automática${item.saiUltimaLectura ? ` · ${item.saiUltimaLectura}` : ''}` : undefined}
                                            className={`w-full mt-1 px-1.5 py-0.5 border border-slate-200 rounded text-[10px] focus:outline-none focus:border-blue-400 ${item.saiAutomatico ? 'bg-slate-50 text-slate-700' : 'bg-white'}`}
                                            value={valoresVisibles[`${cellKey}_obs`] || ''}
                                            onChange={(e) => handleInputChange(item.id, dia.clave, 'obs', e.target.value)}
                                          />
                                        </div>
                                      ) : seccion.tipoContenido === 'disk_space' ? (
                                        <div className="space-y-1 text-[11px]">
                                          {item.discos.map(disco => (
                                            <div key={disco} className="flex items-center space-x-1">
                                              <span className="font-bold text-slate-400 w-9 text-right select-none uppercase">{disco}:</span>
                                              <input
                                                type="text"
                                                placeholder="GB/TB"
                                                readOnly={Boolean(item.almacenamientoAutomatico) && /^[A-Z0-9_-]{1,32}$/i.test(disco)}
                                                title={[
                                                  valoresVisibles[`${cellKey}_disk_${disco}_details`],
                                                  valoresVisibles[`${cellKey}_disk_${disco}_updated_at`],
                                                ].filter(Boolean).join('\n')}
                                                className={`w-full px-1.5 py-0.5 border border-slate-200 rounded text-center focus:outline-none focus:border-blue-400 ${item.almacenamientoAutomatico && /^[A-Z0-9_-]{1,32}$/i.test(disco) ? 'bg-slate-50 text-slate-700' : 'bg-white'}`}
                                                value={valoresVisibles[`${cellKey}_disk_${disco}`] || ''}
                                                onChange={(e) => handleInputChange(item.id, dia.clave, `disk_${disco}`, e.target.value)}
                                              />
                                            </div>
                                          ))}
                                          {item.almacenamientoAutomatico && (() => {
                                            const fechas = item.discos
                                              .map(disco => valoresVisibles[`${cellKey}_disk_${disco}_updated_at`])
                                              .filter(Boolean)
                                              .sort();
                                            const ultimaLectura = fechas[fechas.length - 1];
                                            return (
                                              <p className="text-[9px] text-slate-500">
                                                {ultimaLectura
                                                  ? `Automático · ${new Intl.DateTimeFormat('es-VE', {
                                                    timeZone: 'America/Caracas',
                                                    hour: '2-digit',
                                                    minute: '2-digit',
                                                  }).format(new Date(ultimaLectura))}`
                                                  : 'Automático · esperando lectura'}
                                              </p>
                                            );
                                          })()}
                                        </div>
                                      ) : seccion.tipoContenido === 'speed_test' ? (
                                        <div className="transition-all duration-200">
                                          {!estaAbierto ? (
                                            <div className="text-[10px] font-bold text-slate-400 text-center py-2 bg-slate-50 border border-dashed border-slate-200 rounded cursor-pointer hover:bg-slate-100" onClick={() => toggleNodo(item.id)}>Haz clic para desplegar los 3 tests</div>
                                          ) : (
                                            <div className="space-y-2">
                                              {plataformasRutina.map(plat => (
                                                <div key={plat} className="p-1.5 bg-slate-50 border border-slate-200 rounded shadow-sm">
                                                  <div className="text-[9px] font-extrabold text-slate-500 tracking-wider uppercase border-b border-slate-200 pb-0.5 mb-1 text-left">{plat.toUpperCase()}</div>
                                                  <div className="grid grid-cols-3 gap-1">
                                                    <div className="flex flex-col items-center">
                                                      <span className="text-[9px] font-bold text-blue-600 mb-0.5">Baj. (↓)</span>
                                                      <input
                                                        type="text"
                                                        inputMode="decimal"
                                                        placeholder="Mbps"
                                                        className="w-full text-[9px] px-1 py-0.5 border border-slate-300 rounded text-center focus:outline-none focus:border-blue-500 bg-white"
                                                        value={valoresVisibles[`${cellKey}_${plat}_bajada`] || ''}
                                                        onChange={(e) => handleInputChange(item.id, dia.clave, `${plat}_bajada`, e.target.value)}
                                                        onBlur={(e) => handleInputChange(item.id, dia.clave, `${plat}_bajada`, normalizarMedicionVelocidad(e.target.value))}
                                                      />
                                                    </div>
                                                    <div className="flex flex-col items-center">
                                                      <span className="text-[9px] font-bold text-emerald-600 mb-0.5">Sub. (↑)</span>
                                                      <input
                                                        type="text"
                                                        inputMode="decimal"
                                                        placeholder="Mbps"
                                                        className="w-full text-[9px] px-1 py-0.5 border border-slate-300 rounded text-center focus:outline-none focus:border-blue-500 bg-white"
                                                        value={valoresVisibles[`${cellKey}_${plat}_subida`] || ''}
                                                        onChange={(e) => handleInputChange(item.id, dia.clave, `${plat}_subida`, e.target.value)}
                                                        onBlur={(e) => handleInputChange(item.id, dia.clave, `${plat}_subida`, normalizarMedicionVelocidad(e.target.value))}
                                                      />
                                                    </div>
                                                    <div className="flex flex-col items-center">
                                                      <span className="text-[9px] font-bold text-blue-700 mb-0.5">Lat. (ms)</span>
                                                      <input
                                                        type="text"
                                                        inputMode="numeric"
                                                        placeholder="Ping"
                                                        className="w-full text-[9px] px-1 py-0.5 border border-slate-300 rounded text-center focus:outline-none focus:border-blue-500 bg-white"
                                                        value={valoresVisibles[`${cellKey}_${plat}_ping`] || ''}
                                                        onChange={(e) => handleInputChange(item.id, dia.clave, `${plat}_ping`, e.target.value)}
                                                        onBlur={(e) => handleInputChange(item.id, dia.clave, `${plat}_ping`, normalizarPing(e.target.value))}
                                                      />
                                                    </div>
                                                  </div>
                                                </div>
                                              ))}
                                            </div>
                                          )}
                                        </div>
                                      ) : null}
                                    </td>
                                  );
                                })}
                              </tr>
                            );
                          })
                        ) : (
                          // SECCIÓN MIXED_BACKUPS: subtablas + fila de responsable (corregido)
                          <>
                            {seccion.subtablas.map((sub) => (
                              <React.Fragment key={sub.id}>
                                <tr className="bg-slate-50/80 font-bold text-slate-600 text-[10px]">
                                  <td colSpan={DIAS_SEMANA.length + 1} className="p-2 pl-4 border-y border-slate-200 tracking-wider bg-slate-100/50">{sub.tituloSub}</td>
                                </tr>
                                {sub.items.map((item) => (
                                  <tr key={item.id} className="hover:bg-slate-50/50 transition-colors group">
                                    <td className="p-3 font-semibold text-slate-700 bg-slate-50/20 border-r border-slate-200 uppercase pl-6">
                                      <div className="flex items-center justify-between">
                                        <span>{item.nombre}</span>
                                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                          {puedeEditar && esSemanaActualSeleccionada && <button type="button" onClick={() => abrirModalEditar(seccion.id, item)} className="p-1 text-slate-400 hover:text-blue-600 rounded" title="Editar"><Edit2 size={12} /></button>}
                                          {puedeEliminar && esSemanaActualSeleccionada && <button type="button" onClick={() => eliminarItem(seccion.id, item.id)} className="p-1 text-slate-400 hover:text-rose-600 rounded" title="Eliminar"><Trash2 size={12} /></button>}
                                        </div>
                                      </div>
                                    </td>
                                    {DIAS_SEMANA.map((dia) => {
                                      const cellKey = `${item.id}_${dia.clave}`;
                                      return (
                                        <td key={dia.clave} className="p-2 border-r last:border-r-0 border-slate-200 align-middle">
                                          {sub.tipo === 'status_check' ? (
                                            <div className="flex flex-col space-y-1 py-1 text-left font-medium text-[11px]">
                                              <label className="flex items-center space-x-2 text-emerald-800 cursor-pointer">
                                                <input type="radio" name={cellKey} className="w-3.5 h-3.5 text-emerald-600" checked={valoresVisibles[`${cellKey}_status`] === 'linea'} onChange={() => toggleStatus(item.id, dia.clave, 'status', 'linea')} />
                                                <span>Línea</span>
                                              </label>
                                              <label className="flex items-center space-x-2 text-rose-800 cursor-pointer">
                                                <input type="radio" name={cellKey} className="w-3.5 h-3.5 text-rose-600" checked={valoresVisibles[`${cellKey}_status`] === 'offline'} onChange={() => toggleStatus(item.id, dia.clave, 'status', 'offline')} />
                                                <span>Fuera de línea</span>
                                              </label>
                                              <input type="text" placeholder="Obs..." className="w-full mt-1 px-1.5 py-0.5 border border-slate-200 rounded text-[10px] focus:outline-none bg-white" value={valoresVisibles[`${cellKey}_obs`] || ''} onChange={(e) => handleInputChange(item.id, dia.clave, 'obs', e.target.value)} />
                                            </div>
                                          ) : sub.tipo === 'avpro_check' ? (
                                            <div className="flex flex-col space-y-1 py-1 text-left font-medium text-[11px]">
                                              <label className="flex items-center space-x-2 text-emerald-800 cursor-pointer">
                                                <input type="radio" name={cellKey} className="w-3.5 h-3.5 text-emerald-600" checked={valoresVisibles[`${cellKey}_status`] === 'correcto'} onChange={() => toggleStatus(item.id, dia.clave, 'status', 'correcto')} />
                                                <span className="text-[10px]">Resp. Correcto</span>
                                              </label>
                                              <label className="flex items-center space-x-2 text-rose-800 cursor-pointer">
                                                <input type="radio" name={cellKey} className="w-3.5 h-3.5 text-rose-600" checked={valoresVisibles[`${cellKey}_status`] === 'fallido'} onChange={() => toggleStatus(item.id, dia.clave, 'status', 'fallido')} />
                                                <span className="text-[10px]">Resp. Fallido</span>
                                              </label>
                                              <input type="text" placeholder="Obs..." className="w-full mt-1 px-1.5 py-0.5 border border-slate-200 rounded text-[10px] focus:outline-none bg-white" value={valoresVisibles[`${cellKey}_obs`] || ''} onChange={(e) => handleInputChange(item.id, dia.clave, 'obs', e.target.value)} />
                                            </div>
                                          ) : null}
                                        </td>
                                      );
                                    })}
                                  </tr>
                                ))}
                              </React.Fragment>
                            ))}
                          </>
                        )}
                      </tbody>
                    </table>
                  </div>
                );
              })}
              <div className="overflow-x-auto border border-slate-200 rounded-lg shadow-inner bg-white">
                <table className="w-full min-w-[79rem] table-fixed border-collapse text-left">
                  <colgroup>
                    <col style={{ width: '16rem' }} />
                    {DIAS_SEMANA.map((dia) => <col key={dia.clave} style={{ width: '9rem' }} />)}
                  </colgroup>
                  <tbody>
                    <tr className="bg-slate-50/60 font-medium">
                      <td className="p-3 font-bold text-slate-500 bg-slate-100/30 border-r border-slate-200 text-center tracking-wide text-[10px]">RESPONSABLE</td>
                      {DIAS_SEMANA.map((dia) => (
                        <td key={dia.clave} className="p-2 border-r last:border-r-0 border-slate-200">
                          <select
                            className="w-full px-1.5 py-1 border border-slate-200 rounded text-[10px] font-semibold text-center uppercase focus:outline-none focus:border-blue-500 bg-white shadow-sm"
                            value={obtenerResponsableRutinario(valoresVisibles, dia.clave)}
                            onChange={(e) => handleResponsableChange(dia.clave, e.target.value)}
                          >
                            <option value="">-- Seleccionar --</option>
                            {analistasSoporte.map((p) => (
                              <option key={p.id} value={p.nombre_completo}>{p.nombre_completo}</option>
                            ))}
                          </select>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
              </fieldset>
            </div>
            <div className="flex flex-col gap-3 pt-3 sm:flex-row sm:items-end sm:justify-between">
              {esSemanaActualSeleccionada && (
                <div className="w-full max-w-sm">
                  <label htmlFor="correlativo-reporte-rutinario" className="mb-1 block text-xs font-semibold text-slate-600">
                    Número correlativo del reporte
                  </label>
                  <div className="flex overflow-hidden rounded-lg border border-slate-300 bg-white focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                    <span className="flex items-center border-r border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-600">
                      TMD-DIP-TRU-
                    </span>
                    <input
                      id="correlativo-reporte-rutinario"
                      type="number"
                      min="1"
                      step="1"
                      required
                      value={correlativoRutinarias || String(obtenerSiguienteCorrelativo('rutinarias'))}
                      onChange={(e) => {
                        setCorrelativoRutinarias(e.target.value);
                        setErrorCorrelativoRutinarias('');
                      }}
                      disabled={loading || !rutinasHidratadas}
                      aria-invalid={Boolean(errorCorrelativoRutinarias)}
                      aria-describedby={errorCorrelativoRutinarias ? 'error-correlativo-rutinario' : undefined}
                      className="min-w-0 flex-1 px-3 py-2 text-sm text-slate-800 focus-visible:outline-none disabled:bg-slate-100"
                    />
                  </div>
                  {errorCorrelativoRutinarias && (
                    <p id="error-correlativo-rutinario" role="alert" className="mt-1 text-xs text-rose-700">
                      {errorCorrelativoRutinarias}
                    </p>
                  )}
                  <p className="mt-1 text-[11px] text-slate-500">Se propone el siguiente número disponible.</p>
                </div>
              )}
              {esSemanaActualSeleccionada && (
                <button type="submit" disabled={loading || !rutinasHidratadas} className={`text-white text-sm font-semibold px-6 py-2.5 rounded-lg shadow-md transition-all flex items-center space-x-2 ${loading || !rutinasHidratadas ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 active:scale-[0.98]'}`}>
                  {loading ? <span>Guardando...</span> : <span>Guardar Reporte Rutinario</span>}
                </button>
              )}
              {edicionHistoricaActiva && puedeEditar && (
                <button
                  type="submit"
                  disabled={loading || !rutinasHidratadas}
                  className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? 'Guardando...' : 'Guardar cambios'}
                </button>
              )}
            </div>
          </form>
        )}

        {/* TAREAS NO RUTINARIAS */}
        {tabActiva === 'no_rutinarias' && (
          <form onSubmit={handleGuardarNoRutinarias} onKeyDown={bloquearEnvioConEnter} className="planning-panel space-y-6 p-5 sm:p-6">
            <div className="planning-section-header">
              <h2 className="planning-section-title">Tareas no rutinarias</h2>
              <span className="planning-count-badge">{tareasNoRutinarias.length} registradas</span>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="md:col-span-3">
                <label className="block text-xs font-semibold text-slate-600 mb-1">Descripción de la tarea</label>
                <input type="text" placeholder="Ej.: Mantenimiento preventivo del rack de Compras o cambio de cableado estructurado" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:outline-none focus:border-blue-500 bg-white" value={nuevaTarea.descripcion} onChange={(e) => setNuevaTarea(prev => ({ ...prev, descripcion: e.target.value }))} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Día de ejecución</label>
                <select className="w-full px-2 py-2 border border-slate-300 rounded-lg bg-white font-semibold focus:border-blue-500" value={nuevaTarea.diaAsignado} onChange={(e) => setNuevaTarea(prev => ({ ...prev, diaAsignado: e.target.value }))}>
                  {DIAS_SEMANA.map(d => <option key={d.clave} value={d.clave}>{d.nombre}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Fecha de inicio</label>
                <input type="date" className="w-full px-2 py-1.5 border border-slate-300 rounded-lg bg-white" value={nuevaTarea.fechaInicio} onChange={(e) => setNuevaTarea(prev => ({ ...prev, fechaInicio: e.target.value }))} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Fecha de finalización</label>
                <input type="date" className="w-full px-2 py-1.5 border border-slate-300 rounded-lg bg-white" value={nuevaTarea.fechaFin} onChange={(e) => setNuevaTarea(prev => ({ ...prev, fechaFin: e.target.value }))} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Prioridad</label>
                <div className="flex space-x-4 mt-1.5">
                  {['baja', 'media', 'alta'].map(p => (
                    <label key={p} className="flex items-center space-x-1 cursor-pointer capitalize font-medium">
                      <input type="radio" name="prioridad_nr" checked={nuevaTarea.prioridad === p} onChange={() => setNuevaTarea(prev => ({ ...prev, prioridad: p }))} className="text-blue-600" />
                      <span>{p}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Equipo asignado</label>
                <input type="text" disabled className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-200 font-bold text-slate-500" value="SOPORTE IT" />
              </div>

              <div className="md:col-span-3">
                <label className="block text-xs font-semibold text-slate-600 mb-1">Responsables</label>
                <div className="flex gap-2 items-center">
                  <select value={responsableSeleccionado} onChange={(e) => setResponsableSeleccionado(e.target.value)} className="flex-1 px-3 py-1.5 border border-slate-300 rounded-lg text-xs bg-white focus:outline-none focus:border-blue-500 font-semibold">
                    <option value="">-- Seleccione un responsable --</option>
                    {analistasSoporte.map(p => <option key={p.id} value={p.id}>{p.nombre_completo}</option>)}
                  </select>
                  {puedeCrear && (
                    <button type="button" onClick={agregarResponsable} className="page-action-button border border-blue-700 bg-blue-700 text-white transition-colors hover:border-blue-800 hover:bg-blue-800"><Plus size={14} /> Agregar</button>
                  )}
                </div>
                {analistasSoporte.length === 0 && <p className="text-[10px] text-amber-500 mt-1">⚠️ No hay analistas de soporte registrados en la Jefatura de Soporte.</p>}
                {nuevaTarea.responsables.length > 0 && (
                  <div className="flex flex-col gap-1.5 mt-2">
                    {nuevaTarea.responsables.map((r) => (
                      <span key={r.id} className="inline-flex items-center justify-between px-3 py-1.5 bg-blue-50 text-blue-800 border border-blue-200 rounded-lg text-xs font-medium w-full max-w-xs">
                        <span>{r.nombre}</span>
                        <button type="button" onClick={() => eliminarResponsable(r.id)} className="text-blue-500 hover:text-blue-700 transition-colors ml-2"><X size={14} /></button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="md:col-span-3 flex justify-end pt-2">
                {puedeCrear && (
                  <button type="button" onClick={handleAgregarTareaNoRutinaria} className="page-action-button border border-blue-700 bg-blue-700 text-white shadow-sm transition-colors hover:border-blue-800 hover:bg-blue-800"><Plus size={15} /> Agregar tarea</button>
                )}
              </div>
            </div>

            <div className="border border-slate-200 rounded-lg overflow-hidden bg-white">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px]">
                    <th className="p-2.5">Descripción</th>
                    <th className="p-2.5 text-center">Día base</th>
                    <th className="p-2.5 text-center">Duración/Fechas</th>
                    <th className="p-2.5 text-center">Prioridad</th>
                    <th className="p-2.5 text-center">Responsables</th>
                    <th className="p-2.5 text-center w-20">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {tareasNoRutinarias.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="p-4 text-center text-slate-400 italic">No se han registrado tareas no rutinarias para esta semana.</td>
                    </tr>
                  ) : (
                    tareasNoRutinarias.map((t) => (
                      <tr key={t.id} className="hover:bg-slate-50/60 transition-colors font-medium">
                        <td className="p-2.5 text-slate-800">{t.descripcion}</td>
                        <td className="p-2.5 text-center text-slate-500 font-semibold">{t.dia_asignado ? t.dia_asignado.charAt(0).toUpperCase() + t.dia_asignado.slice(1) : 'N/R'}</td>
                        <td className="p-2.5 text-center text-slate-600">
                          {t.fecha_inicio ? new Date(t.fecha_inicio).toLocaleDateString('es-ES') : 'N/R'} 
                          al {t.fecha_fin ? new Date(t.fecha_fin).toLocaleDateString('es-ES') : 'N/R'}
                        </td>
                        <td className="p-2.5 text-center">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${t.prioridad === 'alta' ? 'bg-rose-100 text-rose-800' : t.prioridad === 'media' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'}`}>{t.prioridad}</span>
                        </td>
                        <td className="p-2.5 text-center text-slate-700 font-semibold">
                          {t.responsables ? t.responsables.split(',').map((r, i) => (
                            <span key={i} className="inline-block px-2 py-0.5 bg-blue-50 text-blue-700 rounded-md text-[10px] font-medium border border-blue-100 mr-1 mb-0.5">{r.trim()}</span>
                          )) : '-'}
                        </td>
                        <td className="p-2.5 text-center">
                          {puedeEliminar && <button type="button" onClick={() => handleEliminarTareaNoRutinaria(t.id)} className="text-rose-600 hover:text-rose-800 font-bold">Quitar</button>}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-3 pt-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="w-full max-w-sm">
                <label htmlFor="correlativo-reporte-no-rutinario" className="mb-1 block text-xs font-semibold text-slate-600">
                  Número correlativo del reporte
                </label>
                <div className="flex overflow-hidden rounded-lg border border-slate-300 bg-white focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                  <span className="flex items-center border-r border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-600">
                    TMD-DIP-CRO-
                  </span>
                  <input
                    id="correlativo-reporte-no-rutinario"
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={correlativoNoRutinarias || String(obtenerSiguienteCorrelativo('no_rutinarias'))}
                    onChange={(e) => {
                      setCorrelativoNoRutinarias(e.target.value);
                      setErrorCorrelativoNoRutinarias('');
                    }}
                    disabled={loading || !rutinasHidratadas}
                    aria-invalid={Boolean(errorCorrelativoNoRutinarias)}
                    aria-describedby={errorCorrelativoNoRutinarias ? 'error-correlativo-no-rutinario' : undefined}
                    className="min-w-0 flex-1 px-3 py-2 text-sm text-slate-800 focus-visible:outline-none disabled:bg-slate-100"
                  />
                </div>
                {errorCorrelativoNoRutinarias && (
                  <p id="error-correlativo-no-rutinario" role="alert" className="mt-1 text-xs text-rose-700">
                    {errorCorrelativoNoRutinarias}
                  </p>
                )}
                <p className="mt-1 text-[11px] text-slate-500">Se propone el siguiente número disponible.</p>
              </div>
              <button type="submit" disabled={loading || !rutinasHidratadas} className="page-action-button border border-blue-700 bg-blue-700 text-white shadow-sm transition-colors hover:border-blue-800 hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50">
                {loading ? <span>Guardando...</span> : <span>Guardar Reporte No Rutinario</span>}
              </button>
            </div>
          </form>
        )}

        {/* Historial */}
        <div className="planning-panel p-5 sm:p-6">
          <h3 className="planning-section-title mb-4">Historial de reportes semanales</h3>
          {historicoReportes.length === 0 ? (
            <div className="text-sm text-slate-400 bg-slate-50 border border-dashed border-slate-200 p-8 rounded-xl text-center">No hay registros completados guardados en esta sesión.</div>
          ) : (
            <div className="space-y-3">
              {historicoReportes.map((reporte) => {
                const esSemanaActual = reporte.semanaTexto === semanaActual;
                return (
                  <div key={reporte.id} className={`flex flex-col md:flex-row md:items-center justify-between p-4 border rounded-xl transition-colors gap-4 ${esSemanaActual ? 'bg-blue-50 border-blue-300 shadow-md' : 'bg-slate-50 border-slate-200 hover:bg-slate-100/70'}`}>
                    <div>
                      <div className="flex items-center space-x-2">
                        <p className={`text-sm font-bold ${esSemanaActual ? 'text-blue-700' : 'text-slate-700'}`}>{reporte.semanaTexto}</p>
                        <span className="planning-count-badge">
                          {reporte.tipoReporte === 'rutinarias' ? 'Rutinario' : 'No rutinario'}
                        </span>
                        {esSemanaActual && <span className="text-[10px] bg-blue-600 text-white px-2 py-0.5 rounded-full font-bold">Semana Actual</span>}
                      </div>
                      <p className="text-xs text-slate-400">Procesado a las {reporte.hora}</p>
                      {reporte.tipoReporte === 'no_rutinarias' && (
                        <div className="mt-2 bg-blue-50/70 border border-blue-100 p-2 rounded-lg max-w-xl">
                          <ul className="list-disc pl-4 text-xs text-slate-600 space-y-0.5">
                            {reporte.tareasNoRutinarias.map((tnr, idx) => (
                              <li key={idx}><strong>[{tnr.prioridad}]</strong> {tnr.descripcion} - {tnr.dia_asignado} ({tnr.responsables || 'Soporte IT'})</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2 self-start md:self-center">
                      <button
                        type="button"
                        onClick={() => previsualizarPDF(reporte)}
                        disabled={pdfGenerando}
                        aria-busy={pdfGenerando}
                        className="page-action-button border border-blue-700 bg-blue-700 text-white shadow-sm transition-colors hover:border-blue-800 hover:bg-blue-800 disabled:cursor-wait disabled:opacity-60"
                      >
                        {pdfGenerando ? 'Generando PDF...' : 'Previsualizar PDF'}
                      </button>
                      {puedeEliminar && (
                        <button type="button" onClick={() => handleEliminarReporte(reporte.id)} disabled={loading} className="page-action-button border border-rose-600 bg-rose-600 text-white shadow-sm transition-colors hover:border-rose-700 hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50">
                          Eliminar
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ============================================================ */}
      {/* VISTA DE IMPRESIÓN - SOLO EL CONTENIDO, SIN HEADER NI SIDEBAR */}
      {/* ============================================================ */}
      {reporteParaImprimir && (
        <div className="print-content hidden print:block bg-white text-black p-0 font-sans">
          <style>{`
            @media print {
              /* Ocultar todo excepto el contenido de impresión */
              body * {
                visibility: hidden !important;
              }
              .print-content, .print-content * {
                visibility: visible !important;
              }
              .print-content {
                position: absolute !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
                background: white !important;
                padding: 0 !important;
                margin: 0 !important;
                box-sizing: border-box !important;
                display: flex !important;
                flex-direction: column !important;
                min-height: 0 !important;
              }
              @page {
                size: letter landscape;
                margin: 24mm 10mm 20mm;
              }
              body {
                margin: 0;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
              }
              table {
                width: 100% !important;
                border-collapse: collapse;
                margin-top: 6px;
                page-break-inside: auto;
              }
              .routine-print-section {
                margin-bottom: 8px;
                break-inside: avoid;
                page-break-inside: avoid;
              }
              .routine-print-section-new-page {
                break-before: page;
                page-break-before: always;
              }
              .routine-print-section-speed-test {
                break-after: page;
                page-break-after: always;
              }
              .routine-print-table {
                table-layout: fixed;
                margin-top: 2px !important;
              }
              .routine-print-table th,
              .routine-print-table td {
                border-color: #b8c5e0 !important;
                overflow-wrap: anywhere;
                padding: 2px 5px 6px !important;
                font-size: 9px !important;
                line-height: 1.3;
                vertical-align: middle !important;
              }
              .routine-print-table thead th {
                background-color: #e8edff !important;
                color: #172f91 !important;
              }
              .routine-print-table th:first-child,
              .routine-print-table td:first-child {
                text-align: left !important;
                padding-left: 5px !important;
                white-space: normal;
                overflow-wrap: anywhere;
              }
              .routine-print-responsible td {
                background-color: #e8edff !important;
                color: #172f91 !important;
                font-weight: bold;
              }
              .routine-print-responsible {
                position: fixed;
                right: 0;
                bottom: -16mm;
                left: 0;
                z-index: 1000;
                width: 100% !important;
                margin: 0 !important;
                background: #fff;
              }
              .routine-print-responsible td:first-child {
                text-align: right !important;
              }
              .print-speed-device {
                margin-bottom: 3px;
                font-size: 10px;
                font-weight: bold;
                line-height: 1.5;
                white-space: normal;
                overflow-wrap: anywhere;
              }
              .print-speed-labels,
              .print-speed-values {
                display: flex;
                flex-direction: column;
                gap: 1px;
                text-transform: none;
                line-height: 1.3;
              }
              .print-speed-labels {
                color: #172f91;
                font-weight: bold;
                align-items: flex-start;
              }
              .print-speed-spacer,
              .print-speed-row {
                min-height: 1.3em;
                line-height: 1.3;
              }
              .print-speed-label {
                display: flex;
                width: fit-content;
                max-width: 100%;
                min-width: 30px;
                height: 1.5em;
                min-height: 1.5em;
                box-sizing: border-box;
                align-items: center;
                padding: 0 5px;
                border-left: 2px solid #172f91;
                border-radius: 2px;
                background-color: #e8edff;
                color: #172f91;
                font-size: 9px;
                line-height: 1.5;
                text-align: left;
                white-space: normal;
                overflow-wrap: anywhere;
              }
              .print-speed-row {
                white-space: nowrap;
                font-size: 8px !important;
              }
              .print-status-values {
                line-height: 1.3;
              }
              .print-observation {
                margin-top: 1px;
                font-size: 8px;
                font-style: italic;
                line-height: 1.2;
                text-transform: none;
                white-space: normal;
              }
              .print-disk-lines {
                display: flex;
                flex-direction: column;
                gap: 2px;
                line-height: 1.4;
              }
              .print-speed-legend {
                display: flex;
                flex-wrap: wrap;
                gap: 2px 6px;
                color: #334a85;
                font-size: 7px;
                font-weight: 600;
              }
              .print-speed-units {
                color: #334a85;
                font-size: 8px;
                font-weight: 700;
              }
              .routine-print-section-speed-test .routine-print-table th,
              .routine-print-section-speed-test .routine-print-table td {
                padding: 4px 5px 10px !important;
                font-size: 10px !important;
              }
              .routine-print-section-speed-test .print-section-title {
                padding: 6px 8px;
                font-size: 12px;
              }
              .routine-print-section-speed-test .print-speed-device {
                font-size: 11px;
              }
              .routine-print-section-speed-test .print-speed-labels,
              .routine-print-section-speed-test .print-speed-values {
                gap: 3px;
              }
              .routine-print-section-speed-test .print-speed-spacer,
              .routine-print-section-speed-test .print-speed-row {
                min-height: 1.5em;
                line-height: 1.5;
              }
              .routine-print-section-speed-test .print-speed-label {
                height: 1.5em;
                min-height: 1.5em;
                font-size: 10px;
              }
              .routine-print-section-speed-test .print-speed-row {
                font-size: 10px !important;
              }
              tr {
                page-break-inside: avoid;
                page-break-after: auto;
              }
              th, td {
                border: 1px solid #000 !important;
                padding: 2px 4px !important;
                text-align: center;
                font-size: 7px !important;
                text-transform: uppercase;
                line-height: 1.3;
              }
              th {
                background-color: #e5e7eb !important;
                font-weight: bold;
              }
              .text-left-print {
                text-align: left !important;
              }
              .bg-gray-50 {
                background-color: #f9fafb !important;
              }
              .bg-gray-200 {
                background-color: #e5e7eb !important;
              }
              .bg-gray-100 {
                background-color: #f3f4f6 !important;
              }
              .print-header {
                position: fixed;
                top: -20mm;
                left: 0;
                right: 0;
                z-index: 1000;
                display: flex;
                align-items: center;
                justify-content: space-between;
                border-bottom: 2px solid #172f91;
                padding-bottom: 10px;
                margin-bottom: 10px;
                background: #fff;
              }
              .print-header-left {
                width: 20%;
                display: flex;
                justify-content: flex-start;
              }
              .print-header-left img {
                max-height: 56px !important;
                width: auto;
              }
              .print-header-center {
                width: 60%;
                text-align: center;
              }
              .print-header-right {
                width: 20%;
                text-align: right;
                color: #172f91;
                font-weight: bold;
                font-size: 10px;
              }
              .print-header-center h1 {
                font-size: 16px;
                font-weight: bold;
                margin: 0;
                line-height: 1.2;
                text-transform: uppercase;
              }
              .print-header-center h2 {
                font-size: 12px;
                font-weight: bold;
                margin: 0;
                line-height: 1.2;
                text-transform: uppercase;
              }
              .print-header-center h3 {
                font-size: 10px;
                font-weight: bold;
                margin: 0;
                line-height: 1.2;
                text-transform: uppercase;
              }
              .print-section-title {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 6px;
                text-align: left;
                font-weight: bold;
                font-size: 10px;
                background-color: #172f91;
                color: #fff;
                padding: 3px 5px;
                border: 1px solid #172f91;
                text-transform: uppercase;
              }
              .print-content-main {
                flex: 1;
                padding-top: 2px;
              }
              .print-footer {
                margin-top: auto !important;
                padding-top: 8px;
                display: flex;
                justify-content: center;
                border-top: 1px solid #000;
                page-break-inside: avoid;
              }
              .print-footer div {
                width: 33.33%;
                text-align: center;
              }
              .print-footer .firma-nombre {
                font-weight: bold;
                font-size: 10px;
                text-transform: uppercase;
              }
              .print-footer .firma-cargo {
                font-size: 8px;
                font-weight: bold;
                text-transform: uppercase;
              }
              td {
                word-break: break-word;
                white-space: normal;
              }
              .nonroutine-print-table th:first-child,
              .nonroutine-print-table td:first-child {
                width: 28% !important;
                text-align: left !important;
                padding-left: 6px !important;
              }
            }
          `}</style>

          {/* ENCABEZADO CON LOGO Y CÓDIGO DINÁMICO */}
          <div className="print-header">
            <div className="print-header-left">
              <img src={logoEmpresa} alt="Transmandu" className="max-h-10 object-contain" />
            </div>
            <div className="print-header-center">
              <h1>
                {reporteParaImprimir.tipoReporte === 'rutinarias' 
                  ? 'REGISTRO DE TAREAS RUTINARIAS'
                  : 'CRONOGRAMA DE ACTIVIDADES NO RUTINARIAS'}
              </h1>
              <h2>JEFATURA DE SOPORTE TÉCNICO</h2>
              <h3>{reporteParaImprimir.semanaTexto}</h3>
            </div>
            <div className="print-header-right">
              {reporteParaImprimir.codigo || (
                reporteParaImprimir.tipoReporte === 'rutinarias'
                  ? 'TMD-DIP-TRU-00001'
                  : 'TMD-DIP-CRO-00001'
              )}
            </div>
          </div>

          <div className="print-content-main">
            {reporteParaImprimir.tipoReporte === 'rutinarias' ? (
              <div className="space-y-2">
                {(reporteParaImprimir.seccionesSnapshot || seccionesRutinarias).map((seccion, indice) => (
                  <div
                    key={seccion.id}
                    className={`routine-print-section ${seccion.tipoContenido === 'speed_test' ? 'routine-print-section-speed-test' : ''}`}
                  >
                    {seccion.tipoContenido === 'speed_test' ? (
                      dividirEnGrupos(seccion.items, ITEMS_VELOCIDAD_POR_PAGINA).map((itemsPagina, indicePagina) => (
                        <div
                          key={`${seccion.id}-pagina-${indicePagina}`}
                          className={`routine-print-speed-page ${indice > 0 || indicePagina > 0 ? 'routine-print-section-new-page' : ''}`}
                        >
                          <div className="print-section-title">
                            <span>{seccion.titulo}</span>
                            <span className="print-speed-legend">
                              <span className="print-speed-units">BAJADA (Mbps) · SUBIDA (Mbps) · PING</span>
                            </span>
                          </div>
                          <table className="routine-print-table w-full border-collapse border">
                            <colgroup>
                              <col style={{ width: '18%' }} />
                              {DIAS_SEMANA.map((dia) => (
                                <col key={dia.clave} style={{ width: `${82 / DIAS_SEMANA.length}%` }} />
                              ))}
                            </colgroup>
                            <thead>
                              <tr>
                                <th className="p-1 text-left font-bold">DISPOSITIVO / INDICADOR</th>
                                {DIAS_SEMANA.map(dia => <th key={dia.clave} className="p-1 font-bold">{dia.nombre}</th>)}
                              </tr>
                            </thead>
                            <tbody>
                              {itemsPagina.map((item) => (
                                <tr key={item.id}>
                                  <td className="p-1 text-left-print bg-gray-50">
                                    <div className="print-speed-device">{item.nombre}</div>
                                    <div className="print-speed-labels">
                                      {plataformasRutina.map((plataforma) => (
                                        <div key={plataforma} className="print-speed-label">
                                          {plataforma.toUpperCase()}
                                        </div>
                                      ))}
                                    </div>
                                  </td>
                                  {DIAS_SEMANA.map((dia) => (
                                    <td key={dia.clave} className="p-1 text-left-print whitespace-pre-wrap">
                                      {renderDataImpresion(seccion, item, dia, null, reporteParaImprimir.datos)}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ))
                    ) : (
                      <>
                        <div className="print-section-title">
                          <span>{seccion.titulo}</span>
                        </div>
                        <table className="routine-print-table w-full border-collapse border">
                          <colgroup>
                            <col style={{ width: '18%' }} />
                            {DIAS_SEMANA.map((dia) => (
                              <col key={dia.clave} style={{ width: `${82 / DIAS_SEMANA.length}%` }} />
                            ))}
                          </colgroup>
                          <thead>
                            <tr>
                              <th className="p-1 text-left font-bold">DISPOSITIVO / INDICADOR</th>
                              {DIAS_SEMANA.map(d => <th key={d.clave} className="p-1 font-bold">{d.nombre}</th>)}
                            </tr>
                          </thead>
                          <tbody>
                            {seccion.tipoContenido !== 'mixed_backups' ? (
                              seccion.items.map((item) => (
                                <tr key={item.id}>
                                  <td className="p-1 font-bold text-left-print bg-gray-50">{item.nombre}</td>
                                  {DIAS_SEMANA.map(dia => (
                                    <td key={dia.clave} className="p-1 whitespace-pre-wrap">
                                      {renderDataImpresion(seccion, item, dia, null, reporteParaImprimir.datos)}
                                    </td>
                                  ))}
                                </tr>
                              ))
                            ) : (
                              <>
                                {seccion.subtablas.map((sub) => (
                                  <React.Fragment key={sub.id}>
                                    <tr className="bg-gray-100 font-bold">
                                      <td colSpan={DIAS_SEMANA.length + 1} className="p-1 text-left-print">{sub.tituloSub}</td>
                                    </tr>
                                    {sub.items.map((item) => (
                                      <tr key={item.id}>
                                        <td className="p-1 font-bold text-left-print bg-gray-50 pl-4">{item.nombre}</td>
                                        {DIAS_SEMANA.map(dia => (
                                          <td key={dia.clave} className="p-1 whitespace-pre-wrap">
                                            {renderDataImpresion(seccion, item, dia, sub, reporteParaImprimir.datos)}
                                          </td>
                                        ))}
                                      </tr>
                                    ))}
                                  </React.Fragment>
                                ))}
                              </>
                            )}
                          </tbody>
                        </table>
                      </>
                    )}
                  </div>
                ))}
                <table className="routine-print-table routine-print-responsible w-full border-collapse border">
                  <colgroup>
                    <col style={{ width: '18%' }} />
                    {DIAS_SEMANA.map((dia) => (
                      <col key={dia.clave} style={{ width: `${82 / DIAS_SEMANA.length}%` }} />
                    ))}
                  </colgroup>
                  <tbody>
                    <tr>
                      <td className="p-1 font-bold text-right pr-2">RESPONSABLE:</td>
                      {DIAS_SEMANA.map((dia) => (
                        <td key={dia.clave} className="p-1 font-bold italic text-[7px]">
                          {obtenerResponsableRutinario(reporteParaImprimir.datos, dia.clave) || '-'}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{ pageBreakInside: 'avoid' }}>
                <table className="nonroutine-print-table w-full border-collapse border border-black">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border border-black p-1">Descripción</th>
                      <th className="border border-black p-1">Día Base</th>
                      <th className="border border-black p-1">Fechas</th>
                      <th className="border border-black p-1">Prioridad</th>
                      <th className="border border-black p-1">Responsables</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reporteParaImprimir.tareasNoRutinarias.map((t, i) => (
                      <tr key={i}>
                        <td className="border border-black p-1 text-left-print">{t.descripcion}</td>
                        <td className="border border-black p-1">{t.dia_asignado}</td>
                        <td className="border border-black p-1">
                          {t.fecha_inicio ? new Date(t.fecha_inicio).toLocaleDateString('es-ES') : 'N/R'} 
                          {' '}al{' '} 
                          {t.fecha_fin ? new Date(t.fecha_fin).toLocaleDateString('es-ES') : 'N/R'}
                        </td>
                        <td className="border border-black p-1">{t.prioridad}</td>
                        <td className="border border-black p-1">{t.responsables}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {reporteParaImprimir.tipoReporte !== 'rutinarias' && (
            <div className="print-footer">
              <div>
                <div className="firma-nombre">JONATHAN MORILLO</div>
                <div className="firma-cargo">AUTORIZADO POR</div>
              </div>
            </div>
          )}
        </div>
      )}

      {pdfPreview && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-3 sm:p-6">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="pdf-preview-title"
            className="flex h-[90vh] max-h-[950px] w-full max-w-6xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl"
          >
            <header className="flex items-center justify-between gap-4 border-b border-slate-200 px-4 py-3 sm:px-6">
              <div className="min-w-0">
                <h2 id="pdf-preview-title" className="text-sm font-bold text-slate-800 sm:text-base">
                  Vista previa del reporte
                </h2>
                <p className="truncate text-xs text-slate-500">{pdfPreview.nombreArchivo}</p>
              </div>
              <button
                type="button"
                onClick={() => setPdfPreview(null)}
                aria-label="Cerrar vista previa"
                className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
              >
                <X size={20} />
              </button>
            </header>
            <iframe
              title="Vista previa del PDF"
              src={pdfPreview.url}
              className="min-h-0 w-full flex-1 bg-slate-100"
            />
            <footer className="flex justify-end gap-3 border-t border-slate-200 px-4 py-3 sm:px-6">
              <button
                type="button"
                onClick={() => setPdfPreview(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
              >
                Cerrar
              </button>
              <a
                href={pdfPreview.url}
                download={pdfPreview.nombreArchivo}
                className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                Descargar PDF
              </a>
            </footer>
          </section>
        </div>
      )}

      {/* Modales */}
      <ModalAgregarItem
        isOpen={modalAgregar.isOpen}
        onClose={() => setModalAgregar(prev => ({ ...prev, isOpen: false }))}
        onConfirm={confirmarAccionItem}
        titulo={modalAgregar.modo === 'agregar' ? 'Nuevo Sistema/Dispositivo' : 'Editar Sistema/Dispositivo'}
        valorInicial={modalAgregar.nombre}
        placeholder="Ej: Servidor NAS-02"
        modo={modalAgregar.modo}
        itemId={modalAgregar.itemId}
        permiteConfigurarDispositivo={modalAgregar.permiteConfigurarDispositivo}
        tiposDispositivoPermitidos={modalAgregar.tiposDispositivoPermitidos}
        cargarDispositivo={cargarDispositivoTareaRutinaria}
      />
      <ModalTarea isOpen={modalTareaOpen} onClose={() => { setModalTareaOpen(false); setTareaAEditar(null); setModalTareaSoloRutinaria(false); }} tareaAEditar={tareaAEditar} onGuardar={handleGuardarTarea} soloRutinaria={modalTareaSoloRutinaria} />
    </div>
  );
}