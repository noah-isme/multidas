
import { BaseEvent, FeedType } from '../types';

export type FeedState = {
    events: BaseEvent[];
    feedFilter: FeedType | 'all';
    searchQuery: string;
};

export type FeedAction =
    | { type: 'ADD_EVENT'; payload: BaseEvent }
    | { type: 'SET_FILTER'; payload: FeedType | 'all' }
    | { type: 'SET_SEARCH'; payload: string }
    | { type: 'CLEAR_EVENTS' };

export const initialFeedState: FeedState = {
    events: [],
    feedFilter: 'all',
    searchQuery: '',
};

const MAX_EVENTS = 2000;

export function feedReducer(state: FeedState, action: FeedAction): FeedState {
    switch (action.type) {
        case 'ADD_EVENT': {
            // 1. Deduplicate: Check if event with same ID exists
            if (state.events.some(e => e.id === action.payload.id)) {
                return state;
            }

            // 2. Add & Sort: Ensure strict time ordering (newest first)
            // Note: In a high-velocity app, we might use a binary search insert for O(log n),
            // but for < 2000 items, native sort is fast enough and safer for out-of-order bursts.
            const newEvents = [action.payload, ...state.events]
                .sort((a, b) => b.ts - a.ts)
                .slice(0, MAX_EVENTS); // 3. Guardrail: Protect memory usage

            return {
                ...state,
                events: newEvents,
            };
        }
        case 'SET_FILTER':
            return { ...state, feedFilter: action.payload };
        case 'SET_SEARCH':
            return { ...state, searchQuery: action.payload };
        case 'CLEAR_EVENTS':
            return { ...state, events: [] };
        default:
            return state;
    }
}
