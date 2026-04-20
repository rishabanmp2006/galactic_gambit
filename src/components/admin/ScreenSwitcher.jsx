import { motion } from 'framer-motion';
import useGameStore from '../../store/gameStore';

const screens = [
  { id: 'leaderboard', label: 'Leaderboard', icon: '🏆', desc: 'Team rankings & scores' },
  { id: 'auction', label: 'Auction', icon: '🔮', desc: 'Item bidding phase' },
  { id: 'disaster', label: 'Disaster', icon: '⚠️', desc: 'Disaster alert screen' },
  { id: 'finalRanking', label: 'Final Ranking', icon: '🎖️', desc: 'Reveal final positions' },
];

export default function ScreenSwitcher() {
  const currentScreen = useGameStore(s => s.currentScreen);
  const setScreen = useGameStore(s => s.setScreen);

  return (
    <div className="admin-panel">
      <div className="admin-panel-header">
        <h2>🖥️ Screen Control</h2>
        <span className="screen-status">LIVE: {currentScreen.toUpperCase()}</span>
      </div>

      <div className="screen-switcher-grid">
        {screens.map(screen => (
          <motion.button
            key={screen.id}
            className={`screen-switch-btn ${currentScreen === screen.id ? 'active' : ''}`}
            onClick={() => setScreen(screen.id)}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <span className="screen-btn-icon">{screen.icon}</span>
            <span className="screen-btn-label">{screen.label}</span>
            <span className="screen-btn-desc">{screen.desc}</span>
            {currentScreen === screen.id && (
              <motion.div
                className="screen-btn-active-indicator"
                layoutId="activeScreen"
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              />
            )}
          </motion.button>
        ))}
      </div>
    </div>
  );
}
