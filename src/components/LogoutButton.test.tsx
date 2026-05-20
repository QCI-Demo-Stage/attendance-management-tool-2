import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext";
import { LogoutButton } from "./LogoutButton";

function renderWithSession() {
  sessionStorage.setItem(
    "amt2_auth_session_v1",
    JSON.stringify({
      accessToken: "session-token",
      user: { id: "1", email: "user@example.com", role: "employee" },
    }),
  );

  return render(
    <MemoryRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<LogoutButton />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe("LogoutButton", () => {
  beforeEach(() => {
    jest.mocked(global.fetch).mockReset();
    sessionStorage.clear();
  });

  it("calls the logout endpoint and clears the local session", async () => {
    const user = userEvent.setup();
    jest.mocked(global.fetch).mockResolvedValue(new Response("", { status: 204 }));

    renderWithSession();

    await user.click(screen.getByRole("button", { name: /sign out/i }));

    await waitFor(() => {
      expect(jest.mocked(global.fetch)).toHaveBeenCalledWith(
        "/api/auth/logout",
        expect.objectContaining({
          method: "POST",
          headers: expect.objectContaining({
            Authorization: "Bearer session-token",
          }),
        }),
      );
    });

    expect(sessionStorage.getItem("amt2_auth_session_v1")).toBeNull();
  });
});
