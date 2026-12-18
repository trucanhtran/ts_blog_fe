import type { Author } from "@/types/user";

export interface Comment {
  id: number;
  content: string;
  post_id: number;
  created_at: string;
  updated_at: string;
  /** `null` when the author deleted their account. */
  author: Author | null;
}
