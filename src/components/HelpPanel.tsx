import { Code2, Download, LockKeyhole } from 'lucide-react'

export function HelpPanel() {
  return (
    <aside className="help-panel">
      <div>
        <Download size={18} />
        <h2>Get the zip from X</h2>
        <p>
          In X, open Settings and privacy, then Your account, then Download an
          archive of your data. X may take a while. When it is ready, click
          Download archive.
        </p>
      </div>
      <div>
        <LockKeyhole size={18} />
        <h2>What twarchive reads</h2>
        <p>
          This app searches liked tweets only. It reads <code>data/like.js</code>
          and ignores DMs, posts, ads, Grok chats, and the rest of the archive.
        </p>
      </div>
      <div>
        <Code2 size={18} />
        <h2>Want to go further?</h2>
        <p>
          Use Claude Code, Codex, or Cursor to inspect the repo, change the
          search, or build tools for other archive files.
        </p>
        <p className="help-panel__command">
          <code>npm run dev</code>
        </p>
        <p>
          Keep your archive zip outside the repo.
        </p>
      </div>
    </aside>
  )
}
