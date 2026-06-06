import { emptyFilters, type SearchFilters } from '../types'

export type ParsedQuery = {
  text: string
  phrases: string[]
  filters: SearchFilters
}

const QUOTED_PHRASE_RE = /"([^"]+)"/g

function normalizeToken(value: string) {
  return value.trim().replace(/^[@#]/, '').toLowerCase()
}

function parseYear(value: string) {
  const year = Number(value)
  if (!Number.isInteger(year) || year < 2006 || year > 2100) return null
  return year
}

export function parseSearchQuery(input: string): ParsedQuery {
  const phrases = [...input.matchAll(QUOTED_PHRASE_RE)]
    .map((match) => match[1].trim())
    .filter(Boolean)

  const withoutPhrases = input.replace(QUOTED_PHRASE_RE, ' ')
  const nextFilters: SearchFilters = {
    ...emptyFilters,
    years: [],
    hashtags: [],
    mentions: [],
  }
  const textTokens: string[] = []

  for (const rawToken of withoutPhrases.split(/\s+/)) {
    const token = rawToken.trim()
    if (!token) continue

    if (token.startsWith('year:')) {
      const year = parseYear(token.slice(5))
      if (year) nextFilters.years.push(year)
      continue
    }

    if (token.startsWith('before:')) {
      const year = parseYear(token.slice(7))
      if (year) nextFilters.beforeYear = year
      continue
    }

    if (token.startsWith('after:')) {
      const year = parseYear(token.slice(6))
      if (year) nextFilters.afterYear = year
      continue
    }

    if (token === 'has:link') {
      nextFilters.hasLink = true
      continue
    }

    if (token === 'has:text') {
      nextFilters.textUnavailable = false
      continue
    }

    if (token === 'missing:text' || token === 'no:text') {
      nextFilters.textUnavailable = true
      continue
    }

    if (token.startsWith('#') && token.length > 1) {
      nextFilters.hashtags.push(normalizeToken(token))
      continue
    }

    if (token.startsWith('@') && token.length > 1) {
      nextFilters.mentions.push(normalizeToken(token))
      continue
    }

    textTokens.push(token)
  }

  return {
    text: textTokens.join(' ').trim(),
    phrases: phrases.map((phrase) => phrase.toLowerCase()),
    filters: nextFilters,
  }
}

export function mergeFilters(base: SearchFilters, parsed: SearchFilters): SearchFilters {
  return {
    years: [...new Set([...base.years, ...parsed.years])],
    hashtags: [...new Set([...base.hashtags, ...parsed.hashtags])],
    mentions: [...new Set([...base.mentions, ...parsed.mentions])],
    hasLink: parsed.hasLink ?? base.hasLink,
    textUnavailable: parsed.textUnavailable ?? base.textUnavailable,
    beforeYear: parsed.beforeYear ?? base.beforeYear,
    afterYear: parsed.afterYear ?? base.afterYear,
  }
}
