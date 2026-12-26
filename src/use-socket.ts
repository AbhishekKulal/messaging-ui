import { useEffect, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import type { MessagingConfig } from './context';

/**
 * Connects to messaging-service with a fresh single-use ticket per
 * (re)connection. Disabled entirely when socketUrl/getTicket are absent.
 */
export function useMessagingSocket(config: Pick<MessagingConfig, 'socketUrl' | 'getTicket'>) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const { socketUrl, getTicket } = config;

  useEffect(() => {
    if (!socketUrl || !getTicket) {
      setSocket(null);
      setConnected(false);
      return;
    }

    const s = io(socketUrl, {
      transports: ['websocket'],
      // Single-use ticket minted per attempt; never reuse.
      auth: async (cb) => {
        try {
          cb({ ticket: await getTicket() });
        } catch {
          cb({ ticket: '' });
        }
      },
    });
    setSocket(s);

    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);
    s.on('connect', onConnect);
    s.on('disconnect', onDisconnect);

    return () => {
      s.off('connect', onConnect);
      s.off('disconnect', onDisconnect);
      s.disconnect();
      setSocket(null);
      setConnected(false);
    };
  }, [socketUrl, getTicket]);

  return { socket, connected };
}
