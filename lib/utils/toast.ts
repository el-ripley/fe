import toast from 'react-hot-toast';

export const customToast = {
  success: (message: string) => {
    return toast.success(message, {
      duration: 4000,
    });
  },
  
  error: (message: string) => {
    return toast.error(message, {
      duration: 4000,
    });
  },
  
  warning: (message: string, options?: { duration?: number }) => {
    return toast(message, {
      icon: "⚠️",
      duration: options?.duration ?? 4000,
      style: {
        background: "#f59e0b",
        color: "#fff",
      },
    });
  },

  info: (message: string) => {
    return toast(message, {
      icon: "ℹ️",
      duration: 4000,
      style: {
        background: "#3b82f6",
        color: "#fff",
      },
    });
  },
  
  loading: (message: string) => {
    return toast.loading(message, {
      duration: Infinity, // Loading toasts don't auto-dismiss
    });
  },
  
  dismiss: (toastId?: string) => {
    if (toastId) {
      toast.dismiss(toastId);
    } else {
      toast.dismiss();
    }
  }
};
