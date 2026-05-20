/**
 * @jest-environment node
 */

import { readViteString } from "@/config/viteImportMetaEnv";
import { resolveBaseUrl } from "@/config/runtimeEnv";
import { loginRequest, logoutRequest } from "@/api/authClient";

describe("authClient", () => {
  beforeAll(() => {
    process.env.VITE_API_BASE_URL = "http://example.test";
  });

  it("exposes a stable API base URL in tests", () => {
    expect(readViteString("VITE_API_BASE_URL")).toBe("http://example.test");
    expect(resolveBaseUrl()).toBe("http://example.test");
  });

  it("parses a successful login response", async () => {
    const fetchImpl = (async () =>
      new Response(
        JSON.stringify({
          token: "abc",
          user: {
            id: "1",
            email: "a@example.com",
            role: "employee",
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      )) as typeof fetch;

    await expect(
      loginRequest(
        {
          email: "a@example.com",
          password: "password1",
          role: "employee",
        },
        { fetchImpl },
      ),
    ).resolves.toEqual({
      token: "abc",
      user: { id: "1", email: "a@example.com", role: "employee" },
    });
  });

  it("maps HTTP failures to AuthApiError", async () => {
    const fetchImpl = jest.fn(async () => {
      return new Response(JSON.stringify({ message: "Nope" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }) as unknown as typeof fetch;

    await expect(
      loginRequest(
        {
          email: "a@example.com",
          password: "password1",
          role: "employee",
        },
        { fetchImpl },
      ),
    ).rejects.toMatchObject({ status: 401, reason: "invalid_credentials" });

    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it("does not throw on logout network calls", async () => {
    const fetchImpl = jest.fn(async () => {
      throw new Error("offline");
    }) as unknown as typeof fetch;

    await expect(logoutRequest("token", { fetchImpl })).resolves.toBeUndefined();
  });
});
