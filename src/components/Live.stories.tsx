import type { Meta, StoryObj } from '@storybook/react-vite';
import { MessagingProvider } from '../context';
import { createLocalDevTransport } from '../dev';
import { ChatWindow } from './ChatWindow';

const meta: Meta = {
  title: 'Messaging/Live (local service)',
  parameters: { layout: 'fullscreen' },
};
export default meta;

/**
 * Talks to a real messaging-service on localhost. Prerequisites:
 *   1. docker compose up -d postgres   (in messaging-service/)
 *   2. npm run dev                     (in messaging-service/)
 *   3. POST /admin/apps to register appId 'neta-connect'
 *   4. PUT /apps/neta-connect/users/{userId} for 'user-me' and a peer
 */
export const LocalService: StoryObj = {
  args: {
    baseUrl: 'http://localhost:4100',
    appId: 'neta-connect',
    serviceSecret: 'paste-service-secret-here',
    userId: 'user-me',
  },
  render: ({ baseUrl, appId, serviceSecret, userId }: any) => {
    const transport = createLocalDevTransport({
      baseUrl,
      appId,
      serviceSecret,
      externalUserId: userId,
    });
    return (
      <MessagingProvider
        currentUserId={userId}
        apiFetch={transport.apiFetch}
        socketUrl={transport.socketUrl}
        getTicket={transport.getTicket}
      >
        <div style={{ height: '100vh' }}>
          <ChatWindow />
        </div>
      </MessagingProvider>
    );
  },
};
