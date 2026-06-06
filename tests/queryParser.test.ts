import { describe, expect, it } from 'vitest'
import { parseSearchQuery } from '../src/search/queryParser'

describe('parseSearchQuery', () => {
  it('extracts filters and keeps free text', () => {
    const parsed = parseSearchQuery('"buyer risk" pricing year:2026 has:link #saas @hnshah')

    expect(parsed.text).toBe('pricing')
    expect(parsed.phrases).toEqual(['buyer risk'])
    expect(parsed.filters.years).toEqual([2026])
    expect(parsed.filters.hasLink).toBe(true)
    expect(parsed.filters.hashtags).toEqual(['saas'])
    expect(parsed.filters.mentions).toEqual(['hnshah'])
  })

  it('parses before and after year filters', () => {
    const parsed = parseSearchQuery('agents before:2025 after:2021')

    expect(parsed.text).toBe('agents')
    expect(parsed.filters.beforeYear).toBe(2025)
    expect(parsed.filters.afterYear).toBe(2021)
  })
})
