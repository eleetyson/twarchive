import { useVirtualizer } from '@tanstack/react-virtual'
import { useRef } from 'react'
import type { SearchResult } from '../types'
import { ResultCard } from './ResultCard'

type ResultsListProps = {
  results: SearchResult[]
  total: number
  onShowMore: () => void
}

export function ResultsList({ results, total, onShowMore }: ResultsListProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null)
  // TanStack Virtual is intentionally used here to keep large result sets from growing the DOM.
  // eslint-disable-next-line react-hooks/incompatible-library
  const rowVirtualizer = useVirtualizer({
    count: results.length,
    getItemKey: (index) => results[index]?.id ?? index,
    getScrollElement: () => viewportRef.current,
    estimateSize: () => 214,
    overscan: 8,
  })

  const viewportHeight = Math.min(760, Math.max(220, Math.min(results.length, 4) * 220))

  return (
    <div className="results-list">
      <div
        ref={viewportRef}
        className="results-viewport"
        style={{ height: `min(${viewportHeight}px, 68svh)` }}
      >
        <div
          className="results-canvas"
          style={{ height: `${rowVirtualizer.getTotalSize()}px` }}
        >
          {rowVirtualizer.getVirtualItems().map((virtualItem) => {
            const result = results[virtualItem.index]
            if (!result) return null

            return (
              <div
                key={virtualItem.key}
                ref={rowVirtualizer.measureElement}
                className="results-row"
                data-index={virtualItem.index}
                style={{ transform: `translateY(${virtualItem.start}px)` }}
              >
                <ResultCard result={result} />
              </div>
            )
          })}
        </div>
      </div>

      {results.length < total ? (
        <button type="button" className="load-more" onClick={onShowMore}>
          Show more results
        </button>
      ) : null}
    </div>
  )
}
