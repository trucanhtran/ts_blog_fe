// import component
import { AppShell } from "@/components/layout/AppShell";

const MainLayout = ({
  children,
  modal,
}: Readonly<{ children: React.ReactNode; modal: React.ReactNode }>) => (
  <AppShell>
    {children}
    {modal}
  </AppShell>
);

export default MainLayout;
