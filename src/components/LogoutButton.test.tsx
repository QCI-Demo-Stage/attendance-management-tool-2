import { render, screen, waitFor, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { LogoutButton } from './LogoutButton'
import { AuthProvider } from '../context/AuthProvider'
import * as authApi from '../services/authApi'

vi.mock('../services/authApi')

function renderLogout(initialEntries: string[]) {
  sessionStorage.setItem(
    'amt2_auth_session',
    JSON.stringify({
      token: 't1',
      user: {
        id: '1',
        email: 'user@example.com',
        role: 'employee',
        displayName: 'Test User',
      },
    }),
  )

  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <AuthProvider>
        <Routes>
          <Route
            path="/"
            element={
              <div>
                <LogoutButton />
                <div data-testid="home">Home</div>
              </div>
            }
          />
          <Route path="/login" element={<div data-testid="login">Login</div>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )
}

describe('LogoutButton', () => {
  afterEach(() => {
    cleanup()
  })
  beforeEach(() => {
    vi.resetAllMocks()
    sessionStorage.clear()
    vi.mocked(authApi.logoutApi).mockResolvedValue(undefined)
  })

  it('calls the logout API, clears the session, and returns to the login screen', async () => {
    const user = userEvent.setup()
    renderLogout(['/'])

    await user.click(screen.getByRole('button', { name: /^sign out$/i }))

    await waitFor(() => {
      expect(authApi.logoutApi).toHaveBeenCalledWith('t1')
    })

    expect(await screen.findByTestId('login')).toBeInTheDocument()
    expect(sessionStorage.getItem('amt2_auth_session')).toBeNull()
  })
})
