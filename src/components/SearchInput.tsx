import { Search, X } from 'lucide-react'

type SearchInputProps = {
  value: string
  disabled: boolean
  resultCount: number
  totalCount: number
  onChange: (value: string) => void
}

export function SearchInput({
  value,
  disabled,
  resultCount,
  totalCount,
  onChange,
}: SearchInputProps) {
  return (
    <div className="search-shell">
      <div className="search-input-wrap">
        <Search size={22} aria-hidden="true" />
        <input
          aria-label="Search liked tweets"
          autoComplete="off"
          autoFocus
          disabled={disabled}
          placeholder='Search words, "exact phrases", year:2024, has:link, #tags, @mentions...'
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        {value ? (
          <button
            type="button"
            className="icon-button"
            aria-label="Clear search"
            onClick={() => onChange('')}
          >
            <X size={18} />
          </button>
        ) : null}
      </div>
      <div className="search-meta" aria-live="polite">
        {totalCount.toLocaleString()} result{totalCount === 1 ? '' : 's'}
        {resultCount < totalCount ? `, showing ${resultCount.toLocaleString()}` : ''}
      </div>
    </div>
  )
}
