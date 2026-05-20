import bcrypt from 'bcryptjs'

const SALT_ROUNDS = 12

/** @param {string} plain */
export function hashPassword(plain) {
  return bcrypt.hashSync(plain, SALT_ROUNDS)
}

/**
 * @param {string} plain
 * @param {string} hash
 */
export function verifyPassword(plain, hash) {
  return bcrypt.compareSync(plain, hash)
}
