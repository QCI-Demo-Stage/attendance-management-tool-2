// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { validatePasswordPolicy } from './validation.mjs'

describe('validatePasswordPolicy', () => {
  it('accepts compliant passwords', () => {
    expect(validatePasswordPolicy('Employee1a!')).toBeNull()
  })

  it('rejects short passwords', () => {
    expect(validatePasswordPolicy('Ab1')).toMatch(/at least 8/)
  })

  it('requires mixed case and digits', () => {
    expect(validatePasswordPolicy('alllowercase1')).toMatch(/uppercase/)
    expect(validatePasswordPolicy('ALLUPPERCASE1')).toMatch(/lowercase/)
    expect(validatePasswordPolicy('NoDigitsHere')).toMatch(/digit/)
  })

  it('rejects leading or trailing whitespace', () => {
    expect(validatePasswordPolicy(' Password1')).toMatch(/trailing/)
  })
})
