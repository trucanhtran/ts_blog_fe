// import next
import type { Metadata } from "next";

// import component
import { BackButton } from "@/components/note/BackButton";
import { NoteDetailView } from "@/components/note/NoteDetailView";

export const metadata: Metadata = { title: "Note" };

const NotePage = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  return (
    <div className="mx-auto max-w-[1080px] pb-12 md:px-6">
      <BackButton />
      <NoteDetailView id={Number(id)} variant="page" />
    </div>
  );
};

export default NotePage;
