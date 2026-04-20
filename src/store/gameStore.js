import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { generateId } from '../utils/helpers';

const DEFAULT_TEAMS = [
  { id: generateId(), name: 'Nebula Reapers', credits: 750, items: [], score: 0, rank: 1 },
  { id: generateId(), name: 'Void Walkers', credits: 600, items: [], score: 0, rank: 2 },
  { id: generateId(), name: 'Star Forgers', credits: 500, items: [], score: 0, rank: 3 },
  { id: generateId(), name: 'Dark Photons', credits: 400, items: [], score: 0, rank: 4 },
  { id: generateId(), name: 'Quantum Ghosts', credits: 850, items: [], score: 0, rank: 5 },
  { id: generateId(), name: 'Plasma Sharks', credits: 300, items: [], score: 0, rank: 6 },
  { id: generateId(), name: 'Cosmic Wolves', credits: 650, items: [], score: 0, rank: 7 },
  { id: generateId(), name: 'Ion Blades', credits: 200, items: [], score: 0, rank: 8 },
  { id: generateId(), name: 'Warp Runners', credits: 900, items: [], score: 0, rank: 9 },
  { id: generateId(), name: 'Astral Vipers', credits: 550, items: [], score: 0, rank: 10 },
];

// Recalculate ranks based on score (highest = rank 1)
function recalcRanks(teams) {
  const sorted = [...teams].sort((a, b) => b.score - a.score);
  return teams.map(t => ({
    ...t,
    rank: sorted.findIndex(s => s.id === t.id) + 1
  }));
}

