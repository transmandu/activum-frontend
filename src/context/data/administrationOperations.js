import api from '../../services/api';

export const createAdministrationOperations = ({ setUsuarios, setRoles }) => {
  // ============================================================
  // CRUD USUARIOS Y ROLES
  // ============================================================
  const agregarUsuario = async (usuario) => {
    try {
      const response = await api.post('/users', usuario);
      setUsuarios(prev => [...prev, response.data]);
      return response.data;
    } catch (error) {
      console.error('Error agregando usuario:', error);
      alert('Error al guardar el usuario');
      throw error;
    }
  };

  const actualizarUsuario = async (id, usuario) => {
    try {
      const response = await api.put(`/users/${id}`, usuario);
      setUsuarios(prev => prev.map(u => u.id === id ? response.data : u));
      return response.data;
    } catch (error) {
      console.error('Error actualizando usuario:', error);
      alert('Error al actualizar el usuario');
      throw error;
    }
  };

  const eliminarUsuario = async (id) => {
    try {
      await api.delete(`/users/${id}`);
      setUsuarios(prev => prev.filter(u => u.id !== id));
    } catch (error) {
      console.error('Error eliminando usuario:', error);
      alert('Error al eliminar el usuario');
      throw error;
    }
  };

  const cambiarPasswordUsuario = async (id, passwordData) => {
    try {
      const response = await api.put(`/users/${id}/change-password`, passwordData);
      return response.data;
    } catch (error) {
      console.error('Error cambiando contraseña:', error);
      alert('Error al cambiar la contraseña');
      throw error;
    }
  };

  const agregarRol = async (rol) => {
  try {
    const response = await api.post('/roles', rol);
    setRoles(prev => [...prev, response.data]);
    return response.data;
  } catch (error) {
    console.error('Error agregando rol:', error);
    alert('Error al guardar el rol');
    throw error;
  }
};

  const actualizarRol = async (id, rol) => {
    try {
      const response = await api.put(`/roles/${id}`, rol);
      setRoles(prev => prev.map(r => r.id === id ? response.data : r));
      return response.data;
    } catch (error) {
      console.error('Error actualizando rol:', error);
      alert('Error al actualizar el rol');
      throw error;
    }
  };

  const eliminarRol = async (id) => {
    try {
      await api.delete(`/roles/${id}`);
      setRoles(prev => prev.filter(r => r.id !== id));
    } catch (error) {
      console.error('Error eliminando rol:', error);
      alert('Error al eliminar el rol');
      throw error;
    }
  };

  return {
    agregarUsuario,
    actualizarUsuario,
    eliminarUsuario,
    cambiarPasswordUsuario,
    agregarRol,
    actualizarRol,
    eliminarRol
  };
};
