import { motion } from 'framer-motion';
import useGameStore from '../../store/gameStore';
import { useMemo } from 'react';

export default function AlertTicker() {
  const tickerMessages = useGameStore(s => s.tickerMessages);

  const displayText = useMemo(() => {
    if (tickerMessages.length === 0) {
      return '🚀 GALACTIC GAMBIT — AWAITING TRANSMISSION...';
    }
    return tickerMessages.map(m => m.text).join('   ★   ');
  }, [tickerMessages]);

  const duration = Math.max(28, displayText.length * 0.12);
  const segment = `${displayText}     `;

  return (
    <div className="ticker-bar">
      <div className="ticker-label">
        <span className="ticker-dot" />
        LIVE
      </div>
      <div className="ticker-content">
        <motion.div
          className="ticker-track"
          animate={{ x: ['0%', '-50%'] }}
          transition={{
            x: {
              repeat: Infinity,
              repeatType: 'loop',
              duration,
              ease: 'linear',
            },
          }}
        >
          <span className="ticker-segment">{segment}</span>
          <span className="ticker-segment" aria-hidden>{segment}</span>
        </motion.div>
      </div>
    </div>
  );
}
