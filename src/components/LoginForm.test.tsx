import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import * as authApi from '../api/auth'
import { AuthProvider } from '../context/AuthContext'
import { HomePage } from '../pages/HomePage'
import { LoginPage } from '../pages/LoginPage'

function renderApp(initialPath = '/login') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<HomePage />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )
}

describe('LoginPage and login flow', () => {
  afterEach(() => {
    sessionStorage.clear()
    vi.restoreAllMocks()
  })

  it('shows client-side validation errors', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.click(screen.getByRole('button', { name: /^sign in$/i }))
    expect(await screen.findByText(/email is required/i)).toBeInTheDocument()
    expect(screen.getByText(/password is required/i)).toBeInTheDocument()
  })

  it('submits employee login and reaches home', async () => {
    const user = userEvent.setup()
    vi.spyOn(authApi, 'login').mockResolvedValue({
      token: 'abc',
      user: {
        id: 'u1',
        email: 'employee@example.com',
        role: 'employee',
      },
    })

    renderApp()

    await user.type(
      screen.getByRole('textbox', { name: /email/i }),
      'employee@example.com',
    )
    await user.type(screen.getByLabelText(/^password/i), 'password12')
    await user.click(screen.getByRole('button', { name: /^sign in$/i }))

    await waitFor(() => {
      expect(authApi.login).toHaveBeenCalledWith({
        email: 'employee@example.com',
        password: 'password12',
        role: 'employee',
      })
    })

    expect(
      await screen.findByRole('heading', { name: /employee workspace/i }),
    ).toBeInTheDocument()
  })

  it('submits administrator login with selected role', async () => {
    const user = userEvent.setup()
    vi.spyOn(authApi, 'login').mockResolvedValue({
      token: 'abc',
      user: {
        id: 'a1',
        email: 'admin@example.com',
        role: 'administrator',
      },
    })

    renderApp()

    await user.click(screen.getByRole('radio', { name: /administrator/i }))
    await user.type(screen.getByRole('textbox', { name: /email/i }), 'admin@example.com')
    await user.type(screen.getByLabelText(/^password/i), 'password12')
    await user.click(screen.getByRole('button', { name: /^sign in$/i }))

    await waitFor(() => {
      expect(authApi.login).toHaveBeenCalledWith(
        expect.objectContaining({ role: 'administrator' }),
      )
    })

    expect(
      await screen.findByRole('heading', { name: /administrator workspace/i }),
    ).toBeInTheDocument()
  })

  it('shows API error message in live region', async () => {
    const user = userEvent.setup()
    vi.spyOn(authApi, 'login').mockRejectedValue(new Error('Invalid credentials'))

    renderApp()

    await user.type(screen.getByRole('textbox', { name: /email/i }), 'x@y.com')
    await user.type(screen.getByLabelText(/^password/i), 'password12')
    await user.click(screen.getByRole('button', { name: /^sign in$/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid credentials')
  })
})
