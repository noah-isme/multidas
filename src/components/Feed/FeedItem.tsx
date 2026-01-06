
import React from 'react';
import styles from '../../styles/Feed.module.css';
import { BaseEvent } from '../../types';

interface Props {
    event: BaseEvent;
}

export const FeedItem: React.FC<Props> = React.memo(({ event }) => {
    const date = new Date(event.ts).toLocaleTimeString();

    return (
        <div className={styles.feedItem}>
            <div className={styles.itemHeader}>
                <span className={`${styles.feedBadge} ${styles[`badge_${event.feed}`]}`}>
                    {event.feed}
                </span>
                <span>{date}</span>
            </div>
            <h3 className={styles.itemTitle}>{event.title}</h3>
            {event.body && <p className={styles.itemBody}>{event.body}</p>}
        </div>
    );
});

FeedItem.displayName = 'FeedItem';
