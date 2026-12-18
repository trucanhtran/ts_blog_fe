// import next
import type { Metadata } from "next";

// import component
import { ComingSoon } from "@/components/layout/ComingSoon";

export const metadata: Metadata = { title: "Tạo note" };

const CreatePage = () => <ComingSoon page="create" />;

export default CreatePage;
