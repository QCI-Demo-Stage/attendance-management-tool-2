import { login, logout } from "./authClient";
import { AuthApiError } from "../types/auth";

describe("authClient", () => {
  beforeEach(() => {
    jest.mocked(global.fetch).mockReset();
  });

  it("posts JSON to the login endpoint and parses a successful response", async () => {
    jest.mocked(global.fetch).mockResolvedValue(
      new Response(
        JSON.stringify({
          accessToken: "token-1",
          user: { id: "u1", email: "user@example.com", role: "employee" },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    const res = await login({
      email: "user@example.com",
      password: "password12",
      role: "employee",
    });

    expect(res).toEqual({
      accessToken: "token-1",
      user: { id: "u1", email: "user@example.com", role: "employee" },
    });

    expect(jest.mocked(global.fetch)).toHaveBeenCalledTimes(1);
    expect(jest.mocked(global.fetch).mock.calls[0]?.[0]).toBe("/api/auth/login");
    expect(jest.mocked(global.fetch).mock.calls[0]?.[1]).toEqual(
      expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "user@example.com",
          password: "password12",
          role: "employee",
        }),
      }),
    );
  });

  it("throws an AuthApiError when the API returns a structured error message", async () => {
    jest.mocked(global.fetch).mockResolvedValue(
      new Response(JSON.stringify({ message: "Invalid credentials." }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      }),
    );

    const err = await login({
      email: "user@example.com",
      password: "password12",
      role: "administrator",
    }).catch((e) => e);

    expect(err).toBeInstanceOf(AuthApiError);
    expect((err as AuthApiError).message).toBe("Invalid credentials.");
  });

  it("sends a bearer token to the logout endpoint", async () => {
    jest.mocked(global.fetch).mockResolvedValue(new Response("", { status: 204 }));

    await logout("signed-token");

    expect(jest.mocked(global.fetch)).toHaveBeenCalledWith(
      "/api/auth/logout",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          Authorization: "Bearer signed-token",
        }),
      }),
    );
  });
});
