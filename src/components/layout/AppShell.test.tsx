import { screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

import { AppShell } from "@/components/layout/AppShell";
import { renderWithIntl } from "@/test/render";

describe("AppShell", () => {
  it("renders the rail and the bottom tab bar with Vietnamese labels", () => {
    renderWithIntl(
      <AppShell>
        <p>Nội dung</p>
      </AppShell>
    );

    // Both navs are in the DOM; CSS shows one per breakpoint.
    const [rail, tabbar] = screen.getAllByRole("navigation", { name: "Điều hướng chính" });

    for (const label of ["Trang chủ", "Khám phá", "Tạo note", "Thông báo", "Hồ sơ"]) {
      expect(within(rail).getByRole("link", { name: label })).toBeInTheDocument();
      expect(within(tabbar).getByRole("link", { name: label })).toBeInTheDocument();
    }

    expect(within(rail).getByRole("link", { name: "Trang chủ" })).toHaveAttribute(
      "aria-current",
      "page"
    );
    expect(within(tabbar).getByRole("link", { name: "Khám phá" })).not.toHaveAttribute(
      "aria-current"
    );
    expect(screen.getByRole("search")).toBeInTheDocument();
    expect(screen.getByRole("main")).toHaveTextContent("Nội dung");
    expect(screen.getByRole("link", { name: "Bỏ qua tới nội dung" })).toHaveAttribute(
      "href",
      "#main"
    );
  });

  it("announces unread notifications", () => {
    renderWithIntl(
      <AppShell notificationCount={3}>
        <p />
      </AppShell>
    );
    expect(screen.getAllByRole("link", { name: "Thông báo, 3 mới" })).toHaveLength(2);
  });
});
