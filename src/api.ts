import type { ApiFetch } from './context';
import {
  mapConversation,
  mapMessage,
  type Attachment,
  type Conversation,
  type Message,
} from './types';

async function json<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Messaging API ${res.status}: ${text || res.statusText}`);
  }
  return res.json() as Promise<T>;
}

export function createApi(apiFetch: ApiFetch) {
  const call = (path: string, init?: RequestInit) =>
    apiFetch(path, {
      ...init,
      headers: {
        ...(init?.body ? { 'content-type': 'application/json' } : {}),
        ...init?.headers,
      },
    });

  return {
    async listConversations(opts?: { limit?: number; before?: string }) {
      const q = new URLSearchParams();
      if (opts?.limit) q.set('limit', String(opts.limit));
      if (opts?.before) q.set('before', opts.before);
      const data = await json<{ conversations: unknown[] }>(
        await call(`/conversations${q.size ? `?${q}` : ''}`)
      );
      return data.conversations.map(mapConversation);
    },

    async openDirectMessage(otherUserId: string): Promise<Conversation> {
      return mapConversation(
        await json(
          await call('/conversations/dm', {
            method: 'POST',
            body: JSON.stringify({ otherUserId }),
          })
        )
      );
    },

    async createGroup(title: string, memberIds: string[]): Promise<Conversation> {
      return mapConversation(
        await json(
          await call('/conversations/groups', {
            method: 'POST',
            body: JSON.stringify({ title, memberIds }),
          })
        )
      );
    },

    async addMembers(conversationId: string, memberIds: string[]) {
      return json(
        await call(`/conversations/${conversationId}/members`, {
          method: 'POST',
          body: JSON.stringify({ memberIds }),
        })
      );
    },

    async leaveConversation(conversationId: string) {
      return call(`/conversations/${conversationId}/leave`, { method: 'POST' });
    },

    async listMessages(
      conversationId: string,
      opts?: { limit?: number; before?: string }
    ): Promise<Message[]> {
      const q = new URLSearchParams();
      if (opts?.limit) q.set('limit', String(opts.limit));
      if (opts?.before) q.set('before', opts.before);
      const data = await json<{ messages: unknown[] }>(
        await call(`/conversations/${conversationId}/messages${q.size ? `?${q}` : ''}`)
      );
      return data.messages.map((m) => mapMessage(m as any));
    },

    async sendMessage(
      conversationId: string,
      input: { clientMessageId: string; body?: string; attachment?: Attachment }
    ): Promise<Message> {
      const kind = input.attachment ? 'attachment' : 'text';
      return mapMessage(
        await json(
          await call(`/conversations/${conversationId}/messages`, {
            method: 'POST',
            body: JSON.stringify({ kind, ...input }),
          })
        )
      );
    },

    async markRead(conversationId: string, messageId: string) {
      return call(`/conversations/${conversationId}/messages/read`, {
        method: 'POST',
        body: JSON.stringify({ messageId }),
      });
    },
  };
}

export type MessagingApi = ReturnType<typeof createApi>;
