// Topics for the create form. Falls back to the built-in list if the API is unavailable.

// import lib
import { apiGet } from "@/lib/api";
import { USE_MOCKS } from "@/lib/env";

// import mocks
import { MOCK_TOPICS } from "@/mocks/topics";

// import types
import type { TopicItem } from "@/types/note";

export const FALLBACK_TOPICS: readonly TopicItem[] = MOCK_TOPICS;

/** GET /topics */
export const fetchTopics = async (): Promise<TopicItem[]> => {
  if (USE_MOCKS) return [...MOCK_TOPICS];
  const { data } = await apiGet<{ data: TopicItem[] }>("/topics");
  return data ?? [];
};
