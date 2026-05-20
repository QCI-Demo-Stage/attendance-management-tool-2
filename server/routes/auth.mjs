import express from 'express'
import rateLimit from 'express-rate-limit'
import { randomUUID } from 'node:crypto'
import { hashPassword, verifyPassword } from '../lib/passwords.mjs'
import { purgeExpiredRevocations } from '../lib/db.mjs'
import { signAccessToken, verifyAccessToken } from '../lib/jwt.mjs'
import {
  formatZodError,
  loginBodySchema,
  validatePasswordPolicy,
} from '../lib/validation.mjs'

/**
 * @typedef {import('better-sqlite3').Database} Database
 */

/**
 * @param {{ db: Database, jwtSecret: string, jwtExpiresIn?: string }} deps
 */
export function createAuthRouter(deps) {
  const { db, jwtSecret, jwtExpiresIn = '15m' } = deps

  const findUser = db.prepare(
    `SELECT id, email, password_hash, role, display_name AS displayName
     FROM users WHERE email = ? COLLATE NOCASE`,
  )

  const insertRevoked = db.prepare(
    'INSERT OR IGNORE INTO revoked_tokens (jti, expires_at) VALUES (?, ?)',
  )

  const isRevoked = db.prepare(
    'SELECT 1 AS ok FROM revoked_tokens WHERE jti = ? LIMIT 1',
  )

  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many login attempts. Try again later.' },
  })

  const router = express.Router()

  function readBearer(req) {
    const h = req.headers.authorization
    if (!h || typeof h !== 'string') return null
    const m = /^Bearer\s+(.+)$/i.exec(h.trim())
    return m ? m[1].trim() : null
  }

  router.post('/login', loginLimiter, (req, res) => {
    purgeExpiredRevocations(db)
    const parsed = loginBodySchema.safeParse(req.body)
    if (!parsed.success) {
      const err = formatZodError(parsed.error)
      return res.status(400).json(err)
    }
    const { email, password, role } = parsed.data
    const policyErr = validatePasswordPolicy(password)
    if (policyErr) {
      return res.status(400).json({
        message: policyErr,
        errors: [{ path: 'password', message: policyErr }],
      })
    }

    const user = findUser.get(email)
    if (!user || !verifyPassword(password, user.password_hash)) {
      return res.status(401).json({ message: 'Invalid credentials.' })
    }
    if (user.role !== role) {
      return res.status(401).json({ message: 'Invalid credentials.' })
    }

    const { token } = signAccessToken({
      secret: jwtSecret,
      userId: user.id,
      email: user.email,
      role: /** @type {'employee'|'administrator'} */ (user.role),
      displayName: user.displayName ?? undefined,
      expiresIn: jwtExpiresIn,
    })

    return res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        ...(user.displayName ? { displayName: user.displayName } : {}),
      },
    })
  })

  router.post('/logout', (req, res) => {
    purgeExpiredRevocations(db)
    const token = readBearer(req)
    if (!token) {
      return res.status(401).json({ message: 'Missing or invalid Authorization header.' })
    }
    let payload
    try {
      payload = verifyAccessToken(token, jwtSecret)
    } catch {
      return res.status(401).json({ message: 'Invalid or expired token.' })
    }
    if (
      typeof payload !== 'object' ||
      !payload ||
      typeof payload.jti !== 'string' ||
      typeof payload.exp !== 'number'
    ) {
      return res.status(401).json({ message: 'Invalid token payload.' })
    }
    const revoked = isRevoked.get(payload.jti)
    if (revoked) {
      return res.status(401).json({ message: 'Token has been revoked.' })
    }
    insertRevoked.run(payload.jti, payload.exp)
    return res.status(204).send()
  })

  router.get('/session', (req, res) => {
    purgeExpiredRevocations(db)
    const token = readBearer(req)
    if (!token) {
      return res.status(401).json({ message: 'Missing or invalid Authorization header.' })
    }
    let payload
    try {
      payload = verifyAccessToken(token, jwtSecret)
    } catch {
      return res.status(401).json({ message: 'Invalid or expired token.' })
    }
    if (
      typeof payload !== 'object' ||
      !payload ||
      typeof payload.sub !== 'string' ||
      typeof payload.email !== 'string' ||
      typeof payload.role !== 'string'
    ) {
      return res.status(401).json({ message: 'Invalid token payload.' })
    }
    if (typeof payload.jti === 'string') {
      const revoked = isRevoked.get(payload.jti)
      if (revoked) {
        return res.status(401).json({ message: 'Token has been revoked.' })
      }
    }
    return res.json({
      user: {
        id: payload.sub,
        email: payload.email,
        role: payload.role,
        ...(typeof payload.displayName === 'string' && payload.displayName
          ? { displayName: payload.displayName }
          : {}),
      },
    })
  })

  return router
}

/**
 * Inserts demo users when the database is empty and env vars are set.
 * @param {Database} db
 */
export function seedUsersFromEnv(db) {
  const count = /** @type {{ c: number }} */ (db.prepare('SELECT COUNT(*) AS c FROM users').get()).c
  if (count > 0) return

  const seeds = [
    {
      email: process.env.SEED_EMPLOYEE_EMAIL,
      password: process.env.SEED_EMPLOYEE_PASSWORD,
      role: 'employee',
      displayName: process.env.SEED_EMPLOYEE_DISPLAY_NAME ?? 'Demo Employee',
    },
    {
      email: process.env.SEED_ADMIN_EMAIL,
      password: process.env.SEED_ADMIN_PASSWORD,
      role: 'administrator',
      displayName: process.env.SEED_ADMIN_DISPLAY_NAME ?? 'Demo Administrator',
    },
  ]

  const insert = db.prepare(
    `INSERT INTO users (id, email, password_hash, role, display_name)
     VALUES (@id, @email, @password_hash, @role, @display_name)`,
  )

  for (const row of seeds) {
    if (!row.email || !row.password) continue
    const policyErr = validatePasswordPolicy(row.password)
    if (policyErr) {
      console.warn(`[auth] Skipping seed for ${row.email}: ${policyErr}`)
      continue
    }
    insert.run({
      id: randomUUID(),
      email: row.email.trim().toLowerCase(),
      password_hash: hashPassword(row.password),
      role: row.role,
      display_name: row.displayName,
    })
  }
}
