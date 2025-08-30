import { useState, useEffect, useRef, useCallback, useMemo } from 'react';

const STATE = {
  CONNECTING: 'connecting',
  OPEN: 'connected',
  CLOSING: 'closing',
  CLOSED: 'closed',
  RECONNECTING: 'reconnecting',
  RECONNECTED: 'reconnected',
}

function genid(length) {
  let result = '';
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const charactersLength = characters.length;
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength));
  }
  return result;
}

const useInstnt = (opts = {}) => {

  const [id, setId] = useState(() => genid(6));
  const [isConnected, setIsConnected] = useState(false);
  const [state, setState] = useState(STATE.CLOSED);

  const reconnectAttempts = useRef(0);
  const eventListeners = useRef({});
  const socket = useRef(null);

  const maxReconnectAttempts = 25;
  const reconnectDelay = 1000;
  const maxReconnectDelay = 30000;

  const options = useRef({ ...opts });

  const on = useCallback((eventName, listener) => {
    if (!eventListeners.current[eventName]) {
      eventListeners.current[eventName] = [];
    }
    eventListeners.current[eventName].push(listener);
  }, []);

  const off = useCallback((eventName, listener) => {
    if (eventListeners.current[eventName]) {
      eventListeners.current[eventName] = eventListeners.current[eventName].filter(l => l !== listener);
    }
  }, []);

  const emit = useCallback((eventName, ...args) => {
    if (eventListeners.current[eventName]) {
      eventListeners.current[eventName].forEach(listener => listener(...args));
      return
    }
  }, []);

  const connect = useCallback((connectOpts = {}, listeners = {}) => {
    if (socket.current?.readyState === WebSocket.OPEN || socket.current?.readyState === WebSocket.CONNECTING) {
      return;
    }

    let opts = { ...options.current, ...connectOpts };

    const token = opts.token || '';
    let url = opts.url;
    if (!url) {
      console.error('No URL provided for WebSocket connection, options', opts);
      return;
    }
    options.current = opts;

    const path = opts.path || '/instnt';
    const deviceType = "desktop";

    url = url.replace(/^http/, 'ws');

    let wsUrl = `${url}${path}?id=${id}&device_type=${deviceType}`;
    if (token) {
      wsUrl += `&token=${token}`;
    }

    socket.current = new WebSocket(wsUrl);
    setState(STATE.CONNECTING);

    for (const [eventName, listener] of Object.entries(listeners)) {
      on(eventName, listener);
    }

    socket.current.onopen = (evt) => {
      setIsConnected(true);
      setState(STATE.OPEN);
      reconnectAttempts.current = 0;
      emit(STATE.OPEN, { id, url: wsUrl, trusted: evt?.isTrusted });
    };

    socket.current.onmessage = (event) => {
      if (event.data === "ping") return;
      try {
        const data = JSON.parse(event.data);
        if (data?.subject) {
          emit(data.subject, data.data);
        }
      } catch (error) {
        emit('error', error);
      }
    };

    socket.current.onclose = (event) => {
      setIsConnected(false);
      setState(STATE.CLOSED);
      emit('disconnected', event);

      // FIX: Use a stable value for reconnect logic, not event code which can be variable.
      // Don't auto-reconnect on normal close (1000)
      if (event.code !== 1000) {
        reconnect();
      }
    };

    socket.current.onerror = (error) => {
      emit('error', error);
    };

  }, [id, on, emit]); // `reconnect` was removed to break a dependency cycle.

  const reconnect = useCallback(() => {
    if (socket.current?.readyState === WebSocket.OPEN || state === STATE.CONNECTING) {
      return;
    }

    if (reconnectAttempts.current < maxReconnectAttempts) {
      setState(STATE.RECONNECTING);
      reconnectAttempts.current++;

      const jitter = Math.random() * 0.2;
      const delay = Math.min(reconnectDelay * Math.pow(2, reconnectAttempts.current) * (1 + jitter), maxReconnectDelay);

      setTimeout(() => {
        // Pass original options to reconnect attempt
        connect(options);
      }, delay);
    } else {
      emit('reconnect_failed');
    }

  }, [connect]);

  const disconnect = useCallback(() => {
    reconnectAttempts.current = maxReconnectAttempts; // Prevent reconnects after manual disconnect
    if (socket.current) {
      setState(STATE.CLOSING);
      socket.current.close(1000, "User disconnected");
    }
  }, []);

  const send = useCallback((subject, data) => {
    if (!subject || !isConnected || socket.current?.readyState !== WebSocket.OPEN) {
      return;
    }
    const payload = {
      from: id,
      subject: subject,
      data: data || {},
    };
    socket.current.send(JSON.stringify(payload));
  }, [id, isConnected]);

  // Cleanup effect on unmount
  useEffect(() => {
    return () => {
      if (socket.current) {
        socket.current.close();
      }
    };
    // FIX: Empty array ensures this runs only once on unmount.
  }, []);

  // FIX: The entire returned object must be wrapped in `useMemo` to prevent
  // causing infinite loops in components that consume this hook.
  return useMemo(() => ({
    connect,
    disconnect,
    send,
    subscribe: on,
    unsubscribe: off,
    state,
    connected: isConnected,
  }), [connect, disconnect, send, on, off, state, isConnected]);
};

export default useInstnt;