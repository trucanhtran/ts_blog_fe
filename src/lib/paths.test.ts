import { describe, expect, it } from "vitest";

import { loginHref, safeNextPath, signupHref } from "@/lib/paths";

describe("safeNextPath", () => {
  it("allows same-site paths only", () => {
    expect(safeNextPath("/create")).toBe("/create");
    expect(safeNextPath("/notes/5?x=1")).toBe("/notes/5?x=1");
    for (const bad of [null, undefined, "", "create", "//evil.example", "/\\evil", "https://x.y"]) {
      expect(safeNextPath(bad)).toBe("/");
    }
    expect(safeNextPath("javascript:alert(1)", "/me")).toBe("/me");
  });

  it("builds login and signup links", () => {
    expect(loginHref("/create")).toBe("/login?next=%2Fcreate");
    expect(loginHref("/")).toBe("/login");
    expect(loginHref("//evil.example")).toBe("/login");
    expect(signupHref("/notes/5")).toBe("/signup?next=%2Fnotes%2F5");
  });
});