const useGameStore = create(
  persist(
    (set) => ({
      // --- Teams ---
      teams: DEFAULT_TEAMS,

      addTeam: (name) => set(state => {
        const newTeam = {
          id: generateId(),
          name,
          credits: 500,
          items: [],
          score: 0,
          rank: state.teams.length + 1,
        };
        return { teams: [...state.teams, newTeam] };
      }),

      removeTeam: (id) => set(state => ({
        teams: recalcRanks(state.teams.filter(t => t.id !== id))
      })),

      updateTeam: (id, updates) => set(state => ({
        teams: recalcRanks(state.teams.map(t =>
          t.id === id ? { ...t, ...updates } : t
        ))
      })),

      updateCredits: (id, credits) => set(state => ({
        teams: state.teams.map(t =>
          t.id === id ? { ...t, credits: Math.max(0, Math.min(1000, credits)) } : t
        )
      })),

      updateScore: (id, score) => set(state => ({
        teams: recalcRanks(state.teams.map(t =>
          t.id === id ? { ...t, score } : t
        ))
      })),

      assignItem: (teamId, item) => set(state => ({
        teams: state.teams.map(t =>
          t.id === teamId ? { ...t, items: [...t.items, item] } : t
        )
      })),

      removeItem: (teamId, itemId) => set(state => ({
        teams: state.teams.map(t =>
          t.id === teamId
            ? { ...t, items: t.items.filter(i => i.id !== itemId) }
            : t
        )
      })),

      resetTeams: () => set({ teams: DEFAULT_TEAMS }),

      // --- Screen ---
      currentScreen: 'leaderboard',
      setScreen: (screen) => set({ currentScreen: screen }),

      // --- Round ---
      roundNumber: 1,
      setRound: (n) => set({ roundNumber: n }),

      // --- Auction ---
      auctionItem: null,
      auctionTimer: 0,
      auctionRunning: false,
      auctionRevealPhase: 'idle', // 'idle' | 'revealing' | 'revealed' | 'bidding'

      setAuctionItem: (item) => set({ auctionItem: item }),
      setAuctionTimer: (seconds) => set({ auctionTimer: seconds }),
      setAuctionRunning: (running) => set({ auctionRunning: running }),
      setAuctionRevealPhase: (phase) => set({ auctionRevealPhase: phase }),
      triggerAuctionReveal: (item) => set({
        auctionItem: item,
        auctionRevealPhase: 'revealing',
        currentScreen: 'auction',
      }),
      startAuctionTimer: (seconds) => set({
        auctionTimer: seconds,
        auctionRunning: true,
        auctionRevealPhase: 'bidding',
      }),
      tickAuction: () => set(state => {
        if (state.auctionTimer <= 0) return { auctionRunning: false, auctionTimer: 0 };
        return { auctionTimer: state.auctionTimer - 1 };
      }),

      // --- Auction Catalog (admin-managed items) ---
      auctionCatalog: [],
      deletedPoolItemIds: [],
      addAuctionItem: (item) => set(state => ({
        auctionCatalog: [...state.auctionCatalog, { ...item, id: generateId() }]
      })),
      removeAuctionCatalogItem: (id) => set(state => ({
        auctionCatalog: state.auctionCatalog.filter(i => i.id !== id)
      })),
      removePoolItem: (id) => set(state => ({
        deletedPoolItemIds: [...state.deletedPoolItemIds, id]
      })),
      updateAuctionCatalogItem: (id, updates) => set(state => ({
        auctionCatalog: state.auctionCatalog.map(i => i.id === id ? { ...i, ...updates } : i)
      })),

      // --- Saved Disasters (admin-managed list) ---
      savedDisasters: [],
      deletedPresetTitles: [],
      addSavedDisaster: (disaster) => set(state => ({
        savedDisasters: [...state.savedDisasters, { ...disaster, id: disaster.id || generateId() }]
      })),
      removeSavedDisaster: (id) => set(state => ({
        savedDisasters: state.savedDisasters.filter(d => d.id !== id)
      })),
      removePresetDisaster: (title) => set(state => ({
        deletedPresetTitles: [...state.deletedPresetTitles, title]
      })),
      updateSavedDisaster: (id, updates) => set(state => ({
        savedDisasters: state.savedDisasters.map(d => d.id === id ? { ...d, ...updates } : d)
      })),

      // --- Disaster ---
      disasterAlert: null,
      triggerDisaster: (disaster) => set({ disasterAlert: disaster, currentScreen: 'disaster' }),
      dismissDisaster: () => set({ disasterAlert: null, currentScreen: 'leaderboard' }),

      // --- Global Timer ---
      globalTimer: 0,
      globalTimerRunning: false,
      setGlobalTimer: (seconds) => set({ globalTimer: seconds }),
      setGlobalTimerRunning: (running) => set({ globalTimerRunning: running }),
      tickGlobalTimer: () => set(state => {
        if (state.globalTimer <= 0) return { globalTimerRunning: false, globalTimer: 0 };
        return { globalTimer: state.globalTimer - 1 };
      }),

      // --- Alert Ticker ---
      tickerMessages: [
        { id: '1', text: '🚀 GALACTIC GAMBIT — LIVE EVENT IN PROGRESS', timestamp: Date.now() },
      ],
      addTickerMessage: (text) => set(state => ({
        tickerMessages: [
          { id: generateId(), text, timestamp: Date.now() },
          ...state.tickerMessages,
        ].slice(0, 20)
      })),
      clearTicker: () => set({ tickerMessages: [] }),

      // --- Final Ranking ---
      revealedRanks: 0,
      setRevealedRanks: (n) => set({ revealedRanks: n }),
      revealNextRank: () => set(state => ({
        revealedRanks: Math.min(state.revealedRanks + 1, state.teams.length)
      })),
      resetReveal: () => set({ revealedRanks: 0 }),

      // --- Card Images (base64 data URLs for localStorage) ---
      cardImages: {},
      setCardImage: (itemId, dataUrl) => set(state => ({
        cardImages: { ...state.cardImages, [itemId]: dataUrl }
      })),
      removeCardImage: (itemId) => set(state => {
        const images = { ...state.cardImages };
        delete images[itemId];
        return { cardImages: images };
      }),

      // --- Disaster Videos (base64 data URLs for localStorage) ---
      disasterVideos: {},
      setDisasterVideo: (disasterId, dataUrl) => set(state => ({
        disasterVideos: { ...state.disasterVideos, [disasterId]: dataUrl }
      })),
      removeDisasterVideo: (disasterId) => set(state => {
        const videos = { ...state.disasterVideos };
        delete videos[disasterId];
        return { disasterVideos: videos };
      }),
    }),
    {
      name: 'galactic-gambit-store',
    }
  )
);

export default useGameStore;
