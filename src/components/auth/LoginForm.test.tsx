import { fireEvent, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { LoginForm } from "@/components/auth/LoginForm";
import { SignupForm } from "@/components/auth/SignupForm";
import { mockApiError } from "@/mocks/delay";
import { navigation, router } from "@/test/navigation";
import { ANONYMOUS, TEST_USER, makeAuth, renderWithProviders } from "@/test/render";

const anonymous = (overrides = {}) => makeAuth({ ...ANONYMOUS, ...overrides });

describe("LoginForm", () => {
  it("validates empty and malformed fields without calling the API", () => {
    const signIn = vi.fn();
    renderWithProviders(<LoginForm />, { auth: anonymous({ signIn }) });

    fireEvent.click(screen.getByRole("button", { name: "Đăng nhập" }));
    const email = screen.getByLabelText("Email");
    expect(email).toHaveAttribute("aria-invalid", "true");
    expect(email).toHaveAccessibleDescription("Nhập email.");
    expect(screen.getByLabelText("Mật khẩu")).toHaveAccessibleDescription("Nhập mật khẩu.");
    expect(email).toHaveFocus();

    fireEvent.change(email, { target: { value: "ban@email" } });
    fireEvent.click(screen.getByRole("button", { name: "Đăng nhập" }));
    expect(email).toHaveAccessibleDescription("Email chưa đúng định dạng, ví dụ ban@email.com.");
    expect(signIn).not.toHaveBeenCalled();
  });

  it("shows the API's 401 as a form error", async () => {
    const signIn = vi
      .fn()
      .mockRejectedValue(mockApiError(401, { error: "Invalid email or password" }));
    renderWithProviders(<LoginForm />, { auth: anonymous({ signIn }) });

    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ban@email.com" } });
    fireEvent.change(screen.getByLabelText("Mật khẩu"), { target: { value: "sai-mat-khau" } });
    fireEvent.click(screen.getByRole("button", { name: "Đăng nhập" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Email hoặc mật khẩu không đúng.");
    expect(signIn).toHaveBeenCalledWith({ email: "ban@email.com", password: "sai-mat-khau" });
    expect(router.replace).not.toHaveBeenCalled();
  });

  it("goes to a safe `next` after signing in, and ignores off-site ones", async () => {
    const signIn = vi.fn().mockResolvedValue(TEST_USER);
    navigation.search = "next=%2Fcreate";
    const { unmount } = renderWithProviders(<LoginForm />, { auth: anonymous({ signIn }) });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ban@email.com" } });
    fireEvent.change(screen.getByLabelText("Mật khẩu"), { target: { value: "12345678" } });
    fireEvent.click(screen.getByRole("button", { name: "Đăng nhập" }));
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/create"));
    unmount();

    router.replace.mockReset();
    navigation.search = "next=%2F%2Fevil.example";
    renderWithProviders(<LoginForm />, { auth: anonymous({ signIn }) });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ban@email.com" } });
    fireEvent.change(screen.getByLabelText("Mật khẩu"), { target: { value: "12345678" } });
    fireEvent.click(screen.getByRole("button", { name: "Đăng nhập" }));
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/"));
  });

  it("shows and hides the password", () => {
    renderWithProviders(<LoginForm />, { auth: anonymous() });
    const password = screen.getByLabelText("Mật khẩu");
    expect(password).toHaveAttribute("type", "password");
    fireEvent.click(screen.getByRole("button", { name: "Hiện mật khẩu" }));
    expect(password).toHaveAttribute("type", "text");
    fireEvent.click(screen.getByRole("button", { name: "Ẩn mật khẩu" }));
    expect(password).toHaveAttribute("type", "password");
  });

  it("redirects a user who is already signed in", () => {
    navigation.search = "next=%2Fnotes%2F5";
    renderWithProviders(<LoginForm />);
    expect(router.replace).toHaveBeenCalledWith("/notes/5");
  });
});

describe("SignupForm", () => {
  const fill = (values: Record<string, string>) => {
    for (const [label, value] of Object.entries(values)) {
      fireEvent.change(screen.getByLabelText(label), { target: { value } });
    }
  };

  it("checks username format and password length on the client", () => {
    const signUp = vi.fn();
    renderWithProviders(<SignupForm />, { auth: anonymous({ signUp }) });
    fill({
      "Tên hiển thị": "Bạn Mới",
      "Tên người dùng": "ab",
      Email: "ban@email.com",
      "Mật khẩu": "1234567",
    });
    fireEvent.click(screen.getByRole("button", { name: "Đăng ký" }));

    expect(screen.getByLabelText("Tên người dùng")).toHaveAccessibleDescription(
      "Tên người dùng gồm 3–30 ký tự: chữ thường không dấu, số, _ hoặc ."
    );
    expect(screen.getByLabelText("Mật khẩu")).toHaveAccessibleDescription(
      "Mật khẩu cần từ 8 đến 72 ký tự."
    );
    expect(signUp).not.toHaveBeenCalled();
  });

  it("puts 422 messages from the API under the matching field", async () => {
    const signUp = vi.fn().mockRejectedValue(
      mockApiError(422, {
        errors: ["Username has already been taken", "Email has already been taken"],
      })
    );
    renderWithProviders(<SignupForm />, { auth: anonymous({ signUp }) });
    fill({
      "Tên hiển thị": "Bạn Mới",
      "Tên người dùng": "Taken",
      Email: "ban@email.com",
      "Mật khẩu": "12345678",
    });
    fireEvent.click(screen.getByRole("button", { name: "Đăng ký" }));

    const username = screen.getByLabelText("Tên người dùng");
    await waitFor(() =>
      expect(username).toHaveAccessibleDescription("Tên người dùng này đã có người dùng.")
    );
    expect(username).toHaveAttribute("aria-invalid", "true");
    expect(username).toHaveFocus();
    expect(screen.getByLabelText("Email")).toHaveAccessibleDescription(
      "Email này đã được đăng ký."
    );
    // Usernames are lower-cased as they are typed.
    expect(signUp).toHaveBeenCalledWith(expect.objectContaining({ username: "taken" }));
  });
});
