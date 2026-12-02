import api from '../../services/api';

export const createProfileOperations = ({ usuarioLogueado, setUsuarioLogueado }) => {
  // ============================================================
  // PERFIL DEL USUARIO AUTENTICADO
  // ============================================================
  const obtenerPerfil = async () => {
    try {
      const response = await api.get('/profile');
      return response.data;
    } catch (error) {
      console.error('Error obteniendo perfil:', error);
      throw error;
    }
  };

  const actualizarPerfil = async (datos) => {
    try {
      const response = await api.put('/profile', datos);
      setUsuarioLogueado(prev => ({
        ...prev,
        nombre: datos.name || prev.nombre,
        correo: datos.email || prev.correo,
      }));
      const sesionActualizada = {
        ...usuarioLogueado,
        nombre: datos.name || usuarioLogueado.nombre,
        correo: datos.email || usuarioLogueado.correo,
      };
      localStorage.setItem('transmandu_sesion', JSON.stringify(sesionActualizada));
      return response.data;
    } catch (error) {
      console.error('Error actualizando perfil:', error);
      alert('Error al actualizar el perfil');
      throw error;
    }
  };

  const cambiarPasswordPerfil = async (passwordData) => {
    try {
      const response = await api.put('/profile/change-password', passwordData);
      return response.data;
    } catch (error) {
      console.error('Error cambiando contraseña del perfil:', error);
      alert('Error al cambiar la contraseña');
      throw error;
    }
  };

  return {
    obtenerPerfil,
    actualizarPerfil,
    cambiarPasswordPerfil
  };
};
