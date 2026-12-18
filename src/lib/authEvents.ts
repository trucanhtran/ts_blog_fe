// The axios interceptor announces an expired or revoked token; the AuthProvider listens.

const listeners = new Set<() => void>();

export const emitUnauthorized = (): void => {
  listeners.forEach((listener) => listener());
};

export const onUnauthorized = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
