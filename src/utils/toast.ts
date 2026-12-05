import { toast, type ExternalToast } from 'sonner';

/** App-wide notification facade so the toast library can be swapped in one place. */
export const notify = {
  success: (message: string, options?: ExternalToast) => toast.success(message, options),
  info: (message: string, options?: ExternalToast) => toast.info(message, options),
  warning: (message: string, options?: ExternalToast) => toast.warning(message, options),
  error: (message: string, description?: string) =>
    toast.error(message, description ? { description } : undefined),
  dismiss: (id?: string | number) => toast.dismiss(id),
};
