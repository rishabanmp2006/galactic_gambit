import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
import useGameStore from '../store/gameStore';
import StarfieldBg from '../components/shared/StarfieldBg';
import CinematicOverlay from '../components/shared/CinematicOverlay';
import AlertTicker from '../components/shared/AlertTicker';
import CountdownTimer from '../components/shared/CountdownTimer';
import Leaderboard from '../components/display/Leaderboard';
import AuctionScreen from '../components/display/AuctionScreen';
import DisasterAlert from '../components/display/DisasterAlert';
import FinalRanking from '../components/display/FinalRanking';
import { useEffect, useCallback } from 'react';

const screenComponents = {
  leaderboard: Leaderboard,
  auction: AuctionScreen,
  disaster: DisasterAlert,
  finalRanking: FinalRanking,
};

const cinematicVariants = {
  initial: { opacity: 0, scale: 1.06, filter: 'blur(16px) brightness(1.3)', y: 18 },
  animate: {
    opacity: 1, scale: 1, filter: 'blur(0px) brightness(1)', y: 0,
    transition: { duration: 1.05, ease: [0.22, 1, 0.36, 1], filter: { duration: 1.2 } },
  },
  exit: {
    opacity: 0, scale: 0.94, filter: 'blur(12px) brightness(0.6)', y: -16,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function DisplayMode() {
  const currentScreen = useGameStore(s => s.currentScreen);
  const globalTimer = useGameStore(s => s.globalTimer);
  const globalTimerRunning = useGameStore(s => s.globalTimerRunning);
  const tickGlobalTimer = useGameStore(s => s.tickGlobalTimer);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 55, damping: 20, mass: 0.8 });
  const smy = useSpring(my, { stiffness: 55, damping: 20, mass: 0.8 });

  const ambientX1 = useTransform(smx, v => v * 28);
  const ambientY1 = useTransform(smy, v => v * 22);
  const ambientX2 = useTransform(smx, v => v * -20);
  const ambientY2 = useTransform(smy, v => v * -16);

  const stageRotY = useTransform(smx, v => v * 2.2);
  const stageRotX = useTransform(smy, v => v * -1.6);
  const stageTx = useTransform(smx, v => v * -6);
  const stageTy = useTransform(smy, v => v * -4);

  const onParallaxMove = useCallback((e) => {
    const nx = e.clientX / window.innerWidth - 0.5;
    const ny = e.clientY / window.innerHeight - 0.5;
    mx.set(nx); my.set(ny);
  }, [mx, my]);

  useEffect(() => {
    window.addEventListener('mousemove', onParallaxMove, { passive: true });
    return () => window.removeEventListener('mousemove', onParallaxMove);
  }, [onParallaxMove]);

  useEffect(() => {
    if (!globalTimerRunning || globalTimer <= 0) return;
    const interval = setInterval(tickGlobalTimer, 1000);
    return () => clearInterval(interval);
  }, [globalTimerRunning, globalTimer, tickGlobalTimer]);

  const ScreenComponent = screenComponents[currentScreen] || Leaderboard;

  return (
    <div className="display-mode">
      <StarfieldBg />

      <motion.div className="ambient-layer ambient-layer-1" style={{ x: ambientX1, y: ambientY1 }} />
      <motion.div className="ambient-layer ambient-layer-2" style={{ x: ambientX2, y: ambientY2 }} />

      <AlertTicker />

      <AnimatePresence>
        <motion.div key={`sweep-${currentScreen}`} className="screen-sweep"
          initial={{ left: '-25%', opacity: 0.95 }}
          animate={{ left: '125%', opacity: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }} />
      </AnimatePresence>
      <AnimatePresence>
        <motion.div key={`sweep-fade-${currentScreen}`} className="screen-sweep-fade"
          initial={{ opacity: 0.45 }} animate={{ opacity: 0 }} exit={{ opacity: 0 }}
          transition={{ duration: 0.95 }} />
      </AnimatePresence>

      <AnimatePresence>
        {globalTimer > 0 && (
          <motion.div className="global-timer-overlay"
            initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 50 }}>
            <CountdownTimer seconds={globalTimer} size="sm" label="EVENT" />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div className="display-content cinematic-stage"
        style={{ perspective: 1400, transformStyle: 'preserve-3d' }}>
        <motion.div className="cinematic-stage-inner"
          style={{
            rotateY: stageRotY, rotateX: stageRotX, x: stageTx, y: stageTy,
            transformStyle: 'preserve-3d', width: '100%', height: '100%',
            display: 'flex', alignItems: 'center', justifyContent: 'center', willChange: 'transform',
          }}>
          <AnimatePresence mode="wait">
            <motion.div key={currentScreen} variants={cinematicVariants}
              initial="initial" animate="animate" exit="exit" className="screen-wrapper">
              <ScreenComponent />
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </motion.div>

      <div className="display-footer">
        <div className="footer-left">
          <span className="footer-logo">GALACTIC GAMBIT</span>
        </div>
        <div className="footer-right">
          <span className="footer-status-dot" />
          <span className="footer-version">LIVE · COMMAND CENTER</span>
        </div>
      </div>

      <CinematicOverlay />
    </div>
  );
}
