// Mock profiles and people search, built from the mock feed's authors and the mock session.

import { foldText, matchesQuery } from "@/lib/search";
import { mockGetMe, mockUpdateMe } from "@/mocks/auth";
import { mockApiError, mockDelay } from "@/mocks/delay";
import { MOCK_AUTHORS, getMockNotesPage, mockUploadUrl } from "@/mocks/notes";
import type { Paginated } from "@/types/api";
import type { Author, CurrentUser, Profile, ProfileInput } from "@/types/user";

const BIOS: Record<string, string> = {
  minhthu: "Đi đâu cũng ghi lại. Sài Gòn ⇄ Đà Lạt, thích quán cà phê yên tĩnh và đồ ăn đường phố.",
  bepcuame: "Món nhà nấu mỗi ngày, công thức dễ làm trong 30 phút.",
};

const everyone = async (): Promise<Author[]> => {
  const me = await mockGetMe().catch(() => null);
  return me ? [me, ...MOCK_AUTHORS.filter((a) => a.username !== me.username)] : MOCK_AUTHORS;
};

/** Every note by `authorId` (one page is enough to count them in mock mode). */
const countNotes = async (authorId: number) => {
  const page = await getMockNotesPage({ authorId, perPage: 100, delayMs: 0 });
  return {
    posts_count: page.data.length,
    likes_count: page.data.reduce((sum, note) => sum + note.likes_count, 0),
  };
};

export const mockGetProfile = async (username: string): Promise<Profile> => {
  await mockDelay(250);
  const user = (await everyone()).find((a) => a.username === username.toLowerCase());
  if (!user) throw mockApiError(404, { error: "Resource not found" });
  return {
    ...user,
    bio: user.bio ?? BIOS[user.username] ?? null,
    ...(await countNotes(user.id)),
  };
};

export const mockSearchUsers = async (query: string): Promise<Paginated<Author>> => {
  await mockDelay(250);
  const data = (await everyone()).filter((a) => matchesQuery(`${a.name} ${a.username}`, query));
  return { data, meta: { next_cursor: null } };
};

export const mockUpdateProfile = async (input: ProfileInput): Promise<CurrentUser> => {
  const { avatar_id, ...rest } = input;
  const changes: Parameters<typeof mockUpdateMe>[0] = { ...rest };
  if (avatar_id !== undefined) changes.avatar_url = avatar_id ? mockUploadUrl(avatar_id) : null;
  if (rest.username !== undefined) changes.username = foldText(rest.username).trim();
  return mockUpdateMe(changes);
};
