import { useWindowVirtualizer } from '@tanstack/react-virtual'
import { useLayoutEffect, useRef, useState } from 'react'
import type { SearchResult } from '../types'
import { ResultCard } from './ResultCard'

type ResultsListProps = {
  results: SearchResult[]
  total: number
  onShowMore: () => void
}

export function ResultsList({ results, total, onShowMore }: ResultsListProps) {
  const listRef = useRef<HTMLDivElement | null>(null)
  const [scrollMargin, setScrollMargin] = useState(0)

  // Results flow down the page (window scroll), so the virtualizer needs the
  // list's offset from the top of the document to position rows correctly.
  useLayoutEffect(() => {
    setScrollMargin(listRef.current?.offsetTop ?? 0)
  }, [results.length])

  const rowVirtualizer = useWindowVirtualizer({
    count: results.length,
    getItemKey: (index) => results[index]?.id ?? index,
    estimateSize: () => 214,
    overscan: 8,
    scrollMargin,
  })

  return (
    <div className="results-list">
      <div
        ref={listRef}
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
              style={{ transform: `translateY(${virtualItem.start - scrollMargin}px)` }}
            >
              <ResultCard result={result} />
            </div>
          )
        })}
      </div>

      {results.length < total ? (
        <button type="button" className="load-more" onClick={onShowMore}>
          Show more results
        </button>
      ) : null}
    </div>
  )
}
