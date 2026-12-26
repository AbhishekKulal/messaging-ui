export { MessagingProvider, useMessaging } from './context';
export type {
  MessagingConfig,
  MessagingFeatures,
  MessagingLabels,
  MessagingProviderProps,
  MessagingTheme,
  ApiFetch,
} from './context';

export { useMessagingApi, useConversations, useMessages } from './hooks';
export { useMessagingSocket } from './use-socket';

// DEV-ONLY: leaks the tenant service secret to the browser. Local testing only.
export { createLocalDevTransport } from './dev';
export { createMockApiFetch } from './mock';

export { ConversationProvider, useConversationMessages } from './components/ConversationProvider';
export { ChatWindow } from './components/ChatWindow';
export type { ChatWindowProps } from './components/ChatWindow';
export { ChatPanel } from './components/ChatPanel';
export { ConversationList } from './components/ConversationList';
export type { ConversationListProps } from './components/ConversationList';
export { MessageList } from './components/MessageList';
export { Composer } from './components/Composer';
export { Avatar } from './components/Avatar';

export type {
  Attachment,
  Conversation,
  ConversationType,
  Message,
  MessageCreatedEvent,
  MessageKind,
  MessageReadEvent,
  Participant,
  TypingEvent,
} from './types';
