import { Check, Copy, ExternalLink, LinkIcon } from 'lucide-react'
import { useState } from 'react'
import type { SearchResult } from '../types'

type ResultCardProps = {
  result: SearchResult
}

function postedDateLabel(postedAt: string | null) {
  if (!postedAt) return 'date unknown'
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(postedAt))
}

export function ResultCard({ result }: ResultCardProps) {
  const [copied, setCopied] = useState<'text' | 'link' | null>(null)

  async function copy(value: string, kind: 'text' | 'link') {
    await navigator.clipboard.writeText(value)
    setCopied(kind)
    window.setTimeout(() => setCopied(null), 1200)
  }

  return (
    <article className="result-card">
      <div className="result-card__meta">
        <span>{postedDateLabel(result.postedAt)}</span>
        {result.hasLink ? <span>has link</span> : null}
        {result.textUnavailable ? <span>text unavailable in archive</span> : null}
      </div>

      <p className={`result-card__text ${result.textUnavailable ? 'is-muted' : ''}`}>
        {result.textUnavailable
          ? 'The archive preserved this liked tweet ID, but not its text.'
          : result.text}
      </p>

      <div className="result-card__entities">
        {result.hashtags.slice(0, 4).map((hashtag) => (
          <span key={hashtag}>#{hashtag}</span>
        ))}
        {result.mentions.slice(0, 4).map((mention) => (
          <span key={mention}>@{mention}</span>
        ))}
      </div>

      <div className="result-card__actions">
        <a href={result.url} target="_blank" rel="noreferrer">
          <ExternalLink size={16} />
          Open on X
        </a>
        <button
          type="button"
          onClick={() => copy(result.text, 'text')}
          disabled={result.textUnavailable}
        >
          {copied === 'text' ? <Check size={16} /> : <Copy size={16} />}
          Copy text
        </button>
        <button type="button" onClick={() => copy(result.url, 'link')}>
          {copied === 'link' ? <Check size={16} /> : <LinkIcon size={16} />}
          Copy link
        </button>
      </div>
    </article>
  )
}
