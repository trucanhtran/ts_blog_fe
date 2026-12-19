"use client";

// import next
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

export interface ToastContextValue {
  /** Show a short message at the bottom of the screen for a few seconds. */
  showToast: (message: string) => void;
}

export const ToastContext = createContext<ToastContextValue>({ showToast: () => {} });

export const useToast = (): ToastContextValue => useContext(ToastContext);

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((text: string) => {
    setMessage(text);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(null), 4000);
  }, []);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-[calc(theme(spacing.tabbar)+16px)] z-[70] flex justify-center px-4 md:bottom-6"
      >
        {message && (
          <p className="pointer-events-auto max-w-md rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white shadow-lg">
            {message}
          </p>
        )}
      </div>
    </ToastContext.Provider>
  );
};

export default ToastProvider;
