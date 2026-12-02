const validationMessage = (data) => {
  const messages = Object.values(data?.errors || {}).flat();
  return messages.length > 0 ? messages.join(' ') : data?.message;
};

export const describeApiError = (error, { login = false } = {}) => {
  const status = error?.response?.status;

  if (status === 401) {
    return {
      kind: 'unauthorized',
      title: login ? 'Acceso no válido' : 'Sesión vencida',
      message: login
        ? 'El correo o la contraseña no son correctos.'
        : 'Tu sesión ya no es válida. Inicia sesión nuevamente.',
      retryable: false,
    };
  }

  if (status === 403) {
    return {
      kind: 'forbidden',
      title: 'Acceso denegado',
      message: 'Tu cuenta no tiene autorización para realizar esta solicitud.',
      retryable: false,
    };
  }

  if (status === 404) {
    return {
      kind: 'not-found',
      title: 'Servicio no disponible',
      message: 'El servidor no encontró el servicio solicitado. Contacta al administrador.',
      retryable: false,
    };
  }

  if (status === 422) {
    return {
      kind: 'validation',
      title: 'Revisa los datos enviados',
      message: validationMessage(error.response?.data) || 'El servidor rechazó los datos enviados.',
      retryable: false,
    };
  }

  if (status === 429) {
    return {
      kind: 'rate-limited',
      title: 'Demasiadas solicitudes',
      message: 'Espera un momento antes de volver a intentarlo.',
      retryable: true,
    };
  }

  if (status >= 500) {
    return {
      kind: 'server',
      title: 'Error del servidor',
      message: `El backend respondió con un error (${status}). Intenta nuevamente más tarde.`,
      retryable: true,
    };
  }

  if (status) {
    return {
      kind: 'http',
      title: 'No se pudo completar la solicitud',
      message: `El servidor respondió con el código ${status}.`,
      retryable: false,
    };
  }

  if (['ECONNABORTED', 'ETIMEDOUT'].includes(error?.code)) {
    return {
      kind: 'timeout',
      title: 'El servidor está tardando demasiado',
      message: 'La solicitud agotó el tiempo de espera. Comprueba el estado del servicio e inténtalo de nuevo.',
      retryable: true,
    };
  }

  if (error?.request || error?.code === 'ERR_NETWORK' || error?.message === 'Network Error') {
    return {
      kind: 'network',
      title: 'Backend no disponible',
      message: 'No se pudo conectar con el servidor. Comprueba tu conexión y que el backend esté activo.',
      retryable: true,
    };
  }

  return {
    kind: 'unknown',
    title: 'Error inesperado',
    message: 'Ocurrió un error inesperado al comunicarse con el servidor.',
    retryable: true,
  };
};
