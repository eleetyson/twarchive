import { BlobReader, BlobWriter, TextReader, ZipWriter } from '@zip.js/zip.js'
import { describe, expect, it } from 'vitest'
import { parseLikesFromArchive } from '../src/archive/parseArchive'
import { wrappedLikes } from '../src/test/fixtures'

async function makeArchiveZip() {
  const writer = new ZipWriter(new BlobWriter('application/zip'))
  await writer.add('data/like.js', new TextReader(wrappedLikes))
  await writer.add('data/direct-messages.js', new TextReader('window.YTD.direct_messages.part0 = []'))
  const blob = await writer.close()
  return new File([await new BlobReader(blob).readUint8Array()], 'twitter-archive.zip', {
    type: 'application/zip',
  })
}

describe('parseLikesFromArchive', () => {
  it('reads only the likes file from an X archive zip', async () => {
    const archive = await makeArchiveZip()
    const likes = await parseLikesFromArchive(archive)

    expect(likes).toHaveLength(2)
    expect(likes[0].id).toBe('2062974547318669445')
    expect(likes[0].text).toContain('agent workflows')
  })
})
