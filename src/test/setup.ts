import "@testing-library/jest-dom/vitest";
import { afterEach, vi } from "vitest";

import { resetNavigation } from "@/test/navigation";

vi.mock("next/navigation", async () => (await import("@/test/navigation")).navigationModule);

// jsdom has no object URLs.
if (typeof URL.createObjectURL !== "function") {
  let n = 0;
  URL.createObjectURL = () => `blob:test/${(n += 1)}`;
  URL.revokeObjectURL = () => {};
}

afterEach(() => {
  resetNavigation();
  localStorage.clear();
});
