const TWITTER_EPOCH_MS = 1_288_834_974_657n

export function dateFromSnowflake(id: string): Date | null {
  if (!/^\d+$/.test(id)) return null

  try {
    const timestampMs = (BigInt(id) >> 22n) + TWITTER_EPOCH_MS
    const date = new Date(Number(timestampMs))
    if (Number.isNaN(date.getTime())) return null
    return date
  } catch {
    return null
  }
}

export function isoDateFromSnowflake(id: string): string | null {
  const date = dateFromSnowflake(id)
  return date ? date.toISOString() : null
}

export function yearFromSnowflake(id: string): number | null {
  const date = dateFromSnowflake(id)
  return date ? date.getUTCFullYear() : null
}
