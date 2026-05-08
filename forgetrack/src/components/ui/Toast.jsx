import React, { createContext, useContext, useState, useCallback } from 'react';
import * as ToastPrimitive from '@radix-ui/react-toast';
import { X, CheckCircle, AlertCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const toast = useCallback(({ title, description, variant = 'default' }) => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, title, description, variant }]);
    
    // Auto remove after 4s as per spec
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      <ToastPrimitive.Provider swipeDirection="right">
        {children}
        
        {toasts.map(({ id, title, description, variant }) => (
          <ToastPrimitive.Root
            key={id}
            className={cn(
              "bg-[#16161F] border border-[rgba(255,255,255,0.10)] rounded-[14px] p-4 pr-12 w-[360px] shadow-[0_8px_24px_rgba(0,0,0,0.4)] data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full data-[state=open]:slide-in-from-top-full data-[state=open]:sm:slide-in-from-bottom-full relative mb-4"
            )}
          >
            <div className="flex gap-3">
              {variant === 'success' && <CheckCircle className="text-[#10B981] shrink-0" size={20} />}
              {variant === 'error' && <AlertCircle className="text-[#F43F5E] shrink-0" size={20} />}
              <div className="grid gap-1">
                {title && <ToastPrimitive.Title className="text-body font-semibold text-[#F5F5F7]">{title}</ToastPrimitive.Title>}
                {description && <ToastPrimitive.Description className="text-body-sm text-[#8A8A94]">{description}</ToastPrimitive.Description>}
              </div>
            </div>
            <ToastPrimitive.Close className="absolute right-4 top-4 rounded-md p-1 text-[#8A8A94] hover:text-[#F5F5F7] focus:outline-none focus:ring-2 focus:ring-[#6366F1]">
              <X size={16} />
            </ToastPrimitive.Close>
          </ToastPrimitive.Root>
        ))}

        <ToastPrimitive.Viewport className="fixed top-0 right-0 z-[100] flex max-h-screen w-full flex-col-reverse p-6 sm:bottom-auto sm:right-0 sm:top-0 sm:flex-col md:max-w-[420px]" />
      </ToastPrimitive.Provider>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
