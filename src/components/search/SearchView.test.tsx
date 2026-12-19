import { fireEvent, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const fetchNotes = vi.hoisted(() => vi.fn());
vi.mock("@/lib/notes", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/notes")>()),
  fetchNotes,
}));
const searchUsers = vi.hoisted(() => vi.fn());
vi.mock("@/lib/users", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/users")>()),
  searchUsers,
}));

import { SearchView } from "@/components/search/SearchView";
import { makeNote } from "@/test/fixtures";
import { navigation, router } from "@/test/navigation";
import { renderWithProviders } from "@/test/render";

const minh = { id: 3, username: "minh_tran", name: "Minh Trần", avatar_url: null };

describe("SearchView", () => {
  beforeEach(() => {
    fetchNotes.mockReset();
    searchUsers.mockReset();
    fetchNotes.mockResolvedValue({
      data: [makeNote({ id: 1, title: "3 ngày ở Đà Lạt" })],
      meta: { next_cursor: null, total: 1 },
    });
    searchUsers.mockResolvedValue({ data: [minh], meta: { next_cursor: null } });
  });

  it("shows matching notes with the count, highlights and related people", async () => {
    navigation.search = "q=da lat";
    renderWithProviders(<SearchView />);

    expect(screen.getByRole("heading", { name: "Kết quả cho “da lat”" })).toBeInTheDocument();
    const link = await screen.findByRole("link", { name: "3 ngày ở Đà Lạt" });
    expect(
      within(link)
        .getAllByText(/Đà|Lạt/)
        .map((el) => el.tagName)
    ).toEqual(["MARK", "MARK"]);
    expect(screen.getByText("1 note")).toBeInTheDocument();
    expect(fetchNotes).toHaveBeenCalledWith(expect.objectContaining({ q: "da lat", topic: "all" }));

    const related = screen.getByRole("region", { name: "Chủ đề và người dùng liên quan" });
    expect(within(related).getByRole("link", { name: /Minh Trần/ })).toHaveAttribute(
      "href",
      "/u/minh_tran"
    );
  });

  it("lists people on the people tab without loading notes", async () => {
    navigation.search = "q=tran&tab=people";
    renderWithProviders(<SearchView />);

    expect(await screen.findByRole("link", { name: /Minh Trần/ })).toBeInTheDocument();
    expect(searchUsers).toHaveBeenCalledWith("tran", { cursor: null });
    expect(fetchNotes).not.toHaveBeenCalled();
    expect(screen.getByRole("link", { name: "Người dùng" })).toHaveAttribute(
      "aria-current",
      "page"
    );
  });

  it("finds topics by name, ignoring accents", async () => {
    navigation.search = "q=du lich&tab=topics";
    renderWithProviders(<SearchView />);

    const topic = screen
      .getAllByRole("link")
      .find((link) => link.getAttribute("href") === "/explore?topic=travel");
    expect(topic).toHaveTextContent("#Du lịch");
    expect(within(topic!).getByText("Du").tagName).toBe("MARK");
  });

  it("browses a topic without a query, and searches from the box", async () => {
    navigation.search = "topic=food";
    renderWithProviders(<SearchView />);

    expect(screen.getByRole("heading", { name: "Chủ đề: Ẩm thực" })).toBeInTheDocument();
    await screen.findByRole("feed");
    expect(fetchNotes).toHaveBeenCalledWith(expect.objectContaining({ q: "", topic: "food" }));
    expect(searchUsers).not.toHaveBeenCalled();

    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "phở" } });
    fireEvent.submit(screen.getByRole("search"));
    expect(router.push).toHaveBeenCalledWith("/explore?q=ph%E1%BB%9F");
  });

  it("says when nothing matches", async () => {
    fetchNotes.mockResolvedValue({ data: [], meta: { next_cursor: null, total: 0 } });
    searchUsers.mockResolvedValue({ data: [], meta: { next_cursor: null } });
    navigation.search = "q=xyz";
    renderWithProviders(<SearchView />);

    expect(await screen.findByText("Không có note nào khớp “xyz”.")).toBeInTheDocument();
    expect(screen.getByText("0 note")).toBeInTheDocument();
  });
});
