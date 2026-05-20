import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { LogoutButton } from "./LogoutButton";
import { AuthProvider } from "@/contexts/AuthContext";
import * as authApi from "@/api/auth";

describe("LogoutButton", () => {
  beforeEach(() => {
    sessionStorage.setItem("amt2_auth_token", "t");
    sessionStorage.setItem("amt2_auth_user", JSON.stringify({ id: "1", email: "u@test", role: "employee" }));
    vi.spyOn(authApi, "logout").mockResolvedValue(undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    sessionStorage.clear();
  });

  it("calls logout API and navigates to login", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/app"]}>
        <AuthProvider>
          <Routes>
            <Route path="/app" element={<LogoutButton />} />
            <Route path="/login" element={<div>Login page</div>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    );

    await user.click(screen.getByRole("button", { name: /sign out/i }));

    await waitFor(() => {
      expect(authApi.logout).toHaveBeenCalledWith("t");
    });
    expect(screen.getByText("Login page")).toBeInTheDocument();
    expect(sessionStorage.getItem("amt2_auth_token")).toBeNull();
  });
});
