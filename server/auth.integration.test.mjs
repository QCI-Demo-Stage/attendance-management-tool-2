// @vitest-environment node
import { randomUUID } from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import request from 'supertest'
import { createApp } from './app.mjs'
import { hashPassword } from './lib/passwords.mjs'

const JWT_SECRET = 'integration-test-jwt-secret'

describe('authentication API', () => {
  let app
  /** @type {import('better-sqlite3').Database} */
  let db

  beforeAll(() => {
    ;({ app, db } = createApp({
      jwtSecret: JWT_SECRET,
      databasePath: ':memory:',
      skipSeed: true,
      jwtExpiresIn: '1h',
    }))

    const insert = db.prepare(
      `INSERT INTO users (id, email, password_hash, role, display_name)
       VALUES (@id, @email, @password_hash, @role, @display_name)`,
    )
    insert.run({
      id: randomUUID(),
      email: 'employee@example.com',
      password_hash: hashPassword('Employee1a!'),
      role: 'employee',
      display_name: 'QA Employee',
    })
    insert.run({
      id: randomUUID(),
      email: 'admin@example.com',
      password_hash: hashPassword('Admin1a!'),
      role: 'administrator',
      display_name: 'QA Admin',
    })
  })

  afterAll(() => {
    db.close()
  })

  it('rejects weak passwords with structured errors', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'employee@example.com',
        password: 'short',
        role: 'employee',
      })
    expect(res.status).toBe(400)
    expect(res.body.message).toMatch(/at least 8/)
  })

  it('returns generic 401 for unknown users', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'missing@example.com',
        password: 'Employee1a!',
        role: 'employee',
      })
    expect(res.status).toBe(401)
    expect(res.body.message).toBe('Invalid credentials.')
  })

  it('returns generic 401 when role does not match stored account', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'employee@example.com',
        password: 'Employee1a!',
        role: 'administrator',
      })
    expect(res.status).toBe(401)
    expect(res.body.message).toBe('Invalid credentials.')
  })

  it('logs in and exposes a JWT session', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'employee@example.com',
        password: 'Employee1a!',
        role: 'employee',
      })
    expect(res.status).toBe(200)
    expect(res.body.token.split('.')).toHaveLength(3)
    expect(res.body.user).toMatchObject({
      email: 'employee@example.com',
      role: 'employee',
    })

    const session = await request(app)
      .get('/api/auth/session')
      .set('Authorization', `Bearer ${res.body.token}`)
    expect(session.status).toBe(200)
    expect(session.body.user.email).toBe('employee@example.com')
  })

  it('rejects SQL injection shaped emails during validation', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: "employee@example.com' OR 1=1--",
        password: 'Employee1a!',
        role: 'employee',
      })
    expect(res.status).toBe(400)
    expect(res.body.message).toBe('Validation failed.')
  })

  it('revokes tokens on logout', async () => {
    const login = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'admin@example.com',
        password: 'Admin1a!',
        role: 'administrator',
      })
    expect(login.status).toBe(200)
    const token = login.body.token

    const logout = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${token}`)
    expect(logout.status).toBe(204)

    const session = await request(app)
      .get('/api/auth/session')
      .set('Authorization', `Bearer ${token}`)
    expect(session.status).toBe(401)
  })
})
