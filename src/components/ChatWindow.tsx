import { useState } from 'react';
import type { Conversation } from '../types';
import { ChatPanel } from './ChatPanel';
import { ConversationList } from './ConversationList';

export interface ChatWindowProps {
  /** Externally controlled selection, e.g. deep-linking to a conversation. */
  conversationId?: string | null;
  /** Render the list beside the panel (desktop) instead of swapping (mobile). */
  layout?: 'responsive' | 'split';
}

/**
 * Full messaging surface: conversation list + active chat panel.
 * On small containers it swaps between list and chat; `layout="split"`
 * always shows both side by side.
 */
export function ChatWindow({ conversationId, layout = 'responsive' }: ChatWindowProps) {
  const [selected, setSelected] = useState<Conversation | null>(null);

  return (
    <div className="flex h-full min-h-0" style={{ background: 'var(--ncm-bg)' }}>
      <div
        className={`h-full w-full min-h-0 flex-col border-r sm:flex sm:w-72 sm:shrink-0 ${
          selected && layout === 'responsive' ? 'hidden' : 'flex'
        } ${layout === 'split' ? 'flex' : ''}`}
        style={{ borderColor: 'var(--ncm-border)' }}
      >
        <ConversationList
          activeId={conversationId ?? selected?.id}
          onSelect={setSelected}
        />
      </div>
      <div
        className={`h-full min-w-0 flex-1 flex-col sm:flex ${
          selected && layout === 'responsive' ? 'flex' : 'hidden'
        } ${layout === 'split' ? 'flex' : ''}`}
      >
        {selected ? (
          <ChatPanel
            conversation={selected}
            onBack={layout === 'responsive' ? () => setSelected(null) : undefined}
          />
        ) : (
          <div
            className="hidden h-full items-center justify-center text-sm sm:flex"
            style={{ color: 'var(--ncm-muted)' }}
          >
            Select a conversation
          </div>
        )}
      </div>
    </div>
  );
}
