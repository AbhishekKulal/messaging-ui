/** Wire + domain types matching messaging-service payloads. */

export type MessageKind = 'text' | 'attachment' | 'system';

export interface Attachment {
  url: string;
  mimeType?: string;
  name?: string;
  size?: number;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  clientMessageId: string;
  kind: MessageKind;
  body: string | null;
  attachment: Attachment | null;
  createdAt: string;
}

export interface Participant {
  externalUserId: string;
  role: 'admin' | 'member';
  joinedAt: string;
  leftAt: string | null;
  lastReadMessageId: string | null;
  displayName?: string;
  avatarUrl?: string;
}

export type ConversationType = 'dm' | 'group';

export interface Conversation {
  id: string;
  type: ConversationType;
  title: string | null;
  createdBy: string;
  createdAt: string;
  myRole: 'admin' | 'member';
  lastReadMessageId: string | null;
  participants: Participant[];
  lastMessage?: Message | null;
  lastMessageAt?: string | null;
}

export interface TypingEvent {
  conversationId: string;
  userId: string;
  isTyping: boolean;
}

export interface MessageCreatedEvent {
  conversationId: string;
  message: Message;
  senderId: string;
}

export interface MessageReadEvent {
  conversationId: string;
  readerId: string;
  messageId: string;
}

/** Raw row shapes returned by the service (snake_case). */
export interface RawMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  client_message_id: string;
  kind: MessageKind;
  body: string | null;
  attachment: Attachment | null;
  created_at: string;
}

/** Service timestamps are epoch-ms strings (e.g. "1796976178800") or ISO. */
function toIso(v: unknown): string {
  if (v == null) return '';
  if (typeof v === 'number' || (typeof v === 'string' && /^\d+$/.test(v))) {
    return new Date(Number(v)).toISOString();
  }
  return String(v);
}

export function mapMessage(raw: RawMessage & Partial<Message>): Message {
  return {
    id: raw.id,
    conversationId: raw.conversation_id ?? raw.conversationId,
    senderId: raw.sender_id ?? raw.senderId,
    clientMessageId: raw.client_message_id ?? raw.clientMessageId,
    kind: raw.kind,
    body: raw.body ?? null,
    attachment: raw.attachment ?? null,
    createdAt: toIso(raw.created_at ?? raw.createdAt),
  };
}

export function mapConversation(raw: any): Conversation {
  return {
    id: raw.id,
    type: raw.type ?? raw.kind ?? (raw.is_group ? 'group' : 'dm'),
    title: raw.title ?? null,
    createdBy: raw.created_by ?? raw.createdBy,
    createdAt: toIso(raw.created_at ?? raw.createdAt),
    myRole: raw.my_role ?? raw.myRole ?? 'member',
    lastReadMessageId: raw.last_read_message_id ?? raw.lastReadMessageId ?? null,
    participants: (raw.participants ?? []).map((p: any) => ({
      externalUserId: p.external_user_id ?? p.externalUserId,
      role: p.role ?? 'member',
      joinedAt: toIso(p.joined_at ?? p.joinedAt),
      leftAt: p.left_at != null || p.leftAt != null ? toIso(p.left_at ?? p.leftAt) : null,
      lastReadMessageId: p.last_read_message_id ?? p.lastReadMessageId ?? null,
      displayName: p.display_name ?? p.displayName,
      avatarUrl: p.avatar_url ?? p.avatarUrl,
    })),
    lastMessage: raw.last_message ? mapMessage(raw.last_message) : raw.lastMessage ?? null,
    lastMessageAt:
      raw.last_message_at != null ? toIso(raw.last_message_at) : raw.lastMessageAt ?? null,
  };
}
