// Mock comments, kept per note in memory. Oldest first, cursor-paginated like the API.

import { mockApiError, mockDelay } from "@/mocks/delay";
import { bumpMockCommentCount } from "@/mocks/notes";
import type { Paginated } from "@/types/api";
import type { Comment } from "@/types/comment";
import type { Author } from "@/types/user";

const PEOPLE: Author[] = [
  { id: 2, username: "hoangnam", name: "Hoàng Nam", avatar_url: null },
  { id: 3, username: "linhchi", name: "Linh Chi", avatar_url: null },
  { id: 6, username: "thaovy", name: "Thảo Vy", avatar_url: null },
  { id: 12, username: "ducanh", name: "Đức Anh", avatar_url: null },
];

const LINES = [
  "Lưu lại liền, chi tiết quá trời luôn!",
  "Cho mình hỏi chi phí tổng khoảng bao nhiêu vậy bạn?",
  "Mình làm theo và thấy hiệu quả thật sự 👏",
  "Đẹp quá, cuối tuần này mình thử.",
  "Bạn chụp bằng máy gì vậy?",
  "Cảm ơn bạn đã chia sẻ nha!",
  "Tháng 12 đi có ổn không bạn?",
  "Ghé quán này rồi, đồng ý là ngon.",
  "Có link mua không bạn ơi?",
  "Mong bạn ra thêm phần 2 🙏",
  "Note này đáng được nhiều lượt thích hơn.",
  "Mình ở gần đó, hôm nào gặp nhé!",
];

const store = new Map<number, Comment[]>();
let nextId = 5000;

const seed = (postId: number): Comment[] => {
  const count = postId > 999 ? 0 : (postId * 7) % 13;
  const base = Date.UTC(2026, 11, 17, 8, 0, 0);
  return Array.from({ length: count }, (_, i) => {
    const at = new Date(base + (postId * 13 + i) * 41 * 60 * 1000).toISOString();
    return {
      id: postId * 100 + i,
      content: LINES[(postId + i) % LINES.length],
      post_id: postId,
      created_at: at,
      updated_at: at,
      author: PEOPLE[(postId + i) % PEOPLE.length],
    };
  });
};

const listFor = (postId: number): Comment[] => {
  let list = store.get(postId);
  if (!list) {
    list = seed(postId);
    store.set(postId, list);
  }
  return list;
};

export const getMockComments = async (
  postId: number,
  cursor: string | null,
  perPage = 10
): Promise<Paginated<Comment>> => {
  await mockDelay(250);
  const list = listFor(postId);
  const start = cursor ? Number(atob(cursor)) || 0 : 0;
  const data = list.slice(start, start + perPage);
  const next = start + data.length;
  return { data, meta: { next_cursor: next < list.length ? btoa(String(next)) : null } };
};

export const createMockComment = async (
  postId: number,
  content: string,
  author: Author
): Promise<Comment> => {
  await mockDelay(300);
  if (!content.trim()) throw mockApiError(422, { errors: ["Content can't be blank"] });
  const now = new Date().toISOString();
  const comment: Comment = {
    id: (nextId += 1),
    content,
    post_id: postId,
    created_at: now,
    updated_at: now,
    author,
  };
  listFor(postId).push(comment);
  bumpMockCommentCount(postId, 1);
  return comment;
};

export const deleteMockComment = async (id: number): Promise<void> => {
  await mockDelay(200);
  for (const [postId, list] of store) {
    const index = list.findIndex((c) => c.id === id);
    if (index >= 0) {
      list.splice(index, 1);
      bumpMockCommentCount(postId, -1);
      return;
    }
  }
  throw mockApiError(404, { error: "Resource not found" });
};
