import type { ArchiveMetadata, LikedTweet, RawLikeRecord } from '../types'
import { extractHashtags, extractMentions, hasShortLink } from './extractEntities'
import { isoDateFromSnowflake, yearFromSnowflake } from './snowflake'

export function tweetUrl(id: string, archiveUrl?: string | null): string {
  if (archiveUrl) return archiveUrl.replace('https://twitter.com/', 'https://x.com/')
  return `https://x.com/i/web/status/${id}`
}

export function normalizeLikes(records: RawLikeRecord[]): LikedTweet[] {
  const normalized: LikedTweet[] = []
  const seen = new Set<string>()

  for (const record of records) {
    const like = record.like
    const id = like?.tweetId?.trim()
    if (!id || seen.has(id)) continue

    const text = like?.fullText?.trim() ?? ''
    const postedAt = isoDateFromSnowflake(id)

    normalized.push({
      id,
      text,
      url: tweetUrl(id, like?.expandedUrl),
      postedAt,
      year: yearFromSnowflake(id),
      hashtags: extractHashtags(text),
      mentions: extractMentions(text),
      hasLink: hasShortLink(text),
      textUnavailable: text.length === 0,
    })
    seen.add(id)
  }

  return normalized
}

export function buildArchiveMetadata(
  records: LikedTweet[],
  sourceName: string,
  sourceSize: number,
): ArchiveMetadata {
  const years = records
    .map((record) => record.year)
    .filter((year): year is number => typeof year === 'number')
    .sort((a, b) => a - b)

  return {
    sourceName,
    sourceSize,
    importedAt: new Date().toISOString(),
    totalLikes: records.length,
    indexedLikes: records.filter((record) => !record.textUnavailable).length,
    missingText: records.filter((record) => record.textUnavailable).length,
    firstPostedYear: years[0] ?? null,
    lastPostedYear: years.at(-1) ?? null,
  }
}
