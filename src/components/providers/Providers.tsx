"use client";

// import next
import type { ReactNode } from "react";

// import component
import { AuthProvider } from "@/components/providers/AuthProvider";
import { ToastProvider } from "@/components/providers/ToastProvider";

/** Client-side app state, mounted once in the root layout. */
export const Providers = ({ children }: { children: ReactNode }) => (
  <AuthProvider>
    <ToastProvider>{children}</ToastProvider>
  </AuthProvider>
);

export default Providers;
