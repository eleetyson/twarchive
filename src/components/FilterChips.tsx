import { CalendarDays, Hash, LinkIcon, MessageCircle, Type } from 'lucide-react'
import { emptyFilters, type SearchFacets, type SearchFilters } from '../types'

type FilterChipsProps = {
  facets: SearchFacets
  filters: SearchFilters
  onChange: (filters: SearchFilters) => void
}

function toggleArray<T>(values: T[], value: T) {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value]
}

export function FilterChips({ facets, filters, onChange }: FilterChipsProps) {
  const hasActive =
    filters.years.length > 0 ||
    filters.hashtags.length > 0 ||
    filters.mentions.length > 0 ||
    filters.hasLink !== null ||
    filters.textUnavailable !== null

  return (
    <div className="filters" aria-label="Search filters">
      <div className="filter-group">
        {facets.years.slice(0, 9).map((year) => (
          <button
            key={year.value}
            type="button"
            className={`chip ${filters.years.includes(year.value) ? 'is-active' : ''}`}
            onClick={() =>
              onChange({ ...filters, years: toggleArray(filters.years, year.value) })
            }
          >
            <CalendarDays size={14} />
            {year.value}
            <span>{year.count}</span>
          </button>
        ))}
      </div>

      <div className="filter-group">
        {facets.hashtags.slice(0, 8).map((hashtag) => (
          <button
            key={hashtag.value}
            type="button"
            className={`chip ${
              filters.hashtags.includes(hashtag.value) ? 'is-active' : ''
            }`}
            onClick={() =>
              onChange({
                ...filters,
                hashtags: toggleArray(filters.hashtags, hashtag.value),
              })
            }
          >
            <Hash size={14} />
            {hashtag.value}
            <span>{hashtag.count}</span>
          </button>
        ))}
      </div>

      <div className="filter-group">
        {facets.mentions.slice(0, 8).map((mention) => (
          <button
            key={mention.value}
            type="button"
            className={`chip ${filters.mentions.includes(mention.value) ? 'is-active' : ''}`}
            onClick={() =>
              onChange({ ...filters, mentions: toggleArray(filters.mentions, mention.value) })
            }
          >
            <MessageCircle size={14} />@{mention.value}
            <span>{mention.count}</span>
          </button>
        ))}
      </div>

      <div className="filter-group">
        <button
          type="button"
          className={`chip ${filters.hasLink === true ? 'is-active' : ''}`}
          onClick={() => onChange({ ...filters, hasLink: filters.hasLink ? null : true })}
        >
          <LinkIcon size={14} />
          has link
          <span>{facets.hasLinkCount}</span>
        </button>
        {facets.textUnavailableCount > 0 ? (
          <button
            type="button"
            className={`chip ${filters.textUnavailable === true ? 'is-active' : ''}`}
            onClick={() =>
              onChange({
                ...filters,
                textUnavailable: filters.textUnavailable ? null : true,
              })
            }
          >
            <Type size={14} />
            text unavailable
            <span>{facets.textUnavailableCount}</span>
          </button>
        ) : null}
        {hasActive ? (
          <button type="button" className="chip chip-clear" onClick={() => onChange(emptyFilters)}>
            clear filters
          </button>
        ) : null}
      </div>
    </div>
  )
}
