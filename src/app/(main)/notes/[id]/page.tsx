// import next
import type { Metadata } from "next";

// import component
import { ComingSoon } from "@/components/layout/ComingSoon";

export const metadata: Metadata = { title: "Note" };

// Note detail (modal via intercepting routes) ships in Sprint 1.
const NotePage = () => <ComingSoon page="note" />;

export default NotePage;
