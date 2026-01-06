
import React from 'react';
import styles from '../../styles/Feed.module.css';
import { ConnectionStatus as StatusType } from '../../types';

interface Props {
    status: StatusType;
}

export const ConnectionStatus: React.FC<Props> = ({ status }) => {
    const getStatusText = (s: StatusType) => {
        switch (s) {
            case 'OPEN': return 'Live';
            case 'CONNECTING': return 'Connecting...';
            case 'RECONNECTING': return 'Reconnecting...';
            case 'CLOSED': return 'Disconnected';
            default: return s;
        }
    };

    return (
        <div className={styles.connectionStatus}>
            {status === 'RECONNECTING' ? (
                <div className={styles.spinner} />
            ) : (
                <div className={`${styles.statusDot} ${styles[`status_${status}`]}`} />
            )}
            <span className={`${styles.statusText} ${styles[`text_${status}`]}`}>
                {getStatusText(status)}
            </span>
        </div>
    );
};
