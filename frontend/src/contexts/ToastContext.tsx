import React, { useCallback, useState, createContext, useContext } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { XIcon, CheckCircleIcon, AlertCircleIcon, InfoIcon } from 'lucide-react';
export type ToastType = 'success' | 'error' | 'info' | 'cart';
export interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  image?: string;
}
interface ToastContextType {
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
}
const ToastContext = createContext<ToastContextType | undefined>(undefined);
export function ToastProvider({ children }: {children: React.ReactNode;}) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const addToast = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [
    ...prev,
    {
      ...toast,
      id
    }]
    );
    // Auto dismiss after 4s
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  }, []);
  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);
  return (
    <ToastContext.Provider
      value={{
        addToast,
        removeToast
      }}>
      
      {children}
      <div className="fixed top-24 right-6 z-50 flex flex-col gap-3 pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) =>
          <motion.div
            key={toast.id}
            initial={{
              opacity: 0,
              x: 80
            }}
            animate={{
              opacity: 1,
              x: 0
            }}
            exit={{
              opacity: 0,
              x: 80,
              scale: 0.95
            }}
            transition={{
              duration: 0.4,
              ease: [0.22, 1, 0.36, 1]
            }}
            className={`bg-brand-ivory rounded-lg shadow-lg p-4 w-80 pointer-events-auto relative overflow-hidden flex items-start gap-3 ${toast.type === 'cart' ? 'border-l-4 border-brand-rose' : 'border border-brand-rose'}`}>

              {toast.type === 'cart' && toast.image &&
            <img
              src={toast.image}
              alt=""
              className="w-14 h-14 rounded-lg object-cover flex-shrink-0" />

            }
              {toast.type === 'success' &&
            <CheckCircleIcon className="w-5 h-5 text-brand-sage shrink-0 mt-0.5" />
            }
              {toast.type === 'error' &&
            <AlertCircleIcon className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            }
              {toast.type === 'info' &&
            <InfoIcon className="w-5 h-5 text-brand-taupe shrink-0 mt-0.5" />
            }

              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-semibold text-brand-brown truncate">
                  {toast.title}
                </h4>
                {toast.message &&
              <p className="text-xs text-brand-taupe mt-1 line-clamp-2">
                    {toast.message}
                  </p>
              }
                {toast.type === 'cart' && (
                  <a href="/cart" className="text-[10px] text-brand-rose tracking-wider uppercase font-semibold mt-1.5 inline-block hover:opacity-80 transition-opacity">
                    View Cart →
                  </a>
                )}
              </div>

              <button
              onClick={() => removeToast(toast.id)}
              className="text-brand-taupe hover:text-brand-brown transition-colors">
              
                <XIcon className="w-4 h-4" />
              </button>

              {/* Progress bar */}
              <div className="absolute bottom-0 left-0 toast-progress" style={{ color: 'rgb(200, 132, 96)' }} />
            
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>);

}
export function useToast() {
  const context = useContext(ToastContext);
  if (context === undefined) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}