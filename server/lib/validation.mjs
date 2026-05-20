import { z } from 'zod'

const EMAIL_MAX = 254
const PASSWORD_MAX = 128

const roleSchema = z.enum(['employee', 'administrator'])

export const loginBodySchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email is required.')
    .max(EMAIL_MAX, 'Email is too long.')
    .email('Invalid email format.'),
  password: z
    .string()
    .min(1, 'Password is required.')
    .max(PASSWORD_MAX, 'Password is too long.'),
  role: roleSchema,
})

/** Password rules aligned with docs/AUTH_API.md */
export function validatePasswordPolicy(password) {
  if (password.length < 8) {
    return 'Password must be at least 8 characters.'
  }
  if (password.length > PASSWORD_MAX) {
    return 'Password is too long.'
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must include at least one uppercase letter.'
  }
  if (!/[a-z]/.test(password)) {
    return 'Password must include at least one lowercase letter.'
  }
  if (!/[0-9]/.test(password)) {
    return 'Password must include at least one digit.'
  }
  if (password !== password.trim()) {
    return 'Password must not have leading or trailing spaces.'
  }
  return null
}

/**
 * @param {unknown} err
 * @returns {{ message: string, errors?: Array<{ path: string, message: string }> }}
 */
export function formatZodError(err) {
  if (err instanceof z.ZodError) {
    const errors = err.issues.map((i) => ({
      path: i.path.join('.') || 'body',
      message: i.message,
    }))
    return { message: 'Validation failed.', errors }
  }
  return { message: 'Validation failed.' }
}
