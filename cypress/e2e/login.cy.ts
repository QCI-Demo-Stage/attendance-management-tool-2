describe("Accessible login and logout", () => {
  it("blocks empty submission and exposes an error summary", () => {
    cy.visit("/login");
    cy.injectAxe();
    cy.checkA11y(undefined, {
      includedImpacts: ["critical", "serious"],
    });

    cy.findByRole("button", { name: /sign in/i }).click();
    cy.findByRole("alert").within(() => {
      cy.findByRole("link", { name: /email is required/i }).should("exist");
    });
  });

  it("signs in as an employee and signs out", () => {
    cy.intercept("POST", "**/api/auth/login", {
      statusCode: 200,
      body: {
        token: "test-token",
        user: {
          id: "e1",
          email: "employee@example.com",
          role: "employee",
        },
      },
    }).as("login");

    cy.intercept("POST", "**/api/auth/logout", { statusCode: 204, body: "" }).as(
      "logout",
    );

    cy.visit("/login");
    cy.injectAxe();

    cy.findByLabelText(/work email/i).type("employee@example.com");
    cy.findByLabelText(/^password$/i).type("password1");
    cy.findByRole("button", { name: /sign in/i }).click();

    cy.wait("@login");
    cy.findByRole("status", { name: /employee portal session/i }).should(
      "exist",
    );
    cy.findByRole("button", { name: /sign out/i }).click();
    cy.wait("@logout");
    cy.url().should("include", "/login");
  });

  it("routes administrators to the administrator experience", () => {
    cy.intercept("POST", "**/api/auth/login", {
      statusCode: 200,
      body: {
        token: "admin-token",
        user: {
          id: "a1",
          email: "admin@example.com",
          role: "administrator",
        },
      },
    }).as("login");

    cy.visit("/login");
    cy.findByRole("radio", { name: /administrator/i }).click();
    cy.findByLabelText(/work email/i).type("admin@example.com");
    cy.findByLabelText(/^password$/i).type("password1");
    cy.findByRole("button", { name: /sign in/i }).click();

    cy.wait("@login");
    cy.findByRole("status", { name: /administrator portal session/i }).should(
      "exist",
    );
    cy.findByRole("heading", { name: /administration workspace/i }).should(
      "exist",
    );
  });

  it("shows server-provided sign-in errors", () => {
    cy.intercept("POST", "**/api/auth/login", {
      statusCode: 401,
      body: { message: "Invalid credentials." },
    }).as("login");

    cy.visit("/login");
    cy.findByLabelText(/work email/i).type("employee@example.com");
    cy.findByLabelText(/^password$/i).type("password1");
    cy.findByRole("button", { name: /sign in/i }).click();

    cy.wait("@login");
    cy.findByText(/invalid credentials/i).should("be.visible");
  });
});
