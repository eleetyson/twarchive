import { describe, expect, it } from 'vitest'
import { normalizeLikes } from '../src/archive/normalizeLikes'
import { parseXJsAssignment } from '../src/archive/parseXJsAssignment'
import type { RawLikeRecord } from '../src/types'
import { wrappedLikes } from '../src/test/fixtures'

describe('normalizeLikes', () => {
  it('normalizes liked tweet records with entities and X links', () => {
    const raw = parseXJsAssignment<RawLikeRecord[]>(wrappedLikes)
    const normalized = normalizeLikes(raw)

    expect(normalized).toHaveLength(2)
    expect(normalized[0].url).toBe('https://x.com/i/web/status/2062974547318669445')
    expect(normalized[0].hashtags).toEqual(['buildinpublic'])
    expect(normalized[0].mentions).toEqual(['openai'])
    expect(normalized[0].hasLink).toBe(true)
    expect(normalized[0].year).toBe(2026)
  })

  it('deduplicates and preserves records with missing text', () => {
    const normalized = normalizeLikes([
      { like: { tweetId: '123' } },
      { like: { tweetId: '123', fullText: 'duplicate' } },
    ])

    expect(normalized).toHaveLength(1)
    expect(normalized[0].textUnavailable).toBe(true)
  })
})
