import { validateLoginForm } from "@/utils/loginValidation";

describe("validateLoginForm", () => {
  it("flags missing email and password", () => {
    const errors = validateLoginForm({
      email: "",
      password: "",
      role: "employee",
    });
    expect(errors.email).toBeTruthy();
    expect(errors.password).toBeTruthy();
  });

  it("flags invalid email format", () => {
    const errors = validateLoginForm({
      email: "not-an-email",
      password: "12345678",
      role: "employee",
    });
    expect(errors.email).toMatch(/valid email/i);
    expect(errors.password).toBeUndefined();
  });

  it("requires minimum password length", () => {
    const errors = validateLoginForm({
      email: "user@example.com",
      password: "short",
      role: "administrator",
    });
    expect(errors.password).toMatch(/8 characters/i);
  });

  it("returns no errors for a valid payload", () => {
    const errors = validateLoginForm({
      email: "user@example.com",
      password: "password1",
      role: "administrator",
    });
    expect(Object.keys(errors)).toHaveLength(0);
  });
});
