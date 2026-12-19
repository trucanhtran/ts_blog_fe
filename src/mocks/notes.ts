// Mock data for NEXT_PUBLIC_USE_MOCKS !== "false": the feed, note details, likes and the
// notes you create. Shapes match the API exactly so switching to it changes no UI code.
// State (likes, created and deleted notes) lives in memory for the browser tab.

import { mockApiError, mockDelay } from "@/mocks/delay";
import { placeholderImageUrl } from "@/mocks/placeholder";
import { topicItem } from "@/mocks/topics";
import { matchesQuery } from "@/lib/search";
import type { Paginated } from "@/types/api";
import type {
  FeedTab,
  LikeResult,
  Note,
  NoteDetail,
  NoteImage,
  NoteInput,
  Topic,
  TopicSlug,
} from "@/types/note";
import type { Author } from "@/types/user";

export const MOCK_AUTHORS: Author[] = [
  { id: 1, username: "minhthu", name: "Minh Thư", avatar_url: null },
  { id: 2, username: "hoangnam", name: "Hoàng Nam", avatar_url: null },
  { id: 3, username: "linhchi", name: "Linh Chi", avatar_url: null },
  { id: 4, username: "an.nhien", name: "An Nhiên", avatar_url: null },
  { id: 5, username: "bepcuame", name: "Bếp của Mẹ", avatar_url: null },
  { id: 6, username: "thaovy", name: "Thảo Vy", avatar_url: null },
  { id: 7, username: "quocbao", name: "Quốc Bảo", avatar_url: null },
  { id: 8, username: "khanhlinh", name: "Khánh Linh", avatar_url: null },
  { id: 9, username: "mochi", name: "Mochi & Mình", avatar_url: null },
  { id: 10, username: "giahuy", name: "Gia Huy", avatar_url: null },
  { id: 11, username: "angiday", name: "Ăn Gì Đây", avatar_url: null },
  { id: 12, username: "ducanh", name: "Đức Anh", avatar_url: null },
  { id: 13, username: "technho", name: "Tech Nhỏ", avatar_url: null },
];

type Seed = [
  title: string,
  authorId: number,
  likes: number,
  ratio: number | null,
  topic: TopicSlug,
  excerpt?: string,
];

// ratio = cover height / width; null = text-only note (its excerpt becomes the cover).
const SEEDS: Seed[] = [
  ["3 ngày 2 đêm ở Đà Lạt chỉ với 2 triệu — lịch trình chi tiết", 1, 2400, 1.44, "travel"],
  ["Quán cà phê yên tĩnh để làm việc ở Quận 3", 2, 856, 1.1, "food"],
  ["Routine skincare 4 bước cho da dầu mùa nóng", 3, 3100, 1.69, "beauty"],
  ["Góc làm việc 4m² mà vẫn đủ ánh sáng", 4, 1200, 1.27, "home"],
  ["Phở gà Hà Nội nấu ở nhà trong 90 phút", 5, 5600, 1.52, "food"],
  ["Một tuần mặc đồ công sở chỉ với 7 món", 6, 980, 1.75, "fashion"],
  ["Hội An 1 ngày: đi đâu, ăn gì, chụp ở đâu", 7, 4300, 1.18, "travel"],
  [
    "Sau 3 tháng tự học IELTS: những gì mình thay đổi",
    8,
    2000,
    null,
    "study",
    "Không trung tâm, không gia sư. Mỗi ngày 2 tiếng: nghe podcast, đọc báo, viết một đoạn rồi tự chấm theo band descriptor.",
  ],
  ["Nuôi mèo con lần đầu: 10 thứ cần mua", 9, 1700, 1.4, "pets"],
  ["Ban công 2m² trồng rau thơm cho người bận rộn", 10, 760, 1.6, "home"],
  ["Săn mây Cầu Đất lúc 5 giờ sáng", 1, 6800, 1.27, "travel"],
  ["Bánh mì Sài Gòn: 5 xe đẩy mình ăn hoài không chán", 11, 3900, 1.1, "food"],
  ["Chạy bộ 5km mỗi sáng trong 30 ngày", 12, 1100, 1.52, "health"],
  ["Tai nghe dưới 1 triệu cho sinh viên", 13, 640, 1.18, "tech"],
  ["Phòng trọ 18m² decor tông be ấm áp", 4, 2700, 1.69, "home"],
  ["Côn Đảo mùa biển lặng: kinh nghiệm tự túc", 7, 2200, 1.35, "travel"],
  [
    "5 cuốn sách giúp mình bớt lo âu năm 25 tuổi",
    8,
    1500,
    null,
    "books",
    "Không phải sách self-help ồn ào — là những cuốn đọc chậm, mỗi tối 20 trang, giúp mình ngủ ngon hơn và bớt so sánh bản thân.",
  ],
  ["Đọc 30 trang mỗi ngày: mình đã đọc xong 24 cuốn", 3, 870, 1.33, "books"],
];

