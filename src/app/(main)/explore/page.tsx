// import next
import type { Metadata } from "next";
import { Suspense } from "react";

// import component
import { SearchView } from "@/components/search/SearchView";

export const metadata: Metadata = { title: "Khám phá" };

// SearchView reads ?q= / ?tab= / ?topic= on the client.
const ExplorePage = () => (
  <Suspense>
    <SearchView />
  </Suspense>
);

export default ExplorePage;
