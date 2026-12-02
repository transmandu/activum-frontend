import api from '../../services/api';

export const createCatalogOperations = ({
  setCategorias,
  setMarcas,
  setModelos,
  setDepartamentos,
  setPersonal,
  setPlataformasTest,
  setDestinos,
  setLicencias,
  setDominios,
  setInterfaces,
  setTiposDisco,
  setConfiguracionesRaid,
  setEstados,
  setInterfacesDisco,
  setTamanosDisco,
  setModelosConsumibles,
  ordenarPlataformasTest,
}) => {
  // ============================================================
  // CRUD CATÁLOGOS
  // ============================================================
  const agregarCategoria = async (categoria) => {
    try {
      const response = await api.post('/categorias', categoria);
      setCategorias(prev => [...prev, response.data]);
      return response.data;
    } catch (error) {
      console.error('Error agregando categoría:', error);
      alert('Error al guardar la categoría');
      throw error;
    }
  };

  const actualizarCategoria = async (id, categoria) => {
    try {
      const response = await api.put(`/categorias/${id}`, categoria);
      setCategorias(prev => prev.map(c => c.id === id ? response.data : c));
      return response.data;
    } catch (error) {
      console.error('Error actualizando categoría:', error);
      alert('Error al actualizar la categoría');
      throw error;
    }
  };

  const eliminarCategoria = async (id) => {
    try {
      await api.delete(`/categorias/${id}`);
      setCategorias(prev => prev.filter(c => c.id !== id));
    } catch (error) {
      console.error('Error eliminando categoría:', error);
      alert('Error al eliminar la categoría');
      throw error;
    }
  };

  const agregarMarca = async (marca) => {
    try {
      const response = await api.post('/marcas', marca);
      setMarcas(prev => [...prev, response.data]);
      return response.data;
    } catch (error) {
      console.error('Error agregando marca:', error);
      if (error.response) {
        console.error('Status:', error.response.status);
        console.error('Data:', error.response.data);
      }
      alert('Error al guardar la marca');
      throw error;
    }
  };

  const actualizarMarca = async (id, marca) => {
    try {
      const response = await api.put(`/marcas/${id}`, marca);
      setMarcas(prev => prev.map(m => m.id === id ? response.data : m));
      return response.data;
    } catch (error) {
      console.error('Error actualizando marca:', error);
      alert('Error al actualizar la marca');
      throw error;
    }
  };

  const eliminarMarca = async (id) => {
    try {
      await api.delete(`/marcas/${id}`);
      setMarcas(prev => prev.filter(m => m.id !== id));
    } catch (error) {
      console.error('Error eliminando marca:', error);
      alert('Error al eliminar la marca');
      throw error;
    }
  };

  const agregarModelo = async (modelo) => {
    try {
      const response = await api.post('/modelos', modelo);
      setModelos(prev => [...prev, response.data]);
      return response.data;
    } catch (error) {
      console.error('Error agregando modelo:', error);
      alert('Error al guardar el modelo');
      throw error;
    }
  };

  const actualizarModelo = async (id, modelo) => {
    try {
      const response = await api.put(`/modelos/${id}`, modelo);
      setModelos(prev => prev.map(m => m.id === id ? response.data : m));
      return response.data;
    } catch (error) {
      console.error('Error actualizando modelo:', error);
      alert('Error al actualizar el modelo');
      throw error;
    }
  };

  const eliminarModelo = async (id) => {
    try {
      await api.delete(`/modelos/${id}`);
      setModelos(prev => prev.filter(m => m.id !== id));
    } catch (error) {
      console.error('Error eliminando modelo:', error);
      alert('Error al eliminar el modelo');
      throw error;
    }
  };

  const agregarDepartamento = async (departamento) => {
    try {
      const response = await api.post('/departamentos', departamento);
      setDepartamentos(prev => [...prev, response.data]);
      return response.data;
    } catch (error) {
      console.error(' Error agregando departamento:', error.response?.data || error.message);
      alert('Error al guardar el departamento: ' + (error.response?.data?.message || error.message));
      throw error;
    }
  };

  const actualizarDepartamento = async (id, departamento) => {
    try {
      const response = await api.put(`/departamentos/${id}`, departamento);
      setDepartamentos(prev => prev.map(d => d.id === id ? response.data : d));
      return response.data;
    } catch (error) {
      console.error('Error actualizando departamento:', error);
      alert('Error al actualizar el departamento');
      throw error;
    }
  };

  const eliminarDepartamento = async (id) => {
    try {
        await api.delete(`/departamentos/${id}`);
        setDepartamentos(prev => prev.filter(d => d.id !== id));
    } catch (error) {
        if (error.response && error.response.status === 422) {
            const mensaje = error.response.data?.message || 'No se puede eliminar el departamento porque tiene dependencias.';
            throw new Error(mensaje);
        }
        throw error;
    }
  };

  const agregarPersonal = async (persona) => {
    try {
      const response = await api.post('/personal', persona);
      setPersonal(prev => [...prev, response.data]);
      return response.data;
    } catch (error) {
      console.error('Error agregando personal:', error);
      alert('Error al guardar el personal');
      throw error;
    }
  };

  const actualizarPersonal = async (id, persona) => {
    try {
      const response = await api.put(`/personal/${id}`, persona);
      setPersonal(prev => prev.map(p => p.id === id ? response.data : p));
      return response.data;
    } catch (error) {
      console.error('Error actualizando personal:', error);
      alert('Error al actualizar el personal');
      throw error;
    }
  };

  const eliminarPersonal = async (id) => {
    try {
      await api.delete(`/personal/${id}`);
      setPersonal(prev => prev.filter(p => p.id !== id));
    } catch (error) {
      console.error('Error eliminando personal:', error);
      alert('Error al eliminar el personal');
      throw error;
    }
  };

  const agregarPlataformaTest = async (plataforma) => {
    try {
      const response = await api.post('/plataformas-test', plataforma);
      setPlataformasTest(prev => ordenarPlataformasTest([...prev, response.data]));
      return response.data;
    } catch (error) {
      console.error('Error agregando plataforma:', error);
      alert('Error al guardar la plataforma');
      throw error;
    }
  };

  const actualizarPlataformaTest = async (id, plataforma) => {
    try {
      const response = await api.put(`/plataformas-test/${id}`, plataforma);
      setPlataformasTest(prev => ordenarPlataformasTest(prev.map(p => p.id === id ? response.data : p)));
      return response.data;
    } catch (error) {
      console.error('Error actualizando plataforma:', error);
      alert('Error al actualizar la plataforma');
      throw error;
    }
  };

  const eliminarPlataformaTest = async (id) => {
    try {
      await api.delete(`/plataformas-test/${id}`);
      setPlataformasTest(prev => prev.filter(p => p.id !== id));
    } catch (error) {
      console.error('Error eliminando plataforma:', error);
      alert('Error al eliminar la plataforma');
      throw error;
    }
  };

  const agregarDestino = async (destino) => {
    try {
      const response = await api.post('/destinos', destino);
      setDestinos(prev => [...prev, response.data]);
      return response.data;
    } catch (error) {
      console.error('Error agregando destino:', error);
      alert('Error al guardar el destino');
      throw error;
    }
  };

  const actualizarDestino = async (id, destino) => {
    try {
      const response = await api.put(`/destinos/${id}`, destino);
      setDestinos(prev => prev.map(d => d.id === id ? response.data : d));
      return response.data;
    } catch (error) {
      console.error('Error actualizando destino:', error);
      alert('Error al actualizar el destino');
      throw error;
    }
  };

  const eliminarDestino = async (id) => {
    try {
      await api.delete(`/destinos/${id}`);
      setDestinos(prev => prev.filter(d => d.id !== id));
    } catch (error) {
      console.error('Error eliminando destino:', error);
      alert('Error al eliminar el destino');
      throw error;
    }
  };

  const agregarLicencia = async (licencia) => {
    try {
      const response = await api.post('/licencias', licencia);
      setLicencias(prev => [...prev, response.data]);
      return response.data;
    } catch (error) {
      console.error('Error agregando licencia:', error);
      alert('Error al guardar la licencia');
      throw error;
    }
  };

  const actualizarLicencia = async (id, licencia) => {
    try {
      const response = await api.put(`/licencias/${id}`, licencia);
      setLicencias(prev => prev.map(l => l.id === id ? response.data : l));
      return response.data;
    } catch (error) {
      console.error('Error actualizando licencia:', error);
      alert('Error al actualizar la licencia');
      throw error;
    }
  };

  const eliminarLicencia = async (id) => {
    try {
      await api.delete(`/licencias/${id}`);
      setLicencias(prev => prev.filter(l => l.id !== id));
    } catch (error) {
      console.error('Error eliminando licencia:', error);
      alert('Error al eliminar la licencia');
      throw error;
    }
  };

  const agregarDominio = async (dominio) => {
    try {
      const response = await api.post('/dominios', dominio);
      setDominios(prev => [...prev, response.data]);
      return response.data;
    } catch (error) {
      console.error('Error agregando dominio:', error);
      alert('Error al guardar el dominio');
      throw error;
    }
  };

  const actualizarDominio = async (id, dominio) => {
    try {
      const response = await api.put(`/dominios/${id}`, dominio);
      setDominios(prev => prev.map(d => d.id === id ? response.data : d));
      return response.data;
    } catch (error) {
      console.error('Error actualizando dominio:', error);
      alert('Error al actualizar el dominio');
      throw error;
    }
  };

  const eliminarDominio = async (id) => {
    try {
      await api.delete(`/dominios/${id}`);
      setDominios(prev => prev.filter(d => d.id !== id));
    } catch (error) {
      console.error('Error eliminando dominio:', error);
      alert('Error al eliminar el dominio');
      throw error;
    }
  };

  const agregarInterfaz = async (interfaz) => {
    try {
      const response = await api.post('/interfaces', interfaz);
      setInterfaces(prev => [...prev, response.data]);
      return response.data;
    } catch (error) {
      console.error('Error agregando interfaz:', error);
      alert('Error al guardar la interfaz');
      throw error;
    }
  };

  const actualizarInterfaz = async (id, interfaz) => {
    try {
      const response = await api.put(`/interfaces/${id}`, interfaz);
      setInterfaces(prev => prev.map(i => i.id === id ? response.data : i));
      return response.data;
    } catch (error) {
      console.error('Error actualizando interfaz:', error);
      alert('Error al actualizar la interfaz');
      throw error;
    }
  };

  const eliminarInterfaz = async (id) => {
    try {
      await api.delete(`/interfaces/${id}`);
      setInterfaces(prev => prev.filter(i => i.id !== id));
    } catch (error) {
      console.error('Error eliminando interfaz:', error);
      alert('Error al eliminar la interfaz');
      throw error;
    }
  };

  const agregarTipoDisco = async (tipoDisco) => {
    try {
      const response = await api.post('/tipos-disco', tipoDisco);
      setTiposDisco(prev => [...prev, response.data]);
      return response.data;
    } catch (error) {
      console.error('Error agregando tipo de disco:', error);
      alert('Error al guardar el tipo de disco');
      throw error;
    }
  };

  const actualizarTipoDisco = async (id, tipoDisco) => {
    try {
      const response = await api.put(`/tipos-disco/${id}`, tipoDisco);
      setTiposDisco(prev => prev.map(t => t.id === id ? response.data : t));
      return response.data;
    } catch (error) {
      console.error('Error actualizando tipo de disco:', error);
      alert('Error al actualizar el tipo de disco');
      throw error;
    }
  };

  const eliminarTipoDisco = async (id) => {
    try {
      await api.delete(`/tipos-disco/${id}`);
      setTiposDisco(prev => prev.filter(t => t.id !== id));
    } catch (error) {
      console.error('Error eliminando tipo de disco:', error);
      alert('Error al eliminar el tipo de disco');
      throw error;
    }
  };

  const agregarConfiguracionRaid = async (configRaid) => {
    try {
      const response = await api.post('/configuraciones-raid', configRaid);
      setConfiguracionesRaid(prev => [...prev, response.data]);
      return response.data;
    } catch (error) {
      console.error('Error agregando configuración RAID:', error);
      alert('Error al guardar la configuración RAID');
      throw error;
    }
  };

  const actualizarConfiguracionRaid = async (id, configRaid) => {
    try {
      const response = await api.put(`/configuraciones-raid/${id}`, configRaid);
      setConfiguracionesRaid(prev => prev.map(c => c.id === id ? response.data : c));
      return response.data;
    } catch (error) {
      console.error('Error actualizando configuración RAID:', error);
      alert('Error al actualizar la configuración RAID');
      throw error;
    }
  };

  const eliminarConfiguracionRaid = async (id) => {
    try {
      await api.delete(`/configuraciones-raid/${id}`);
      setConfiguracionesRaid(prev => prev.filter(c => c.id !== id));
    } catch (error) {
      console.error('Error eliminando configuración RAID:', error);
      alert('Error al eliminar la configuración RAID');
      throw error;
    }
  };

  const agregarEstado = async (estado) => {
    try {
      const response = await api.post('/estados', estado);
      setEstados(prev => [...prev, response.data]);
      return response.data;
    } catch (error) {
      console.error('Error agregando estado:', error);
      alert('Error al guardar el estado');
      throw error;
    }
  };

  const actualizarEstado = async (id, estado) => {
    try {
      const response = await api.put(`/estados/${id}`, estado);
      setEstados(prev => prev.map(e => e.id === id ? response.data : e));
      return response.data;
    } catch (error) {
      console.error('Error actualizando estado:', error);
      alert('Error al actualizar el estado');
      throw error;
    }
  };

  const eliminarEstado = async (id) => {
    try {
      await api.delete(`/estados/${id}`);
      setEstados(prev => prev.filter(e => e.id !== id));
    } catch (error) {
      console.error('Error eliminando estado:', error);
      alert('Error al eliminar el estado');
      throw error;
    }
  };

  const agregarInterfazDisco = async (interfazDisco) => {
    try {
      const response = await api.post('/interfaces-disco', interfazDisco);
      setInterfacesDisco(prev => [...prev, response.data]);
      return response.data;
    } catch (error) {
      console.error('Error agregando interfaz de disco:', error);
      alert('Error al guardar la interfaz de disco');
      throw error;
    }
  };

  const actualizarInterfazDisco = async (id, interfazDisco) => {
    try {
      const response = await api.put(`/interfaces-disco/${id}`, interfazDisco);
      setInterfacesDisco(prev => prev.map(i => i.id === id ? response.data : i));
      return response.data;
    } catch (error) {
      console.error('Error actualizando interfaz de disco:', error);
      alert('Error al actualizar la interfaz de disco');
      throw error;
    }
  };

  const eliminarInterfazDisco = async (id) => {
    try {
      await api.delete(`/interfaces-disco/${id}`);
      setInterfacesDisco(prev => prev.filter(i => i.id !== id));
    } catch (error) {
      console.error('Error eliminando interfaz de disco:', error);
      alert('Error al eliminar la interfaz de disco');
      throw error;
    }
  };

  const agregarTamanoDisco = async (tamanoDisco) => {
    try {
      const response = await api.post('/tamanos-disco', tamanoDisco);
      setTamanosDisco(prev => [...prev, response.data]);
      return response.data;
    } catch (error) {
      console.error('Error agregando tamaño de disco:', error);
      alert('Error al guardar el tamaño de disco');
      throw error;
    }
  };

  const actualizarTamanoDisco = async (id, tamanoDisco) => {
    try {
      const response = await api.put(`/tamanos-disco/${id}`, tamanoDisco);
      setTamanosDisco(prev => prev.map(t => t.id === id ? response.data : t));
      return response.data;
    } catch (error) {
      console.error('Error actualizando tamaño de disco:', error);
      alert('Error al actualizar el tamaño de disco');
      throw error;
    }
  };

  const eliminarTamanoDisco = async (id) => {
    try {
      await api.delete(`/tamanos-disco/${id}`);
      setTamanosDisco(prev => prev.filter(t => t.id !== id));
    } catch (error) {
      console.error('Error eliminando tamaño de disco:', error);
      alert('Error al eliminar el tamaño de disco');
      throw error;
    }
  };

  // ============================================================
  // NUEVO: CRUD MODELOS DE CONSUMIBLES
  // ============================================================
  const agregarModeloConsumible = async (modelo) => {
    try {
      const response = await api.post('/modelos-consumibles', modelo);
      setModelosConsumibles(prev => [...prev, response.data]);
      return response.data;
    } catch (error) {
      console.error('Error agregando modelo de consumible:', error);
      if (error.response?.status === 422) {
        const errors = error.response.data.errors || {};
        const mensajes = Object.entries(errors)
          .map(([k, v]) => `• ${k}: ${v[0]}`)
          .join('\n');
        alert(` Error de validación:\n${mensajes}`);
      } else {
        alert(error.response?.data?.message || 'Error al guardar el modelo');
      }
      throw error;
    }
  };

  const actualizarModeloConsumible = async (id, modelo) => {
    try {
      const response = await api.put(`/modelos-consumibles/${id}`, modelo);
      setModelosConsumibles(prev => prev.map(m => m.id === id ? response.data : m));
      return response.data;
    } catch (error) {
      console.error('Error actualizando modelo de consumible:', error);
      alert('Error al actualizar el modelo');
      throw error;
    }
  };

  const eliminarModeloConsumible = async (id) => {
    try {
      await api.delete(`/modelos-consumibles/${id}`);
      setModelosConsumibles(prev => prev.filter(m => m.id !== id));
    } catch (error) {
      console.error('Error eliminando modelo de consumible:', error);
      alert('Error al eliminar el modelo');
      throw error;
    }
  };

  return {
    agregarCategoria,
    actualizarCategoria,
    eliminarCategoria,
    agregarMarca,
    actualizarMarca,
    eliminarMarca,
    agregarModelo,
    actualizarModelo,
    eliminarModelo,
    agregarDepartamento,
    actualizarDepartamento,
    eliminarDepartamento,
    agregarPersonal,
    actualizarPersonal,
    eliminarPersonal,
    agregarPlataformaTest,
    actualizarPlataformaTest,
    eliminarPlataformaTest,
    agregarDestino,
    actualizarDestino,
    eliminarDestino,
    agregarLicencia,
    actualizarLicencia,
    eliminarLicencia,
    agregarDominio,
    actualizarDominio,
    eliminarDominio,
    agregarInterfaz,
    actualizarInterfaz,
    eliminarInterfaz,
    agregarTipoDisco,
    actualizarTipoDisco,
    eliminarTipoDisco,
    agregarConfiguracionRaid,
    actualizarConfiguracionRaid,
    eliminarConfiguracionRaid,
    agregarEstado,
    actualizarEstado,
    eliminarEstado,
    agregarInterfazDisco,
    actualizarInterfazDisco,
    eliminarInterfazDisco,
    agregarTamanoDisco,
    actualizarTamanoDisco,
    eliminarTamanoDisco,
    agregarModeloConsumible,
    actualizarModeloConsumible,
    eliminarModeloConsumible
  };
};
