import api from '../../services/api';

export const createWorkflowOperations = ({
  cronogramas,
  setCronogramas,
  setTareas,
  setProveedores,
  setOrdenesSalida,
  setActivos,
  setDesincorporaciones,
  setIncidencias,
}) => {
  // ============================================================
  // CRUD CRONOGRAMAS
  // ============================================================
  const agregarCronograma = async (nuevo) => {
  try {
    const response = await api.post('/cronogramas', nuevo);
    setCronogramas(prev => [response.data, ...prev]);
    return response.data;
  } catch (error) {
    console.error(' Error al agregar cronograma:', error);
    alert('Error al guardar el cronograma');
    throw error;
  }
};

const actualizarCronograma = async (id, datos) => {
  try {
    const response = await api.put(`/cronogramas/${id}`, datos);
    setCronogramas(prev => prev.map(c => (c.id === id ? response.data : c)));
    return response.data;
  } catch (error) {
    console.error(' Error al actualizar cronograma:', error);
    alert('Error al actualizar el cronograma');
    throw error;
  }
};

const eliminarCronograma = async (id) => {
  try {
    await api.delete(`/cronogramas/${id}`);
    setCronogramas(prev => prev.filter(c => c.id !== id));
  } catch (error) {
    console.error(' Error al eliminar cronograma:', error);
    alert('Error al eliminar el cronograma');
    throw error;
  }
};

const cambiarEstadoCronograma = async (id) => {
  try {
    const cron = cronogramas.find(c => c.id === id);
    let nuevoEstado = 'Programado';
    if (cron.estado === 'Programado') nuevoEstado = 'Pendiente';
    else if (cron.estado === 'Pendiente') nuevoEstado = 'Completado';
    const response = await api.put(`/cronogramas/${id}`, { estado: nuevoEstado });
    setCronogramas(prev => prev.map(c => (c.id === id ? response.data : c)));
    return response.data;
  } catch (error) {
    console.error(' Error al cambiar estado del cronograma:', error);
    alert('Error al cambiar estado');
    throw error;
  }
};

const cargarCronogramas = async () => {
  try {
    const response = await api.get('/cronogramas');
    setCronogramas(response.data);
    return response.data;
  } catch (error) {
    console.error(' Error cargando cronogramas:', error);
    throw error;
  }
};


  // ============================================================
  // CRUD TAREAS
  // ============================================================
  const agregarTarea = async (nuevo) => {
  try {
    const response = await api.post('/tareas', nuevo);
    setTareas(prev => [response.data, ...prev]);
    return response.data; // <-- Retorna la tarea creada
  } catch (error) {
    console.error('Error al agregar tarea:', error);
    alert('Error al guardar la tarea');
    throw error;
  }
};

  const cargarTareasRutinarias = async () => {
    const response = await api.get('/tareas-rutinarias');
    return response.data;
  };

  const guardarTareasRutinarias = async (datos) => {
    const response = await api.put('/tareas-rutinarias', datos);
    return response.data;
  };

  const probarPingTareaRutinaria = async (itemId) => {
    const response = await api.post(
      `/tareas-rutinarias/items/${encodeURIComponent(itemId)}/ping`
    );
    return response.data;
  };

  const cargarDispositivoTareaRutinaria = async (itemId) => {
    const response = await api.get(
      `/tareas-rutinarias/items/${encodeURIComponent(itemId)}/dispositivo`
    );
    return response.data.dispositivo;
  };

  const guardarDispositivoTareaRutinaria = async (itemId, datos) => {
    const response = await api.put(
      `/tareas-rutinarias/items/${encodeURIComponent(itemId)}/dispositivo`,
      datos
    );
    return response.data.dispositivo;
  };

  const eliminarDispositivoTareaRutinaria = async (itemId) => {
    const response = await api.delete(
      `/tareas-rutinarias/items/${encodeURIComponent(itemId)}/dispositivo`
    );
    return response.data.dispositivo;
  };

  const eliminarTarea = async (id) => {
  try {
      await api.delete(`/tareas/${id}`);
      setTareas(prev => prev.filter(t => t.id !== id));
    } catch (error) {
      console.error('Error al eliminar tarea:', error);
      alert('Error al eliminar la tarea.');
      throw error;
    }
};

  // ============================================================
  // CRUD PROVEEDORES
  // ============================================================
  const agregarProveedor = async (nuevo) => {
    try {
      const response = await api.post('/proveedores', nuevo);
      setProveedores(prev => [response.data, ...prev]);
    } catch (error) {
      console.error('Error al agregar proveedor:', error);
      alert('Error al guardar proveedor');
    }
  };

  const actualizarProveedor = async (codigo, datos) => {
    try {
      const response = await api.put(`/proveedores/${codigo}`, datos);
      setProveedores(prev => prev.map(p => (p.codigo === codigo ? response.data : p)));
    } catch (error) {
      console.error('Error actualizando proveedor:', error);
      alert('Error al actualizar el proveedor');
    }
  };

  const eliminarProveedor = async (codigo) => {
    try {
      await api.delete(`/proveedores/${codigo}`);
      setProveedores(prev => prev.filter(p => p.codigo !== codigo));
    } catch (error) {
      console.error('Error eliminando proveedor:', error);
      alert('Error al eliminar el proveedor');
      throw error;
    }
  };

  // ============================================================
  // CRUD ÓRDENES DE SALIDA
  // ============================================================
  const agregarOrdenSalida = async (nuevo) => {
  try {
    const response = await api.post('/ordenes-salida', nuevo);
    setOrdenesSalida(prev => [response.data, ...prev]);
    return response.data;
  } catch (error) {
    console.error(' Error al agregar orden de salida:', error);
    alert('Error al guardar orden');
    throw error;
  }
};

const actualizarOrdenSalida = async (id, datos) => {
  try {
    const response = await api.put(`/ordenes-salida/${id}`, datos);
    setOrdenesSalida(prev => prev.map(o => o.id === id ? response.data : o));
    return response.data;
  } catch (error) {
    console.error(' Error al actualizar orden de salida:', error);
    alert('Error al actualizar la orden');
    throw error;
  }
};

const cargarOrdenesSalida = async () => {
  try {
    const response = await api.get('/ordenes-salida');
    setOrdenesSalida(response.data);
    return response.data;
  } catch (error) {
    console.error(' Error al cargar órdenes de salida:', error);
    throw error;
  }
};

const cambiarEstadoOrdenSalida = async (id, nuevoEstado) => {
  try {
    const response = await api.put(`/ordenes-salida/${id}/estado`, { estado: nuevoEstado });
    setOrdenesSalida(prev => prev.map(o => o.id === id ? response.data : o));
    const activosActualizados = response.data.activos || [];
    setActivos(prev => prev.map(activo => {
      const actualizado = activosActualizados.find(item => String(item.id) === String(activo.id));
      return actualizado ? { ...activo, ...actualizado } : activo;
    }));
    return response.data;
  } catch (error) {
    console.error(' Error al cambiar estado de orden:', error);
    alert('Error al cambiar el estado');
    throw error;
  }
};

  // ============================================================
  // CRUD DESINCORPORACIONES
  // ============================================================
 const confirmarBajaDefinitiva = async (nuevaBaja) => {
  try {
    const payload = {
      codigo_acta: nuevaBaja.codigo_acta,
      activo: nuevaBaja.activo,
      codigo: nuevaBaja.codigo,
      motivo: nuevaBaja.motivo,
      informe: nuevaBaja.informe,
      autorizado_por_id: nuevaBaja.autorizado_por_id ?? null, //  permite null
      fecha_baja: nuevaBaja.fecha_baja,
      destino: nuevaBaja.destino,
      activos_incluidos: nuevaBaja.activos_incluidos || [],
      activos: nuevaBaja.activos || [],
    };

    const response = await api.post('/desincorporaciones', payload);
    setDesincorporaciones(prev => [response.data, ...prev]);
    return response.data;
  } catch (error) {
    console.error(' Error al registrar baja:', error);
    if (error.response?.data?.errors) {
      const msg = Object.values(error.response.data.errors).flat().join('\n');
      alert(' Errores de validación:\n' + msg);
    } else if (error.response?.data?.message) {
      alert(' ' + error.response.data.message);
    } else {
      alert(' Error al registrar desincorporación. Revisa la consola.');
    }
    throw error;
  }
};

const autorizarDesincorporacion = async (id) => {
  try {
    const response = await api.put(`/desincorporaciones/${id}/autorizar`, {});
    //  Actualizar el estado local con la respuesta
    setDesincorporaciones(prev => prev.map(d => d.id === id ? response.data : d));
    return response.data;
  } catch (error) {
    console.error(' Error al autorizar desincorporación:', error);
    if (error.response?.data?.message) {
      alert(' ' + error.response.data.message);
    } else {
      alert(' Error al autorizar la desincorporación. Revisa la consola.');
    }
    throw error;
  }
};
  // ============================================================
  // CRUD INCIDENCIAS
  // ============================================================
  const agregarIncidencia = async (nueva) => {
    try {
      const response = await api.post('/incidencias', nueva);
      setIncidencias(prev => [response.data, ...prev]);
    } catch (error) {
      console.error('Error al agregar incidencia:', error);
      alert('Error al reportar incidencia');
    }
  };

  return {
    agregarCronograma,
    actualizarCronograma,
    eliminarCronograma,
    cambiarEstadoCronograma,
    cargarCronogramas,
    agregarTarea,
    cargarTareasRutinarias,
    guardarTareasRutinarias,
    probarPingTareaRutinaria,
    cargarDispositivoTareaRutinaria,
    guardarDispositivoTareaRutinaria,
    eliminarDispositivoTareaRutinaria,
    eliminarTarea,
    agregarProveedor,
    actualizarProveedor,
    eliminarProveedor,
    agregarOrdenSalida,
    actualizarOrdenSalida,
    cargarOrdenesSalida,
    cambiarEstadoOrdenSalida,
    confirmarBajaDefinitiva,
    autorizarDesincorporacion,
    agregarIncidencia
  };
};
