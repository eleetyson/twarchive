import type MiniSearch from 'minisearch'
import type { LikedTweet, SearchFilters, SearchResult } from '../types'
import type { SearchDocument } from './buildIndex'
import { mergeFilters, parseSearchQuery } from './queryParser'

export type PreparedSearchRecords = {
  recordsById: Map<string, LikedTweet>
  recencyOrdered: LikedTweet[]
}

function matchesFilters(record: LikedTweet, filters: SearchFilters) {
  if (filters.years.length > 0 && (!record.year || !filters.years.includes(record.year))) {
    return false
  }

  if (filters.beforeYear && (!record.year || record.year >= filters.beforeYear)) return false
  if (filters.afterYear && (!record.year || record.year <= filters.afterYear)) return false
  if (filters.hasLink !== null && record.hasLink !== filters.hasLink) return false
  if (
    filters.textUnavailable !== null &&
    record.textUnavailable !== filters.textUnavailable
  ) {
    return false
  }

  for (const hashtag of filters.hashtags) {
    if (!record.hashtags.includes(hashtag)) return false
  }

  for (const mention of filters.mentions) {
    if (!record.mentions.includes(mention)) return false
  }

  return true
}

function matchesPhrases(record: LikedTweet, phrases: string[]) {
  if (phrases.length === 0) return true
  const text = record.text.toLowerCase()
  return phrases.every((phrase) => text.includes(phrase))
}

function recencyScore(record: LikedTweet) {
  return record.postedAt ? Date.parse(record.postedAt) : 0
}

export function prepareSearchRecords(records: LikedTweet[]): PreparedSearchRecords {
  return {
    recordsById: new Map(records.map((record) => [record.id, record])),
    recencyOrdered: [...records].sort((a, b) => recencyScore(b) - recencyScore(a)),
  }
}

export function searchLikes(
  index: MiniSearch<SearchDocument>,
  prepared: PreparedSearchRecords,
  query: string,
  uiFilters: SearchFilters,
  limit: number,
): { total: number; results: SearchResult[] } {
  const parsed = parseSearchQuery(query)
  const filters = mergeFilters(uiFilters, parsed.filters)
  const trimmed = parsed.text.trim()

  let candidates: SearchResult[] | null = null

  if (trimmed.length > 0) {
    candidates = index
      .search(trimmed, {
        combineWith: 'OR',
        fuzzy: 0.2,
        prefix: true,
      })
      .map((result) => {
        const record = prepared.recordsById.get(String(result.id))
        return record ? { ...record, score: result.score } : null
      })
      .filter((result): result is SearchResult => result !== null)
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score
        return recencyScore(b) - recencyScore(a)
      })
  }

  const results: SearchResult[] = []
  let total = 0

  const visitRecord = (record: LikedTweet, score: number) => {
    if (!matchesFilters(record, filters)) return
    if (!matchesPhrases(record, parsed.phrases)) return

    total += 1
    if (results.length < limit) results.push({ ...record, score })
  }

  if (candidates) {
    for (const record of candidates) visitRecord(record, record.score)
  } else {
    for (const record of prepared.recencyOrdered) visitRecord(record, 0)
  }

  return {
    total,
    results,
  }
}
