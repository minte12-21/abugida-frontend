'use client';
import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { API_URL, tokenStore } from './api';

let socket = null;

export function getSocket() {
  if (typeof window === 'undefined') return null;
  if (!socket) {
    socket = io(API_URL, {
      // token is read on every (re)connect, so login/logout only needs a reconnect
      auth: (cb) => cb({ token: tokenStore.get() }),
      transports: ['websocket', 'polling'],
      reconnectionDelayMax: 5000,
    });
  }
  return socket;
}

export function resetSocket() {
  if (socket) {
    socket.disconnect();
    socket.connect();
  }
}

export function useSocketEvents(events, handler) {
  const ref = useRef(handler);
  ref.current = handler;
  const key = events.join('|');
  useEffect(() => {
    const s = getSocket();
    if (!s) return;
    const pairs = events.map((e) => [e, (payload) => ref.current(e, payload)]);
    pairs.forEach(([e, f]) => s.on(e, f));
    return () => pairs.forEach(([e, f]) => s.off(e, f));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}
