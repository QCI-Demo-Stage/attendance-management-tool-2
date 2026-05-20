import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext";
import { LoginPage } from "./LoginPage";

function renderLoginRoutes() {
  return render(
    <MemoryRouter initialEntries={["/login"]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/employee" element={<main>Employee destination</main>} />
          <Route path="/admin" element={<main>Administrator destination</main>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe("LoginPage", () => {
  beforeEach(() => {
    jest.mocked(global.fetch).mockReset();
    sessionStorage.clear();
  });

  it("redirects employees to the employee route after a successful sign-in", async () => {
    const user = userEvent.setup();
    jest.mocked(global.fetch).mockResolvedValue(
      new Response(
        JSON.stringify({
          accessToken: "t",
          user: { id: "1", email: "user@example.com", role: "employee" },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    renderLoginRoutes();

    await user.type(screen.getByLabelText(/work email/i), "user@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "password12");
    await user.click(screen.getByRole("button", { name: /^sign in$/i }));

    await waitFor(() => {
      expect(screen.getByText("Employee destination")).toBeInTheDocument();
    });
  });

  it("redirects administrators to the admin route after a successful sign-in", async () => {
    const user = userEvent.setup();
    jest.mocked(global.fetch).mockResolvedValue(
      new Response(
        JSON.stringify({
          accessToken: "t",
          user: { id: "1", email: "admin@example.com", role: "administrator" },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    renderLoginRoutes();

    await user.click(screen.getByRole("radio", { name: /administrator/i }));
    await user.type(screen.getByLabelText(/work email/i), "admin@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "password12");
    await user.click(screen.getByRole("button", { name: /^sign in$/i }));

    await waitFor(() => {
      expect(screen.getByText("Administrator destination")).toBeInTheDocument();
    });
  });
});
