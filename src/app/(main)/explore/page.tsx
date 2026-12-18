// import next
import type { Metadata } from "next";

// import component
import { ComingSoon } from "@/components/layout/ComingSoon";

export const metadata: Metadata = { title: "Khám phá" };

const ExplorePage = () => <ComingSoon page="explore" />;

export default ExplorePage;
