describe('Login and logout flows', () => {
  beforeEach(() => {
    cy.visit('/login')
    cy.injectAxe()
  })

  it('meets basic accessibility checks on the login screen', () => {
    cy.checkA11y(undefined, {
      runOnly: ['wcag2a', 'wcag2aa'],
    })
  })

  it('logs in as an employee and signs out', () => {
    cy.intercept('POST', '**/api/auth/login', {
      statusCode: 200,
      body: {
        token: 'cypress-token',
        user: {
          id: '1',
          email: 'employee@example.com',
          role: 'employee',
        },
      },
    }).as('login')

    cy.intercept('POST', '**/api/auth/logout', {
      statusCode: 204,
      body: '',
    }).as('logout')

    cy.get('input[name="email"]').type('employee@example.com')
    cy.get('input[name="password"]').type('password123')
    cy.contains('button', 'Sign in').click()
    cy.wait('@login')

    cy.url().should('eq', `${Cypress.config('baseUrl')}/`)
    cy.contains('Employee workspace').should('be.visible')
    cy.checkA11y(undefined, { runOnly: ['wcag2a', 'wcag2aa'] })

    cy.contains('button', 'Sign out').click()
    cy.wait('@logout')
    cy.url().should('include', '/login')
  })

  it('logs in as an administrator', () => {
    cy.intercept('POST', '**/api/auth/login', {
      statusCode: 200,
      body: {
        token: 'admin-token',
        user: {
          id: '2',
          email: 'admin@example.com',
          role: 'administrator',
        },
      },
    }).as('login')

    cy.contains('label', 'Administrator').click()
    cy.get('input[name="email"]').type('admin@example.com')
    cy.get('input[name="password"]').type('password123')
    cy.contains('button', 'Sign in').click()
    cy.wait('@login')

    cy.contains('Administrator workspace').should('be.visible')
    cy.contains(/administrative privileges/i).should('be.visible')
  })

  it('surfaces server validation errors', () => {
    cy.intercept('POST', '**/api/auth/login', {
      statusCode: 401,
      body: { message: 'Unknown user' },
    }).as('login')

    cy.get('input[name="email"]').type('no@user.com')
    cy.get('input[name="password"]').type('password123')
    cy.contains('button', 'Sign in').click()
    cy.wait('@login')

    cy.get('[role="alert"]').should('contain', 'Unknown user')
  })
})
