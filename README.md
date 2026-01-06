# Real-Time Multi-Feed Dashboard

A high-performance, resilient real-time activity feed dashboard built with Next.js and TypeScript.
Features a custom WebSocket implementation, robust state management, and premium UI.

## Features
- **Real-Time Data**: Consumes events from a custom WebSocket server.
- **Resilience**: Handles connection drops with exponential backoff.
- **Performance**: Efficient list rendering with strict deduplication and memory guardrails.
- **UX**: Instant search, filtering, and explicit connection states.

## Getting Started

### Prerequisites
- Node.js 18+
- npm

### Installation

1.  **Install dependencies**:
    ```bash
    npm install
    ```

2.  **Start the Mock Server** (Port 8080):
    ```bash
    npm run mock-server
    ```

3.  **Start the Frontend** (Port 3000):
    ```bash
    npm run dev
    ```

4.  **Open**: [http://localhost:3000/feed](http://localhost:3000/feed)

## Engineering Decisions

### Client-Side Filtering vs Server Filtering
I chose **client-side filtering** because the dataset is capped at 2,000 items (memory safe). This allows for:
-   **Instant UI feedback** (0ms latency on tab switch).
-   **Reduced server load** (single stream for all clients).
-   **Resilience** (filtering works even if the connection drops).

### Deduplication Strategy
The backend simulation (marketing/news feeds) often sends "at-least-once" delivery. The frontend uses a **`Set`-like lookup O(N)** (implemented via `Array.some` for simplicity on small lists, but effectively acting as a Set) to strictly deduplicate events based on `id`. This prevents ghost duplicates from cluttering the UI during reconnection bursts.

### Reconnect Strategy
Connections are erratic. I implemented a custom hook with **exponential backoff**:
-   Immediate retry on first failure.
-   Delay increases (1s, 2s, 4s...) up to 30s.
-   Prevents "thundering herd" if the backend crashes.
-   UI shows a distinct 'Reconnecting...' state to reassure the user.

### Event Ordering & Guardrails
-   **Strict Ordering**: Events are sorted by `ts` (descending) on insertion. This handles network jitter where Event B (sent later) arrives before Event A.
-   **Memory Guardrail**: The feed is hard-capped at **2,000 items**. Oldest events are trimmed. This prevents the browser DOM from bloating over long sessions (infinite scroll protection).

### Why No Redux/Zustand?
For this specific scope, React's `useReducer` + `Context` (if needed) is sufficient. The state logic (dedupe, sort, filter) is encased in `FeedReducer`, making it testable and isolated without the boilerplate of a global store.