const ROUNDS = 3;
const BASE_TIME = Date.UTC(2026, 11, 18, 9, 0, 0);

const authorById = new Map(MOCK_AUTHORS.map((a) => [a.id, a]));

interface MockNote {
  note: Note;
  topic: TopicSlug;
}

const buildMockNotes = (): MockNote[] => {
  const out: MockNote[] = [];
  for (let round = 0; round < ROUNDS; round += 1) {
    SEEDS.forEach(([title, authorId, likes, ratio, topic, excerpt], i) => {
      const id = round * SEEDS.length + i + 1;
      const createdAt = new Date(BASE_TIME - id * 47 * 60 * 1000).toISOString();
      const content =
        excerpt ?? "Mình ghi lại từng bước, chi phí và vài mẹo nhỏ. Hy vọng giúp được bạn!";
      out.push({
        topic,
        note: {
          id,
          title,
          content,
          summary: content.length > 100 ? `${content.slice(0, 99)}…` : content,
          published: true,
          topic: topicItem(topic),
          cover:
            ratio === null ? null : { url: null, width: 1080, height: Math.round(1080 * ratio) },
          author: authorById.get(authorId) ?? MOCK_AUTHORS[0],
          likes_count: Math.max(0, likes - round * 137),
          comments_count: Math.round(likes / 23),
          liked: id % 7 === 0,
          saved: id % 11 === 0,
          created_at: createdAt,
          updated_at: createdAt,
        },
      });
    });
  }
  return out;
};

export const MOCK_NOTES: readonly MockNote[] = buildMockNotes();

// --- In-memory state (mock mode only) -------------------------------------------------

const created: MockNote[] = [];
const deleted = new Set<number>();
const likeOverrides = new Map<number, LikeResult>();
const uploads = new Map<string, NoteImage>();
let nextId = 1000;

const withState = (note: Note): Note => {
  const like = likeOverrides.get(note.id);
  return like ? { ...note, ...like } : note;
};

/** Every mock note, newest first: notes created in this tab, then the seed feed. */
const allNotes = (): MockNote[] =>
  [...created, ...MOCK_NOTES].filter((n) => !deleted.has(n.note.id));

/** Remember an uploaded image so a note created from its signed id can show it. */
export const registerMockUpload = (signedId: string, image: NoteImage): void => {
  uploads.set(signedId, image);
};

/** The image behind a mock upload id (for a mock avatar), if this tab uploaded it. */
export const mockUploadUrl = (signedId: string): string | null =>
  uploads.get(signedId)?.url ?? null;

const RATIOS = [1.33, 1.25, 1, 1.5, 0.75, 1.2];

const imagesFor = (note: Note): NoteImage[] => {
  if (!note.cover) return [];
  const count = 1 + (note.id % 6);
  return Array.from({ length: count }, (_, i) => {
    const width = 1080;
    const height = i === 0 ? note.cover!.height : Math.round(width * RATIOS[(note.id + i) % 6]);
    return { url: placeholderImageUrl(width, height, note.id + i), width, height };
  });
};

const detailImages = new Map<number, NoteImage[]>();

// --- Feed -----------------------------------------------------------------------------

const encodeCursor = (offset: number) => btoa(`o:${offset}`);

const decodeCursor = (cursor: string | null | undefined): number => {
  if (!cursor) return 0;
  try {
    const match = /^o:(\d+)$/.exec(atob(cursor));
    return match ? Number(match[1]) : 0;
  } catch {
    return 0;
  }
};

export interface MockPageParams {
  cursor?: string | null;
  perPage?: number;
  tab?: FeedTab;
  topic?: Topic;
  /** Search title and content, like GET /posts?q= (adds meta.total). */
  q?: string;
  /** Only this author's notes (their drafts too when `includeDrafts`). */
  authorId?: number;
  includeDrafts?: boolean;
  /** Only notes the viewer liked. */
  likedOnly?: boolean;
  /** Simulated network latency (ms). */
  delayMs?: number;
}

