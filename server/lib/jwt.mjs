import jwt from 'jsonwebtoken'
import { randomUUID } from 'node:crypto'

/**
 * @param {object} opts
 * @param {string} opts.secret
 * @param {string} opts.userId
 * @param {string} opts.email
 * @param {'employee'|'administrator'} opts.role
 * @param {string} [opts.displayName]
 * @param {string} [opts.jti]
 * @param {string} [opts.expiresIn]
 */
export function signAccessToken(opts) {
  const jti = opts.jti ?? randomUUID()
  const payload = {
    sub: opts.userId,
    email: opts.email,
    role: opts.role,
    jti,
    ...(opts.displayName ? { displayName: opts.displayName } : {}),
  }
  const token = jwt.sign(payload, opts.secret, {
    algorithm: 'HS256',
    expiresIn: opts.expiresIn ?? '15m',
  })
  return { token, jti }
}

/**
 * @param {string} token
 * @param {string} secret
 */
export function verifyAccessToken(token, secret) {
  return jwt.verify(token, secret, { algorithms: ['HS256'] })
}
