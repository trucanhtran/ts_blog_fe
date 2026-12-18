// Mock feed used while the API has no media/likes yet (NEXT_PUBLIC_USE_MOCKS !== "false").
// Shapes match `Paginated<Note>` exactly so swapping to the real API is a one-line change.

import type { Paginated } from "@/types/api";
import type { FeedTab, Note, Topic } from "@/types/note";
import type { Author } from "@/types/user";

const AUTHORS: Author[] = [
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
  topic: Topic,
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

const authorById = new Map(AUTHORS.map((a) => [a.id, a]));

interface MockNote {
  note: Note;
  topic: Topic;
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
          cover:
            ratio === null ? null : { url: null, width: 1080, height: Math.round(1080 * ratio) },
          author: authorById.get(authorId) ?? AUTHORS[0],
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
  delayMs = 350,
}: MockPageParams = {}): Promise<Paginated<Note>> => {
  if (delayMs > 0) await new Promise((resolve) => setTimeout(resolve, delayMs));

  const pool = MOCK_NOTES.filter(
    (n) => matchesTab(n, tab) && (topic === "all" || n.topic === topic)
  );
  const offset = decodeCursor(cursor);
  const size = Math.min(100, Math.max(1, perPage));
  const data = pool.slice(offset, offset + size).map((n) => n.note);
  const nextOffset = offset + data.length;

  return {
    data,
    meta: { next_cursor: nextOffset < pool.length ? encodeCursor(nextOffset) : null },
  };
};
