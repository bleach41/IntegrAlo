import type { AlarmRecord, NodeInfo, RealtimeEvent, TelemetrySample } from '@integralo/contract';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { create } from 'zustand';
import { useSession } from '@/features/auth/session.store';
import { relocatePairedServer, serverReachable } from '@/features/pairing/relocate';
import { HISTORY_WINDOW_MS, queryKeys } from './queries';

export type RealtimeStatus = 'connecting' | 'live' | 'offline';

/**
 * `lost`: the connection dropped and is not live again yet. Unlike `status`, it does not go back
 * and forth with each reconnection attempt (connecting → offline → connecting…), so what depends
 * on it (cards shown as stale) does not flicker while the client retries.
 */
export const useRealtimeStatus = create<{ status: RealtimeStatus; lost: boolean; set(status: RealtimeStatus): void }>((set) => ({
  status: 'connecting',
  lost: false,
  set: (status) => set((s) => ({ status, lost: status === 'live' ? false : status === 'offline' ? true : s.lost })),
}));

const MAX_RETRY_MS = 30_000;
/** Close code the core uses when the session is not valid. */
const CLOSE_UNAUTHORIZED = 4001;
/** Failed attempts in a row (about 7 s offline) before looking for the server at another address. */
const RELOCATE_AFTER_ATTEMPTS = 3;
/** Wait for the auth reply of a new connection, before the core has told its heartbeat. */
const CONNECT_TIMEOUT_MS = 25_000;
/** Heartbeats that may be missed before the connection is taken as dead. */
const MISSED_HEARTBEATS = 2.5;

/**
 * Keeps one WebSocket to the core while signed in and writes every pushed change into
 * the query cache, so screens update without polling. Reconnects with exponential
 * backoff (1 s, 2 s, 4 s… up to 30 s) and resynchronises everything after reconnecting,
 * since changes made while disconnected were not received. If the server stays unreachable,
 * the paired server is looked for at another address (its IP may have changed).
 * A connection can also die silently (out of Wi-Fi range): the core sends a heartbeat, and
 * when nothing at all arrives for MISSED_HEARTBEATS of them the socket is dropped and the
 * screen shows "Sin conexión" instead of frozen data marked as live.
 */
export function useRealtime(): void {
  const queryClient = useQueryClient();
  const serverUrl = useSession((s) => s.serverUrl);
  const token = useSession((s) => s.token);
  const setStatus = useRealtimeStatus((s) => s.set);

  useEffect(() => {
    if (!serverUrl || !token) return;
    let socket: WebSocket | undefined;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    let silenceTimer: ReturnType<typeof setTimeout> | undefined;
    /** Told by the core when signing in; older cores send no heartbeat, so silence is not watched. */
    let heartbeatMs: number | undefined;
    let attempt = 0;
    let stopped = false;

    /** Any message proves the connection is alive: restart the wait for the next one. */
    const watchSilence = () => {
      clearTimeout(silenceTimer);
      if (heartbeatMs) silenceTimer = setTimeout(dropDeadSocket, heartbeatMs * MISSED_HEARTBEATS);
    };

    /**
     * Nothing arrived for too long: the connection died without closing. Its close event may
     * itself take minutes to come, so the socket is abandoned and a new one started now.
     */
    const dropDeadSocket = () => {
      const dead = socket;
      if (dead) {
        dead.onopen = dead.onmessage = dead.onclose = null;
        dead.close();
      }
      lost();
    };

    /** The connection is gone (closed or dead): show it and try again with backoff. */
    const lost = () => {
      clearTimeout(silenceTimer);
      setStatus('offline');
      if (stopped) return;
      retryTimer = setTimeout(connect, Math.min(MAX_RETRY_MS, 1000 * 2 ** attempt++));
      // Found elsewhere, the session store gets the new address and this effect restarts there.
      if (attempt >= RELOCATE_AFTER_ATTEMPTS) void relocatePairedServer();
    };

    const handle = (message: RealtimeEvent) => {
      switch (message.event) {
        case 'auth':
          attempt = 0;
          heartbeatMs = message.data.heartbeatMs;
          watchSilence();
          serverReachable();
          setStatus('live');
          void queryClient.invalidateQueries();
          break;
        case 'node':
          queryClient.setQueryData<NodeInfo[]>(queryKeys.nodes, (nodes) => upsert(nodes, message.data, (n) => n.id));
          break;
        case 'telemetry': {
          const { nodeId, sample } = message.data;
          queryClient.setQueryData(queryKeys.latest(nodeId), sample);
          // Extend the trend only if it is loaded, dropping samples older than the window.
          queryClient.setQueryData<TelemetrySample[]>(queryKeys.history(nodeId), (history) => {
            if (!history) return history;
            const from = sample.receivedAt - HISTORY_WINDOW_MS;
            return [...history.filter((s) => s.receivedAt >= from), sample];
          });
          break;
        }
        case 'alarm':
          queryClient.setQueryData<AlarmRecord[]>(queryKeys.openAlarms, (alarms) =>
            message.data.state === 'closed'
              ? alarms?.filter((a) => a.id !== message.data.id)
              : upsert(alarms, message.data, (a) => a.id),
          );
          break;
        case 'command':
          queryClient.setQueryData(queryKeys.command(message.data.id), message.data);
          // A confirmation carries the node's whole state: it is the newest known one.
          if (message.data.status === 'confirmed' && message.data.state) queryClient.setQueryData(queryKeys.nodeState(message.data.nodeId), message.data.state);
          break;
      }
    };

    const connect = () => {
      setStatus('connecting');
      socket = new WebSocket(`${serverUrl.replace(/^http/, 'ws')}/api/ws`);
      // An attempt that hangs without any answer counts as lost too.
      heartbeatMs = undefined;
      clearTimeout(silenceTimer);
      silenceTimer = setTimeout(dropDeadSocket, CONNECT_TIMEOUT_MS);
      // The token travels in the first message, not in the URL.
      socket.onopen = () => socket?.send(JSON.stringify({ event: 'auth', data: { token } }));
      socket.onmessage = (e) => {
        watchSilence();
        try {
          handle(JSON.parse(String(e.data)) as RealtimeEvent);
        } catch {
          // Ignore malformed messages.
        }
      };
      socket.onclose = (e) => {
        if (!stopped && e.code === CLOSE_UNAUTHORIZED) {
          clearTimeout(silenceTimer);
          setStatus('offline');
          void useSession.getState().logout();
          return;
        }
        lost();
      };
    };

    connect();
    return () => {
      stopped = true;
      clearTimeout(retryTimer);
      clearTimeout(silenceTimer);
      socket?.close();
    };
  }, [serverUrl, token, queryClient, setStatus]);
}

function upsert<T>(items: T[] | undefined, item: T, id: (x: T) => string | number): T[] | undefined {
  if (!items) return items; // not loaded yet: the first query will bring it
  const index = items.findIndex((x) => id(x) === id(item));
  if (index === -1) return [...items, item];
  const next = items.slice();
  next[index] = item;
  return next;
}
