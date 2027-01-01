import { useState, useCallback, useMemo, useRef } from 'react';
import { X } from 'lucide-react';
import { ToastContext } from './toastContextValue';

const DURATION = { success: 5000, error: 9000 };

/**
 * Short messages at the bottom of the screen, used instead of alert()
 */
export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);

  const remove = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const value = useMemo(() => {
    const show = (type) => (text) => {
      const id = nextId.current++;
      // Don't stack up copies of the same message
      setToasts((prev) => [...prev.filter((toast) => toast.text !== text), { id, type, text }]);
      setTimeout(() => remove(id), DURATION[type]);
    };
    return { success: show('success'), error: show('error') };
  }, [remove]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div role="status" className="fixed z-[60] bottom-4 inset-x-4 sm:left-auto sm:right-6 sm:w-96 space-y-2 pointer-events-none">
        {toasts.map(({ id, type, text }) => (
          <div
            key={id}
            data-toast={type}
            className={`enter pointer-events-auto flex items-start gap-3 p-4 rounded-2xl text-white shadow-lg ${type === 'error' ? 'bg-brick-700' : 'bg-stone-900'}`}
          >
            <p className="flex-1 font-medium break-words min-w-0">{text}</p>
            <button onClick={() => remove(id)} aria-label="Dismiss message" className="-m-1 p-1">
              <X aria-hidden="true" className="w-5 h-5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};
