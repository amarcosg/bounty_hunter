import { showNotification } from '../lib/utils';

// Listen for extension installation
chrome.runtime.onInstalled.addListener(() => {
  console.log('BugBounty extension installed');
});

// Listen for keyboard shortcuts
chrome.commands.onCommand.addListener((command) => {
  if (command === 'create-bounty') {
    chrome.action.openPopup();
  } else if (command === 'open-dashboard') {
    chrome.action.openPopup();
  }
});

// Listen for messages from content scripts or popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'SHOW_NOTIFICATION') {
    showNotification(
      message.title,
      message.message,
      message.iconUrl
    );
  } else if (message.type === 'NEW_BOUNTY_CREATED') {
    // Notify all hunters about new bounty
    showNotification(
      '🐛 Nuevo bounty disponible',
      message.bountyTitle || 'Un nuevo bug bounty ha sido publicado',
    );
  } else if (message.type === 'BOUNTY_TAKEN') {
    // Notify creator that their bounty was taken
    showNotification(
      '✅ Bounty asignado',
      `@${message.hunterName} tomó tu bounty: ${message.bountyTitle}`,
    );
  } else if (message.type === 'SOLUTION_SUBMITTED') {
    // Notify creator about solution submission
    showNotification(
      '🎯 Solución entregada',
      `@${message.hunterName} entregó una solución para: ${message.bountyTitle}`,
    );
  } else if (message.type === 'SOLUTION_REVIEWED') {
    // Notify hunter about review
    showNotification(
      message.approved ? '✅ Solución aprobada' : '❌ Solución necesita ajustes',
      message.feedback || 'Tu solución ha sido revisada',
    );
  }

  sendResponse({ success: true });
  return true; // Keep the message channel open for async response
});

// Handle notification clicks
chrome.notifications.onClicked.addListener((notificationId) => {
  chrome.action.openPopup();
});

// WebSocket connection for real-time updates
let ws: WebSocket | null = null;

function connectWebSocket() {
  const wsUrl = 'ws://localhost:8000/ws';

  try {
    ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      console.log('WebSocket connected');
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        handleWebSocketMessage(data);
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected, reconnecting in 5s...');
      setTimeout(connectWebSocket, 5000);
    };
  } catch (error) {
    console.error('Error connecting to WebSocket:', error);
    setTimeout(connectWebSocket, 5000);
  }
}

function handleWebSocketMessage(data: any) {
  switch (data.type) {
    case 'new_bounty':
      chrome.runtime.sendMessage({
        type: 'NEW_BOUNTY_CREATED',
        bountyTitle: data.title,
      });
      break;

    case 'bounty_taken':
      chrome.runtime.sendMessage({
        type: 'BOUNTY_TAKEN',
        bountyTitle: data.title,
        hunterName: data.hunterName,
      });
      break;

    case 'solution_submitted':
      chrome.runtime.sendMessage({
        type: 'SOLUTION_SUBMITTED',
        bountyTitle: data.title,
        hunterName: data.hunterName,
      });
      break;

    case 'solution_reviewed':
      chrome.runtime.sendMessage({
        type: 'SOLUTION_REVIEWED',
        approved: data.approved,
        feedback: data.feedback,
      });
      break;

    default:
      console.log('Unknown WebSocket message type:', data.type);
  }
}

// Connect to WebSocket on startup
connectWebSocket();

// Periodic sync to fetch new bounties every 30 seconds
setInterval(() => {
  chrome.runtime.sendMessage({ type: 'SYNC_BOUNTIES' });
}, 30000);
