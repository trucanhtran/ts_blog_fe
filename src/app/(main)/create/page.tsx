// import next
import type { Metadata } from "next";

// import component
import { RequireAuth } from "@/components/account/RequireAuth";
import { CreateNoteForm } from "@/components/create/CreateNoteForm";

export const metadata: Metadata = { title: "Tạo note" };

const CreatePage = () => (
  <RequireAuth>
    <CreateNoteForm />
  </RequireAuth>
);

export default CreatePage;
