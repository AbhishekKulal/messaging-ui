import { createContext, useContext, type ReactNode } from 'react';
import { useMessages } from '../hooks';

type MessagesState = ReturnType<typeof useMessages>;
const Ctx = createContext<MessagesState | null>(null);

/** Shares one useMessages instance between MessageList, Composer, etc. */
export function ConversationProvider({
  conversationId,
  children,
}: {
  conversationId: string;
  children: ReactNode;
}) {
  const state = useMessages(conversationId);
  return <Ctx.Provider value={state}>{children}</Ctx.Provider>;
}

export function useConversationMessages(): MessagesState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useConversationMessages must be used inside <ConversationProvider>');
  return ctx;
}
