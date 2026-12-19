import { describe, expect, it } from "vitest";

import { isActivePath } from "@/components/layout/nav";
import { loginHref, profileHref, safeNextPath, searchHref, signupHref } from "@/lib/paths";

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

describe("profile and search paths", () => {
  it("builds profile and search links", () => {
    expect(profileHref("linh.an")).toBe("/u/linh.an");
    expect(searchHref("  đà lạt ")).toBe("/explore?q=%C4%91%C3%A0+l%E1%BA%A1t");
    expect(searchHref("phở", "people")).toBe("/explore?q=ph%E1%BB%9F&tab=people");
    expect(searchHref("")).toBe("/explore");
  });

  it("marks Hồ sơ active on your own profile only", () => {
    expect(isActivePath("/me", "/u/linh.an", "linh.an")).toBe(true);
    expect(isActivePath("/me", "/u/minh_tran", "linh.an")).toBe(false);
    expect(isActivePath("/me", "/u/linh.an")).toBe(false);
    expect(isActivePath("/explore", "/explore")).toBe(true);
  });
});
