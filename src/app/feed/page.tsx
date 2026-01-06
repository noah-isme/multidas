
'use client';

import React, { useReducer, useMemo } from 'react';
import styles from '../../styles/Feed.module.css';
import { useWebSocket } from '../../hooks/useWebSocket';
import { feedReducer, initialFeedState } from '../../reducers/FeedReducer';
import { FeedItem } from '../../components/Feed/FeedItem';
import { FeedControls } from '../../components/Feed/FeedControls';
import { ConnectionStatus } from '../../components/Feed/ConnectionStatus';

export default function FeedPage() {
    const [state, dispatch] = useReducer(feedReducer, initialFeedState);

    // WebSocket Connection
    const { status } = useWebSocket({
        // Use localhost:8080 for connection. In production this would be env var.
        url: 'ws://localhost:8080',
        onMessage: (event) => {
            dispatch({ type: 'ADD_EVENT', payload: event });
        },
    });

    // Filter and Search Logic
    const filteredEvents = useMemo(() => {
        return state.events.filter(event => {
            // Filter by Feed Type
            if (state.feedFilter !== 'all' && event.feed !== state.feedFilter) {
                return false;
            }
            // Filter by Search Query
            if (state.searchQuery) {
                const query = state.searchQuery.toLowerCase();
                const matchesTitle = event.title.toLowerCase().includes(query);
                const matchesBody = event.body?.toLowerCase().includes(query);
                if (!matchesTitle && !matchesBody) return false;
            }
            return true;
        });
    }, [state.events, state.feedFilter, state.searchQuery]);

    return (
        <div className={styles.feedContainer} suppressHydrationWarning>
            <header className={styles.header}>
                <h1 className={styles.title}>Live Activity Feed</h1>
                <ConnectionStatus status={status} />
            </header>

            <FeedControls
                currentFilter={state.feedFilter}
                searchQuery={state.searchQuery}
                onFilterChange={(filter) => dispatch({ type: 'SET_FILTER', payload: filter })}
                onSearchChange={(query) => dispatch({ type: 'SET_SEARCH', payload: query })}
            />

            <div className={styles.feedList}>
                {filteredEvents.length === 0 ? (
                    <div style={{ textAlign: 'center', color: '#888', padding: '2rem' }}>
                        No events found
                    </div>
                ) : (
                    filteredEvents.map(event => (
                        <FeedItem key={event.id} event={event} />
                    ))
                )}
            </div>
        </div>
    );
}
