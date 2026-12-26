import { useMemo } from 'react';
import { useMessaging } from '../context';
import { useConversations } from '../hooks';
import type { Conversation } from '../types';
import { Avatar } from './Avatar';

function conversationTitle(c: Conversation, currentUserId: string): string {
  if (c.type === 'group') return c.title ?? 'Group';
  const other = c.participants.find((p) => p.externalUserId !== currentUserId);
  return other?.displayName ?? other?.externalUserId ?? 'Conversation';
}

function conversationAvatar(c: Conversation, currentUserId: string) {
  if (c.type === 'dm') return c.participants.find((p) => p.externalUserId !== currentUserId);
  return undefined;
}

export interface ConversationListProps {
  activeId?: string | null;
  onSelect: (conversation: Conversation) => void;
  onNewMessage?: () => void;
}

export function ConversationList({ activeId, onSelect, onNewMessage }: ConversationListProps) {
  const { conversations, loading, error, hasMore, loadMore } = useConversations();
  const { currentUserId, labels, connected } = useMessaging();

  const items = useMemo(() => conversations, [conversations]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div
        className="flex items-center justify-between border-b px-4 py-3"
        style={{ borderColor: 'var(--ncm-border)' }}
      >
        <span className="text-sm font-semibold">Messages</span>
        <span className="flex items-center gap-2">
          <span
            title={connected ? 'Realtime connected' : 'Realtime offline'}
            className="inline-block h-2 w-2 rounded-full"
            style={{ background: connected ? '#22c55e' : 'var(--ncm-border)' }}
          />
          {onNewMessage && (
            <button
              type="button"
              onClick={onNewMessage}
              className="rounded-md px-2 py-1 text-xs font-medium"
              style={{ background: 'var(--ncm-accent)', color: 'var(--ncm-accent-foreground)' }}
            >
              {labels.newMessage}
            </button>
          )}
        </span>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {loading && items.length === 0 && (
          <div className="p-4 text-sm" style={{ color: 'var(--ncm-muted)' }}>
            Loading…
          </div>
        )}
        {error && (
          <div className="p-4 text-sm" style={{ color: 'var(--ncm-danger)' }}>
            {error.message}
          </div>
        )}
        {!loading && !error && items.length === 0 && (
          <div className="p-4 text-sm" style={{ color: 'var(--ncm-muted)' }}>
            {labels.emptyConversations}
          </div>
        )}
        {items.map((c) => {
          const active = c.id === activeId;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => onSelect(c)}
              className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors"
              style={{ background: active ? 'var(--ncm-bg-subtle)' : 'transparent' }}
            >
              <Avatar participant={conversationAvatar(c, currentUserId)} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">
                  {conversationTitle(c, currentUserId)}
                </span>
                {c.lastMessage && (
                  <span
                    className="block truncate text-xs"
                    style={{ color: 'var(--ncm-muted)' }}
                  >
                    {c.lastMessage.kind === 'attachment' ? '📎 attachment' : c.lastMessage.body}
                  </span>
                )}
              </span>
              {c.lastMessage && (
                <span className="text-[11px]" style={{ color: 'var(--ncm-muted)' }}>
                  {new Date(c.lastMessage.createdAt).toLocaleDateString()}
                </span>
              )}
            </button>
          );
        })}
        {hasMore && (
          <button
            type="button"
            onClick={loadMore}
            className="w-full py-2 text-center text-xs"
            style={{ color: 'var(--ncm-accent)' }}
          >
            Load more
          </button>
        )}
      </div>
    </div>
  );
}