const matchesTab = (n: MockNote, tab: FeedTab) => {
  if (tab === "following") return n.note.author.id % 2 === 1;
  if (tab === "nearby") return n.topic === "food" || n.topic === "travel" || n.topic === "home";
  return true;
};

export const getMockNotesPage = async ({
  cursor = null,
  perPage = 20,
  tab = "for_you",
  topic = "all",
  q,
  authorId,
  includeDrafts = false,
  likedOnly = false,
  delayMs = 350,
}: MockPageParams = {}): Promise<Paginated<Note>> => {
  if (delayMs > 0) await new Promise((resolve) => setTimeout(resolve, delayMs));

  const searching = Boolean(q?.trim());
  const pool = allNotes().filter(
    (n) =>
      (n.note.published || (includeDrafts && n.note.author.id === authorId)) &&
      matchesTab(n, tab) &&
      (topic === "all" || n.topic === topic) &&
      (!searching || matchesQuery(`${n.note.title} ${n.note.content}`, q!)) &&
      (authorId === undefined || n.note.author.id === authorId) &&
      (!likedOnly || withState(n.note).liked)
  );
  const offset = decodeCursor(cursor);
  const size = Math.min(100, Math.max(1, perPage));
  const data = pool.slice(offset, offset + size).map((n) => withState(n.note));
  const nextOffset = offset + data.length;

  return {
    data,
    meta: {
      next_cursor: nextOffset < pool.length ? encodeCursor(nextOffset) : null,
      ...(searching ? { total: pool.length } : {}),
    },
  };
};

// --- Detail, likes, create, delete ----------------------------------------------------

const findNote = (id: number): MockNote | undefined => allNotes().find((n) => n.note.id === id);

export const getMockNote = async (id: number, viewerId: number | null): Promise<NoteDetail> => {
  await mockDelay(250);
  const found = findNote(id);
  if (!found || (!found.note.published && found.note.author.id !== viewerId)) {
    throw mockApiError(404, { error: "Resource not found" });
  }
  let images = detailImages.get(id);
  if (!images) {
    images = imagesFor(found.note);
    detailImages.set(id, images);
  }
  return { ...withState(found.note), images };
};

export const setMockLike = async (id: number, liked: boolean): Promise<LikeResult> => {
  await mockDelay(200);
  const found = findNote(id);
  if (!found) throw mockApiError(404, { error: "Resource not found" });
  const current = withState(found.note);
  const result: LikeResult =
    current.liked === liked
      ? { liked, likes_count: current.likes_count }
      : { liked, likes_count: Math.max(0, current.likes_count + (liked ? 1 : -1)) };
  likeOverrides.set(id, result);
  return result;
};

export const createMockNote = async (input: NoteInput, author: Author): Promise<NoteDetail> => {
  await mockDelay(400);
  const images = input.image_ids
    .map((signedId) => uploads.get(signedId))
    .filter((image): image is NoteImage => Boolean(image));
  const now = new Date().toISOString();
  const id = (nextId += 1);
  const content = input.content;
  const slug = (input.topic ?? null) as TopicSlug | null;
  const note: Note = {
    id,
    title: input.title,
    content,
    summary: content.length > 100 ? `${content.slice(0, 99)}…` : content,
    published: input.published,
    topic: slug ? topicItem(slug) : null,
    cover: images[0]
      ? { url: images[0].url, width: images[0].width, height: images[0].height }
      : null,
    author,
    likes_count: 0,
    comments_count: 0,
    liked: false,
    saved: false,
    created_at: now,
    updated_at: now,
  };
  created.unshift({ note, topic: slug ?? "travel" });
  detailImages.set(id, images);
  return { ...note, images };
};

export const deleteMockNote = async (id: number): Promise<void> => {
  await mockDelay(250);
  if (!findNote(id)) throw mockApiError(404, { error: "Resource not found" });
  deleted.add(id);
};

/** Keep a note's comment count in step with mock comments. */
export const bumpMockCommentCount = (id: number, delta: number): void => {
  const found = findNote(id);
  if (found) found.note.comments_count = Math.max(0, found.note.comments_count + delta);
};
