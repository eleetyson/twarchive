export type RawLikeRecord = {
  like?: {
    tweetId?: string
    fullText?: string
    expandedUrl?: string
  }
}

export type LikedTweet = {
  id: string
  text: string
  url: string
  postedAt: string | null
  year: number | null
  hashtags: string[]
  mentions: string[]
  hasLink: boolean
  textUnavailable: boolean
}

export type ArchiveMetadata = {
  sourceName: string
  sourceSize: number
  importedAt: string
  totalLikes: number
  indexedLikes: number
  missingText: number
  firstPostedYear: number | null
  lastPostedYear: number | null
}

export type FacetOption<T extends string | number = string> = {
  value: T
  count: number
}

export type SearchFacets = {
  years: FacetOption<number>[]
  hashtags: FacetOption[]
  mentions: FacetOption[]
  hasLinkCount: number
  textUnavailableCount: number
}

export type SearchFilters = {
  years: number[]
  hashtags: string[]
  mentions: string[]
  hasLink: boolean | null
  textUnavailable: boolean | null
  beforeYear: number | null
  afterYear: number | null
}

export type SearchResult = LikedTweet & {
  score: number
}

export type SearchResponse = {
  requestId: number
  query: string
  total: number
  results: SearchResult[]
}

export type StoredArchive = {
  version: 1
  metadata: ArchiveMetadata
  records: LikedTweet[]
}

export type ImportProgressPhase =
  | 'opening'
  | 'reading'
  | 'parsing'
  | 'indexing'
  | 'ready'

export type WorkerRequest =
  | { type: 'import-archive'; file: File }
  | { type: 'load-records'; records: LikedTweet[]; metadata: ArchiveMetadata }
  | {
      type: 'search'
      requestId: number
      query: string
      filters: SearchFilters
      limit: number
    }

export type WorkerResponse =
  | { type: 'progress'; phase: ImportProgressPhase; message: string }
  | {
      type: 'ready'
      records: LikedTweet[]
      metadata: ArchiveMetadata
      facets: SearchFacets
    }
  | { type: 'loaded'; metadata: ArchiveMetadata; facets: SearchFacets }
  | { type: 'search-results'; response: SearchResponse }
  | { type: 'error'; message: string }

export const emptyFilters: SearchFilters = {
  years: [],
  hashtags: [],
  mentions: [],
  hasLink: null,
  textUnavailable: null,
  beforeYear: null,
  afterYear: null,
}
