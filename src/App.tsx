import { Trash2 } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import './App.css'
import { DropZone } from './components/DropZone'
import { EmptyState } from './components/EmptyState'
import { FilterChips } from './components/FilterChips'
import { HelpPanel } from './components/HelpPanel'
import { IndexingProgress } from './components/IndexingProgress'
import { ResultsList } from './components/ResultsList'
import { SearchInput } from './components/SearchInput'
import { clearStoredArchive, loadStoredArchive, saveStoredArchive } from './storage/db'
import {
  emptyFilters,
  type ArchiveMetadata,
  type SearchFacets,
  type SearchFilters,
  type SearchResponse,
  type WorkerRequest,
  type WorkerResponse,
} from './types'

function friendlyWorkerError(message: string) {
  if (message === 'missing-like-file') {
    return 'I could not find data/like.js in that archive. This zip may not include liked tweets.'
  }

  if (message === 'like-file-unreadable' || message === 'like-file-invalid') {
    return 'I found data/like.js, but it does not look like the liked-tweets file from an X archive.'
  }

  const lower = message.toLowerCase()
  if (
    lower.includes('zip') ||
    lower.includes('central directory') ||
    lower.includes('end of data') ||
    lower.includes('decompress') ||
    lower.includes('invalid')
  ) {
    return 'This does not look like an X archive zip. Try the original zip file downloaded from X.'
  }

  return message || 'Something went wrong while reading the archive.'
}

