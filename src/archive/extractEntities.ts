const TCO_URL_RE = /https?:\/\/t\.co\/[A-Za-z0-9_%-]+/g
const HASHTAG_RE = /(^|[^\p{L}\p{N}_])#([\p{L}\p{N}_]{1,80})/gu
const MENTION_RE = /(^|[^A-Za-z0-9_])@([A-Za-z0-9_]{1,20})/g

function uniqueLower(values: string[]) {
  return [...new Set(values.map((value) => value.toLowerCase()))]
}

export function extractHashtags(text: string): string[] {
  return uniqueLower([...text.matchAll(HASHTAG_RE)].map((match) => match[2]))
}

export function extractMentions(text: string): string[] {
  return uniqueLower([...text.matchAll(MENTION_RE)].map((match) => match[2]))
}

export function hasShortLink(text: string): boolean {
  return TCO_URL_RE.test(text)
}
