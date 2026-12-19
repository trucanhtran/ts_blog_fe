import axios, { type AxiosAdapter, type InternalAxiosRequestConfig } from "axios";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/env", () => ({
  USE_MOCKS: false,
  API_URL: "http://api.test/api/v1",
  API_ORIGIN: "http://api.test",
}));

import { likesApi, postsApi } from "@/lib/apiClient";
import { apiRoot } from "@/lib/axios";
import { clearToken, setToken } from "@/lib/token";

// Records what the generated client actually sends, without a network.
const sent: InternalAxiosRequestConfig[] = [];
const recordingAdapter: AxiosAdapter = async (config) => {
  sent.push(config);
  return { data: {}, status: 200, statusText: "OK", headers: {}, config };
};
apiRoot.defaults.adapter = recordingAdapter;

afterEach(() => {
  sent.length = 0;
  clearToken();
});

describe("generated API client", () => {
  it("calls /api/v1 on the API origin once (not /api/v1/api/v1)", async () => {
    await postsApi.listPosts({ topic: "travel", perPage: 5 });

    expect(axios.getUri(sent[0])).toBe("http://api.test/api/v1/posts?topic=travel&per_page=5");
  });

  it("sends the stored bearer token", async () => {
    setToken("abc123");
    await likesApi.likePost({ postId: 7 });

    expect(sent[0].method).toBe("post");
    expect(axios.getUri(sent[0])).toBe("http://api.test/api/v1/posts/7/like");
    expect(sent[0].headers.Authorization).toBe("Bearer abc123");
  });
});
