describe('Authentication UI', () => {
  beforeEach(() => {
    cy.visit('/login')
  })

  it('meets basic accessibility expectations on the login screen', () => {
    cy.injectAxe()
    cy.checkA11y()
  })

  it('completes employee login and signs the user out', () => {
    cy.intercept('POST', '**/auth/login', {
      statusCode: 200,
      body: {
        token: 'mock-token',
        user: {
          id: '1',
          email: 'employee@example.com',
          role: 'employee',
          displayName: 'Casey Lee',
        },
      },
    }).as('loginRequest')

    cy.intercept('POST', '**/auth/logout', { statusCode: 204 }).as('logoutRequest')

    cy.findByLabelText(/work email/i).type('employee@example.com')
    cy.findByLabelText(/^password$/i).type('password12')
    cy.findByRole('button', { name: /^sign in$/i }).click()

    cy.wait('@loginRequest')
    cy.findByRole('heading', { name: /your workspace/i }).should('exist')
    cy.findByText(/employee portal/i).should('be.visible')

    cy.injectAxe()
    cy.checkA11y()

    cy.findByRole('button', { name: /^sign out$/i }).click()
    cy.wait('@logoutRequest')
    cy.findByRole('heading', { name: /secure sign-in/i }).should('exist')
  })

  it('reflects administrator role selection after a successful login', () => {
    cy.intercept('POST', '**/auth/login', {
      statusCode: 200,
      body: {
        token: 'mock-admin-token',
        user: {
          id: '2',
          email: 'admin@example.com',
          role: 'administrator',
          displayName: 'Pat Admin',
        },
      },
    }).as('adminLogin')

    cy.get('.role-card--admin').click()
    cy.findByLabelText(/work email/i).type('admin@example.com')
    cy.findByLabelText(/^password$/i).type('password12')
    cy.findByRole('button', { name: /^sign in$/i }).click()

    cy.wait('@adminLogin')
    cy.findByText(/administrator portal/i).should('be.visible')
    cy.findByRole('heading', { name: /administration home/i }).should('exist')
  })

  it('surfaces server validation errors for failed sign-in attempts', () => {
    cy.intercept('POST', '**/auth/login', {
      statusCode: 401,
      body: { message: 'Invalid email or password' },
    }).as('failedLogin')

    cy.findByLabelText(/work email/i).type('employee@example.com')
    cy.findByLabelText(/^password$/i).type('password12')
    cy.findByRole('button', { name: /^sign in$/i }).click()

    cy.wait('@failedLogin')
    cy.findByRole('status').should('contain.text', 'Invalid email or password')
  })
})
