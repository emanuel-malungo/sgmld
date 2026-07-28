import toast from 'react-hot-toast';

/**
 * Utilitários para exibir notificações toast
 */

/**
 * Toast de sucesso
 */
export const toastSuccess = (message: string, duration?: number) => {
  return toast.success(message, {
    duration: duration || 3000,
  });
};

/**
 * Toast de erro
 */
export const toastError = (message: string, duration?: number) => {
  return toast.error(message, {
    duration: duration || 5000,
  });
};

/**
 * Toast de informação
 */
export const toastInfo = (message: string, duration?: number) => {
  return toast(message, {
    icon: 'ℹ️',
    duration: duration || 4000,
  });
};

/**
 * Toast de aviso
 */
export const toastWarning = (message: string, duration?: number) => {
  return toast(message, {
    icon: '⚠️',
    duration: duration || 4000,
    style: {
      background: '#f59e0b',
      color: '#fff',
    },
  });
};

/**
 * Toast de carregamento
 */
export const toastLoading = (message: string) => {
  return toast.loading(message);
};

/**
 * Toast personalizado
 */
export const toastCustom = (message: string, options?: any) => {
  return toast(message, options);
};

/**
 * Promessa com toast
 * Exibe loading, success ou error automaticamente
 */
export const toastPromise = <T,>(
  promise: Promise<T>,
  messages: {
    loading: string;
    success: string | ((data: T) => string);
    error: string | ((error: any) => string);
  }
) => {
  return toast.promise(promise, messages);
};

/**
 * Dismiss um toast específico ou todos
 */
export const toastDismiss = (toastId?: string) => {
  if (toastId) {
    toast.dismiss(toastId);
  } else {
    toast.dismiss();
  }
};

/**
 * Remove todos os toasts
 */
export const toastRemoveAll = () => {
  toast.remove();
};

// Exportar toast original para casos avançados
export { toast };
