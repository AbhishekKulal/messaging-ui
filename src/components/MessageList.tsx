import { useEffect, useRef } from 'react';
import { useMessaging } from '../context';
import type { Conversation, Message } from '../types';
import { Avatar } from './Avatar';
import { useConversationMessages } from './ConversationProvider';

function isMine(m: Message, currentUserId: string) {
  return m.senderId === currentUserId;
}

function senderName(c: Conversation, senderId: string, currentUserId: string, you: string) {
  if (senderId === currentUserId) return you;
  const p = c.participants.find((x) => x.externalUserId === senderId);
  return p?.displayName ?? senderId;
}

export function MessageList({ conversation }: { conversation: Conversation }) {
  const { currentUserId, labels, features } = useMessaging();
  const { messages, loading, error, hasMore, loadOlder, markRead, typingUserIds } =
    useConversationMessages();
  const bottomRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom on new messages (when already near the bottom).
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const nearBottom = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 160;
    if (nearBottom) bottomRef.current?.scrollIntoView({ block: 'end' });
  }, [messages.length, typingUserIds.length]);

  // Mark incoming latest message as read.
  useEffect(() => {
    const last = messages[messages.length - 1];
    if (last) markRead(last);
  }, [messages, markRead]);

  return (
    <div ref={scrollerRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
      {hasMore && (
        <button
          type="button"
          onClick={loadOlder}
          className="mx-auto mb-3 block text-xs"
          style={{ color: 'var(--ncm-accent)' }}
        >
          Load earlier messages
        </button>
      )}
      {loading && messages.length === 0 && (
        <div className="py-8 text-center text-sm" style={{ color: 'var(--ncm-muted)' }}>
          Loading…
        </div>
      )}
      {error && (
        <div className="py-4 text-center text-sm" style={{ color: 'var(--ncm-danger)' }}>
          {error.message}
        </div>
      )}
      {!loading && messages.length === 0 && (
        <div className="py-8 text-center text-sm" style={{ color: 'var(--ncm-muted)' }}>
          {labels.emptyMessages}
        </div>
      )}

      <ol className="flex flex-col gap-1.5">
        {messages.map((m, i) => {
          const mine = isMine(m, currentUserId);
          const prev = messages[i - 1];
          const showSender =
            conversation.type === 'group' && !mine && prev?.senderId !== m.senderId;
          return (
            <li key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] ${mine ? 'items-end' : 'items-start'} flex flex-col`}>
                {showSender && (
                  <span className="mb-0.5 flex items-center gap-1.5 text-[11px]" style={{ color: 'var(--ncm-muted)' }}>
                    <Avatar
                      participant={conversation.participants.find(
                        (p) => p.externalUserId === m.senderId
                      )}
                      size={16}
                    />
                    {senderName(conversation, m.senderId, currentUserId, labels.you)}
                  </span>
                )}
                <div
                  className="px-3 py-2 text-sm whitespace-pre-wrap break-words"
                  style={{
                    borderRadius: 'var(--ncm-radius)',
                    background: mine ? 'var(--ncm-accent)' : 'var(--ncm-bg-incoming)',
                    color: mine ? 'var(--ncm-accent-foreground)' : 'var(--ncm-foreground)',
                  }}
                >
                  {m.kind === 'attachment' && m.attachment ? (
                    <a
                      href={m.attachment.url}
                      target="_blank"
                      rel="noreferrer"
                      className="underline"
                    >
                      {m.attachment.name ?? m.attachment.url}
                    </a>
                  ) : (
                    m.body
                  )}
                </div>
                <span className="mt-0.5 text-[10px]" style={{ color: 'var(--ncm-muted)' }}>
                  {new Date(m.createdAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                  {mine && features.readReceipts && ' · sent'}
                </span>
              </div>
            </li>
          );
        })}
      </ol>

      {features.typingIndicators && typingUserIds.length > 0 && (
        <div className="mt-2 text-xs italic" style={{ color: 'var(--ncm-muted)' }}>
          {typingUserIds
            .map((id) => senderName(conversation, id, currentUserId, labels.you))
            .join(', ')}{' '}
          {labels.typing}
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
}
