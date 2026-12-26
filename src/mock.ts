import type { ApiFetch } from './context';

const now = Date.now();
const iso = (msAgo: number) => new Date(now - msAgo).toISOString();

const conversations = [
  {
    id: 'conv-1',
    type: 'dm',
    title: null,
    created_by: 'user-me',
    created_at: iso(86400000),
    my_role: 'member',
    last_read_message_id: null,
    participants: [
      { external_user_id: 'user-me', role: 'member', joined_at: iso(86400000), left_at: null, last_read_message_id: null },
      {
        external_user_id: 'user-asha',
        role: 'member',
        joined_at: iso(86400000),
        left_at: null,
        last_read_message_id: null,
        display_name: 'Asha Rao',
      },
    ],
    last_message: {
      id: 'm2',
      conversation_id: 'conv-1',
      sender_id: 'user-asha',
      client_message_id: 'cm-2',
      kind: 'text',
      body: 'See you at the town hall tomorrow?',
      attachment: null,
      created_at: iso(3600000),
    },
  },
  {
    id: 'conv-2',
    type: 'group',
    title: 'Ward 12 volunteers',
    created_by: 'user-me',
    created_at: iso(604800000),
    my_role: 'admin',
    last_read_message_id: null,
    participants: [
      { external_user_id: 'user-me', role: 'admin', joined_at: iso(604800000), left_at: null, last_read_message_id: null },
      { external_user_id: 'user-asha', role: 'member', joined_at: iso(604800000), left_at: null, last_read_message_id: null, display_name: 'Asha Rao' },
      { external_user_id: 'user-vikram', role: 'member', joined_at: iso(604800000), left_at: null, last_read_message_id: null, display_name: 'Vikram S' },
    ],
    last_message: {
      id: 'm5',
      conversation_id: 'conv-2',
      sender_id: 'user-vikram',
      client_message_id: 'cm-5',
      kind: 'text',
      body: 'Poster drafts are up for review.',
      attachment: null,
      created_at: iso(7200000),
    },
  },
];

const messagesByConversation: Record<string, any[]> = {
  'conv-1': [
    {
      id: 'm2',
      conversation_id: 'conv-1',
      sender_id: 'user-asha',
      client_message_id: 'cm-2',
      kind: 'text',
      body: 'See you at the town hall tomorrow?',
      attachment: null,
      created_at: iso(3600000),
    },
    {
      id: 'm1',
      conversation_id: 'conv-1',
      sender_id: 'user-me',
      client_message_id: 'cm-1',
      kind: 'text',
      body: 'Hi Asha — did the survey results come in?',
      attachment: null,
      created_at: iso(7200000),
    },
  ],
  'conv-2': [
    {
      id: 'm5',
      conversation_id: 'conv-2',
      sender_id: 'user-vikram',
      client_message_id: 'cm-5',
      kind: 'text',
      body: 'Poster drafts are up for review.',
      attachment: null,
      created_at: iso(7200000),
    },
    {
      id: 'm4',
      conversation_id: 'conv-2',
      sender_id: 'user-asha',
      client_message_id: 'cm-4',
      kind: 'text',
      body: 'Can we move the booth near the bus stand?',
      attachment: null,
      created_at: iso(10800000),
    },
    {
      id: 'm3',
      conversation_id: 'conv-2',
      sender_id: 'user-me',
      client_message_id: 'cm-3',
      kind: 'text',
      body: 'Welcome everyone — this group coordinates the Ward 12 drive.',
      attachment: null,
      created_at: iso(86400000),
    },
  ],
};

function respond(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

/** In-memory ApiFetch for Storybook and local validation. */
export function createMockApiFetch(): ApiFetch {
  return async (path, init) => {
    const [pathname, query] = path.split('?');
    const parts = pathname.split('/').filter(Boolean);

    if (pathname === '/conversations') {
      return respond({ conversations });
    }
    if (pathname === '/conversations/dm') {
      return respond(conversations[0]);
    }
    if (parts[0] === 'conversations' && parts[3] === 'read') {
      return respond({});
    }
    if (
      parts[0] === 'conversations' &&
      parts[2] === 'messages' &&
      parts.length === 3 &&
      init?.method === 'POST'
    ) {
      const payload = JSON.parse(String(init.body));
      const msg = {
        id: `m-${Date.now()}`,
        conversation_id: parts[1],
        sender_id: 'user-me',
        client_message_id: payload.clientMessageId,
        kind: payload.kind,
        body: payload.body ?? null,
        attachment: payload.attachment ?? null,
        created_at: new Date().toISOString(),
      };
      messagesByConversation[parts[1]] = [msg, ...(messagesByConversation[parts[1]] ?? [])];
      return respond(msg, 201);
    }
    if (parts[0] === 'conversations' && parts[2] === 'messages' && parts.length === 3) {
      return respond({ messages: messagesByConversation[parts[1]] ?? [] });
    }
    void query;
    return respond({ error: `unmocked ${init?.method ?? 'GET'} ${path}` }, 404);
  };
}
