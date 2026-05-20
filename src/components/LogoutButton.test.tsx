import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import * as authApi from '../api/auth'
import { AuthProvider } from '../context/AuthContext'
import { LogoutButton } from './LogoutButton'

describe('LogoutButton', () => {
  afterEach(() => {
    sessionStorage.clear()
    vi.restoreAllMocks()
  })

  it('calls logout API and clears session', async () => {
    const user = userEvent.setup()
    const logoutSpy = vi.spyOn(authApi, 'logout').mockResolvedValue(undefined)
    vi.spyOn(authApi, 'getSession').mockResolvedValue({
      user: { id: '1', email: 'e@e.com', role: 'employee' },
    })

    sessionStorage.setItem(
      'amt2_auth_session',
      JSON.stringify({
        token: 'tok',
        user: { id: '1', email: 'e@e.com', role: 'employee' },
      }),
    )

    render(
      <MemoryRouter>
        <AuthProvider>
          <LogoutButton />
        </AuthProvider>
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('button', { name: /sign out/i }))
    await waitFor(() => expect(logoutSpy).toHaveBeenCalledWith('tok'))
    expect(sessionStorage.getItem('amt2_auth_session')).toBeNull()
  })
})
