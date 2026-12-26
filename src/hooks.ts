import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createApi } from './api';
import { useMessaging } from './context';
import {
  mapMessage,
  type Conversation,
  type Message,
  type MessageCreatedEvent,
  type MessageReadEvent,
  type TypingEvent,
} from './types';

export function useMessagingApi() {
  const { apiFetch } = useMessaging();
  return useMemo(() => createApi(apiFetch), [apiFetch]);
}

export function useConversations() {
  const api = useMessagingApi();
  const { socket } = useMessaging();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [hasMore, setHasMore] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const list = await api.listConversations({ limit: 50 });
      setConversations(list);
      setHasMore(list.length === 50);
      setError(null);
    } catch (e) {
      setError(e as Error);
    } finally {
      setLoading(false);
    }
  }, [api]);

  const loadMore = useCallback(async () => {
    setConversations((prev) => {
      const last = prev[prev.length - 1];
      if (!last) return prev;
      void api
        .listConversations({
          limit: 50,
          // Service cursor is the epoch-ms activity time, not a conversation ID.
          before: String(
            Date.parse(last.lastMessage?.createdAt || last.lastMessageAt || last.createdAt)
          ),
        })
        .then((list) => {
          setConversations((cur) => [...cur, ...list]);
          setHasMore(list.length === 50);
        });
      return prev;
    });
  }, [api]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  // Live updates: bump conversation + attach lastMessage on new messages.
  useEffect(() => {
    if (!socket) return;
    const onCreated = (e: { conversationId: string; message: any; senderId: string }) => {
      const message = mapMessage(e.message);
      setConversations((prev) => {
        const idx = prev.findIndex((c) => c.id === e.conversationId);
        if (idx === -1) {
          void refresh(); // unknown conversation (e.g. new DM) — refetch
          return prev;
        }
        const updated = { ...prev[idx], lastMessage: message };
        return [updated, ...prev.filter((_, i) => i !== idx)];
      });
    };
    socket.on('message.created', onCreated);
    return () => {
      socket.off('message.created', onCreated);
    };
  }, [socket, refresh]);

  return { conversations, loading, error, hasMore, refresh, loadMore };
}

export function useMessages(conversationId: string | null) {
  const api = useMessagingApi();
  const { socket, currentUserId, features } = useMessaging();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [typingUsers, setTypingUsers] = useState<Record<string, number>>({});
  const lastReadRef = useRef<string | null>(null);

  useEffect(() => {
    if (!conversationId) {
      setMessages([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    lastReadRef.current = null;
    api
      .listMessages(conversationId, { limit: 50 })
      .then((list) => {
        if (cancelled) return;
        setMessages(list.slice().reverse()); // API returns newest-first
        setHasMore(list.length === 50);
        setError(null);
      })
      .catch((e) => !cancelled && setError(e as Error))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [api, conversationId]);

  const loadOlder = useCallback(async () => {
    if (!conversationId || messages.length === 0) return;
    const oldest = messages[0];
    const older = await api.listMessages(conversationId, { limit: 50, before: oldest.id });
    setMessages((prev) => [...older.slice().reverse(), ...prev]);
    setHasMore(older.length === 50);
  }, [api, conversationId, messages]);

  const send = useCallback(
    async (body: string) => {
      if (!conversationId) return;
      const clientMessageId =
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const message = await api.sendMessage(conversationId, { clientMessageId, body });
      setMessages((prev) =>
        prev.some((m) => m.clientMessageId === message.clientMessageId)
          ? prev
          : [...prev, message]
      );
      return message;
    },
    [api, conversationId]
  );

  const markRead = useCallback(
    (message: Message) => {
      if (!features.readReceipts || !conversationId) return;
      if (message.senderId === currentUserId) return;
      if (lastReadRef.current === message.id) return;
      lastReadRef.current = message.id;
      void api.markRead(conversationId, message.id).catch(() => {});
    },
    [api, conversationId, currentUserId, features.readReceipts]
  );

  const sendTyping = useCallback(
    (isTyping: boolean) => {
      if (!socket || !features.typingIndicators || !conversationId) return;
      socket.emit('typing', { conversationId, isTyping });
    },
    [socket, conversationId, features.typingIndicators]
  );

  // Realtime: incoming messages, read receipts, typing.
  useEffect(() => {
    if (!socket || !conversationId) return;

    const onCreated = (e: MessageCreatedEvent) => {
      if (e.conversationId !== conversationId) return;
      const message = mapMessage(e.message as any);
      setMessages((prev) =>
        prev.some((m) => m.id === message.id || m.clientMessageId === message.clientMessageId)
          ? prev
          : [...prev, message]
      );
      setTypingUsers((prev) => {
        if (!prev[e.senderId]) return prev;
        const next = { ...prev };
        delete next[e.senderId];
        return next;
      });
    };
    const onRead = (_e: MessageReadEvent) => {
      // consumers can layer richer receipt UI; invalidate cheaply via state touch
      setMessages((prev) => prev);
    };
    const onTyping = (e: TypingEvent) => {
      if (e.conversationId !== conversationId || e.userId === currentUserId) return;
      setTypingUsers((prev) => ({ ...prev, [e.userId]: Date.now() }));
      if (!e.isTyping) {
        setTypingUsers((prev) => {
          const next = { ...prev };
          delete next[e.userId];
          return next;
        });
      }
    };

    socket.on('message.created', onCreated);
    socket.on('message.read', onRead);
    socket.on('typing', onTyping);
    return () => {
      socket.off('message.created', onCreated);
      socket.off('message.read', onRead);
      socket.off('typing', onTyping);
    };
  }, [socket, conversationId, currentUserId]);

  // Expire typing indicators after 4s of silence.
  useEffect(() => {
    const t = setInterval(() => {
      setTypingUsers((prev) => {
        const now = Date.now();
        const stale = Object.keys(prev).filter((id) => now - prev[id] > 4000);
        if (!stale.length) return prev;
        const next = { ...prev };
        stale.forEach((id) => delete next[id]);
        return next;
      });
    }, 1500);
    return () => clearInterval(t);
  }, []);

  return {
    messages,
    loading,
    error,
    hasMore,
    loadOlder,
    send,
    markRead,
    sendTyping,
    typingUserIds: Object.keys(typingUsers),
  };
}
