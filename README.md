# twarchive

Search across every tweet you've ever liked.

Try it in your browser: https://eleetyson.github.io/twarchive/

![twarchive home screen](docs/screenshot.png)

![twarchive search results](docs/results.png)

twarchive is a small local app for searching the liked tweets in your X/Twitter archive.

- Free
- Private
- Local
- No X login
- No API key
- No file upload to a server

It reads the zip file in your browser and searches only `data/like.js`, the file X uses for liked tweets.

## Quick Start

1. Request your X archive from X's official guide:
   https://help.x.com/en/managing-your-account/accessing-your-x-data
2. Wait for X to say the archive is ready. This can take a while.
3. Download the archive zip from X.
4. Run twarchive locally:

```bash
npm install
npm run dev
```

5. Open the local URL that Vite prints, usually:

```text
http://localhost:5173/
```

6. Select your X archive zip and start searching.

You do not need to unzip the file.

## Get Your X Archive

In X, the path is usually:

```text
Settings and privacy -> Your account -> Download an archive of your data
```

After you request it, X will notify you when the zip is ready. Go back to the same page and download it.

## What You Can Search

twarchive can search:

- words from tweets you liked
- exact phrases, like `"buyer risk"`
- years, like `year:2024`
- tweets with links, using `has:link`
- hashtags
- handles mentioned inside the tweet text

Examples:

```text
pricing
"buyer risk"
year:2024
has:link
"buyer risk" year:2024 has:link
#buildinpublic
@openai
```

## What It Does Not Do

The X likes file is useful, but it does not include everything.

- No author filter in v1. The likes file usually does not include the author handle.
- No domain filter in v1. Links inside liked tweets are often saved as `t.co` links.
- No bookmark search in v1. A standard archive may not include bookmark data.
- No liked-at date. twarchive can infer when the tweet was posted, not when you liked it.

## Privacy

twarchive runs in your browser. It does not send your archive to a server.

It reads only:

```text
data/like.js
```

It ignores DMs, posts, Grok chats, ads, personalization data, and the rest of your archive.

If you use Claude Code, Codex, Cursor, or another coding agent with this repo, keep your real archive zip outside the repo. Do not commit private archive data.

## Use With Claude Code, Codex, or Cursor

You do not need an agent to use twarchive. The app works on its own.

Agents are useful if you want to inspect the code, change the app, or explore other files in your X archive. A few safe prompts:

```text
Review this repo and confirm that it only reads data/like.js from the archive zip.
```

```text
Add a small local-only feature to twarchive. Keep the README simple.
```

```text
Look at the structure of my X archive without printing private content. Suggest other local-only tools I could build from it.
```

If you give an agent access to your real archive, remember that the agent may send content to its model provider. twarchive itself does not.

## Developer Commands

Run tests:

```bash
npm test
```

Build the app:

```bash
npm run build
```

Preview the built app:

```bash
npm run preview
```

## How It Works

twarchive uses:

- Vite
- React
- TypeScript
- MiniSearch for browser search
- zip.js to read large archive zips
- IndexedDB to remember imported liked tweets in your browser
- a Web Worker so import and search work does not block the main UI

The `.gitignore` excludes archive zips, extracted data folders, private outputs, and environment files.

## License

MIT-0
