import type { ReactElement } from 'react'
import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { LoginForm } from './LoginForm'
import { AuthProvider } from '../context/AuthProvider'
import * as authApi from '../services/authApi'

vi.mock('../services/authApi')

function renderWithRouter(ui: ReactElement, initialPath = '/login') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={ui} />
          <Route path="/" element={<div data-testid="dashboard-home">Dashboard</div>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )
}

function getSubmitControl() {
  const forms = screen.getAllByRole('form', { name: /secure sign-in form/i })
  const form = forms[forms.length - 1]
  if (!form) {
    throw new Error('Expected a sign-in form in the document')
  }
  return within(form).getByRole('button', { name: /^sign in$/i })
}

describe('LoginForm', () => {
  afterEach(() => {
    cleanup()
  })
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('has no serious accessibility violations on first render', async () => {
    const { container } = renderWithRouter(<LoginForm />)
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })

  it('shows validation errors when fields are empty', async () => {
    const user = userEvent.setup()
    renderWithRouter(<LoginForm />)

    await user.click(getSubmitControl())

    expect(await screen.findByText(/email is required/i)).toBeInTheDocument()
    expect(screen.getByText(/password is required/i)).toBeInTheDocument()
  })

  it('rejects invalid email format', async () => {
    const user = userEvent.setup()
    renderWithRouter(<LoginForm />)

    await user.type(screen.getByLabelText(/work email/i), 'not-an-email')
    await user.type(screen.getByLabelText(/^password$/i), 'password12')
    await user.click(getSubmitControl())

    expect(await screen.findByText(/enter a valid email address/i)).toBeInTheDocument()
  })

  it('submits employee login and navigates to the dashboard on success', async () => {
    vi.mocked(authApi.loginApi).mockResolvedValueOnce({
      token: 'token-1',
      user: {
        id: 'u1',
        email: 'alex@example.com',
        role: 'employee',
        displayName: 'Alex Example',
      },
    })

    const user = userEvent.setup()
    renderWithRouter(<LoginForm />)

    await user.type(screen.getByLabelText(/work email/i), 'alex@example.com')
    await user.type(screen.getByLabelText(/^password$/i), 'password12')
    await user.click(getSubmitControl())

    await waitFor(() => {
      expect(authApi.loginApi).toHaveBeenCalledWith({
        email: 'alex@example.com',
        password: 'password12',
        role: 'employee',
      })
    })

    expect(await screen.findByTestId('dashboard-home')).toBeInTheDocument()
  })

  it('submits administrator login with the selected role', async () => {
    vi.mocked(authApi.loginApi).mockResolvedValueOnce({
      token: 'token-2',
      user: {
        id: 'a1',
        email: 'admin@example.com',
        role: 'administrator',
        displayName: 'Admin Example',
      },
    })

    const user = userEvent.setup()
    renderWithRouter(<LoginForm />)

    await user.click(screen.getByRole('radio', { name: /administrator/i }))
    await user.type(screen.getByLabelText(/work email/i), 'admin@example.com')
    await user.type(screen.getByLabelText(/^password$/i), 'password12')
    await user.click(getSubmitControl())

    await waitFor(() => {
      expect(authApi.loginApi).toHaveBeenCalledWith(
        expect.objectContaining({ role: 'administrator' }),
      )
    })
  })

  it('surfaces API error messages in a polite live region', async () => {
    vi.mocked(authApi.loginApi).mockRejectedValueOnce(new Error('Invalid credentials'))

    const user = userEvent.setup()
    renderWithRouter(<LoginForm />)

    await user.type(screen.getByLabelText(/work email/i), 'alex@example.com')
    await user.type(screen.getByLabelText(/^password$/i), 'password12')
    await user.click(getSubmitControl())

    expect(await screen.findByRole('status')).toHaveTextContent(/invalid credentials/i)
  })
})
