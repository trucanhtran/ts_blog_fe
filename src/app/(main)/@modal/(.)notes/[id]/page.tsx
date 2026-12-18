// import component
import { NoteDetailView } from "@/components/note/NoteDetailView";
import { NoteModal } from "@/components/note/NoteModal";

// A note opened from the feed: shown as a modal over it (direct visits get the full page).
const NoteModalPage = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  return (
    <NoteModal>
      <NoteDetailView id={Number(id)} variant="modal" />
    </NoteModal>
  );
};

export default NoteModalPage;
