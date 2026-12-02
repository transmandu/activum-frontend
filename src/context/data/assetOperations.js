import api from '../../services/api';

export const createAssetOperations = ({ activos, setActivos, asignaciones, setAsignaciones, personal, departamentos, estados, userPermissions }) => {
  // ============================================================
  // CRUD ACTIVOS
  // ============================================================
  const agregarActivo = async (activoBackend) => {

    if (!activoBackend.codigo || !activoBackend.codigo.trim()) {
      throw new Error('El campo "codigo" es obligatorio y no puede estar vacío.');
    }

    const camposPrincipales = {
      codigo: activoBackend.codigo?.trim(),
      nombre: activoBackend.nombre,
      serial: activoBackend.serial?.trim(),
      modelo_id: activoBackend.modelo_id || null,
      estado_id: activoBackend.estado_id || null,
      inac: activoBackend.inac || 'No Declarado',
      categoria_id: activoBackend.categoria_id || null,
      marca_id: activoBackend.marca_id || null,
      responsable_id: activoBackend.responsable_id || null,
      departamento_id: activoBackend.departamento_id || null,
      ubicacion_id: activoBackend.ubicacion_id || null,
      fecha_ultimo_movimiento: activoBackend.fecha_ultimo_movimiento || null,
      observaciones: activoBackend.observaciones || null,
    };

    Object.keys(camposPrincipales).forEach(key => {
      if (camposPrincipales[key] === '' || camposPrincipales[key] === undefined) {
        camposPrincipales[key] = null;
      }
    });

    try {
      const response = await api.post('/activos', camposPrincipales);
      const nuevoActivo = response.data;
      const id = nuevoActivo.id;

      const relacionesPromises = [];

      if (activoBackend.hardware) {
        const hardwareData = {
          tarjeta_madre: activoBackend.hardware.tarjetaMadre || null,
          procesador: activoBackend.hardware.procesador || null,
          ram: activoBackend.hardware.ram || null,
          config_raid: activoBackend.hardware.configRaid || null,
          config_raid_id: activoBackend.hardware.config_raid_id || null,
        };
        Object.keys(hardwareData).forEach(key => {
          if (hardwareData[key] === '' || hardwareData[key] === undefined) {
            hardwareData[key] = null;
          }
        });
        relacionesPromises.push(api.put(`/activos/${id}/hardware`, hardwareData));
      }

      if (activoBackend.red) {
        const redData = {
          nombre_red: activoBackend.red.nombre_red || null,
          dominio_id: activoBackend.red.dominio_id || null,
        };
        Object.keys(redData).forEach(key => {
          if (redData[key] === '' || redData[key] === undefined) {
            redData[key] = null;
          }
        });
        relacionesPromises.push(api.put(`/activos/${id}/red`, redData));
      }

      if (activoBackend.discos && Array.isArray(activoBackend.discos)) {
        const discosFiltrados = activoBackend.discos.filter(d =>
          d.tipo_disco_id || d.interfaz_disco_id || (d.capacidad && d.capacidad.trim() !== '')
        );
        if (discosFiltrados.length > 0) {
          relacionesPromises.push(api.post(`/activos/${id}/discos`, { discos: discosFiltrados }));
        }
      }

      if (activoBackend.software && Array.isArray(activoBackend.software)) {
        const softwareFiltrado = activoBackend.software.filter(s =>
          s.nombre_software && s.nombre_software.trim() !== ''
        );
        if (softwareFiltrado.length > 0) {
          relacionesPromises.push(api.post(`/activos/${id}/software`, { software: softwareFiltrado }));
        }
      }

      if (activoBackend.interfaces_red && Array.isArray(activoBackend.interfaces_red)) {
        const interfacesFiltradas = activoBackend.interfaces_red.filter(i =>
          i.interfaz_id || (i.mac && i.mac.trim() !== '') || (i.ips && i.ips.trim() !== '')
        );
        if (interfacesFiltradas.length > 0) {
          relacionesPromises.push(api.post(`/activos/${id}/interfaces-red`, { interfaces_red: interfacesFiltradas }));
        }
      }

      if (relacionesPromises.length > 0) {
        await Promise.all(relacionesPromises);
      }

      const activoCompleto = await obtenerActivoCompleto(id);
      setActivos(prev => [activoCompleto, ...prev]);
      return activoCompleto;
    } catch (error) {
      console.error(' Error al agregar activo:', error.response?.data);
      if (error.response?.status === 422) {
        const errors = error.response.data.errors || {};
        const mensajes = Object.entries(errors)
          .map(([k, v]) => `• ${k}: ${v[0]}`)
          .join('\n');
        alert(` Error de validación:\n\n${mensajes}`);
      } else {
        alert(error.response?.data?.message || 'Error al guardar activo');
      }
      throw error;
    }
  };

  const actualizarActivo = async (codigo, datosActualizados) => {
    try {

      if (!datosActualizados.codigo || !datosActualizados.codigo.trim()) {
        throw new Error('El campo "codigo" es obligatorio y no puede estar vacío.');
      }

      let idParaRuta = codigo;
      const activoExistente = activos.find(a => a.codigo === codigo || String(a.id) === String(codigo));
      if (activoExistente && activoExistente.id) {
        idParaRuta = activoExistente.id;
      } else if (datosActualizados.id) {
        idParaRuta = datosActualizados.id;
      }

      const camposPrincipales = {
        codigo: datosActualizados.codigo?.trim(),
        nombre: datosActualizados.nombre,
        serial: datosActualizados.serial?.trim(),
        modelo_id: datosActualizados.modelo_id || null,
        estado_id: datosActualizados.estado_id || null,
        inac: datosActualizados.inac || 'No Declarado',
        categoria_id: datosActualizados.categoria_id || null,
        marca_id: datosActualizados.marca_id || null,
        responsable_id: datosActualizados.responsable_id || null,
        departamento_id: datosActualizados.departamento_id || null,
        ubicacion_id: datosActualizados.ubicacion_id || null,
        fecha_ultimo_movimiento: datosActualizados.fecha_ultimo_movimiento || null,
        observaciones: datosActualizados.observaciones || null,
      };

      Object.keys(camposPrincipales).forEach(key => {
        if (camposPrincipales[key] === '' || camposPrincipales[key] === undefined) {
          camposPrincipales[key] = null;
        }
      });

      await api.put(`/activos/${idParaRuta}`, camposPrincipales);

      const erroresRelaciones = [];

      if (datosActualizados.hardware) {
        try {
          const hardwareData = {
            tarjeta_madre: datosActualizados.hardware.tarjetaMadre || null,
            procesador: datosActualizados.hardware.procesador || null,
            ram: datosActualizados.hardware.ram || null,
            config_raid: datosActualizados.hardware.configRaid || null,
            config_raid_id: datosActualizados.hardware.config_raid_id || null,
          };
          Object.keys(hardwareData).forEach(key => {
            if (hardwareData[key] === '' || hardwareData[key] === undefined) {
              hardwareData[key] = null;
            }
          });
          await api.put(`/activos/${idParaRuta}/hardware`, hardwareData);
        } catch (error) {
          console.error(' [actualizarActivo] Error en hardware:', error.response?.data);
          erroresRelaciones.push('Hardware');
        }
      }

      if (datosActualizados.red) {
        try {
          const redData = {
            nombre_red: datosActualizados.red.nombre_red || null,
            dominio_id: datosActualizados.red.dominio_id || null,
          };
          Object.keys(redData).forEach(key => {
            if (redData[key] === '' || redData[key] === undefined) {
              redData[key] = null;
            }
          });
          await api.put(`/activos/${idParaRuta}/red`, redData);
        } catch (error) {
          console.error(' [actualizarActivo] Error en red:', error.response?.data);
          erroresRelaciones.push('Red');
        }
      }

      if (datosActualizados.discos && Array.isArray(datosActualizados.discos)) {
        try {
          const discosFiltrados = datosActualizados.discos.filter(d =>
            d.tipo_disco_id || d.interfaz_disco_id || (d.capacidad && d.capacidad.trim() !== '')
          );
          if (discosFiltrados.length > 0) {
            await api.post(`/activos/${idParaRuta}/discos`, { discos: discosFiltrados });
          }
        } catch (error) {
          console.error(' [actualizarActivo] Error en discos:', error.response?.data);
          erroresRelaciones.push('Discos');
        }
      }

      if (datosActualizados.software && Array.isArray(datosActualizados.software)) {
        try {
          const softwareFiltrado = datosActualizados.software.filter(s =>
            s.nombre_software && s.nombre_software.trim() !== ''
          );
          if (softwareFiltrado.length > 0) {
            await api.post(`/activos/${idParaRuta}/software`, { software: softwareFiltrado });
          }
        } catch (error) {
          console.error(' [actualizarActivo] Error en software:', error.response?.data);
          erroresRelaciones.push('Software');
        }
      }

      if (datosActualizados.interfaces_red && Array.isArray(datosActualizados.interfaces_red)) {
        try {
          const interfacesFiltradas = datosActualizados.interfaces_red.filter(i =>
            i.interfaz_id || (i.mac && i.mac.trim() !== '') || (i.ips && i.ips.trim() !== '')
          );
          if (interfacesFiltradas.length > 0)
            await api.post(`/activos/${idParaRuta}/interfaces-red`, { interfaces_red: interfacesFiltradas });
          
        } catch (error) {
          console.error(' [actualizarActivo] Error en interfaces de red:', error.response?.data);
          erroresRelaciones.push('InterfacesRed');
        }
      }

      if (erroresRelaciones.length > 0) {
        console.warn('️ [actualizarActivo] Algunas relaciones fallaron:', erroresRelaciones);
        alert(`️ Algunas relaciones no se guardaron correctamente: ${erroresRelaciones.join(', ')}. Revisa la consola para más detalles.`);
      }

      const activoCompleto = await obtenerActivoCompleto(idParaRuta);
      setActivos(prev =>
        prev.map(a => (a.id === idParaRuta || a.codigo === codigo ? activoCompleto : a))
      );

      return activoCompleto;
    } catch (error) {
      console.error(' [actualizarActivo] Error general:', error.response?.data);
      if (error.response?.status === 500) {
        alert(' Error interno del servidor al actualizar activo. Revisa relaciones (discos/interfaces).');
      } else if (error.response?.status === 422) {
        const errors = error.response.data.errors || {};
        const mensajes = Object.entries(errors)
          .map(([k, v]) => `• ${k}: ${v[0]}`)
          .join('\n');
        alert(` Error de validación al actualizar:\n\n${mensajes}`);
      } else {
        alert(error.response?.data?.message || 'Error al actualizar activo');
      }
      throw error;
    }
  };

  const eliminarActivo = async (codigo) => {
    try {
      await api.delete(`/activos/${codigo}`);
      setActivos(prev => prev.filter(a => a.codigo !== codigo));
    } catch (error) {
      console.error('Error al eliminar activo:', error);
      alert('Error al eliminar el activo');
    }
  };

  const obtenerActivoCompleto = async (id) => {
    try {
      const response = await api.get(`/activos/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error obteniendo activo completo:', error);
      throw error;
    }
  };

  // ============================================================
  // CRUD ASIGNACIONES
  // ============================================================
  const agregarAsignacion = async (nuevaAsignacion) => {
    try {
      const payload = {
        codigo: nuevaAsignacion.codigo,
        responsable_id: nuevaAsignacion.responsable_id,
        departamento_id: nuevaAsignacion.departamento_id,
        subdivision: nuevaAsignacion.subdivision || null,
        custodio: nuevaAsignacion.custodio || null,
        autorizado_por_id: nuevaAsignacion.autorizado_por_id || null,
        elaborado_por_id: nuevaAsignacion.elaborado_por_id || null,
        fecha_hora: nuevaAsignacion.fecha_hora,
        observaciones: nuevaAsignacion.observaciones || '',
        activos: nuevaAsignacion.activos || []
      };

      const response = await api.post('/asignaciones', payload);
      const asignacionGuardada = response.data;
      
      setAsignaciones(prev => [asignacionGuardada, ...prev]);

      //  1. ACTUALIZACIÓN OPTIMISTA: Forzamos a React a mostrar el responsable al instante
      const responsableSeleccionado = personal.find(p => String(p.id) === String(payload.responsable_id));
      const departamentoSeleccionado = departamentos.find(d => String(d.id) === String(payload.departamento_id));
      const estadoAsignado = estados.find(e => e.nombre === 'Asignado');

      setActivos(prevActivos => prevActivos.map(activo => {
        // Convertimos a string para evitar fallos si un ID es número y el otro texto
        const estaEnAsignacion = payload.activos.some(actId => String(actId) === String(activo.id));

        if (estaEnAsignacion) {
          return {
            ...activo,
            responsable_id: payload.responsable_id,
            responsable: responsableSeleccionado || activo.responsable, // <--- Aquí se inyecta la data visual
            departamento_id: payload.departamento_id,
            departamento: departamentoSeleccionado || activo.departamento,
            estado_id: estadoAsignado ? estadoAsignado.id : activo.estado_id,
            estado: estadoAsignado || activo.estado
          };
        }
        return activo;
      }));

      //  2. REFRESCO ESPECÍFICO: Traemos solo los activos de la BD en segundo plano sin bloquear la UI
      api.get('/activos').then(res => {
        setActivos(res.data);
      }).catch(err => console.error("Error recargando activos:", err));

      return asignacionGuardada;
    } catch (error) {
      console.error(' Error en agregarAsignacion:', error);
      throw error;
    }
  };

  const actualizarAsignacion = async (id, datos) => {
    try {
      const response = await api.put(`/asignaciones/${id}`, datos);
      setAsignaciones(prev => prev.map(asignacion =>
        asignacion.id === id ? response.data : asignacion
      ));

      if (userPermissions.includes('ver_activos')) {
        api.get('/activos')
          .then(res => setActivos(res.data))
          .catch(error => console.error('Error recargando activos:', error));
      }

      return response.data;
    } catch (error) {
      console.error('Error al actualizar asignación:', error);
      throw error;
    }
  };

  // ============================================================
  // 2. CAMBIAR ESTADO DE ACTA
  // ============================================================
  const autorizarAsignacion = async (id, estadoActa) => {
    const response = await api.put(`/asignaciones/${id}/autorizar`, {
      estado_acta: estadoActa,
    });
    setAsignaciones(prev => prev.map(a => a.id === id ? { ...a, ...response.data } : a));
    return response.data;
  };

  const toggleEstadoActa = async (id) => {
    try {
      const asignacionActual = asignaciones.find(a => a.id === id);
      if (!asignacionActual) {
        alert('No se encontró la asignación.');
        return;
      }

      const nuevoEstado = asignacionActual.estado_acta === 'Firmada' 
        ? 'Pendiente por Firma' 
        : 'Firmada';

      return await autorizarAsignacion(id, nuevoEstado);
    } catch (error) {
      console.error(' Error al cambiar estado:', error);
      if (error.response?.data?.errors) {
        const msg = Object.values(error.response.data.errors).flat().join('\n');
        alert('Error de validación:\n' + msg);
      } else {
        alert('Error al cambiar el estado. Revisa la consola.');
      }
      throw error;
    }
  };

  // ============================================================
  // 3. ANULAR ASIGNACIÓN
  // ============================================================
  const anularAsignacion = async (id) => {
    try {

      // Buscamos la asignación antes de borrarla para saber qué equipos hay que liberar
      const asignacionAAnular = asignaciones.find(a => a.id === id);

      const response = await api.delete(`/asignaciones/${id}`);
      
      if (response.status === 204 || response.status === 200) {
        if (response.data && response.data.estado_acta === 'Anulada') {
          setAsignaciones(prev => prev.map(a => a.id === id ? { ...a, ...response.data } : a));
        } else {
          setAsignaciones(prev => prev.filter(a => a.id !== id));
        }

        //  ACTUALIZACIÓN OPTIMISTA: Limpiamos al responsable de la vista de inmediato
        if (asignacionAAnular && asignacionAAnular.activos) {
          // Extraemos los IDs asegurándonos de que soporte arreglos de objetos o números
          const activosIds = asignacionAAnular.activos.map(act => String(act.id || act));
          const estadoOperativo = estados.find(e => e.nombre === 'Operativo');

          setActivos(prevActivos => prevActivos.map(activo => {
            if (activosIds.includes(String(activo.id))) {
              return {
                ...activo,
                responsable_id: null,
                responsable: null, // <--- Borramos al responsable visualmente
                departamento_id: null,
                departamento: null,
                estado_id: estadoOperativo ? estadoOperativo.id : activo.estado_id,
                estado: estadoOperativo || activo.estado
              };
            }
            return activo;
          }));
        }

        // Refresco silencioso de respaldo
        api.get('/activos').then(res => setActivos(res.data)).catch(console.error);

        return true;
      } else {
        throw new Error('Respuesta inesperada del servidor: ' + response.status);
      }
    } catch (error) {
      console.error(' Error al anular:', error);
      if (error.response?.data?.message) {
        alert('Error al anular: ' + error.response.data.message);
      } else {
        alert('Error al anular la asignación. Revisa la consola.');
      }
      throw error;
    }
  };

  return {
    agregarActivo,
    actualizarActivo,
    eliminarActivo,
    obtenerActivoCompleto,
    agregarAsignacion,
    actualizarAsignacion,
    autorizarAsignacion,
    toggleEstadoActa,
    anularAsignacion
  };
};
