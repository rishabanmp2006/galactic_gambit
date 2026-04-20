// Credit range mapping
export function getCreditRange(credits) {
  if (credits <= 200) return { label: 'CRITICAL', color: '#ff2d55', bg: 'rgba(255,45,85,0.15)', border: 'rgba(255,45,85,0.4)' };
  if (credits <= 500) return { label: 'LOW', color: '#ff9f0a', bg: 'rgba(255,159,10,0.15)', border: 'rgba(255,159,10,0.4)' };
  if (credits <= 800) return { label: 'STABLE', color: '#00d4ff', bg: 'rgba(0,212,255,0.15)', border: 'rgba(0,212,255,0.4)' };
  return { label: 'STRONG', color: '#30d158', bg: 'rgba(48,209,88,0.15)', border: 'rgba(48,209,88,0.4)' };
}

// Format seconds to mm:ss
export function formatTime(seconds) {
  if (seconds <= 0) return '00:00';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

// Generate unique ID
export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

/** Stable localStorage key for pending custom auction card image (admin upload before reveal). */
export const CUSTOM_CARD_UPLOAD_KEY = '__galactic_custom_card__';

// Default items pool for the game
export const ITEM_POOL = [
  { id: 'shield', name: 'Quantum Shield', icon: '🛡️', description: 'Blocks one disaster effect' },
  { id: 'boost', name: 'Hyper Boost', icon: '⚡', description: '+200 credits on activation' },
  { id: 'radar', name: 'Dark Matter Radar', icon: '📡', description: 'Reveals one team\'s credits' },
  { id: 'cloak', name: 'Stealth Cloak', icon: '👻', description: 'Hide from one disaster' },
  { id: 'bomb', name: 'Plasma Bomb', icon: '💣', description: 'Remove 100 credits from a target' },
  { id: 'heal', name: 'Nano Repair', icon: '💚', description: 'Restore 150 credits' },
  { id: 'swap', name: 'Wormhole Swap', icon: '🌀', description: 'Swap scores with another team' },
  { id: 'double', name: 'Time Dilator', icon: '⏳', description: 'Double next round score' },
  { id: 'freeze', name: 'Cryo Lock', icon: '❄️', description: 'Freeze a team for one turn' },
  { id: 'star', name: 'Nova Core', icon: '⭐', description: '+500 bonus points' },
  { id: 'hack', name: 'Neural Hack', icon: '🧠', description: 'Steal one item from a team' },
  { id: 'gravity', name: 'Gravity Well', icon: '🕳️', description: 'Pull 50 credits from all teams' },
];

// Default disasters
export const DISASTER_PRESETS = [
  { title: '☢️ TOXIC GAS', description: 'All teams lose 100 credits! Shield holders are immune.' },
  { title: '🌑 SOLAR ECLIPSE', description: 'Teams with CRITICAL credits lose 50 more!' },
  { title: '💥 ASTEROID IMPACT', description: 'Random team loses 200 credits!' },
  { title: '🔌 POWER SURGE', description: 'All items are disabled for this round!' },
  { title: '🌪️ VOID STORM', description: 'Team rankings are shuffled randomly!' },
  { title: '🦠 NANO VIRUS', description: 'Top 3 teams lose 150 credits each!' },
];
