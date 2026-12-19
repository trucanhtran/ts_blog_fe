import { fireEvent, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const users = vi.hoisted(() => ({
  fetchProfile: vi.fn(),
  fetchUserNotes: vi.fn(),
  fetchMyLikes: vi.fn(),
  updateProfile: vi.fn(),
}));
vi.mock("@/lib/users", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/users")>()),
  ...users,
}));

import { ProfileView } from "@/components/profile/ProfileView";
import { mockApiError } from "@/mocks/delay";
import { makeNote } from "@/test/fixtures";
import { router } from "@/test/navigation";
import { TEST_USER, makeAuth, renderWithProviders } from "@/test/render";

const page = (notes = [makeNote({ id: 1 })]) => ({ data: notes, meta: { next_cursor: null } });
const profileOf = (user: { id: number; username: string; name: string }) => ({
  ...user,
  bio: "Đi đâu cũng ghi lại.",
  avatar_url: null,
  posts_count: 3,
  likes_count: 1200,
});

describe("ProfileView", () => {
  beforeEach(() => {
    Object.values(users).forEach((fn) => fn.mockReset());
    users.fetchUserNotes.mockResolvedValue(page());
    users.fetchMyLikes.mockResolvedValue(page([makeNote({ id: 7, title: "Note đã thích" })]));
  });

  it("shows someone else's profile without edit controls", async () => {
    users.fetchProfile.mockResolvedValue(
      profileOf({ id: 1, username: "minhthu", name: "Minh Thư" })
    );
    renderWithProviders(<ProfileView username="minhthu" />);

    expect(await screen.findByRole("heading", { name: "Minh Thư" })).toBeInTheDocument();
    expect(screen.getByText("@minhthu")).toBeInTheDocument();
    expect(screen.getByText("Đi đâu cũng ghi lại.")).toBeInTheDocument();
    expect(screen.getByText("1,2k")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Note · 3" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(await screen.findByRole("feed", { name: "Note của Minh Thư" })).toBeInTheDocument();
    expect(users.fetchUserNotes).toHaveBeenCalledWith(
      { id: 1, username: "minhthu" },
      expect.objectContaining({ perPage: 20 })
    );

    expect(screen.queryByRole("button", { name: "Chỉnh sửa hồ sơ" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Đã thích" })).toBeNull();
  });

  it("on your own profile, lists your likes and edits the profile", async () => {
    users.fetchProfile.mockResolvedValue(profileOf(TEST_USER));
    const setUser = vi.fn();
    const showToast = vi.fn();
    renderWithProviders(<ProfileView username={TEST_USER.username} />, {
      auth: makeAuth({ setUser }),
      showToast,
    });

    fireEvent.click(await screen.findByRole("button", { name: "Đã thích" }));
    expect(await screen.findByRole("link", { name: "Note đã thích" })).toBeInTheDocument();
    expect(users.fetchMyLikes).toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Chỉnh sửa hồ sơ" }));
    const dialog = screen.getByRole("dialog", { name: "Chỉnh sửa hồ sơ" });
    expect(dialog).toBeInTheDocument();

    users.updateProfile.mockResolvedValue({ ...TEST_USER, username: "ban.moi2" });
    fireEvent.change(screen.getByLabelText("Tên người dùng"), { target: { value: "Ban.Moi2" } });
    fireEvent.click(screen.getByRole("button", { name: "Lưu" }));

    await waitFor(() => expect(setUser).toHaveBeenCalled());
    // Only the changed field is sent, lower-cased.
    expect(users.updateProfile).toHaveBeenCalledWith({ username: "ban.moi2" });
    expect(showToast).toHaveBeenCalledWith("Đã cập nhật hồ sơ.");
    expect(router.replace).toHaveBeenCalledWith("/u/ban.moi2");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("shows the API's field errors in the edit form", async () => {
    users.fetchProfile.mockResolvedValue(profileOf(TEST_USER));
    users.updateProfile.mockRejectedValue(
      mockApiError(422, { errors: ["Username has already been taken"] })
    );
    renderWithProviders(<ProfileView username={TEST_USER.username} />);

    fireEvent.click(await screen.findByRole("button", { name: "Chỉnh sửa hồ sơ" }));
    fireEvent.change(screen.getByLabelText("Tên người dùng"), { target: { value: "minhthu" } });
    fireEvent.click(screen.getByRole("button", { name: "Lưu" }));

    expect(await screen.findByText("Tên người dùng này đã có người dùng.")).toBeInTheDocument();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("checks the username before saving", async () => {
    users.fetchProfile.mockResolvedValue(profileOf(TEST_USER));
    renderWithProviders(<ProfileView username={TEST_USER.username} />);

    fireEvent.click(await screen.findByRole("button", { name: "Chỉnh sửa hồ sơ" }));
    fireEvent.change(screen.getByLabelText("Tên người dùng"), { target: { value: "có dấu" } });
    fireEvent.click(screen.getByRole("button", { name: "Lưu" }));

    expect(
      await screen.findByText("Tên người dùng gồm 3–30 ký tự: chữ thường không dấu, số, _ hoặc .")
    ).toBeInTheDocument();
    expect(users.updateProfile).not.toHaveBeenCalled();
  });

  it("says when the username does not exist", async () => {
    users.fetchProfile.mockRejectedValue(mockApiError(404, { error: "Resource not found" }));
    renderWithProviders(<ProfileView username="nobody" />);

    expect(
      await screen.findByRole("heading", { name: "Không tìm thấy người dùng" })
    ).toBeInTheDocument();
    expect(screen.getByText("Không có ai dùng tên @nobody.")).toBeInTheDocument();
    expect(users.fetchUserNotes).not.toHaveBeenCalled();
  });
});
