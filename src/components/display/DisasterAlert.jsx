import { motion, AnimatePresence } from 'framer-motion';
import useGameStore from '../../store/gameStore';
import { useEffect, useMemo, useState } from 'react';
import { useSound } from '../../utils/soundHooks';

/* ---- Glitch Text Component ---- */
function GlitchText({ text, className = '' }) {
  return (
    <div className={`glitch-wrapper ${className}`}>
      <span className="glitch-text" data-text={text}>{text}</span>
    </div>
  );
}

/* ---- Smoke Particle (deterministic per index — stable across re-renders) ---- */
function SmokeParticles() {
  const puffs = useMemo(() => {
    const frac = (n) => {
      const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
      return x - Math.floor(x);
    };
    return Array.from({ length: 30 }, (_, i) => {
      const r1 = frac(i);
      const r2 = frac(i + 17);
      const r3 = frac(i + 31);
      const r4 = frac(i + 53);
      const r5 = frac(i + 71);
      return {
        id: i,
        left: `${r1 * 100}%`,
        bottom: `${r2 * 30}%`,
        w: r3 * 60 + 30,
        h: r4 * 60 + 30,
        yEnd: -(200 + r5 * 300),
        x0: (frac(i + 2) - 0.5) * 100,
        x1: (frac(i + 5) - 0.5) * 200,
        scaleEnd: 1.5 + frac(i + 9),
        duration: 4 + frac(i + 11) * 4,
        delay: frac(i + 13) * 3,
      };
    });
  }, []);

  return (
    <div className="disaster-smoke">
      {puffs.map(p => (
        <motion.div
          key={p.id}
          className="smoke-particle"
          style={{
            left: p.left,
            bottom: p.bottom,
            width: p.w,
            height: p.h,
          }}
          animate={{
            y: [0, p.yEnd],
            x: [p.x0, p.x1],
            opacity: [0, 0.15, 0],
            scale: [0.5, p.scaleEnd],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
            ease: 'easeOut',
          }}
        />
      ))}
    </div>
  );
}

