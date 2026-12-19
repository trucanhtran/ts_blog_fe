// import next
import type { Metadata } from "next";

// import component
import { AccountPanel } from "@/components/account/AccountPanel";

export const metadata: Metadata = { title: "Hồ sơ" };

const MePage = () => <AccountPanel />;

export default MePage;
