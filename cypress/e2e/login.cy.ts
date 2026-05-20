import "cypress-axe";

describe("Accessible login and logout", () => {
  beforeEach(() => {
    cy.visit("/login");
    cy.injectAxe();
  });

  it("does not report critical axe violations on the login screen", () => {
    cy.checkA11y(undefined, {
      includedImpacts: ["critical", "serious"],
    });
  });

  it("shows client-side validation errors for empty fields", () => {
    cy.contains("button", /^sign in$/i).click();
    cy.contains("Enter your work email address.");
    cy.checkA11y(undefined, { includedImpacts: ["critical", "serious"] });
  });

  it("signs in as an employee and can sign out", () => {
    cy.intercept("POST", "**/api/auth/login", {
      statusCode: 200,
      body: {
        accessToken: "test-access-token",
        user: { id: "u1", email: "employee@example.com", role: "employee" },
      },
    }).as("login");

    cy.intercept("POST", "**/api/auth/logout", { statusCode: 204, body: "" }).as("logout");

    cy.get('input[type="radio"][value="employee"]').check();
    cy.get('input[name="email"]').type("employee@example.com");
    cy.get('input[name="password"]').type("password12");
    cy.contains("button", /^sign in$/i).click();

    cy.wait("@login").its("request.body").should("deep.include", {
      email: "employee@example.com",
      role: "employee",
    });

    cy.url().should("include", "/employee");
    cy.contains("Employee workspace").should("exist");
    cy.injectAxe();
    cy.checkA11y(undefined, { includedImpacts: ["critical", "serious"] });

    cy.contains("button", /sign out/i).click();
    cy.wait("@logout");
    cy.url().should("include", "/login");
  });

  it("signs in as an administrator and surfaces API errors", () => {
    cy.intercept("POST", "**/api/auth/login", {
      statusCode: 401,
      body: { message: "Invalid credentials." },
    }).as("loginFail");

    cy.get('input[type="radio"][value="administrator"]').check();
    cy.get('input[name="email"]').type("admin@example.com");
    cy.get('input[name="password"]').type("password12");
    cy.contains("button", /^sign in$/i).click();
    cy.wait("@loginFail");
    cy.get('[role="alert"]').should("contain.text", "Invalid credentials.");
  });
});
