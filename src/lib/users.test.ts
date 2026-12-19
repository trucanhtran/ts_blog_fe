import axios, { type AxiosAdapter, type InternalAxiosRequestConfig } from "axios";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/env", () => ({
  USE_MOCKS: false,
  API_URL: "http://api.test/api/v1",
  API_ORIGIN: "http://api.test",
}));

import { apiRoot } from "@/lib/axios";
import { fetchNotes } from "@/lib/notes";
import {
  fetchMyLikes,
  fetchProfile,
  fetchUserNotes,
  searchUsers,
  updateProfile,
} from "@/lib/users";

// Records what the generated client sends and answers with `reply`.
const sent: InternalAxiosRequestConfig[] = [];
let reply: unknown = {};
const recordingAdapter: AxiosAdapter = async (config) => {
  sent.push(config);
  return { data: reply, status: 200, statusText: "OK", headers: {}, config };
};
apiRoot.defaults.adapter = recordingAdapter;

const post = { id: 5, title: "Phở", content: null, summary: null, author: null, cover: null };
const page = (data: unknown[], meta: Record<string, unknown> = {}) => ({
  data,
  meta: { next_cursor: null, per_page: 20, ...meta },
});

afterEach(() => {
  sent.length = 0;
  reply = {};
});

describe("profiles and search against the API", () => {
  it("reads a profile by username, escaping it", async () => {
    reply = { id: 2, username: "linh.an", posts_count: 3, likes_count: 9 };
    expect(await fetchProfile("linh.an")).toMatchObject({ posts_count: 3 });
    expect(axios.getUri(sent[0])).toBe("http://api.test/api/v1/users/linh.an");
  });

  it("lists a user's notes and the viewer's likes as notes", async () => {
    reply = page([post], { next_cursor: "abc" });
    const notes = await fetchUserNotes({ id: 2, username: "linh.an" }, { perPage: 5 });
    expect(axios.getUri(sent[0])).toBe("http://api.test/api/v1/users/linh.an/posts?per_page=5");
    expect(notes.data[0]).toMatchObject({ id: 5, content: "", author: { username: "unknown" } });
    expect(notes.meta.next_cursor).toBe("abc");

    reply = page([]);
    await fetchMyLikes({ cursor: "abc" });
    expect(axios.getUri(sent[1])).toBe("http://api.test/api/v1/me/likes?cursor=abc&per_page=20");
  });

  it("searches notes with q and keeps the total", async () => {
    reply = page([post], { total: 1 });
    const result = await fetchNotes({ q: " da lat " });
    expect(axios.getUri(sent[0])).toBe("http://api.test/api/v1/posts?q=da+lat&per_page=20");
    expect(result.meta.total).toBe(1);

    reply = page([]);
    await fetchNotes({ q: "  " });
    expect(axios.getUri(sent[1])).toBe("http://api.test/api/v1/posts?per_page=20");
  });

  it("searches people", async () => {
    reply = page([{ id: 3, username: "minh_tran", name: "Minh Trần", avatar_url: null }]);
    const people = await searchUsers("trần");
    expect(axios.getUri(sent[0])).toBe("http://api.test/api/v1/users?q=tr%E1%BA%A7n&per_page=20");
    expect(people.data.map((p) => p.username)).toEqual(["minh_tran"]);
  });

  it("PATCHes /me with only the given fields", async () => {
    reply = { id: 2, username: "linh.an", name: "Linh Ân" };
    await updateProfile({ name: "Linh Ân", avatar_id: null });
    expect(sent[0].method).toBe("patch");
    expect(axios.getUri(sent[0])).toBe("http://api.test/api/v1/me");
    expect(JSON.parse(sent[0].data)).toEqual({ user: { name: "Linh Ân", avatar_id: null } });
  });
});
