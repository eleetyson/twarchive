import { BlobReader, TextWriter, ZipReader } from '@zip.js/zip.js'
import type { LikedTweet, RawLikeRecord } from '../types'
import { normalizeLikes } from './normalizeLikes'
import { parseXJsAssignment } from './parseXJsAssignment'

const LIKE_FILE_NAME = 'data/like.js'

export async function parseLikesFromArchive(file: File): Promise<LikedTweet[]> {
  const reader = new ZipReader(new BlobReader(file))

  try {
    const entries = await reader.getEntries()
    const likeEntry = entries.find((entry) => entry.filename === LIKE_FILE_NAME)

    if (!likeEntry) {
      throw new Error('missing-like-file')
    }

    if (!('getData' in likeEntry) || typeof likeEntry.getData !== 'function') {
      throw new Error('like-file-unreadable')
    }

    const text = await likeEntry.getData(new TextWriter())
    const rawLikes = parseXJsAssignment<RawLikeRecord[]>(text)

    if (!Array.isArray(rawLikes)) {
      throw new Error('like-file-invalid')
    }

    return normalizeLikes(rawLikes)
  } finally {
    await reader.close()
  }
}
