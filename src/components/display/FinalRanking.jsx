import { motion, AnimatePresence } from 'framer-motion';
import useGameStore from '../../store/gameStore';
import { useSound } from '../../utils/soundHooks';
import { useEffect, useMemo } from 'react';

const podiumConfig = {
  1: { height: 220, color: '#ffd700', gradient: 'linear-gradient(180deg, rgba(255,215,0,0.3), rgba(255,165,0,0.1))', label: '🥇 1ST' },
  2: { height: 170, color: '#c0c0c0', gradient: 'linear-gradient(180deg, rgba(192,192,192,0.25), rgba(160,160,160,0.08))', label: '🥈 2ND' },
  3: { height: 130, color: '#cd7f32', gradient: 'linear-gradient(180deg, rgba(205,127,50,0.25), rgba(180,100,30,0.08))', label: '🥉 3RD' },
};

export default function FinalRanking() {
  const teams = useGameStore(s => s.teams);
  const revealedRanks = useGameStore(s => s.revealedRanks);
  const { play } = useSound();

  const sortedTeams = [...teams].sort((a, b) => a.rank - b.rank);
  const totalTeams = sortedTeams.length;

  const confetti = useMemo(() => {
    const frac = (n) => {
      const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
      return x - Math.floor(x);
    };
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
    return Array.from({ length: 40 }, (_, i) => {
      const r = (j) => frac(i * 7 + j);
      return {
        id: i,
        left: `${r(1) * 100}%`,
        bg: ['#ffd700', '#00d4ff', '#a855f7', '#ff2d55', '#30d158'][i % 5],
        w: r(2) * 8 + 4,
        h: r(3) * 8 + 4,
        borderRadius: r(4) > 0.5 ? '50%' : '0%',
        xAnim: (r(5) - 0.5) * 400,
        rotate: r(6) * 720,
        duration: r(7) * 2 + 2,
        delay: r(8) * 2,
        repeatDelay: r(9) * 3,
        yEnd: vh + 50,
      };
    });
  }, []);

  // Play sound when new rank is revealed
  useEffect(() => {
    if (revealedRanks > 0 && revealedRanks <= 3) {
      play('reveal');
    } else if (revealedRanks > 0) {
      play('success');
    }
  }, [revealedRanks, play]);

  // Teams revealed so far (from last place upward)
  const revealedTeams = sortedTeams
    .slice(0, totalTeams)
    .reverse()
    .slice(0, revealedRanks)
    .reverse();

  const showPodium = revealedRanks >= totalTeams - 2;
  const top3 = sortedTeams.slice(0, 3);

  return (
    <div className="final-container">
      <motion.div
        className="final-header"
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <h1 className="final-title">🏆 FINAL RANKINGS</h1>
        <p className="final-subtitle">THE GALACTIC GAMBIT CONCLUDES</p>
      </motion.div>

      {/* Podium for top 3 */}
      {showPodium && (
        <motion.div
          className="podium-section"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          <div className="podium-row">
            {[2, 1, 3].map((rank, idx) => {
              const team = top3[rank - 1];
              if (!team) return null;
              const config = podiumConfig[rank];
              const isRevealed = revealedRanks >= totalTeams - rank + 1;

              return (
                <motion.div
                  key={rank}
                  className="podium-slot"
                  initial={{ y: 100, opacity: 0 }}
                  animate={isRevealed ? { y: 0, opacity: 1 } : {}}
                  transition={{ delay: idx * 0.4 + 0.5, type: 'spring', stiffness: 150 }}
                >
                  {/* Team info */}
                  <AnimatePresence>
                    {isRevealed && (
                      <motion.div
                        className="podium-team"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: idx * 0.4 + 0.8, type: 'spring' }}
                      >
                        <div
                          className="podium-team-name"
                          style={{ color: config.color }}
                        >
                          {team.name}
                        </div>
                        <div className="podium-team-score">
                          {team.score.toLocaleString()} PTS
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Podium block */}
                  <motion.div
                    className="podium-block"
                    style={{
                      height: config.height,
                      background: config.gradient,
                      borderColor: `${config.color}60`,
                    }}
                    initial={{ height: 0 }}
                    animate={isRevealed ? { height: config.height } : { height: 0 }}
                    transition={{ delay: idx * 0.4, duration: 0.6 }}
                  >
                    <span className="podium-label" style={{ color: config.color }}>
                      {config.label}
                    </span>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Rank list (non top-3) */}
      <div className="final-list">
        <AnimatePresence>
          {revealedTeams
            .filter(t => t.rank > 3)
            .map((team, i) => (
              <motion.div
                key={team.id}
                className="final-row"
                initial={{ x: -100, opacity: 0, scale: 0.8 }}
                animate={{ x: 0, opacity: 1, scale: 1 }}
                exit={{ x: 100, opacity: 0 }}
                transition={{ delay: i * 0.1, type: 'spring', stiffness: 200 }}
              >
                <span className="final-rank">#{team.rank}</span>
                <span className="final-team-name">{team.name}</span>
                <span className="final-team-score">{team.score.toLocaleString()} PTS</span>
              </motion.div>
            ))}
        </AnimatePresence>
      </div>

      {/* Reveal prompt */}
      {revealedRanks < totalTeams && (
        <motion.div
          className="reveal-prompt"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
        >
          {revealedRanks === 0 ? 'READY TO REVEAL...' : `${totalTeams - revealedRanks} TEAMS REMAINING`}
        </motion.div>
      )}

      {revealedRanks >= totalTeams && (
        <motion.div
          className="final-complete"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', delay: 1 }}
        >
          🎉 GAME COMPLETE 🎉
        </motion.div>
      )}

      {/* Confetti particles for winner reveal */}
      {revealedRanks >= totalTeams && (
        <div className="confetti-container">
          {confetti.map(c => (
            <motion.div
              key={c.id}
              className="confetti-particle"
              style={{
                left: c.left,
                background: c.bg,
                width: c.w,
                height: c.h,
                borderRadius: c.borderRadius,
              }}
              initial={{ y: -20, opacity: 1 }}
              animate={{
                y: c.yEnd,
                x: c.xAnim,
                rotate: c.rotate,
                opacity: [1, 1, 0],
              }}
              transition={{
                duration: c.duration,
                delay: c.delay,
                repeat: Infinity,
                repeatDelay: c.repeatDelay,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
