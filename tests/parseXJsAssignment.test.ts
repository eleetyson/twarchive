import { describe, expect, it } from 'vitest'
import { parseXJsAssignment } from '../src/archive/parseXJsAssignment'
import type { RawLikeRecord } from '../src/types'
import { wrappedLikes } from '../src/test/fixtures'

describe('parseXJsAssignment', () => {
  it('strips X archive assignment wrappers', () => {
    const parsed = parseXJsAssignment<RawLikeRecord[]>(wrappedLikes)
    expect(parsed).toHaveLength(2)
    expect(parsed[0].like?.tweetId).toBe('2062974547318669445')
  })

  it('also accepts plain JSON', () => {
    const parsed = parseXJsAssignment<RawLikeRecord[]>('[{"like":{"tweetId":"1"}}]')
    expect(parsed[0].like?.tweetId).toBe('1')
  })
})
