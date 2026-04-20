import { motion } from 'framer-motion';
import useGameStore from '../../store/gameStore';
import CountdownTimer from '../shared/CountdownTimer';
import { useEffect, useCallback } from 'react';
import { useSound } from '../../utils/soundHooks';
import AuctionReveal from './AuctionReveal';

/* ---- Bidding Phase (after reveal) ---- */
function BiddingView({ item, image }) {
  const auctionTimer = useGameStore(s => s.auctionTimer);
  const auctionRunning = useGameStore(s => s.auctionRunning);
  const tickAuction = useGameStore(s => s.tickAuction);
  const { play } = useSound();

  useEffect(() => {
    if (!auctionRunning || auctionTimer <= 0) return;
    const interval = setInterval(() => {
      tickAuction();
      if (auctionTimer <= 10) play('countdown');
    }, 1000);
    return () => clearInterval(interval);
  }, [auctionRunning, auctionTimer, tickAuction, play]);

  return (
    <div className="auction-bidding">
      <motion.div
        className="auction-bid-header"
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <h1 className="auction-bid-title">⚡ BIDDING OPEN</h1>
      </motion.div>

      <div className="auction-bid-content">
        {/* Card display (smaller, to the left) */}
        <motion.div
          className="auction-bid-card"
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <div className="auction-bid-card-glow" />
          <div className="auction-bid-card-inner">
            {image ? (
              <img src={image} alt={item.name} className="auction-bid-image" />
            ) : (
              <div className="auction-bid-placeholder">
                <span className="auction-bid-icon">{item.icon}</span>
              </div>
            )}
            <div className="auction-bid-card-label">
              <h3>{item.name}</h3>
              <p>{item.description}</p>
            </div>
          </div>
          <motion.div
            className="auction-bid-shimmer"
            animate={{ backgroundPosition: ['200% 0%', '-200% 0%'] }}
            transition={{ repeat: Infinity, duration: 3, ease: 'linear' }}
          />
        </motion.div>

        {/* Timer */}
        <motion.div
          className="auction-bid-timer"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.4, type: 'spring', stiffness: 150 }}
        >
          {auctionTimer > 0 ? (
            <>
              <CountdownTimer seconds={auctionTimer} size="lg" label="BIDDING TIME" />
              {auctionTimer <= 5 && (
                <motion.div
                  className="auction-hurry"
                  animate={{ opacity: [1, 0.2, 1], scale: [1, 1.05, 1] }}
                  transition={{ repeat: Infinity, duration: 0.5 }}
                >
                  ⚠️ FINAL SECONDS
                </motion.div>
              )}
            </>
          ) : (
            <motion.div
              className="auction-sold"
              initial={{ scale: 0, rotateZ: -10 }}
              animate={{ scale: 1, rotateZ: 0 }}
              transition={{ type: 'spring', stiffness: 200 }}
            >
              <span className="auction-sold-icon">🔨</span>
              <span className="auction-sold-text">SOLD!</span>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

/* ---- Main Auction Screen ---- */
export default function AuctionScreen() {
  const auctionItem = useGameStore(s => s.auctionItem);
  const auctionRevealPhase = useGameStore(s => s.auctionRevealPhase);
  const setAuctionRevealPhase = useGameStore(s => s.setAuctionRevealPhase);
  const cardImages = useGameStore(s => s.cardImages);

  const image = auctionItem ? cardImages[auctionItem.id] : null;

  const handleRevealComplete = useCallback(() => {
    setAuctionRevealPhase('revealed');
  }, [setAuctionRevealPhase]);

  if (!auctionItem) {
    return (
      <div className="auction-container">
        <motion.div
          className="auction-waiting"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <motion.div
            className="auction-waiting-icon"
            animate={{ y: [0, -20, 0], rotate: [0, 5, -5, 0] }}
            transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
          >
            🔮
          </motion.div>
          <h2 className="auction-waiting-title">AUCTION PHASE</h2>
          <p className="auction-waiting-sub">AWAITING NEXT ITEM...</p>
          {/* Pulsing rings */}
          {[0, 0.5, 1].map((delay, i) => (
            <motion.div
              key={i}
              className="auction-waiting-ring"
              animate={{ scale: [1, 2.5], opacity: [0.4, 0] }}
              transition={{ repeat: Infinity, duration: 2.5, delay }}
            />
          ))}
        </motion.div>
      </div>
    );
  }

  // Cinematic reveal phase
  if (auctionRevealPhase === 'revealing') {
    return (
      <AuctionReveal
        item={auctionItem}
        image={image}
        onRevealComplete={handleRevealComplete}
      />
    );
  }

  // Card revealed, awaiting admin to start timer
  if (auctionRevealPhase === 'revealed') {
    return (
      <div className="auction-container">
        <motion.div
          className="auction-bidding"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          <motion.div className="auction-bid-header" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
            <h1 className="auction-bid-title" style={{ color: '#4fc3f7' }}>🔮 ITEM REVEALED</h1>
          </motion.div>
          <div className="auction-bid-content" style={{ justifyContent: 'center' }}>
            <motion.div
              className="auction-bid-card"
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 120 }}
            >
              <div className="auction-bid-card-glow" />
              <div className="auction-bid-card-inner">
                {image ? (
                  <img src={image} alt={auctionItem.name} className="auction-bid-image" />
                ) : (
                  <div className="auction-bid-placeholder">
                    <span className="auction-bid-icon">{auctionItem.icon}</span>
                  </div>
                )}
                <div className="auction-bid-card-label">
                  <h3>{auctionItem.name}</h3>
                  <p>{auctionItem.description}</p>
                </div>
              </div>
              <motion.div
                className="auction-bid-shimmer"
                animate={{ backgroundPosition: ['200% 0%', '-200% 0%'] }}
                transition={{ repeat: Infinity, duration: 3, ease: 'linear' }}
              />
            </motion.div>
          </div>
          <motion.p
            style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 24 }}
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ repeat: Infinity, duration: 2 }}
          >
            ⏳ AWAITING BIDDING START...
          </motion.p>
        </motion.div>
      </div>
    );
  }

  // After timer started → bidding view
  return <BiddingView item={auctionItem} image={image} />;
}