export default function DisasterAlert() {
  const disasterAlert = useGameStore(s => s.disasterAlert);
  const disasterVideos = useGameStore(s => s.disasterVideos);
  const { play } = useSound();
  const [textPhase, setTextPhase] = useState(0);

  const videoSrc = disasterAlert?.videoKey ? disasterVideos[disasterAlert.videoKey] : null;

  useEffect(() => {
    if (disasterAlert) {
      play('disaster');
      // Reset staged intro when a new alert payload arrives while on this screen.
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sync animation phases to prop
      setTextPhase(0);
      const t1 = setTimeout(() => setTextPhase(1), 500);
      const t2 = setTimeout(() => setTextPhase(2), 1200);
      const t3 = setTimeout(() => setTextPhase(3), 2000);
      return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
    }
  }, [disasterAlert, play]);

  if (!disasterAlert) return null;

  return (
    <motion.div
      className="disaster-v2"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Flash overlay */}
      <motion.div
        className="disaster-flash-v2"
        initial={{ opacity: 0 }}
        animate={{
          opacity: [0, 1, 0, 0.75, 0, 0.35, 0, 0.2, 0],
        }}
        transition={{ duration: 1.4, times: [0, 0.04, 0.12, 0.18, 0.28, 0.36, 0.48, 0.55, 0.65] }}
      />

      {/* Chromatic aberration / RGB split */}
      <motion.div
        className="disaster-chroma disaster-chroma-r"
        animate={{ x: [0, 3, -2, 0], opacity: [0.2, 0.45, 0.25] }}
        transition={{ repeat: Infinity, duration: 0.12 }}
      />
      <motion.div
        className="disaster-chroma disaster-chroma-b"
        animate={{ x: [0, -4, 2, 0], opacity: [0.2, 0.45, 0.25] }}
        transition={{ repeat: Infinity, duration: 0.14 }}
      />

      {/* Glitch distortion overlay */}
      <motion.div
        className="disaster-glitch-overlay"
        animate={{
          clipPath: [
            'inset(0 0 0 0)',
            'inset(10% 0 85% 0)',
            'inset(40% 0 30% 0)',
            'inset(80% 0 5% 0)',
            'inset(0 0 0 0)',
            'inset(5% 0 60% 0)',
            'inset(0 0 0 0)',
          ],
        }}
        transition={{ repeat: Infinity, duration: 0.28, repeatDelay: 1.6 }}
      />

      <motion.div
        className="disaster-noise"
        animate={{ backgroundPosition: ['0% 0%', '100% 100%'] }}
        transition={{ repeat: Infinity, duration: 0.4, ease: 'linear' }}
      />

      {/* CRT scan lines */}
      <div className="disaster-crt" />

      {/* Vignette */}
      <div className="disaster-vignette" />

      {/* Smoke / atmospheric particles */}
      <SmokeParticles />

      {/* Shake container — sustained RED ALERT tremor */}
      <motion.div
        className="disaster-shake-container"
        animate={{
          x: [0, -7, 9, -5, 6, -4, 3, 0],
          y: [0, 5, -7, 4, -6, 3, -2, 0],
        }}
        transition={{ duration: 0.45, repeat: Infinity, ease: 'linear' }}
      >
        {/* Pulsing border */}
        <motion.div
          className="disaster-border-v2"
          animate={{
            boxShadow: [
              'inset 0 0 80px rgba(255,0,0,0.2), 0 0 60px rgba(255,0,0,0.1)',
              'inset 0 0 150px rgba(255,0,0,0.5), 0 0 120px rgba(255,0,0,0.3)',
              'inset 0 0 80px rgba(255,0,0,0.2), 0 0 60px rgba(255,0,0,0.1)',
            ],
          }}
          transition={{ repeat: Infinity, duration: 1.5 }}
        />

        {/* Content */}
        <div className="disaster-center" style={{ position: 'relative' }}>
          {/* Video background (if provided) */}
          {videoSrc && (
            <video
              key={videoSrc}
              src={videoSrc}
              autoPlay
              loop
              muted
              playsInline
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                opacity: 0.35,
                zIndex: 0,
                pointerEvents: 'none',
              }}
            />
          )}
          {/* Content above video */}
          <div style={{ position: 'relative', zIndex: 1 }}>
          {/* Warning icon */}
          <AnimatePresence>
            {textPhase >= 1 && (
              <motion.div
                className="disaster-icon-v2"
                initial={{ scale: 3, opacity: 0, rotate: -20 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 200, damping: 12 }}
              >
                <motion.span
                  animate={{ scale: [1, 1.15, 1] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                >
                  ⚠️
                </motion.span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* SYSTEM ALERT label */}
          <AnimatePresence>
            {textPhase >= 1 && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="disaster-sys-label"
              >
                <motion.span
                  animate={{ opacity: [1, 0.3, 1, 0.5, 1] }}
                  transition={{ repeat: Infinity, duration: 1.2 }}
                >
                  🚨 SYSTEM ALERT 🚨
                </motion.span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main title with glitch effect */}
          <AnimatePresence>
            {textPhase >= 2 && (
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 160, damping: 12 }}
              >
                <motion.div
                  animate={{ scale: [1, 1.045, 0.99, 1.03, 1] }}
                  transition={{ repeat: Infinity, duration: 1.85, ease: 'easeInOut' }}
                >
                  <GlitchText text={disasterAlert.title} className="disaster-main-title" />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Description */}
          <AnimatePresence>
            {textPhase >= 3 && (
              <motion.p
                className="disaster-desc-v2"
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                {disasterAlert.description}
              </motion.p>
            )}
          </AnimatePresence>

          {/* Pulsing rings */}
          {[0, 0.6, 1.2].map((delay, i) => (
            <motion.div
              key={i}
              className="disaster-ring-v2"
              animate={{ scale: [1, 3], opacity: [0.3, 0] }}
              transition={{ repeat: Infinity, duration: 2.5, delay }}
            />
          ))}
          </div>{/* end z-index content wrapper */}
        </div>
      </motion.div>

      {/* Corner brackets */}
      <div className="disaster-bracket disaster-bracket-tl" />
      <div className="disaster-bracket disaster-bracket-tr" />
      <div className="disaster-bracket disaster-bracket-bl" />
      <div className="disaster-bracket disaster-bracket-br" />

      {/* Status strips */}
      <motion.div
        className="disaster-strip disaster-strip-top"
        animate={{ x: ['-100%', '100%'] }}
        transition={{ repeat: Infinity, duration: 8, ease: 'linear' }}
      >
        {Array.from({ length: 20 }).map((_, i) => (
          <span key={i} className="disaster-strip-text">DANGER // {disasterAlert.title} // WARNING // EMERGENCY //&nbsp;</span>
        ))}
      </motion.div>
      <motion.div
        className="disaster-strip disaster-strip-bottom"
        animate={{ x: ['100%', '-100%'] }}
        transition={{ repeat: Infinity, duration: 10, ease: 'linear' }}
      >
        {Array.from({ length: 20 }).map((_, i) => (
          <span key={i} className="disaster-strip-text">ALERT // CONTAINMENT BREACH // EVACUATE // CRITICAL //&nbsp;</span>
        ))}
      </motion.div>
    </motion.div>
  );
}
