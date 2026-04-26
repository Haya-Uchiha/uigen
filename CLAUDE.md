# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start dev server with Turbopack (may use port 3002+ if 3000 is taken)
npm run setup        # First-time setup: install deps + prisma generate + migrate
npm run build        # Production build
npm run test         # Run tests with Vitest
npm run lint         # ESLint
npm run db:reset     # Reset DB (destructive — runs prisma migrate reset --force)
```

For a single Vitest test file: `npx vitest run src/path/to/file.test.ts`

After changing `prisma/schema.prisma`, run: `npx prisma migrate dev` then `npx prisma generate`

## Architecture

UIGen is an AI-powered React component generator. Users describe components in natural language; Claude generates code via a tool-based agentic loop; the result renders in a sandboxed iframe with live preview.

### AI Generation Flow

1. Client sends serialized virtual file system + chat messages to `POST /api/chat`
2. Server reconstructs `VirtualFileSystem`, calls `streamText()` with two tools
3. Claude streams text and tool calls back to the client
4. Client applies tool calls to the `VirtualFileSystem` via React Context
5. Preview iframe rebuilds automatically when file system changes

**Tools Claude uses:**
- `str_replace_editor` (`src/lib/tools/str-replace.ts`) — view/create/edit files (str_replace, insert, undo)
- `file_manager` (`src/lib/tools/file-manager.ts`) — rename/delete files

**Provider switch** (`src/lib/provider.ts`): If `ANTHROPIC_API_KEY` is set, uses `claude-haiku-4-5` with prompt caching. Otherwise, `MockLanguageModel` returns hardcoded component templates — useful for UI dev without an API key.

### Virtual File System

`src/lib/file-system.ts` — in-memory `Map<path, FileNode>`, no disk I/O. Key behaviors:
- All paths normalized to `/leading-slash` format
- Parent directories auto-created on file creation
- Serialized to/from JSON string for DB storage in the `Project.data` field
- Synced to UI via `FileSystemContext` (`src/lib/contexts/file-system-context.tsx`)

### Preview Pipeline

`src/lib/transform/jsx-transformer.ts`:
1. Babel standalone transpiles each JSX/TSX file in the browser
2. Local files become blob URLs; third-party imports map to `esm.sh` CDN URLs
3. `@/` aliases expand to `/` paths
4. An `importmap` + sandboxed iframe renders the component with Tailwind CDN
5. Runtime errors caught by an error boundary inside the iframe

Entry point convention: `App.jsx` is the component Claude is instructed to create.

### Authentication

JWT stored in HTTP-only cookie; `jose` library for signing/verification. Falls back to `"development-secret-key"` if `JWT_SECRET` is unset. Sessions expire in 7 days.

Middleware (`src/middleware.ts`) protects `/api/projects` and `/api/filesystem`. Auth server actions live in `src/actions/`.

### Database

Prisma + SQLite (`prisma/dev.db`). Two models:
- `User` — email/bcrypt-password auth
- `Project` — stores `messages` (JSON chat history) and `data` (serialized VirtualFileSystem), with optional `userId` (null = anonymous project)

Prisma client generated into `src/generated/prisma` (not the default location).

### State Management

Two React Contexts wrap the main UI:
- `FileSystemContext` (`src/lib/contexts/file-system-context.tsx`) — holds the `VirtualFileSystem` instance, selected file, and handles incoming tool calls from the AI stream
- `ChatContext` (`src/lib/contexts/chat-context.tsx`) — wraps Vercel AI's `useChat()`, passes serialized file system to `/api/chat`, tracks anonymous work

### Routing

- `/` — checks auth; redirects authenticated users to their latest project (creates one if none exist); anonymous users get a fresh session
- `/[projectId]` — loads project from DB, hydrates messages + file system, renders the 3-panel layout (chat | preview | code editor)
- `/api/chat` — streaming AI endpoint; saves project to DB `onFinish` for authenticated users

### Key File Locations

| Concern | Path |
|---|---|
| AI generation prompt | `src/lib/prompts/generation.tsx` |
| Provider / mock model | `src/lib/provider.ts` |
| Virtual file system | `src/lib/file-system.ts` |
| JSX → iframe transform | `src/lib/transform/jsx-transformer.ts` |
| Auth utilities | `src/lib/auth.ts` |
| Chat API route | `src/app/api/chat/route.ts` |
| Main layout component | `src/components/main-content.tsx` |
| Preview iframe | `src/components/preview-frame.tsx` |
