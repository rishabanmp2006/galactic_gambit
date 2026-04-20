import { motion } from 'framer-motion';

/**
 * Cinematic Overlay
 * -----------------
 * Fullscreen, pointer-events:none effects layer that sits above all content.
 * Adds the subtle "shot on camera" feel:
 *  - Film grain (animated noise via SVG fractal)
 *  - Vignette with radial falloff
 *  - Chromatic aberration glow on the edges
 *  - Slow drifting scanlines
 *  - Lens flare highlight that pans across very slowly
 */
export default function CinematicOverlay() {
  return (
    <div className="cinematic-overlay" aria-hidden="true">
      {/* Soft inner glow */}
      <div className="cine-inner-glow" />

      {/* Vignette — heavy corner darken */}
      <div className="cine-vignette" />

      {/* Edge chromatic aberration */}
      <div className="cine-chroma cine-chroma-r" />
      <div className="cine-chroma cine-chroma-b" />

      {/* Animated scanline drift */}
      <motion.div
        className="cine-scanlines"
        animate={{ backgroundPositionY: ['0px', '4px'] }}
        transition={{ duration: 0.22, repeat: Infinity, ease: 'linear' }}
      />

      {/* Horizontal crawl line */}
      <motion.div
        className="cine-crawl"
        animate={{ y: ['-8vh', '110vh'] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
      />

      {/* Drifting lens flare */}
      <motion.div
        className="cine-flare"
        animate={{
          x: ['-20%', '120%'],
          opacity: [0, 0.55, 0.55, 0],
        }}
        transition={{
          duration: 14,
          repeat: Infinity,
          ease: 'linear',
          times: [0, 0.35, 0.65, 1],
        }}
      />

      {/* Film grain — pure CSS fractal noise (SVG) */}
      <div className="cine-grain" />

      {/* Letterbox bars (ultra-thin, pure atmosphere) */}
      <div className="cine-letterbox cine-letterbox-top" />
      <div className="cine-letterbox cine-letterbox-bottom" />
    </div>
  );
}
