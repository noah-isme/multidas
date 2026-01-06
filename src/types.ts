
export type FeedType = 'news' | 'market' | 'price' | 'system';

export type BaseEvent = {
    id: string;
    feed: FeedType;
    ts: number;
    title: string;
    body?: string;
    priority?: 'low' | 'medium' | 'high';
};

export type ConnectionStatus = 'CONNECTING' | 'OPEN' | 'CLOSED' | 'RECONNECTING';
