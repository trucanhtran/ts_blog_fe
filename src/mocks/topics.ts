import type { TopicItem, TopicSlug } from "@/types/note";
import { TOPIC_SLUGS } from "@/types/note";

/** Vietnamese names as the API seeds them. */
export const TOPIC_NAMES: Record<TopicSlug, string> = {
  travel: "Du lịch",
  food: "Ẩm thực",
  beauty: "Làm đẹp",
  fashion: "Thời trang",
  home: "Nhà cửa",
  books: "Đọc sách",
  study: "Học tập",
  pets: "Thú cưng",
  health: "Sức khoẻ",
  tech: "Công nghệ",
};

export const MOCK_TOPICS: TopicItem[] = TOPIC_SLUGS.map((slug) => ({
  slug,
  name: TOPIC_NAMES[slug],
}));

export const topicItem = (slug: TopicSlug): TopicItem => ({ slug, name: TOPIC_NAMES[slug] });
