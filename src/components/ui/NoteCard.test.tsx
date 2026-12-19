import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { NoteCard } from "@/components/ui/NoteCard";
import { makeNote } from "@/test/fixtures";
import { renderWithIntl } from "@/test/render";

describe("NoteCard", () => {
  it("renders a tinted placeholder with the cover's aspect ratio when there is no image url", () => {
    const { container } = renderWithIntl(<NoteCard note={makeNote()} />);
    expect(screen.getByTestId("cover-placeholder")).toBeInTheDocument();
    expect(container.querySelector("img")).toBeNull();
    const media = screen.getByTestId("cover-placeholder").parentElement as HTMLElement;
    expect(media.style.aspectRatio).toBe("1 / 1.3333333333333333");
    expect(media.style.backgroundColor).not.toBe("");
  });

  it("renders a text cover for notes without any cover", () => {
    renderWithIntl(<NoteCard note={makeNote({ cover: null, summary: "Chỉ có chữ" })} />);
    expect(screen.getByTestId("text-cover")).toHaveTextContent("Chỉ có chữ");
  });

  it("links the title to the note and shows author + compact likes", () => {
    renderWithIntl(<NoteCard note={makeNote({ id: 42 })} posInSet={3} setSize={-1} />);
    expect(screen.getByRole("link", { name: "3 ngày 2 đêm ở Đà Lạt" })).toHaveAttribute(
      "href",
      "/notes/42"
    );
    expect(screen.getByText("Minh Thư")).toBeInTheDocument();
    expect(screen.getByText("2,4k")).toBeInTheDocument();
    expect(screen.getByText("2.400 lượt thích")).toBeInTheDocument();
    const article = screen.getByRole("article");
    expect(article).toHaveAttribute("aria-posinset", "3");
    expect(article).toHaveAccessibleName("3 ngày 2 đêm ở Đà Lạt");
  });

  it("toggles save", () => {
    const onToggleSave = vi.fn();
    renderWithIntl(<NoteCard note={makeNote()} onToggleSave={onToggleSave} />);
    const save = screen.getByRole("button", { name: "Lưu “3 ngày 2 đêm ở Đà Lạt”" });
    expect(save).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(save);
    expect(onToggleSave).toHaveBeenCalledWith(expect.objectContaining({ id: 1 }), true);
    expect(screen.getByRole("button", { name: "Bỏ lưu “3 ngày 2 đêm ở Đà Lạt”" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
  });
});
