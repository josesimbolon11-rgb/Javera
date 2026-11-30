import type { Response } from 'express';

export type RealtimeEventType =
  | 'connected'
  | 'booking:created'
  | 'booking:updated'
  | 'place:created'
  | 'place:updated'
  | 'place:deleted'
  | 'category:changed'
  | 'review:changed'
  | 'notification:new';

export interface RealtimeEvent {
  type: RealtimeEventType;
  scope: 'all' | 'admin' | 'user';
  targetUserId?: string;
  payload?: Record<string, unknown>;
  timestamp: string;
}

interface SseClient {
  id: string;
  userId: string;
  role: 'user' | 'admin';
  res: Response;
  heartbeat: ReturnType<typeof setInterval>;
}

declare global {
  var _javeraSseClients: Set<SseClient> | undefined;
}

const getClientSet = (): Set<SseClient> => {
  if (!globalThis._javeraSseClients) {
    globalThis._javeraSseClients = new Set<SseClient>();
  }
  return globalThis._javeraSseClients;
};

const writeSsePacket = (res: Response, eventName: string, data: unknown): void => {
  try {
    res.write(`event: ${eventName}\n`);
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  } catch {
    // Client socket likely closed; cleanup happens on close event
  }
};

export const registerSseClient = (
  userId: string,
  role: 'user' | 'admin',
  res: Response
): (() => void) => {
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  if (typeof res.flushHeaders === 'function') {
    res.flushHeaders();
  }

  const clientId = `${userId}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  const heartbeat = setInterval(() => {
    try {
      res.write(': keepalive\n\n');
    } catch {
      // Ignore write error on dead socket
    }
  }, 20000);
  heartbeat.unref?.();

  const client: SseClient = { id: clientId, userId, role, res, heartbeat };
  const clients = getClientSet();
  clients.add(client);

  writeSsePacket(res, 'connected', {
    type: 'connected',
    timestamp: new Date().toISOString(),
  });

  const cleanup = () => {
    clearInterval(heartbeat);
    clients.delete(client);
  };

  res.on('close', cleanup);
  return cleanup;
};

export const publishRealtimeEvent = (
  event: Omit<RealtimeEvent, 'timestamp'>
): void => {
  const clients = getClientSet();
  if (clients.size === 0) return;

  const fullEvent: RealtimeEvent = {
    ...event,
    timestamp: new Date().toISOString(),
  };

  for (const client of clients) {
    let shouldSend = false;
    if (fullEvent.scope === 'all') {
      shouldSend = true;
    } else if (fullEvent.scope === 'admin') {
      shouldSend = client.role === 'admin';
    } else if (fullEvent.scope === 'user') {
      shouldSend =
        Boolean(fullEvent.targetUserId && client.userId === fullEvent.targetUserId) ||
        client.role === 'admin';
    }

    if (shouldSend) {
      writeSsePacket(client.res, fullEvent.type, fullEvent);
    }
  }
};
