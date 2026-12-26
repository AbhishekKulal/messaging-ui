import {
  createContext,
  useContext,
  useMemo,
  type CSSProperties,
  type ReactNode,
} from 'react';
import type { Socket } from 'socket.io-client';
import { useMessagingSocket } from './use-socket';

export interface MessagingTheme {
  accent: string;
  accentForeground: string;
  bg: string;
  bgSubtle: string;
  bgIncoming: string;
  foreground: string;
  muted: string;
  border: string;
  danger: string;
  radius: string;
}

export interface MessagingFeatures {
  directMessages?: boolean;
  groups?: boolean;
  attachments?: boolean;
  readReceipts?: boolean;
  typingIndicators?: boolean;
}

export interface MessagingLabels {
  emptyConversations: string;
  emptyMessages: string;
  composerPlaceholder: string;
  send: string;
  newMessage: string;
  typing: string;
  you: string;
}

/**
 * Transport the host supplies. REST on messaging-service is server-to-server
 * only, so every call goes through the host's own authenticated proxy (e.g.
 * the Next.js BFF). Paths are relative to the tenant root, e.g.
 * `/conversations?limit=30`.
 */
export type ApiFetch = (path: string, init?: RequestInit) => Promise<Response>;

export interface MessagingConfig {
  /** Acting user's ID in the host's identity space. */
  currentUserId: string;
  /** Host-authenticated proxy fetch for tenant REST calls. */
  apiFetch: ApiFetch;
  /** Socket.IO origin of messaging-service. Omit to disable realtime. */
  socketUrl?: string;
  /** Mints a single-use socket ticket (host calls its own backend). */
  getTicket?: () => Promise<string>;
  features?: MessagingFeatures;
  labels?: Partial<MessagingLabels>;
}

export interface MessagingContextValue extends MessagingConfig {
  socket: Socket | null;
  connected: boolean;
  features: Required<MessagingFeatures>;
  labels: MessagingLabels;
}

const DEFAULT_FEATURES: Required<MessagingFeatures> = {
  directMessages: true,
  groups: true,
  attachments: false,
  readReceipts: true,
  typingIndicators: true,
};

const DEFAULT_LABELS: MessagingLabels = {
  emptyConversations: 'No conversations yet',
  emptyMessages: 'No messages yet — say hello',
  composerPlaceholder: 'Write a message…',
  send: 'Send',
  newMessage: 'New message',
  typing: 'typing…',
  you: 'You',
};

const MessagingContext = createContext<MessagingContextValue | null>(null);

export function useMessaging(): MessagingContextValue {
  const ctx = useContext(MessagingContext);
  if (!ctx) throw new Error('useMessaging must be used inside <MessagingProvider>');
  return ctx;
}

const THEME_VAR: Record<keyof MessagingTheme, string> = {
  accent: '--ncm-accent',
  accentForeground: '--ncm-accent-foreground',
  bg: '--ncm-bg',
  bgSubtle: '--ncm-bg-subtle',
  bgIncoming: '--ncm-bg-incoming',
  foreground: '--ncm-foreground',
  muted: '--ncm-muted',
  border: '--ncm-border',
  danger: '--ncm-danger',
  radius: '--ncm-radius',
};

export interface MessagingProviderProps extends MessagingConfig {
  theme?: Partial<MessagingTheme>;
  className?: string;
  children: ReactNode;
}

export function MessagingProvider({
  theme,
  className,
  children,
  ...config
}: MessagingProviderProps) {
  const { socket, connected } = useMessagingSocket(config);

  const value = useMemo<MessagingContextValue>(
    () => ({
      ...config,
      socket,
      connected,
      features: { ...DEFAULT_FEATURES, ...config.features },
      labels: { ...DEFAULT_LABELS, ...config.labels },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [socket, connected, config.apiFetch, config.currentUserId]
  );

  const style = useMemo(() => {
    const s: Record<string, string> = {};
    for (const key of Object.keys(THEME_VAR) as (keyof MessagingTheme)[]) {
      if (theme?.[key]) s[THEME_VAR[key]] = theme[key]!;
    }
    return s as CSSProperties;
  }, [theme]);

  return (
    <MessagingContext.Provider value={value}>
      <div className={`ncm h-full min-h-0${className ? ` ${className}` : ''}`} style={style}>
        {children}
      </div>
    </MessagingContext.Provider>
  );
}
