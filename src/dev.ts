import type { ApiFetch } from './context';

/**
 * DEV-ONLY transport: injects the tenant service secret directly into browser
 * requests. Only usable against a local messaging-service — in production the
 * secret must stay server-side behind the host's proxy/BFF.
 */
export function createLocalDevTransport({
  baseUrl = 'http://localhost:4100',
  appId,
  serviceSecret,
  externalUserId,
}: {
  baseUrl?: string;
  appId: string;
  serviceSecret: string;
  externalUserId: string;
}): { apiFetch: ApiFetch; socketUrl: string; getTicket: () => Promise<string> } {
  const tenantBase = `${baseUrl}/apps/${appId}`;

  const apiFetch: ApiFetch = (path, init) =>
    fetch(`${tenantBase}${path}`, {
      ...init,
      headers: {
        'x-service-secret': serviceSecret,
        'x-external-user-id': externalUserId,
        ...init?.headers,
      },
    });

  const getTicket = async () => {
    const res = await fetch(`${tenantBase}/socket-tickets`, {
      method: 'POST',
      headers: {
        'x-service-secret': serviceSecret,
        'content-type': 'application/json',
      },
      body: JSON.stringify({ externalUserId }),
    });
    if (!res.ok) throw new Error(`socket ticket failed: ${res.status}`);
    const data = (await res.json()) as { ticket: string };
    return data.ticket;
  };

  return { apiFetch, socketUrl: baseUrl, getTicket };
}
