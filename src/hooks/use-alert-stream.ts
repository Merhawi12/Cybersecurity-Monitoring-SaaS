"use client";

import { useEffect, useRef, useState, useCallback } from "react";

export type StreamAlert = {
  id: string;
  title: string;
  severity: string;
  status: string;
  category: string;
  createdAt: string;
  asset: { name: string } | null;
};

interface UseAlertStreamOptions {
  onAlert?: (alert: StreamAlert) => void;
  maxBuffer?: number;
}

export function useAlertStream({ onAlert, maxBuffer = 50 }: UseAlertStreamOptions = {}) {
  const [alerts, setAlerts] = useState<StreamAlert[]>([]);
  const [connected, setConnected] = useState(false);
  const esRef = useRef<EventSource | null>(null);

  const connect = useCallback(() => {
    if (esRef.current) esRef.current.close();

    const es = new EventSource("/api/alerts/stream");
    esRef.current = es;

    es.onopen = () => setConnected(true);

    es.onmessage = (e) => {
      try {
        const msg = JSON.parse(e.data);
        if (msg.type === "alert") {
          const alert = msg.data as StreamAlert;
          setAlerts((prev) => [alert, ...prev].slice(0, maxBuffer));
          onAlert?.(alert);
        }
      } catch {
        // ignore malformed messages
      }
    };

    es.onerror = () => {
      setConnected(false);
      es.close();
      // Reconnect after 10s
      setTimeout(connect, 10_000);
    };
  }, [onAlert, maxBuffer]);

  useEffect(() => {
    connect();
    return () => esRef.current?.close();
  }, [connect]);

  return { alerts, connected };
}
