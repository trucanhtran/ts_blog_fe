// import next
import type { Metadata } from "next";

// import component
import { ComingSoon } from "@/components/layout/ComingSoon";

export const metadata: Metadata = { title: "Hồ sơ" };

const MePage = () => <ComingSoon page="me" />;

export default MePage;
