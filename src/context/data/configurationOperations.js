import api from '../../services/api';

export const createConfigurationOperations = ({ setConfiguracion }) => {
  // ============================================================
  // CONFIGURACIÓN
  // ============================================================
  const cargarConfiguracion = async () => {
    try {
      const response = await api.get('/configuracion');
      setConfiguracion(response.data);
    } catch (error) {
      console.error('Error cargando configuración:', error);
    }
  };

  const actualizarConfiguracion = async (datos) => {
    try {
      const response = await api.put('/configuracion', datos);
      setConfiguracion(response.data);
    } catch (error) {
      console.error('Error actualizando configuración:', error);
      throw error;
    }
  };

  return {
    cargarConfiguracion,
    actualizarConfiguracion
  };
};
