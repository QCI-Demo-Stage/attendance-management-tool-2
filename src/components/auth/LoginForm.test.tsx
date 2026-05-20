import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { BrowserRouter } from "react-router-dom";
import { LoginForm } from "./LoginForm";
import { AuthProvider } from "@/contexts/AuthContext";
import * as authApi from "@/api/auth";

function renderLogin() {
  return render(
    <BrowserRouter>
      <AuthProvider>
        <LoginForm />
      </AuthProvider>
    </BrowserRouter>,
  );
}

describe("LoginForm", () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.spyOn(authApi, "login").mockResolvedValue({
      token: "test-token",
      user: { id: "1", email: "a@b.com", role: "employee" },
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("announces validation errors for empty submit", async () => {
    const user = userEvent.setup();
    renderLogin();

    await user.click(screen.getByRole("button", { name: /sign in/i }));

    expect(await screen.findByText("Email is required.")).toBeInTheDocument();
    expect(screen.getByText("Password is required.")).toBeInTheDocument();
  });

  it("submits credentials with selected portal", async () => {
    const user = userEvent.setup();
    renderLogin();

    await user.type(screen.getByLabelText(/work email/i), "employee@org.test");
    await user.type(screen.getByLabelText(/^password/i), "password12");
    await user.click(screen.getByRole("radio", { name: /administrator/i }));

    await user.click(screen.getByRole("button", { name: /sign in as administrator/i }));

    await waitFor(() => {
      expect(authApi.login).toHaveBeenCalledWith({
        email: "employee@org.test",
        password: "password12",
        portal: "administrator",
      });
    });
  });
});
