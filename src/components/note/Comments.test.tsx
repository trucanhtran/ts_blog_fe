import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CommentComposer } from "@/components/note/CommentComposer";
import { CommentList } from "@/components/note/CommentList";
import { useComments, type CommentsService } from "@/hooks/useComments";
import { mockApiError } from "@/mocks/delay";
import { navigation } from "@/test/navigation";
import { ANONYMOUS, TEST_USER, makeAuth, renderWithProviders } from "@/test/render";
import type { Comment } from "@/types/comment";

const comment = (id: number, authorId: number, content = `Bình luận ${id}`): Comment => ({
  id,
  content,
  post_id: 5,
  created_at: "2026-12-18T08:00:00.000Z",
  updated_at: "2026-12-18T08:00:00.000Z",
  author: { id: authorId, username: `u${authorId}`, name: `Người ${authorId}`, avatar_url: null },
});

describe("CommentComposer", () => {
  it("sends trimmed text, clears the field, and keeps it on failure", async () => {
    const onSubmit = vi
      .fn()
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(mockApiError(422, { errors: ["Content is too long"] }));
    renderWithProviders(<CommentComposer onSubmit={onSubmit} />);

    const input = screen.getByRole("textbox", { name: "Viết bình luận" });
    const send = screen.getByRole("button", { name: "Gửi bình luận" });
    expect(send).toBeDisabled();

    fireEvent.change(input, { target: { value: "   " } });
    expect(send).toBeDisabled();

    fireEvent.change(input, { target: { value: "  Đẹp quá!  " } });
    fireEvent.click(send);
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith("Đẹp quá!"));
    await waitFor(() => expect(input).toHaveValue(""));

    fireEvent.change(input, { target: { value: "Lần hai" } });
    fireEvent.click(send);
    expect(await screen.findByRole("alert")).toHaveTextContent("Content is too long");
    expect(input).toHaveValue("Lần hai");
  });

  it("asks signed-out users to log in", () => {
    navigation.pathname = "/notes/5";
    renderWithProviders(<CommentComposer onSubmit={vi.fn()} />, { auth: makeAuth(ANONYMOUS) });
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.getByRole("link", { name: "Đăng nhập" })).toHaveAttribute(
      "href",
      "/login?next=%2Fnotes%2F5"
    );
  });
});

const Harness = ({ service, noteAuthorId }: { service: CommentsService; noteAuthorId: number }) => {
  const comments = useComments(5, { service });
  return (
    <>
      <CommentList
        comments={comments}
        total={2 + comments.delta}
        noteAuthorId={noteAuthorId}
        viewerId={TEST_USER.id}
      />
      <CommentComposer onSubmit={comments.add} />
    </>
  );
};

describe("comments on a note", () => {
  const makeService = (): CommentsService => ({
    list: vi.fn(async (_postId: number, cursor?: string | null) =>
      cursor
        ? { data: [comment(3, 2)], meta: { next_cursor: null } }
        : {
            data: [comment(1, 2), comment(2, TEST_USER.id, "Của mình")],
            meta: { next_cursor: "c2" },
          }
    ),
    create: vi.fn(async (_postId: number, content: string) => comment(9, TEST_USER.id, content)),
    remove: vi.fn(async () => undefined),
  });

  it("pages with “Xem thêm”, adds and deletes own comments", async () => {
    const service = makeService();
    renderWithProviders(<Harness service={service} noteAuthorId={1} />);

    expect(await screen.findByText("Của mình")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "2 bình luận" })).toBeInTheDocument();
    // Only the viewer's own comment can be deleted (they don't own the note).
    expect(screen.getAllByRole("button", { name: /^Xoá bình luận của/ })).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "Xem thêm bình luận" }));
    expect(await screen.findByText("Bình luận 3")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Xem thêm bình luận" })).toBeNull();

    fireEvent.change(screen.getByRole("textbox", { name: "Viết bình luận" }), {
      target: { value: "Mới nè" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Gửi bình luận" }));
    expect(await screen.findByText("Mới nè")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "3 bình luận" })).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("button", { name: "Xoá bình luận của Người 99" })[0]);
    const dialog = screen.getByRole("alertdialog", { name: "Xoá bình luận này?" });
    expect(screen.getByRole("button", { name: "Huỷ" })).toHaveFocus();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Xoá" }));
    });
    expect(service.remove).toHaveBeenCalledWith(2);
    expect(dialog).not.toBeInTheDocument();
    expect(screen.queryByText("Của mình")).toBeNull();
    expect(screen.getByRole("heading", { name: "2 bình luận" })).toBeInTheDocument();
  });

  it("lets the note's author delete anyone's comment", async () => {
    renderWithProviders(<Harness service={makeService()} noteAuthorId={TEST_USER.id} />);
    await screen.findByText("Của mình");
    expect(screen.getAllByRole("button", { name: /^Xoá bình luận của/ })).toHaveLength(2);
    expect(screen.getAllByText("Tác giả")).toHaveLength(1);
  });
});
