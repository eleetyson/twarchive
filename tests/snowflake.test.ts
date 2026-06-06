import { describe, expect, it } from 'vitest'
import { dateFromSnowflake, yearFromSnowflake } from '../src/archive/snowflake'

describe('snowflake helpers', () => {
  it('infers posted year from a tweet ID', () => {
    expect(yearFromSnowflake('2062974547318669445')).toBe(2026)
  })

  it('returns null for invalid IDs', () => {
    expect(dateFromSnowflake('not-an-id')).toBeNull()
  })
})
