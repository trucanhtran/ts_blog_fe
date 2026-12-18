import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { NoteCarousel } from "@/components/note/NoteCarousel";
import { renderWithIntl } from "@/test/render";

const images = [1, 2, 3].map((n) => ({
  url: `https://img.test/${n}.jpg`,
  width: 1080,
  height: 1440,
}));

const counter = () => screen.getByText(/^\d\/3$/);

describe("NoteCarousel", () => {
  it("moves with the buttons and stops at the ends", () => {
    renderWithIntl(<NoteCarousel images={images} title="Đà Lạt" />);
    expect(counter()).toHaveTextContent("1/3");
    expect(screen.getByRole("button", { name: "Ảnh trước" })).toHaveAttribute(
      "aria-disabled",
      "true"
    );

    fireEvent.click(screen.getByRole("button", { name: "Ảnh sau" }));
    expect(counter()).toHaveTextContent("2/3");
    expect(screen.getByText("Ảnh 2 trên 3", { selector: "p" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Ảnh sau" }));
    fireEvent.click(screen.getByRole("button", { name: "Ảnh sau" }));
    expect(counter()).toHaveTextContent("3/3");
    expect(screen.getByRole("button", { name: "Ảnh sau" })).toHaveAttribute(
      "aria-disabled",
      "true"
    );

    fireEvent.click(screen.getByRole("button", { name: "Ảnh trước" }));
    expect(counter()).toHaveTextContent("2/3");
  });

  it("supports the arrow keys and marks the active dot", () => {
    const { container } = renderWithIntl(<NoteCarousel images={images} title="Đà Lạt" />);
    const region = screen.getByRole("region", { name: "Ảnh của note" });

    fireEvent.keyDown(region, { key: "ArrowRight" });
    fireEvent.keyDown(region, { key: "ArrowRight" });
    expect(counter()).toHaveTextContent("3/3");
    fireEvent.keyDown(region, { key: "ArrowLeft" });
    expect(counter()).toHaveTextContent("2/3");

    const dots = container.querySelectorAll("[data-active]");
    expect(dots).toHaveLength(1);
    expect(screen.getByRole("img", { name: "Đà Lạt — ảnh 2/3" })).toBeInTheDocument();
  });

  it("shows no controls for a single image", () => {
    renderWithIntl(<NoteCarousel images={images.slice(0, 1)} title="Đà Lạt" />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByText("1/1")).toBeNull();
  });
});
