import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { useSound } from '../../utils/soundHooks';

/* Seeded pseudo-random for stable particle positions per item */
function seededRandom(seed) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = Math.imul(31, h) + seed.charCodeAt(i) | 0;
  return () => {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    return ((h >>> 0) % 10000) / 10000;
  };
}

/**
 * Full-screen cinematic card reveal: darken → light sweep → scan → poster emerge (blur→sharp) → rim glow → title.
 */
export default function AuctionReveal({ item, image, onRevealComplete }) {
  const [phase, setPhase] = useState(0);
  const { play } = useSound();

  const particles = useMemo(() => {
    const rnd = seededRandom(item?.id || 'card');
    return Array.from({ length: 28 }, (_, i) => ({
      id: `p-${i}`,
      x: (rnd() - 0.5) * 700,
      y: (rnd() - 0.5) * 480,
      w: rnd() * 5 + 2,
      h: rnd() * 5 + 2,
      delay: rnd() * 0.6,
      dur: 1.4 + rnd() * 0.8,
      hue: ['#00d4ff', '#a855f7', '#ffd700', '#ffffff', '#ec4899'][Math.floor(rnd() * 5)],
    }));
  }, [item?.id]);

  useEffect(() => {
    const timers = [];
    timers.push(setTimeout(() => { setPhase(1); play('dramatic'); }, 900));
    timers.push(setTimeout(() => { setPhase(2); play('whoosh'); }, 2600));
    timers.push(setTimeout(() => setPhase(3), 5200));
    timers.push(setTimeout(() => { setPhase(4); play('reveal'); }, 6400));
    timers.push(setTimeout(() => { setPhase(5); onRevealComplete?.('revealed'); }, 8200));
    return () => timers.forEach(clearTimeout);
  }, [onRevealComplete, play]);

  return (
    <div className="reveal-overlay">
      <motion.div
        className="reveal-darkness"
        initial={{ opacity: 0 }}
        animate={{ opacity: phase >= 0 ? 1 : 0 }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
      />

      <AnimatePresence>
        {phase >= 1 && phase < 5 && (
          <motion.div
            className="reveal-light-sweep"
            initial={{ left: '-30%', opacity: 0 }}
            animate={{ left: '130%', opacity: [0, 0.95, 0.85, 0] }}
            transition={{ duration: 2.4, ease: [0.22, 1, 0.36, 1] }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {phase >= 1 && phase < 4 && (
          <>
            <motion.div
              className="reveal-scanline"
              initial={{ top: '-8%' }}
              animate={{ top: '108%' }}
              transition={{ duration: 2.2, ease: 'easeInOut' }}
              exit={{ opacity: 0 }}
            />
            <motion.div
              className="reveal-scanline reveal-scanline-h"
              initial={{ left: '-8%' }}
              animate={{ left: '108%' }}
              transition={{ duration: 1.8, ease: 'easeInOut', delay: 0.35 }}
              exit={{ opacity: 0 }}
            />
            <motion.div
              className="reveal-scan-burst"
              initial={{ scale: 0.2, opacity: 0 }}
              animate={{ scale: 1.2, opacity: 0.45 }}
              transition={{ duration: 1.5 }}
            />
            {particles.map(p => (
              <motion.div
                key={p.id}
                className="reveal-particle"
                initial={{ x: 0, y: 0, opacity: 0, left: '50%', top: '50%' }}
                animate={{
                  x: p.x,
                  y: p.y,
                  opacity: [0, 1, 0],
                }}
                transition={{
                  duration: p.dur,
                  delay: 0.25 + p.delay,
                  ease: 'easeOut',
                }}
                style={{
                  width: p.w,
                  height: p.h,
                  background: p.hue,
                }}
              />
            ))}
          </>
        )}
      </AnimatePresence>

      <motion.div
        className="reveal-vignette-pulse"
        animate={{
          opacity: phase >= 2 && phase < 4 ? [0.35, 0.55, 0.4] : 0.25,
        }}
        transition={{ duration: 2, repeat: phase >= 2 && phase < 4 ? Infinity : 0, ease: 'easeInOut' }}
      />

      <AnimatePresence>
        {phase >= 2 && (
          <motion.div
            className="reveal-card-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <motion.div
              className="reveal-card-wrapper"
              initial={{ scale: 0.22, opacity: 0, filter: 'blur(36px) brightness(1.4)' }}
              animate={{
                scale: phase >= 3 ? 1 : 0.78,
                opacity: 1,
                filter: phase >= 3 ? 'blur(0px) brightness(1)' : 'blur(14px) brightness(1.15)',
                rotateY: phase >= 3 ? 0 : -8,
              }}
              transition={{
                scale: { duration: 2.4, ease: [0.16, 1, 0.3, 1] },
                filter: { duration: 2.2, ease: [0.22, 1, 0.36, 1] },
                rotateY: { duration: 2.4, ease: [0.22, 1, 0.36, 1] },
              }}
            >
              <motion.div
                className="reveal-card-glow"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{
                  opacity: phase >= 3 ? 1 : 0,
                  scale: phase >= 3 ? 1 : 0.95,
                }}
                transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
              />

              <div className="reveal-bounty-frame">
                <span className="reveal-bounty-corner reveal-bounty-tl" />
                <span className="reveal-bounty-corner reveal-bounty-tr" />
                <span className="reveal-bounty-corner reveal-bounty-bl" />
                <span className="reveal-bounty-corner reveal-bounty-br" />

                <div className="reveal-card-face">
                  {image ? (
                    <img src={image} alt={item.name} className="reveal-card-image" />
                  ) : (
                    <div className="reveal-card-placeholder">
                      <motion.span
                        className="reveal-card-icon"
                        animate={{ y: [0, -12, 0], filter: ['brightness(1)', 'brightness(1.2)', 'brightness(1)'] }}
                        transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
                      >
                        {item.icon}
                      </motion.span>
                    </div>
                  )}

                  <motion.div
                    className="reveal-shimmer"
                    animate={{ backgroundPosition: ['200% 0%', '-200% 0%'] }}
                    transition={{ repeat: Infinity, duration: 4.5, ease: 'linear' }}
                  />
                  <motion.div
                    className="reveal-noise"
                    animate={{ opacity: [0.04, 0.09, 0.05] }}
                    transition={{ repeat: Infinity, duration: 2.2 }}
                  />
                </div>
              </div>

              <AnimatePresence>
                {phase >= 4 && (
                  <motion.div
                    className="reveal-card-info"
                    initial={{ y: 40, opacity: 0, filter: 'blur(8px)' }}
                    animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
                    transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <motion.p
                      className="reveal-card-kicker"
                      initial={{ opacity: 0, letterSpacing: '0.5em' }}
                      animate={{ opacity: 1, letterSpacing: '0.35em' }}
                      transition={{ duration: 0.8 }}
                    >
                      CLASSIFIED LOT // GALACTIC GAMBIT
                    </motion.p>
                    <h2 className="reveal-card-title">{item.name}</h2>
                    <div className="reveal-card-divider" />
                    <p className="reveal-card-desc">{item.description}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
