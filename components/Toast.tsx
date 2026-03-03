
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { X, CheckCircle2, AlertCircle, Info, AlertTriangle } from 'lucide-react';

type ToastType = 'success' | 'error' | 'info' | 'warning';

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto min-w-[300px] max-w-md p-4 rounded-xl shadow-2xl border flex items-start gap-3 transform transition-all animate-fade-in-up backdrop-blur-md ${
              toast.type === 'success' ? 'bg-green-900/80 border-green-500/50 text-green-100' :
              toast.type === 'error' ? 'bg-red-900/80 border-red-500/50 text-red-100' :
              toast.type === 'warning' ? 'bg-amber-900/80 border-amber-500/50 text-amber-100' :
              'bg-[#18181b]/90 border-white/10 text-gray-100'
            }`}
          >
            <div className="mt-0.5 shrink-0">
                {toast.type === 'success' && <CheckCircle2 size={18} className="text-green-400"/>}
                {toast.type === 'error' && <AlertCircle size={18} className="text-red-400"/>}
                {toast.type === 'warning' && <AlertTriangle size={18} className="text-amber-400"/>}
                {toast.type === 'info' && <Info size={18} className="text-blue-400"/>}
            </div>
            <p className="text-sm font-medium leading-tight flex-1">{toast.message}</p>
            <button 
                onClick={() => removeToast(toast.id)}
                className="opacity-60 hover:opacity-100 transition-opacity shrink-0"
            >
                <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};
