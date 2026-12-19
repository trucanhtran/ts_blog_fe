import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Logo, LogoMark } from "@/components/brand/Logo";

describe("LogoMark", () => {
  it("uses the full mark (fold + two sparkles) above 32px", () => {
    const { container } = render(<LogoMark size={40} />);
    const svg = container.querySelector("svg")!;
    expect(svg.dataset.variant).toBe("full");
    expect(svg.querySelectorAll("path")).toHaveLength(4);
    expect(svg.querySelector("rect")).toHaveAttribute("fill", "#FF6688");
  });

  it("uses the single-sparkle mark at 32px and below", () => {
    const { container } = render(<LogoMark size={32} />);
    const svg = container.querySelector("svg")!;
    expect(svg.dataset.variant).toBe("small");
    expect(svg.querySelectorAll("path")).toHaveLength(2);
  });

  it("plain tone has no tile; dark tone uses the wine tile", () => {
    const plain = render(<LogoMark tone="plain" />).container.querySelector("svg")!;
    expect(plain.querySelector("rect")).toBeNull();
    const dark = render(<LogoMark tone="dark" />).container.querySelector("svg")!;
    expect(dark.querySelector("rect")).toHaveAttribute("fill", "#331122");
  });

  it("lockup shows the TS wordmark", () => {
    const { getByText } = render(<Logo />);
    expect(getByText("TS")).toBeInTheDocument();
  });
});
