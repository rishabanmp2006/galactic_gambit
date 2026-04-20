import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import TeamManager from '../components/admin/TeamManager';
import ScreenSwitcher from '../components/admin/ScreenSwitcher';
import AuctionControl from '../components/admin/AuctionControl';
import DisasterControl from '../components/admin/DisasterControl';
import EventControls from '../components/admin/EventControls';
import useGameStore from '../store/gameStore';

const tabs = [
  { id: 'teams', label: 'Teams', icon: '👥', component: TeamManager },
  { id: 'screen', label: 'Screen', icon: '🖥️', component: ScreenSwitcher },
  { id: 'auction', label: 'Auction', icon: '🔮', component: AuctionControl },
  { id: 'disaster', label: 'Disaster', icon: '⚠️', component: DisasterControl },
  { id: 'events', label: 'Events', icon: '🎮', component: EventControls },
];

export default function AdminMode() {
  const [activeTab, setActiveTab] = useState('teams');
  const currentScreen = useGameStore(s => s.currentScreen);
  const roundNumber = useGameStore(s => s.roundNumber);
  const teams = useGameStore(s => s.teams);
  const auctionRevealPhase = useGameStore(s => s.auctionRevealPhase);
  const disasterAlert = useGameStore(s => s.disasterAlert);

  const ActiveComponent = tabs.find(t => t.id === activeTab)?.component || TeamManager;

  return (
    <div className="admin-mode">
      {/* Subtle cinematic background */}
      <div className="admin-bg-layer" />

      {/* Admin Header */}
      <div className="admin-header">
        <div className="admin-header-left">
          <div className="admin-logo-mark" />
          <div>
            <h1 className="admin-title">GALACTIC GAMBIT</h1>
            <span className="admin-subtitle">COMMAND CENTER</span>
          </div>
        </div>
        <div className="admin-header-right">
          <StatusChip
            dot={currentScreen === 'disaster' ? 'red' : 'live'}
            label={`DISPLAY: ${currentScreen.toUpperCase()}`}
          />
          {disasterAlert && (
            <StatusChip dot="red" label="⚠️ DISASTER ACTIVE" urgent />
          )}
          {auctionRevealPhase !== 'idle' && (
            <StatusChip dot="yellow" label={`🔮 AUCTION: ${auctionRevealPhase.toUpperCase()}`} />
          )}
          <StatusChip dot="static" label={`ROUND ${roundNumber}`} />
          <StatusChip dot="static" label={`${teams.length} TEAMS`} />
          <a href="/" target="_blank" rel="noopener noreferrer" className="admin-btn admin-btn-primary admin-btn-sm">
            📺 Open Display
          </a>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="admin-tabs">
        {tabs.map(tab => (
          <motion.button
            key={tab.id}
            className={`admin-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <span className="admin-tab-icon">{tab.icon}</span>
            <span className="admin-tab-label">{tab.label}</span>
            {tab.id === 'disaster' && disasterAlert && (
              <span className="admin-tab-badge admin-tab-badge-red" />
            )}
            {tab.id === 'auction' && auctionRevealPhase !== 'idle' && (
              <span className="admin-tab-badge admin-tab-badge-yellow" />
            )}
            {activeTab === tab.id && (
              <motion.div
                className="admin-tab-indicator"
                layoutId="adminTab"
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              />
            )}
          </motion.button>
        ))}
      </div>

      {/* Content */}
      <div className="admin-content">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <ActiveComponent />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function StatusChip({ dot, label, urgent }) {
  return (
    <motion.div
      className={`admin-status-chip ${urgent ? 'urgent' : ''}`}
      animate={urgent ? { borderColor: ['rgba(251,113,133,0.2)', 'rgba(251,113,133,0.5)', 'rgba(251,113,133,0.2)'] } : {}}
      transition={{ repeat: Infinity, duration: 1.2 }}
    >
      {dot !== 'static' && (
        <motion.span
          className={`status-dot ${dot}`}
          animate={dot === 'live' ? { opacity: [1, 0.3, 1] } : dot === 'red' ? { opacity: [1, 0.2, 1] } : dot === 'yellow' ? { opacity: [1, 0.4, 1] } : {}}
          transition={{ repeat: Infinity, duration: dot === 'live' ? 2 : 0.8 }}
        />
      )}
      {label}
    </motion.div>
  );
}
