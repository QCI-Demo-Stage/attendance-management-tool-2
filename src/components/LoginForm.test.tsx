import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext";
import { LoginForm } from "./LoginForm";

function renderForm() {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <LoginForm />
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe("LoginForm", () => {
  beforeEach(() => {
    jest.mocked(global.fetch).mockReset();
  });

  it("shows field-level validation errors before calling the network", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole("button", { name: /^sign in$/i }));

    expect(jest.mocked(global.fetch)).not.toHaveBeenCalled();
    expect(screen.getByText("Enter your work email address.")).toBeInTheDocument();
  });

  it("validates email format", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText(/work email/i), "not-an-email");
    await user.type(screen.getByLabelText(/^password$/i), "password12");
    await user.click(screen.getByRole("button", { name: /^sign in$/i }));

    expect(jest.mocked(global.fetch)).not.toHaveBeenCalled();
    expect(screen.getByText("Enter a valid email address.")).toBeInTheDocument();
  });

  it("validates password length", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText(/work email/i), "user@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "short");
    await user.click(screen.getByRole("button", { name: /^sign in$/i }));

    expect(jest.mocked(global.fetch)).not.toHaveBeenCalled();
    expect(screen.getByText("Password must be at least 8 characters.")).toBeInTheDocument();
  });

  it("submits the selected role to the authentication API", async () => {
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

    renderForm();

    await user.click(screen.getByRole("radio", { name: /administrator/i }));
    await user.type(screen.getByLabelText(/work email/i), "admin@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "password12");
    await user.click(screen.getByRole("button", { name: /^sign in$/i }));

    expect(jest.mocked(global.fetch)).toHaveBeenCalledTimes(1);
    expect(JSON.parse(String(jest.mocked(global.fetch).mock.calls[0]?.[1]?.body))).toEqual(
      expect.objectContaining({ role: "administrator" }),
    );
  });
});
