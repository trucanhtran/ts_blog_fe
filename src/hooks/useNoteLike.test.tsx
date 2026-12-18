import { act, fireEvent, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const setNoteLiked = vi.hoisted(() => vi.fn());
vi.mock("@/lib/notes", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/notes")>()),
  setNoteLiked,
}));

import { NoteCard } from "@/components/ui/NoteCard";
import { mockApiError } from "@/mocks/delay";
import { makeNote } from "@/test/fixtures";
import { navigation, router } from "@/test/navigation";
import { ANONYMOUS, makeAuth, renderWithProviders } from "@/test/render";

const deferred = <T,>() => {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

const likeButton = () => screen.getByRole("button", { name: "Thích “3 ngày 2 đêm ở Đà Lạt”" });

describe("like on a note card", () => {
  beforeEach(() => {
    setNoteLiked.mockReset();
  });

  it("updates at once, then keeps the server's numbers", async () => {
    const request = deferred<{ liked: boolean; likes_count: number }>();
    setNoteLiked.mockReturnValue(request.promise);
    renderWithProviders(<NoteCard note={makeNote({ id: 5 })} />);

    expect(likeButton()).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(likeButton());

    // Optimistic: pressed and counted before the API answers.
    expect(likeButton()).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("2.401 lượt thích")).toBeInTheDocument();
    expect(setNoteLiked).toHaveBeenCalledWith(5, true);

    await act(async () => request.resolve({ liked: true, likes_count: 2410 }));
    expect(likeButton()).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("2.410 lượt thích")).toBeInTheDocument();
  });

  it("rolls back and tells the user when the request fails", async () => {
    const request = deferred<{ liked: boolean; likes_count: number }>();
    setNoteLiked.mockReturnValue(request.promise);
    const showToast = vi.fn();
    renderWithProviders(<NoteCard note={makeNote({ liked: true, likes_count: 10 })} />, {
      showToast,
    });

    fireEvent.click(likeButton());
    expect(likeButton()).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByText("9 lượt thích")).toBeInTheDocument();

    await act(async () => request.reject(mockApiError(500, { error: "boom" })));
    expect(likeButton()).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("10 lượt thích")).toBeInTheDocument();
    expect(showToast).toHaveBeenCalledWith("Chưa thích được, thử lại sau nhé.");
  });

  it("sends signed-out users to log in and back", () => {
    navigation.pathname = "/notes/5";
    renderWithProviders(<NoteCard note={makeNote()} />, { auth: makeAuth(ANONYMOUS) });
    fireEvent.click(likeButton());
    expect(router.push).toHaveBeenCalledWith("/login?next=%2Fnotes%2F5");
    expect(setNoteLiked).not.toHaveBeenCalled();
    expect(likeButton()).toHaveAttribute("aria-pressed", "false");
  });

  it("shows the filled sparkle when liked", () => {
    renderWithProviders(<NoteCard note={makeNote({ liked: true })} />);
    expect(likeButton().querySelector("svg")).toHaveAttribute("data-filled", "true");
  });
});
