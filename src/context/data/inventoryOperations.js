import api from '../../services/api';

export const createInventoryOperations = ({
  consumibles,
  setConsumibles,
  setCategoriasConsumibles,
  carrito,
  setCarrito,
  setMovimientos,
  consumiblesPagination,
  setConsumiblesPagination,
  movimientosPagination,
  setMovimientosPagination,
  usuarioLogueado,
  userPermissions,
  setCarritoAbierto,
  guardarCarritoGuardado,
}) => {
  // ============================================================
  // CRUD CONSUMIBLES Y MOVIMIENTOS (CORREGIDO)
  // ============================================================
  const cargarConsumibles = async (page = 1, filtros = {}) => {
    try {
      // Iniciamos los parámetros con la página actual
      const params = new URLSearchParams({ page });

      if (filtros.search) params.append('search', filtros.search);
      if (filtros.categoria) params.append('categoria', filtros.categoria);
      if (filtros.modelo) params.append('modelo', filtros.modelo);

      const response = await api.get(`/consumibles?${params.toString()}`);
      
      const data = Array.isArray(response.data?.data) ? response.data.data : [];
      setConsumibles(data);
      
      setConsumiblesPagination({
        current_page: response.data?.current_page || 1,
        last_page: response.data?.last_page || 1,
        per_page: response.data?.per_page || 15,
        total: response.data?.total || 0,
        from: response.data?.from || null,
        to: response.data?.to || null,
      });
      return response.data;
    } catch (error) {
      console.error('Error cargando consumibles:', error);
      alert('Error al cargar los consumibles');
      throw error;
    }
  };

  const cargarCategoriasConsumibles = async () => {
    try {
      const response = await api.get('/categorias-consumibles');
      setCategoriasConsumibles(response.data);
    } catch (error) {
      console.error('Error cargando categorías de consumibles:', error);
    }
  };

  const agregarConsumible = async (consumible) => {
    try {
      const response = await api.post('/consumibles', consumible);
      const nuevoConsumible = response.data;
      setConsumibles(prev => {
        if (!Array.isArray(prev)) return [nuevoConsumible];
        return [nuevoConsumible, ...prev];
      });
      await cargarConsumibles(1);
      return nuevoConsumible;
    } catch (error) {
      console.error('Error agregando consumible:', error);
      if (error.response?.status === 422) {
        const errors = error.response.data.errors || {};
        const mensajes = Object.entries(errors)
          .map(([k, v]) => `• ${k}: ${v[0]}`)
          .join('\n');
        alert(` Error de validación:\n\n${mensajes}`);
      } else {
        alert(error.response?.data?.message || 'Error al guardar consumible');
      }
      throw error;
    }
  };

  const actualizarConsumible = async (id, datos) => {
    try {
      const response = await api.put(`/consumibles/${id}`, datos);
      const consumibleActualizado = response.data;
      setConsumibles(prev => {
        if (!Array.isArray(prev)) return [consumibleActualizado];
        return prev.map(c => c.id === id ? consumibleActualizado : c);
      });
      await cargarConsumibles(consumiblesPagination.current_page);
      return consumibleActualizado;
    } catch (error) {
      console.error('Error actualizando consumible:', error);
      if (error.response?.status === 422) {
        const errors = error.response.data.errors || {};
        const mensajes = Object.entries(errors)
          .map(([k, v]) => `• ${k}: ${v[0]}`)
          .join('\n');
        alert(` Error de validación:\n\n${mensajes}`);
      } else {
        alert(error.response?.data?.message || 'Error al actualizar consumible');
      }
      throw error;
    }
  };

  const eliminarConsumible = async (id) => {
    try {
      await api.delete(`/consumibles/${id}`);
      setConsumibles(prev => {
        if (!Array.isArray(prev)) return [];
        return prev.filter(c => c.id !== id);
      });
      await cargarConsumibles(consumiblesPagination.current_page);
    } catch (error) {
      console.error('Error eliminando consumible:', error);
      alert('Error al eliminar consumible');
      throw error;
    }
  };

  const agregarCategoriaConsumible = async (categoria) => {
    try {
      const response = await api.post('/categorias-consumibles', categoria);
      setCategoriasConsumibles(prev => [...prev, response.data]);
      return response.data;
    } catch (error) {
      console.error('Error agregando categoría de consumible:', error);
      if (error.response?.status === 422) {
        const errors = error.response.data.errors || {};
        const mensajes = Object.entries(errors)
          .map(([k, v]) => `• ${k}: ${v[0]}`)
          .join('\n');
        alert(` Error de validación:\n\n${mensajes}`);
      } else {
        alert(error.response?.data?.message || 'Error al guardar categoría');
      }
      throw error;
    }
  };

  const actualizarCategoriaConsumible = async (id, datos) => {
    try {
      const response = await api.put(`/categorias-consumibles/${id}`, datos);
      setCategoriasConsumibles(prev => prev.map(c => c.id === id ? response.data : c));
      return response.data;
    } catch (error) {
      console.error('Error actualizando categoría de consumible:', error);
      if (error.response?.status === 422) {
        const errors = error.response.data.errors || {};
        const mensajes = Object.entries(errors)
          .map(([k, v]) => `• ${k}: ${v[0]}`)
          .join('\n');
        alert(` Error de validación:\n\n${mensajes}`);
      } else {
        alert(error.response?.data?.message || 'Error al actualizar categoría');
      }
      throw error;
    }
  };

  const eliminarCategoriaConsumible = async (id) => {
    try {
      await api.delete(`/categorias-consumibles/${id}`);
      setCategoriasConsumibles(prev => prev.filter(c => c.id !== id));
    } catch (error) {
      console.error('Error eliminando categoría de consumible:', error);
      alert('Error al eliminar categoría');
      throw error;
    }
  };

  // ============================================================
  // FUNCIONES DEL CARRITO
  // ============================================================
  const guardarCarritoLocal = (nuevoCarrito) => {
    setCarrito(nuevoCarrito);
    guardarCarritoGuardado(usuarioLogueado?.id, nuevoCarrito);
  };

  const agregarAlCarrito = (item) => {
    if (!userPermissions.includes('*') && !userPermissions.includes('registrar_salida_inventario')) {
      alert('No tienes permiso para registrar salidas de inventario.');
      return false;
    }

    const consumible = consumibles.find(c => Number(c.id) === Number(item.id));
    if (!consumible) {
      alert('No se encontró el artículo en el inventario actualizado.');
      return false;
    }

    const color = item.color || null;
    const stockDisponible = color
      ? Number(consumible.colores?.find(c => c.color === color)?.cantidad || 0)
      : Number(consumible.cantidad || 0);
    const existente = carrito.find(i => Number(i.id) === Number(item.id) && (i.color || null) === color);
    const cantidadExistente = Number(existente?.cantidad || 0);
    const cantidad = Number(item.cantidad || 1);

    if (!Number.isInteger(cantidad) || cantidad <= 0 || cantidadExistente + cantidad > stockDisponible) {
      alert(`Stock insuficiente. Disponible: ${Math.max(0, stockDisponible - cantidadExistente)}.`);
      return false;
    }

    const nuevoItem = { ...item, color, cantidad };
    const nuevoCarrito = existente
      ? carrito.map(i => (
        Number(i.id) === Number(item.id) && (i.color || null) === color
          ? { ...i, cantidad: Number(i.cantidad) + cantidad }
          : i
      ))
      : [...carrito, nuevoItem];

    guardarCarritoLocal(nuevoCarrito);
    return true;
  };

  const eliminarDelCarrito = (id, color = null) => {
    const existente = carrito.find(item => Number(item.id) === Number(id) && (item.color || null) === color);
    if (!existente) return;

    const nuevoCarrito = existente.cantidad > 1
      ? carrito.map(item => (
        Number(item.id) === Number(id) && (item.color || null) === color
          ? { ...item, cantidad: item.cantidad - 1 }
          : item
      ))
      : carrito.filter(item => !(Number(item.id) === Number(id) && (item.color || null) === color));
    guardarCarritoLocal(nuevoCarrito);
  };

  const incrementarCarrito = (item) => agregarAlCarrito({ ...item, cantidad: 1 });

  const decrementarCarrito = (item) => eliminarDelCarrito(item.id, item.color || null);

  const vaciarCarrito = () => guardarCarritoLocal([]);

const toggleCarrito = () => {
  setCarritoAbierto(prev => !prev);
};

const totalCarrito = carrito.reduce((sum, item) => sum + item.cantidad, 0);

// ============================================================
// MOVIMIENTOS DE CONSUMIBLES
// ============================================================

const cargarMovimientos = async (filtros = {}, page = 1) => {
  try {
    const params = new URLSearchParams({ ...filtros, page });
    const response = await api.get(`/movimientos-consumibles?${params.toString()}`);
    setMovimientos(response.data.data);
    setMovimientosPagination({
      current_page: response.data.current_page,
      last_page: response.data.last_page,
      per_page: response.data.per_page,
      total: response.data.total,
      from: response.data.from,
      to: response.data.to,
    });
    return response.data;
  } catch (error) {
    console.error('Error cargando movimientos:', error);
    alert('Error al cargar los movimientos');
    throw error;
  }
};

const registrarSalidaCarrito = async (items, observacion = '') => {
  try {
    const payload = {
      items: items.map(item => ({
        id: item.id,
        cantidad: item.cantidad,
        color: item.color || null
      })),
      observacion: observacion || 'Salida por carrito'
    };
    const response = await api.post('/consumibles/salida', payload);
    guardarCarritoLocal([]);
    try {
      await Promise.all([
        cargarConsumibles(consumiblesPagination.current_page),
        cargarMovimientos({}, movimientosPagination.current_page),
      ]);
    } catch (refreshError) {
      console.error('La salida se registró, pero no se pudo actualizar la vista del inventario:', refreshError);
      alert('La salida se registró correctamente, pero no se pudieron actualizar los datos en pantalla. Recarga el inventario.');
    }
    return response.data;
  } catch (error) {
    console.error('Error registrando salida:', error);
    if (error.response?.status === 422) {
      const errors = error.response.data.errors || {};
      const mensajes = Object.entries(errors)
        .map(([k, v]) => `• ${k}: ${v[0]}`)
        .join('\n');
      alert(` Error de validación:\n\n${mensajes}`);
    } else {
      alert(error.response?.data?.message || 'Error al registrar la salida');
    }
    throw error;
  }
};

  return {
    cargarConsumibles,
    cargarCategoriasConsumibles,
    agregarConsumible,
    actualizarConsumible,
    eliminarConsumible,
    agregarCategoriaConsumible,
    actualizarCategoriaConsumible,
    eliminarCategoriaConsumible,
    agregarAlCarrito,
    eliminarDelCarrito,
    incrementarCarrito,
    decrementarCarrito,
    vaciarCarrito,
    toggleCarrito,
    totalCarrito,
    cargarMovimientos,
    registrarSalidaCarrito
  };
};
