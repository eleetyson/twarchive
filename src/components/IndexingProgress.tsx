import { LoaderCircle } from 'lucide-react'

type IndexingProgressProps = {
  message: string
}

export function IndexingProgress({ message }: IndexingProgressProps) {
  return (
    <div className="progress-panel" role="status" aria-live="polite">
      <LoaderCircle className="spin" size={22} />
      <span>{message}</span>
    </div>
  )
}
