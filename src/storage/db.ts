import { openDB } from 'idb'
import type { StoredArchive } from '../types'

const DB_NAME = 'twarchive'
const STORE_NAME = 'archives'
const CURRENT_KEY = 'current'

async function getDb() {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      db.createObjectStore(STORE_NAME)
    },
  })
}

export async function loadStoredArchive(): Promise<StoredArchive | null> {
  const db = await getDb()
  return (await db.get(STORE_NAME, CURRENT_KEY)) ?? null
}

export async function saveStoredArchive(archive: StoredArchive): Promise<void> {
  const db = await getDb()
  await db.put(STORE_NAME, archive, CURRENT_KEY)
}

export async function clearStoredArchive(): Promise<void> {
  const db = await getDb()
  await db.delete(STORE_NAME, CURRENT_KEY)
}
