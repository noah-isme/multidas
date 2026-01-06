
import { useEffect, useRef, useState, useCallback } from 'react';
import { BaseEvent, ConnectionStatus } from '../types';

interface UseWebSocketOptions {
    url: string;
    onMessage: (event: BaseEvent) => void;
}

export const useWebSocket = ({ url, onMessage }: UseWebSocketOptions) => {
    const [status, setStatus] = useState<ConnectionStatus>('CONNECTING');
    const wsRef = useRef<WebSocket | null>(null);
    const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const reconnectAttemptsRef = useRef(0);

    const connect = useCallback(() => {
        if (wsRef.current?.readyState === WebSocket.OPEN) return;

        setStatus(prev => prev === 'CLOSED' ? 'CONNECTING' : prev); // Don't override 'RECONNECTING' casually

        console.log(`Connecting to ${url}... Attempt: ${reconnectAttemptsRef.current + 1}`);
        const ws = new WebSocket(url);
        wsRef.current = ws;

        ws.onopen = () => {
            console.log('WebSocket Connected');
            setStatus('OPEN');
            reconnectAttemptsRef.current = 0; // Reset attempts on success
            if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
        };

        ws.onmessage = (event) => {
            try {
                const parsedData = JSON.parse(event.data) as BaseEvent;
                onMessage(parsedData);
            } catch (error) {
                console.error('Failed to parse WebSocket message:', error);
            }
        };

        ws.onclose = () => {
            console.log('WebSocket Disconnected');
            setStatus('CLOSED');
            scheduleReconnect();
        };

        ws.onerror = () => {
            // Network errors often return an empty event object. 
            // Log as warning to avoid console spam during standard reconnects.
            console.warn('WebSocket encountered a network error. Closing connection...');
            ws.close();
        };

    }, [url, onMessage]);

    const scheduleReconnect = useCallback(() => {
        if (reconnectTimeoutRef.current) return; // Already scheduled

        setStatus('RECONNECTING');
        const delay = Math.min(1000 * Math.pow(2, reconnectAttemptsRef.current), 30000); // Exponential backoff max 30s
        console.log(`Scheduling reconnect in ${delay}ms`);

        reconnectTimeoutRef.current = setTimeout(() => {
            reconnectTimeoutRef.current = null;
            reconnectAttemptsRef.current += 1;
            connect();
        }, delay);
    }, [connect]);

    useEffect(() => {
        connect();
        return () => {
            if (wsRef.current) {
                wsRef.current.close();
            }
            if (reconnectTimeoutRef.current) {
                clearTimeout(reconnectTimeoutRef.current);
            }
        };
    }, [connect]);

    return { status };
};
