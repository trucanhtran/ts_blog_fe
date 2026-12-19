// import next
import type { Metadata } from "next";

// import component
import { ComingSoon } from "@/components/layout/ComingSoon";

export const metadata: Metadata = { title: "Thông báo" };

const NotificationsPage = () => <ComingSoon page="notifications" />;

export default NotificationsPage;
