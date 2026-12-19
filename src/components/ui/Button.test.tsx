import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Button, ButtonLink, buttonClasses } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";

describe("Button", () => {
  it("renders a primary pink button with dark text and handles clicks", () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Lưu</Button>);
    const button = screen.getByRole("button", { name: "Lưu" });
    expect(button).toHaveAttribute("type", "button");
    expect(button.className).toContain("bg-brand");
    expect(button.className).toContain("text-on-brand");
    expect(button.className).not.toContain("text-white");
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("meets the 44px minimum at the default size", () => {
    expect(buttonClasses()).toContain("h-11");
    expect(buttonClasses({ size: "lg" })).toContain("h-12");
    expect(buttonClasses({ variant: "secondary" })).toContain("bg-surface");
  });

  it("renders a link styled as a button", () => {
    render(<ButtonLink href="/create">Tạo note</ButtonLink>);
    const link = screen.getByRole("link", { name: "Tạo note" });
    expect(link).toHaveAttribute("href", "/create");
    expect(link.className).toContain("rounded-full");
  });
});

describe("Chip", () => {
  it("exposes its selected state with aria-pressed", () => {
    const onClick = vi.fn();
    render(
      <>
        <Chip selected>Tất cả</Chip>
        <Chip onClick={onClick}>Du lịch</Chip>
      </>
    );
    const selected = screen.getByRole("button", { name: "Tất cả" });
    const other = screen.getByRole("button", { name: "Du lịch" });
    expect(selected).toHaveAttribute("aria-pressed", "true");
    expect(selected.className).toContain("bg-brand");
    expect(other).toHaveAttribute("aria-pressed", "false");
    expect(other.className).toContain("bg-surface");
    fireEvent.click(other);
    expect(onClick).toHaveBeenCalledOnce();
  });
});
