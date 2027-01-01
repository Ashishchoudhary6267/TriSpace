import { useContext } from 'react';
import { ToastContext } from '../context/toastContextValue';

/**
 * Show a message: toast.success('Saved') or toast.error('Something failed')
 */
export const useToast = () => useContext(ToastContext);
