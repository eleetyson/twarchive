export function parseXJsAssignment<T = unknown>(source: string): T {
  const trimmed = source.trim()
  const equalsIndex = trimmed.indexOf('=')
  let json = trimmed

  if (equalsIndex !== -1 && trimmed.slice(0, equalsIndex).includes('window.YTD')) {
    json = trimmed.slice(equalsIndex + 1).trim()
  }

  if (json.endsWith(';')) {
    json = json.slice(0, -1).trim()
  }

  try {
    return JSON.parse(json) as T
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'Unknown parse error'
    throw new Error(`Could not parse X archive JavaScript data: ${reason}`, {
      cause: error,
    })
  }
}
