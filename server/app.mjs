import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { openDatabase } from './lib/db.mjs'
import { createAuthRouter, seedUsersFromEnv } from './routes/auth.mjs'

/**
 * @param {object} [options]
 * @param {string} [options.databasePath]
 * @param {string} [options.jwtSecret]
 * @param {string} [options.jwtExpiresIn]
 * @param {boolean} [options.skipSeed]
 */
export function createApp(options = {}) {
  const configuredPath =
    options.databasePath ?? process.env.DATABASE_PATH ?? './data/auth.sqlite'
  const databasePath =
    configuredPath === ':memory:'
      ? ':memory:'
      : resolve(process.cwd(), configuredPath)
  if (databasePath !== ':memory:') {
    mkdirSync(dirname(databasePath), { recursive: true })
  }
  const jwtSecret = options.jwtSecret ?? process.env.JWT_SECRET
  if (!jwtSecret || jwtSecret.length < 16) {
    throw new Error(
      'JWT_SECRET must be set to a strong value (at least 16 characters).',
    )
  }

  const db = openDatabase(databasePath)
  if (!options.skipSeed) {
    seedUsersFromEnv(db)
  }

  const app = express()
  app.disable('x-powered-by')
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
  app.use(
    cors({
      origin: parseCorsOrigins(),
      credentials: true,
    }),
  )
  app.use(express.json({ limit: '24kb' }))

  app.get('/healthz', (_req, res) => {
    res.json({ status: 'ok' })
  })

  app.use(
    '/api/auth',
    createAuthRouter({
      db,
      jwtSecret,
      jwtExpiresIn: options.jwtExpiresIn ?? process.env.JWT_EXPIRES_IN,
    }),
  )

  app.use((_req, res) => {
    res.status(404).json({ message: 'Not found.' })
  })

  app.use((err, _req, res, _next) => {
    console.error(err)
    res.status(500).json({ message: 'Internal server error.' })
  })

  return { app, db }
}

function parseCorsOrigins() {
  const raw = process.env.CORS_ORIGINS
  if (raw && raw.trim()) {
    return raw.split(',').map((s) => s.trim())
  }
  return ['http://localhost:5173', 'http://127.0.0.1:5173']
}
