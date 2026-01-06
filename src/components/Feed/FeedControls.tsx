
import React from 'react';
import styles from '../../styles/Feed.module.css';
import { FeedType } from '../../types';

interface Props {
    currentFilter: FeedType | 'all';
    searchQuery: string;
    onFilterChange: (filter: FeedType | 'all') => void;
    onSearchChange: (query: string) => void;
}

const FILTERS: (FeedType | 'all')[] = ['all', 'news', 'market', 'price', 'system'];

export const FeedControls: React.FC<Props> = ({
    currentFilter,
    searchQuery,
    onFilterChange,
    onSearchChange
}) => {
    return (
        <div className={styles.controls}>
            <div className={styles.filterTabs}>
                {FILTERS.map(filter => (
                    <button
                        key={filter}
                        className={`${styles.tab} ${currentFilter === filter ? styles.activeTab : ''}`}
                        onClick={() => onFilterChange(filter)}
                    >
                        {filter.charAt(0).toUpperCase() + filter.slice(1)}
                    </button>
                ))}
            </div>
            <input
                type="text"
                className={styles.searchBox}
                placeholder="Search events..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
            />
        </div>
    );
};
