import useGameStore from './gameStore';

const CHANNEL_NAME = 'galactic-gambit-sync';
/** Must match persist name in gameStore.js */
const LS_KEY = 'galactic-gambit-store';

let channel = null;
let isReceiving = false;
let initialized = false;

function applyStateFromJson(rawJson) {
  if (rawJson == null) return;
  try {
    const parsed = JSON.parse(rawJson);
    if (parsed?.state) {
      isReceiving = true;
      useGameStore.setState(parsed.state);
      isReceiving = false;
    }
  } catch {
    // ignore parse errors
  }
}

export function initSyncChannel() {
  if (initialized) return;
  initialized = true;

  /**
   * Primary cross-tab sync: zustand `persist` writes `localStorage` on each update.
   * The `storage` event fires in *other* tabs (same origin) when that happens — works
   * for large payloads (e.g. base64 card images) where BroadcastChannel may fail.
   */
  window.addEventListener('storage', (event) => {
    if (event.key !== LS_KEY) return;
    applyStateFromJson(event.newValue);
  });

  /**
   * Fast path for smaller updates (optional). Large `state` may exceed postMessage limits;
   * the storage listener above still delivers the full persisted state.
   */
  try {
    channel = new BroadcastChannel(CHANNEL_NAME);
    channel.onmessage = (event) => {
      if (event.data?.type === 'STATE_UPDATE' && event.data.state) {
        isReceiving = true;
        useGameStore.setState(event.data.state);
        isReceiving = false;
      }
    };
  } catch {
    channel = null;
  }

  useGameStore.subscribe((state) => {
    if (isReceiving) return;
    if (!channel) return;
    try {
      channel.postMessage({
        type: 'STATE_UPDATE',
        state,
        timestamp: Date.now(),
      });
    } catch {
      // Payload too large — other tab will sync via `storage` after persist writes.
    }
  });
}

export function closeSyncChannel() {
  if (channel) {
    channel.close();
    channel = null;
  }
}
