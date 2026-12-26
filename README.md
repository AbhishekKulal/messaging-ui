# @neta/messaging-ui

Config-driven, themeable React messaging UI for `messaging-service`.
Shared across host React apps (e.g. `neta-connect-web`, other web apps).

## Install & consume

```tsx
import { MessagingProvider, ChatWindow } from '@neta/messaging-ui';
import '@neta/messaging-ui/styles.css';

<MessagingProvider
  currentUserId={user.id}
  apiFetch={(path, init) => fetch(`/api/v1/messaging${path}`, init)} // host proxy
  socketUrl={process.env.NEXT_PUBLIC_MESSAGING_URL}
  getTicket={async () => (await fetch('/api/v1/messaging/socket-ticket', { method: 'POST' })).json().then(r => r.ticket)}
  features={{ attachments: false, typingIndicators: true }}
  theme={{ accent: '#7c3aed' }}
>
  <ChatWindow />
</MessagingProvider>
```

- `apiFetch` is required: messaging-service REST is server-to-server only, so
  all calls go through the host's authenticated proxy (BFF).
- `socketUrl` + `getTicket` enable realtime (single-use ticket per connect).
- `theme` maps to CSS custom properties (`--ncm-*`) for per-app color tweaks.
- `labels` overrides UI strings for config-driven/i18n use.

## Develop

- `npm run storybook` — local validation with mocked transport (`src/mock.ts`)
- `npm run build` — tsup (ESM + d.ts) + Tailwind CSS → `dist/`
- `npm run typecheck`
