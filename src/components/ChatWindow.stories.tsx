import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { MessagingProvider } from '../context';
import { createMockApiFetch } from '../mock';
import type { Conversation } from '../types';
import { ChatPanel } from './ChatPanel';
import { ChatWindow } from './ChatWindow';
import { ConversationList } from './ConversationList';

const meta: Meta = {
  title: 'Messaging/ChatWindow',
  parameters: { layout: 'fullscreen' },
};
export default meta;

const dm: Conversation = {
  id: 'conv-1',
  type: 'dm',
  title: null,
  createdBy: 'user-me',
  createdAt: new Date().toISOString(),
  myRole: 'member',
  lastReadMessageId: null,
  participants: [
    { externalUserId: 'user-me', role: 'member', joinedAt: '', leftAt: null, lastReadMessageId: null },
    { externalUserId: 'user-asha', role: 'member', joinedAt: '', leftAt: null, lastReadMessageId: null, displayName: 'Asha Rao' },
  ],
};

function Shell({ children, theme }: { children: React.ReactNode; theme?: Record<string, string> }) {
  return (
    <MessagingProvider
      currentUserId="user-me"
      apiFetch={createMockApiFetch()}
      theme={theme as never}
    >
      <div style={{ height: '100vh' }}>{children}</div>
    </MessagingProvider>
  );
}

export const Responsive: StoryObj = {
  render: () => (
    <Shell>
      <ChatWindow />
    </Shell>
  ),
};

export const Split: StoryObj = {
  render: () => (
    <Shell>
      <ChatWindow layout="split" />
    </Shell>
  ),
};

export const ThemedGreen: StoryObj = {
  render: () => (
    <Shell theme={{ accent: '#16a34a', bgIncoming: '#f0fdf4', radius: '1rem' }}>
      <ChatWindow layout="split" />
    </Shell>
  ),
};

export const Dark: StoryObj = {
  render: () => (
    <Shell
      theme={{
        accent: '#8b5cf6',
        accentForeground: '#ffffff',
        bg: '#0f172a',
        bgSubtle: '#1e293b',
        bgIncoming: '#1e293b',
        foreground: '#e2e8f0',
        muted: '#94a3b8',
        border: '#334155',
      }}
    >
      <ChatWindow layout="split" />
    </Shell>
  ),
};

export const PanelOnly: StoryObj = {
  render: () => (
    <Shell>
      <ChatPanel conversation={dm} onBack={() => {}} />
    </Shell>
  ),
};

export const ListOnly: StoryObj = {
  render: () => {
    const [active, setActive] = useState<Conversation | null>(null);
    return (
      <Shell>
        <div style={{ height: '100%', width: 320, borderRight: '1px solid var(--ncm-border)' }}>
          <ConversationList activeId={active?.id} onSelect={setActive} />
        </div>
      </Shell>
    );
  },
};
