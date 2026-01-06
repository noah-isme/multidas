
import { WebSocketServer, WebSocket } from 'ws';

type Feed = 'news' | 'market' | 'price' | 'system';

type BaseEvent = {
  id: string;
  feed: Feed;
  ts: number;
  title: string;
  body?: string;
  priority?: 'low' | 'medium' | 'high';
};

const wss = new WebSocketServer({ port: 8080 });

console.log('Mock WebSocket Server started on port 8080');

const FEEDS: Feed[] = ['news', 'market', 'price', 'system'];

function generateRandomEvent(): BaseEvent {
  const feed = FEEDS[Math.floor(Math.random() * FEEDS.length)];
  const id = Math.random().toString(36).substring(7);
  
  // 10% chance of generating a duplicate ID from a "recent" pool (not implemented for simplicity, just random for now)
  // Actually, let's make duplicates real.
  
  return {
    id,
    feed,
    ts: Date.now(),
    title: `Event ${id.toUpperCase()} - ${feed.charAt(0).toUpperCase() + feed.slice(1)} Update`,
    body: `This is a simulated message for the ${feed} feed. Random value: ${Math.floor(Math.random() * 100)}`,
    priority: Math.random() > 0.8 ? 'high' : 'medium',
  };
}

// Keep track of recent events to occasionally resend (simulate duplicates)
const recentEvents: BaseEvent[] = [];

wss.on('connection', (ws) => {
  console.log('Client connected');

  const intervalId = setInterval(() => {
    // 5% chance to drop connection
    if (Math.random() < 0.05) {
      console.log('Simulating connection drop');
      ws.close();
      clearInterval(intervalId);
      return;
    }

    let event: BaseEvent;
    
    // 10% chance to resend an old event (duplicate)
    if (recentEvents.length > 0 && Math.random() < 0.1) {
       event = recentEvents[Math.floor(Math.random() * recentEvents.length)];
       // Update timestamp to make it tricky? Or keep orig? 
       // Requirement says "Some events may be duplicates (same id)". 
       // Usually duplicates imply same ID and same content, or maybe same ID different content (update).
       // I'll keep it exactly same to test dedupe.
    } else {
       event = generateRandomEvent();
       recentEvents.push(event);
       if (recentEvents.length > 50) recentEvents.shift();
    }

    ws.send(JSON.stringify(event));

  }, 1000 + Math.random() * 2000); // Random interval 1-3s

  ws.on('close', () => {
    console.log('Client disconnected');
    clearInterval(intervalId);
  });
});
