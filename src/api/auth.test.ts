import { afterEach, describe, expect, it, vi } from 'vitest'
import { parseErrorBody } from './auth'

describe('parseErrorBody', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('reads message from JSON body', async () => {
    const res = new Response(JSON.stringify({ message: 'Invalid credentials' }), {
      status: 401,
    })
    await expect(parseErrorBody(res)).resolves.toBe('Invalid credentials')
  })

  it('falls back to raw text when JSON has no message', async () => {
    const res = new Response('plain', { status: 500 })
    await expect(parseErrorBody(res)).resolves.toBe('plain')
  })

  it('uses status text when body empty', async () => {
    const res = new Response('', { status: 400, statusText: 'Bad Request' })
    await expect(parseErrorBody(res)).resolves.toBe('Bad Request')
  })
})
