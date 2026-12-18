// import component
import { AppShell } from "@/components/layout/AppShell";

const MainLayout = ({ children }: Readonly<{ children: React.ReactNode }>) => (
  <AppShell>{children}</AppShell>
);

export default MainLayout;
