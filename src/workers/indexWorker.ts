/// <reference lib="webworker" />

import { buildArchiveMetadata } from '../archive/normalizeLikes'
import { parseLikesFromArchive } from '../archive/parseArchive'
import { buildSearchFacets, buildSearchIndex } from '../search/buildIndex'
import {
  prepareSearchRecords,
  searchLikes,
  type PreparedSearchRecords,
} from '../search/searchLikes'
import type {
  ArchiveMetadata,
  LikedTweet,
  SearchFacets,
  WorkerRequest,
  WorkerResponse,
} from '../types'

let records: LikedTweet[] = []
let metadata: ArchiveMetadata | null = null
let facets: SearchFacets | null = null
let index: ReturnType<typeof buildSearchIndex> | null = null
let preparedRecords: PreparedSearchRecords | null = null

function send(message: WorkerResponse) {
  self.postMessage(message)
}

function rebuildIndex() {
  send({ type: 'progress', phase: 'indexing', message: 'Building local search index' })
  index = buildSearchIndex(records)
  facets = buildSearchFacets(records)
  preparedRecords = prepareSearchRecords(records)
}

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const message = event.data

  try {
    if (message.type === 'import-archive') {
      send({ type: 'progress', phase: 'opening', message: 'Opening archive' })
      send({ type: 'progress', phase: 'reading', message: 'Reading data/like.js only' })
      records = await parseLikesFromArchive(message.file)
      metadata = buildArchiveMetadata(records, message.file.name, message.file.size)
      send({ type: 'progress', phase: 'parsing', message: 'Normalizing liked tweets' })
      rebuildIndex()

      if (!facets || !metadata) throw new Error('Index did not initialize')

      send({
        type: 'ready',
        records,
        metadata,
        facets,
      })
      return
    }

    if (message.type === 'load-records') {
      records = message.records
      metadata = message.metadata
      rebuildIndex()

      if (!facets) throw new Error('Index did not initialize')

      send({
        type: 'loaded',
        metadata,
        facets,
      })
      return
    }

    if (message.type === 'search') {
      if (!index || !preparedRecords) throw new Error('Search index is not ready')

      send({
        type: 'search-results',
        response: {
          requestId: message.requestId,
          query: message.query,
          ...searchLikes(index, preparedRecords, message.query, message.filters, message.limit),
        },
      })
    }
  } catch (error) {
    const fallback = 'Something went wrong while reading the archive.'
    send({ type: 'error', message: error instanceof Error ? error.message : fallback })
  }
}
