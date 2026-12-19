import { fireEvent, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

// Real-API mode: the API has no "following" / "nearby" feeds yet.
vi.mock("@/lib/env", () => ({
  USE_MOCKS: false,
  API_URL: "http://api.test/api/v1",
  API_ORIGIN: "http://api.test",
}));
const fetchNotes = vi.hoisted(() => vi.fn());
vi.mock("@/lib/notes", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/notes")>()),
  fetchNotes,
}));

import { HomeFeed } from "@/components/feed/HomeFeed";
import { setPendingNote } from "@/lib/pendingNote";
import { makeNote } from "@/test/fixtures";
import { router } from "@/test/navigation";
import { renderWithProviders } from "@/test/render";

describe("HomeFeed in real-API mode", () => {
  beforeEach(() => {
    fetchNotes.mockReset();
    fetchNotes.mockResolvedValue({ data: [makeNote({ id: 1 })], meta: { next_cursor: null } });
  });

  it("loads “Dành cho bạn” and shows “Sắp có” for tabs the API lacks", async () => {
    renderWithProviders(<HomeFeed />);
    expect(await screen.findByRole("link", { name: "3 ngày 2 đêm ở Đà Lạt" })).toBeInTheDocument();
    expect(fetchNotes).toHaveBeenCalledTimes(1);
    expect(fetchNotes).toHaveBeenCalledWith(expect.objectContaining({ tab: "for_you" }));

    fireEvent.click(screen.getByRole("button", { name: /Đang theo dõi/ }));
    expect(screen.getByRole("heading", { name: "Sắp có" })).toBeInTheDocument();
    expect(
      screen.getByText("Bảng tin từ những người bạn theo dõi sẽ có trong bản cập nhật tới.")
    ).toBeInTheDocument();
    expect(screen.queryByRole("feed")).toBeNull();
    expect(screen.queryByText("Chưa có note nào ở đây.")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Gần bạn" }));
    expect(
      screen.getByText("Note gần bạn sẽ có khi Today Story hỗ trợ vị trí.")
    ).toBeInTheDocument();

    // Neither tab reached the API.
    expect(fetchNotes).toHaveBeenCalledTimes(1);
  });

  it("opens a note that was just posted", async () => {
    setPendingNote(42);
    renderWithProviders(<HomeFeed />);
    expect(router.push).toHaveBeenCalledWith("/notes/42");
    await screen.findByRole("feed");
  });

  it("filters by topic slug", async () => {
    renderWithProviders(<HomeFeed />);
    await screen.findByRole("feed");
    fireEvent.click(screen.getByRole("button", { name: "Đọc sách" }));
    await screen.findByRole("feed");
    expect(fetchNotes).toHaveBeenLastCalledWith(expect.objectContaining({ topic: "books" }));
  });
});
