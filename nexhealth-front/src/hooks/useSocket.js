import { useCallback, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { TOKEN_KEY } from "../lib/api";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:3333";

function useSocket() {
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (import.meta.env.VITE_DEMO === "true") return undefined;
    const token = localStorage.getItem(TOKEN_KEY);
    const instance = io(SOCKET_URL, {
      auth: { token },
    });

    instance.on("connect", () => setConnected(true));
    instance.on("disconnect", () => setConnected(false));

    socketRef.current = instance;

    return () => {
      instance.disconnect();
      socketRef.current = null;
    };
  }, []);

  const emit = useCallback((event, payload) => {
    socketRef.current?.emit(event, payload);
  }, []);

  const on = useCallback((event, handler) => {
    const instance = socketRef.current;
    instance?.on(event, handler);
    return () => instance?.off(event, handler);
  }, []);

  return { connected, emit, on };
}

export { useSocket };
