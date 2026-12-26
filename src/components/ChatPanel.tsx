import { useMessaging } from '../context';
import type { Conversation } from '../types';
import { Avatar } from './Avatar';
import { Composer } from './Composer';
import { ConversationProvider } from './ConversationProvider';
import { MessageList } from './MessageList';

function headerTitle(c: Conversation, currentUserId: string) {
  if (c.type === 'group') return c.title ?? 'Group';
  const other = c.participants.find((p) => p.externalUserId !== currentUserId);
  return other?.displayName ?? other?.externalUserId ?? 'Conversation';
}

/** Header + scrollable message list + composer for one conversation. */
export function ChatPanel({
  conversation,
  onBack,
}: {
  conversation: Conversation;
  onBack?: () => void;
}) {
  const { currentUserId } = useMessaging();
  const other =
    conversation.type === 'dm'
      ? conversation.participants.find((p) => p.externalUserId !== currentUserId)
      : undefined;

  return (
    <ConversationProvider conversationId={conversation.id}>
      <div className="flex h-full min-h-0 flex-col">
        <div
          className="flex items-center gap-3 border-b px-4 py-3"
          style={{ borderColor: 'var(--ncm-border)' }}
        >
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="text-sm"
              style={{ color: 'var(--ncm-accent)' }}
              aria-label="Back"
            >
              ←
            </button>
          )}
          <Avatar participant={other} size={32} />
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold">
              {headerTitle(conversation, currentUserId)}
            </div>
            {conversation.type === 'group' && (
              <div className="text-xs" style={{ color: 'var(--ncm-muted)' }}>
                {conversation.participants.filter((p) => !p.leftAt).length} members
              </div>
            )}
          </div>
        </div>
        <MessageList conversation={conversation} />
        <Composer />
      </div>
    </ConversationProvider>
  );
}