function App() {
  const requestRef = useRef(0)
  const workerRef = useRef<Worker | null>(null)
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle')
  const [statusMessage, setStatusMessage] = useState('')
  const [metadata, setMetadata] = useState<ArchiveMetadata | null>(null)
  const [facets, setFacets] = useState<SearchFacets | null>(null)
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState<SearchFilters>(emptyFilters)
  const [limit, setLimit] = useState(80)
  const [searchResponse, setSearchResponse] = useState<SearchResponse | null>(null)
  const [hasSearched, setHasSearched] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const post = useCallback(
    (message: WorkerRequest) => {
      const activeWorker = workerRef.current
      if (!activeWorker) {
        setError('The local search worker is still starting. Please try again.')
        setStatus('error')
        return
      }

      activeWorker.postMessage(message)
    },
    [],
  )

  const runSearch = useCallback(
    (nextQuery = query, nextFilters = filters, nextLimit = limit) => {
      if (status !== 'ready') return
      const requestId = requestRef.current + 1
      requestRef.current = requestId
      post({
        type: 'search',
        requestId,
        query: nextQuery,
        filters: nextFilters,
        limit: nextLimit,
      })
    },
    [filters, limit, post, query, status],
  )

  useEffect(() => {
    let active = true
    const nextWorker = new Worker(new URL('./workers/indexWorker.ts', import.meta.url), {
      type: 'module',
    })
    workerRef.current = nextWorker

    const onMessage = async (event: MessageEvent<WorkerResponse>) => {
      if (!active) return
      const message = event.data

      if (message.type === 'progress') {
        setStatus('loading')
        setStatusMessage(message.message)
        return
      }

      if (message.type === 'ready') {
        setStatus('ready')
        setError(null)
        setMetadata(message.metadata)
        setFacets(message.facets)
        setSearchResponse(null)
        setHasSearched(false)
        setStatusMessage('')
        await saveStoredArchive({
          version: 1,
          metadata: message.metadata,
          records: message.records,
        })
        return
      }

      if (message.type === 'loaded') {
        setStatus('ready')
        setError(null)
        setMetadata(message.metadata)
        setFacets(message.facets)
        setSearchResponse(null)
        setHasSearched(false)
        setStatusMessage('')
        return
      }

      if (message.type === 'search-results') {
        if (message.response.requestId === requestRef.current) {
          setSearchResponse(message.response)
          setHasSearched(true)
        }
        return
      }

      if (message.type === 'error') {
        setError(friendlyWorkerError(message.message))
        setStatus('error')
        setStatusMessage('')
      }
    }

    nextWorker.addEventListener('message', onMessage)

    async function restore() {
      const stored = await loadStoredArchive()
      if (!stored || !active) return
      setStatus('loading')
      setStatusMessage('Loading saved local index')
      setMetadata(stored.metadata)
      nextWorker.postMessage({
        type: 'load-records',
        records: stored.records,
        metadata: stored.metadata,
      })
    }

    restore().catch(() => {
      if (active) setStatus('idle')
    })

    return () => {
      active = false
      nextWorker.removeEventListener('message', onMessage)
      nextWorker.terminate()
      if (workerRef.current === nextWorker) workerRef.current = null
    }
  }, [])

  useEffect(() => {
    if (status !== 'ready') return
    const timeout = window.setTimeout(() => runSearch(query, filters, limit), 80)
    return () => window.clearTimeout(timeout)
  }, [filters, limit, query, runSearch, status])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable

      if (event.key === '/' && !isTyping) {
        event.preventDefault()
        document.querySelector<HTMLInputElement>('[aria-label="Search liked tweets"]')?.focus()
      }

      if (event.key === 'Escape' && !isTyping) {
        setQuery('')
        setFilters(emptyFilters)
        setLimit(80)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const importArchive = useCallback(
    (file: File) => {
      setStatus('loading')
      setError(null)
      setSearchResponse(null)
      setHasSearched(false)
      setMetadata(null)
      setFacets(null)
      setStatusMessage('Opening archive')
      post({ type: 'import-archive', file })
    },
    [post],
  )

  const clearArchive = useCallback(async () => {
    await clearStoredArchive()
    setStatus('idle')
    setError(null)
    setMetadata(null)
    setFacets(null)
    setSearchResponse(null)
    setHasSearched(false)
    setQuery('')
    setFilters(emptyFilters)
    setLimit(80)
  }, [])

  const updateQuery = useCallback((value: string) => {
    setQuery(value)
    setLimit(80)
  }, [])

  const updateFilters = useCallback((value: SearchFilters) => {
    setFilters(value)
    setLimit(80)
  }, [])

  const total = searchResponse?.total ?? metadata?.totalLikes ?? 0
  const visible = searchResponse?.results.length ?? (!hasSearched ? total : 0)

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="wordmark">twarchive</p>
        </div>
        {metadata ? (
          <div className="topbar__meta">
            <span>{metadata.totalLikes.toLocaleString()} liked tweets</span>
            <button type="button" className="ghost-button" onClick={clearArchive}>
              <Trash2 size={15} />
              Clear local data
            </button>
          </div>
        ) : null}
      </header>

      {status === 'idle' || status === 'error' ? (
        <div className="intro-layout">
          <DropZone disabled={false} onFile={importArchive} />
          <HelpPanel />
          {error ? <p className="error-banner">{error}</p> : null}
        </div>
      ) : null}

      {status === 'loading' ? (
        <div className="center-panel">
          <IndexingProgress message={statusMessage || 'Preparing local search'} />
        </div>
      ) : null}

      {status === 'ready' && metadata && facets ? (
        <section className="search-layout">
          <div className="search-header">
            <SearchInput
              value={query}
              disabled={false}
              resultCount={visible}
              totalCount={total}
              onChange={updateQuery}
            />
            <FilterChips facets={facets} filters={filters} onChange={updateFilters} />
          </div>

          {searchResponse && searchResponse.results.length > 0 ? (
            <ResultsList
              results={searchResponse.results}
              total={searchResponse.total}
              onShowMore={() => setLimit((current) => current + 80)}
            />
          ) : !hasSearched ? (
            <div className="center-panel center-panel--compact">
              <IndexingProgress message="Preparing results" />
            </div>
          ) : (
            <EmptyState
              title="No matches"
              body="Try fewer words, a quoted phrase, a posted year, a hashtag, or has:link."
            />
          )}
        </section>
      ) : null}
    </main>
  )
}

export default App
