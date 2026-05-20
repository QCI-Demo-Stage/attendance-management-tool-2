/// <reference types="cypress" />
import "cypress-axe";

describe("Authentication UI", () => {
  beforeEach(() => {
    sessionStorage.clear();
    cy.intercept("POST", "**/api/auth/login", (req) => {
      const raw = req.body as string | Record<string, unknown>;
      const body = typeof raw === "string" ? (JSON.parse(raw) as { portal?: string }) : raw;
      const role = body.portal === "administrator" ? "administrator" : "employee";
      req.reply({
        statusCode: 200,
        body: {
          token: "e2e-token",
          user: { id: "99", email: "e2e@example.com", role },
        },
      });
    }).as("login");
    cy.intercept("POST", "**/api/auth/logout", { statusCode: 204 }).as("logout");
  });

  it("shows validation messages and has no serious axe violations on login", () => {
    cy.visit("/login");
    cy.injectAxe();
    cy.checkA11y(undefined, {
      rules: {
        "color-contrast": { enabled: false },
      },
    });

    cy.findByRole("button", { name: /sign in/i }).click();
    cy.findByText("Email is required.").should("be.visible");
    cy.findByText("Password is required.").should("be.visible");
  });

  it("logs in as administrator and signs out", () => {
    cy.visit("/login");
    cy.injectAxe();

    cy.findByRole("radio", { name: /administrator/i }).click();
    cy.findByLabelText(/work email/i).type("admin@example.com");
    cy.findByLabelText(/^password/i).type("longpassword");
    cy.findByRole("button", { name: /sign in as administrator/i }).click();

    cy.wait("@login").then((i) => {
      const raw = i.request.body as string | Record<string, unknown>;
      const s = typeof raw === "string" ? raw : JSON.stringify(raw);
      expect(s).to.contain("administrator");
    });
    cy.url().should("include", "/app");
    cy.findByText("Administrator portal").should("be.visible");

    cy.checkA11y(undefined, {
      rules: {
        "color-contrast": { enabled: false },
      },
    });

    cy.findByRole("button", { name: /sign out/i }).click();
    cy.wait("@logout");
    cy.url().should("include", "/login");
  });

  it("surfaces API error message", () => {
    cy.intercept("POST", "**/api/auth/login", {
      statusCode: 401,
      body: { message: "Invalid credentials" },
    }).as("loginFail");

    cy.visit("/login");
    cy.findByLabelText(/work email/i).type("x@y.com");
    cy.findByLabelText(/^password/i).type("password12");
    cy.findByRole("button", { name: /sign in/i }).click();
    cy.wait("@loginFail");
    cy.findByRole("alert").should("contain", "Invalid credentials");
  });
});
