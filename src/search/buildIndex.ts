import MiniSearch from 'minisearch'
import type { FacetOption, LikedTweet, SearchFacets } from '../types'

export type SearchDocument = {
  id: string
  text: string
  hashtagsText: string
  mentionsText: string
}

export function createMiniSearch() {
  return new MiniSearch<SearchDocument>({
    fields: ['text', 'hashtagsText', 'mentionsText'],
    storeFields: ['id'],
    searchOptions: {
      boost: {
        text: 2,
        hashtagsText: 1.4,
        mentionsText: 1.2,
      },
      fuzzy: 0.2,
      prefix: true,
    },
  })
}

export function buildSearchIndex(records: LikedTweet[]) {
  const miniSearch = createMiniSearch()
  miniSearch.addAll(
    records.map((record) => ({
      id: record.id,
      text: record.text,
      hashtagsText: record.hashtags.join(' '),
      mentionsText: record.mentions.join(' '),
    })),
  )
  return miniSearch
}

function topFacets<T extends string | number>(
  values: T[],
  max: number,
): FacetOption<T>[] {
  const counts = new Map<T, number>()
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1)

  return [...counts.entries()]
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => b.count - a.count || String(a.value).localeCompare(String(b.value)))
    .slice(0, max)
}

export function buildSearchFacets(records: LikedTweet[]): SearchFacets {
  return {
    years: topFacets(
      records
        .map((record) => record.year)
        .filter((year): year is number => typeof year === 'number'),
      24,
    ).sort((a, b) => b.value - a.value),
    hashtags: topFacets(records.flatMap((record) => record.hashtags), 32),
    mentions: topFacets(records.flatMap((record) => record.mentions), 32),
    hasLinkCount: records.filter((record) => record.hasLink).length,
    textUnavailableCount: records.filter((record) => record.textUnavailable).length,
  }
}
