import api from '../../services/api';

export const createMaintenanceOperations = ({ mantenimientosActivos, setMantenimientosActivos }) => {
  // ============================================================
  // MANTENIMIENTOS DE ACTIVOS
  // ============================================================
  const asignarMantenimientoActivo = async (activoId, datos) => {
  try {
    const payload = {
      cronograma_id: datos.cronograma_id || null,
      frecuencia: datos.frecuencia || 'mensual',
      frecuencia_dias: datos.frecuenciaDias || 30,
      ultimo_mantenimiento: datos.ultimoMantenimiento || null,
      proximo_mantenimiento: datos.proximoMantenimiento || null,
      estado: datos.estado || 'Programado',
      observacion: datos.observacion || null,
    };

    const response = await api.post(`/activos/${activoId}/mantenimiento`, payload);
    const mantenimientoGuardado = response.data;

    // Actualizar el estado local con la respuesta del servidor
    setMantenimientosActivos(prev => ({
      ...prev,
      [activoId]: {
        ...prev[activoId],
        ...mantenimientoGuardado,
        activoId: activoId,
      }
    }));

    return mantenimientoGuardado;
  } catch (error) {
    console.error('Error al asignar mantenimiento:', error);
    throw error;
  }
};

const completarMantenimientoActivo = async (activoId, observacion) => {
  try {
    // Obtener el mantenimiento actual
    const mantenimientoActual = mantenimientosActivos[activoId];
    if (!mantenimientoActual) {
      throw new Error('No hay mantenimiento activo para este activo');
    }

    const hoy = new Date();
    const frecuenciaDias = mantenimientoActual.frecuencia_dias || 30;
    const proximaFecha = new Date(hoy);
    proximaFecha.setDate(proximaFecha.getDate() + frecuenciaDias);

    const payload = {
      cronograma_id: mantenimientoActual.cronograma_id || null,
      frecuencia: mantenimientoActual.frecuencia || 'mensual',
      frecuencia_dias: frecuenciaDias,
      ultimo_mantenimiento: hoy.toISOString(),
      proximo_mantenimiento: proximaFecha.toISOString(),
      estado: 'Programado',
      observacion: observacion,
    };

    const response = await api.post(`/activos/${activoId}/mantenimiento`, payload);
    const mantenimientoActualizado = response.data;

    // Actualizar estado local
    setMantenimientosActivos(prev => ({
      ...prev,
      [activoId]: {
        ...prev[activoId],
        ...mantenimientoActualizado,
        ultimoMantenimiento: hoy.toISOString(),
        proximoMantenimiento: proximaFecha.toISOString(),
        estado: 'Programado',
        ultimaObservacion: observacion,
        // Actualizar historial en el objeto local (opcional, pero útil para UI)
        historial: [
          ...(prev[activoId]?.historial || []),
          { fecha: hoy.toISOString(), observacion, proximo: proximaFecha.toISOString() }
        ]
      }
    }));

    return mantenimientoActualizado;
  } catch (error) {
    console.error('Error al completar mantenimiento:', error);
    throw error;
  }
};

const obtenerMantenimientoActivo = async (activoId) => {
  //  VALIDACIÓN AÑADIDA: Si no hay un ID válido, cancelamos la operación silenciosamente
  if (!activoId || activoId === 'undefined') {
    return null;
  }

  try {
    // Si ya tenemos el dato en el estado, podemos devolverlo directamente
    if (mantenimientosActivos[activoId]) {
      return mantenimientosActivos[activoId];
    }

    // Si no, lo obtenemos del backend
    const response = await api.get(`/activos/${activoId}/mantenimiento`);
    const data = response.data;

    if (data) {
      // Guardar en el estado local
      setMantenimientosActivos(prev => ({
        ...prev,
        [activoId]: {
          ...data,
          activoId: activoId,
        }
      }));
    }

    return data || null;
  } catch (error) {
    console.error('Error al obtener mantenimiento:', error);
    return null;
  }
};

  return {
    asignarMantenimientoActivo,
    completarMantenimientoActivo,
    obtenerMantenimientoActivo
  };
};
