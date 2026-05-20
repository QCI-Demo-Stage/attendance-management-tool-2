import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import { LoginPage } from "@/components/LoginPage";
import { loginRequest, logoutRequest } from "@/api/authClient";

jest.mock("@/api/authClient", () => ({
  loginRequest: jest.fn(),
  logoutRequest: jest.fn(),
}));

function renderLoginAt(path = "/login") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/dashboard" element={<div>Dashboard</div>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe("LoginPage", () => {
  beforeEach(() => {
    sessionStorage.clear();
    jest.mocked(loginRequest).mockReset();
    jest.mocked(logoutRequest).mockReset();
  });

  it("shows validation errors for empty submission", async () => {
    const user = userEvent.setup();
    renderLoginAt();

    await user.click(screen.getByRole("button", { name: /sign in/i }));

    const alert = await screen.findByRole("alert");
    expect(within(alert).getByText(/email is required/i)).toBeInTheDocument();
    expect(within(alert).getByText(/password is required/i)).toBeInTheDocument();
    expect(loginRequest).not.toHaveBeenCalled();
  });

  it("submits valid credentials and navigates to the dashboard", async () => {
    jest.mocked(loginRequest).mockResolvedValue({
      token: "t1",
      user: {
        id: "u1",
        email: "employee@example.com",
        role: "employee",
      },
    });

    const user = userEvent.setup();
    renderLoginAt();

    await user.type(screen.getByLabelText(/work email/i), "employee@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "password1");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => {
      expect(loginRequest).toHaveBeenCalledWith({
        email: "employee@example.com",
        password: "password1",
        role: "employee",
      });
    });

    expect(await screen.findByText("Dashboard")).toBeInTheDocument();
  });

  it("sends administrator role when the administrator portal is selected", async () => {
    jest.mocked(loginRequest).mockResolvedValue({
      token: "t1",
      user: {
        id: "u1",
        email: "admin@example.com",
        role: "administrator",
      },
    });

    const user = userEvent.setup();
    renderLoginAt();

    await user.click(screen.getByRole("radio", { name: /administrator/i }));
    await user.type(screen.getByLabelText(/work email/i), "admin@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "password1");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => {
      expect(loginRequest).toHaveBeenCalledWith(
        expect.objectContaining({ role: "administrator" }),
      );
    });
  });

  it("surfaces API errors in the alert region", async () => {
    jest.mocked(loginRequest).mockRejectedValue(
      new Error("Invalid username or password."),
    );

    const user = userEvent.setup();
    renderLoginAt();

    await user.type(screen.getByLabelText(/work email/i), "employee@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "password1");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    expect(
      await screen.findByText(/invalid username or password/i),
    ).toBeInTheDocument();
  });
});
