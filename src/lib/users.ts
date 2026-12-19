// Profiles, people search and editing your own profile. Mock data when USE_MOCKS.

// import lib
import { usersApi } from "@/lib/apiClient";
import { USE_MOCKS } from "@/lib/env";
import { fromApiPost, normalizeNote } from "@/lib/notes";

// import mocks
import { mockGetMe } from "@/mocks/auth";
import { getMockNotesPage } from "@/mocks/notes";
import { mockGetProfile, mockSearchUsers, mockUpdateProfile } from "@/mocks/users";

// import types
import type { Paginated } from "@/types/api";
import type { Note } from "@/types/note";
import type { Author, CurrentUser, Profile, ProfileInput } from "@/types/user";

export interface PageParams {
  cursor?: string | null;
  perPage?: number;
}

export const BIO_MAX = 300;
export const NAME_MAX = 50;

const toNotePage = (page: {
  data: Parameters<typeof fromApiPost>[0][];
  meta: { next_cursor: string | null };
}): Paginated<Note> => ({
  data: page.data.map((post) => normalizeNote(fromApiPost(post))),
  meta: { next_cursor: page.meta.next_cursor ?? null },
});

/** GET /users/:username */
export const fetchProfile = async (username: string): Promise<Profile> => {
  if (USE_MOCKS) return mockGetProfile(username);
  const { data } = await usersApi.getUser({ username });
  return data;
};

/** GET /users/:username/posts: published notes, plus drafts for their author. */
export const fetchUserNotes = async (
  user: Pick<Author, "id" | "username">,
  { cursor = null, perPage = 20 }: PageParams = {}
): Promise<Paginated<Note>> => {
  if (USE_MOCKS) {
    const me = await mockGetMe().catch(() => null);
    return getMockNotesPage({
      cursor,
      perPage,
      authorId: user.id,
      includeDrafts: me?.id === user.id,
    });
  }
  const { data } = await usersApi.listUserPosts({
    username: user.username,
    cursor: cursor ?? undefined,
    perPage,
  });
  return toNotePage(data);
};

/** GET /me/likes: notes the signed-in user liked, most recent like first. */
export const fetchMyLikes = async ({ cursor = null, perPage = 20 }: PageParams = {}): Promise<
  Paginated<Note>
> => {
  if (USE_MOCKS) return getMockNotesPage({ cursor, perPage, likedOnly: true });
  const { data } = await usersApi.listMyLikes({ cursor: cursor ?? undefined, perPage });
  return toNotePage(data);
};

/** GET /users?q= */
export const searchUsers = async (
  query: string,
  { cursor = null, perPage = 20 }: PageParams = {}
): Promise<Paginated<Author>> => {
  if (USE_MOCKS) return mockSearchUsers(query);
  const { data } = await usersApi.searchUsers({ q: query, cursor: cursor ?? undefined, perPage });
  return { data: data.data, meta: { next_cursor: data.meta.next_cursor ?? null } };
};

/** PATCH /me */
export const updateProfile = async (input: ProfileInput): Promise<CurrentUser> => {
  if (USE_MOCKS) return mockUpdateProfile(input);
  const { data } = await usersApi.updateMe({ profileInput: { user: input } });
  return data;
};
