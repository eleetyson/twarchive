import { FileArchive, ShieldCheck } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'

type DropZoneProps = {
  disabled: boolean
  onFile: (file: File) => void
}

export function DropZone({ disabled, onFile }: DropZoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [dragging, setDragging] = useState(false)

  const acceptFile = useCallback(
    (file?: File) => {
      if (!file || disabled) return
      onFile(file)
    },
    [disabled, onFile],
  )

  return (
    <section
      className={`drop-zone ${dragging ? 'is-dragging' : ''}`}
      onDragOver={(event) => {
        event.preventDefault()
        if (!disabled) setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault()
        setDragging(false)
        acceptFile(event.dataTransfer.files[0])
      }}
    >
      <div className="drop-zone__copy">
        <h1>Search across every tweet you&apos;ve ever liked</h1>
      </div>

      <ol className="drop-zone__steps" aria-label="How to use twarchive">
        <li>
          <span>1</span>
          <a
            href="https://help.x.com/en/managing-your-account/accessing-your-x-data"
            target="_blank"
            rel="noreferrer"
          >
            Request your archive from X.
          </a>
        </li>
        <li>
          <span>2</span>
          Download the zip file when X says it is ready.
        </li>
        <li>
          <span>3</span>
          Choose the zip here and start searching.
        </li>
      </ol>

      <div className="drop-zone__actions">
        <button
          type="button"
          className="primary-button"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
        >
          <FileArchive size={18} />
          Choose zip file
        </button>
      </div>

      <div className="privacy-row">
        <ShieldCheck size={17} />
        <span>Free. Private. No login. No API key.</span>
      </div>

      <input
        ref={inputRef}
        className="visually-hidden"
        type="file"
        accept=".zip,application/zip,application/x-zip-compressed"
        onChange={(event) => acceptFile(event.target.files?.[0])}
      />
    </section>
  )
}
