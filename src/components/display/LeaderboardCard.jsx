import { motion, AnimatePresence } from 'framer-motion';
import CreditBadge from '../shared/CreditBadge';

function RankVisual({ rank }) {
  const isTop3 = rank <= 3;
  const colors = {
    1: { main: '#ffd700', shadow: 'rgba(255,215,0,0.5)', icon: '👑' },
    2: { main: '#c0c0c0', shadow: 'rgba(192,192,192,0.4)', icon: '🥈' },
    3: { main: '#cd7f32', shadow: 'rgba(205,127,50,0.4)', icon: '🥉' },
  };
  const c = colors[rank];

  if (isTop3) {
    return (
      <motion.div
        className="lb-rank-top"
        style={{
          '--rank-color': c.main,
          '--rank-shadow': c.shadow,
        }}
        animate={{
          boxShadow: [
            `0 0 15px ${c.shadow}, inset 0 0 15px ${c.shadow}`,
            `0 0 34px ${c.shadow}, inset 0 0 28px ${c.shadow}`,
            `0 0 15px ${c.shadow}, inset 0 0 15px ${c.shadow}`,
          ],
        }}
        transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
      >
        <span className="lb-rank-icon">{c.icon}</span>
      </motion.div>
    );
  }

  return (
    <div className="lb-rank-num">
      <span>#{rank}</span>
    </div>
  );
}

export default function LeaderboardCard({
  team,
  index,
  smoothScore,
  rankJustImproved,
}) {
  const ScoreDisplay = smoothScore;
  const isTop = team.rank <= 3;
  const scaleFactor = isTop ? 1 + (4 - team.rank) * 0.035 : Math.max(0.88, 1 - (team.rank - 3) * 0.018);

  return (
    <motion.div
      layout
      className={`lb-card ${isTop ? `lb-card-top lb-card-rank-${team.rank}` : ''} ${rankJustImproved ? 'lb-card-rankup' : ''}`}
      initial={{ x: -60, opacity: 0 }}
      animate={{
        x: 0,
        opacity: 1,
        scale: scaleFactor,
      }}
      exit={{ x: 60, opacity: 0, scale: 0.82 }}
      transition={{
        layout: { type: 'spring', stiffness: 380, damping: 34, mass: 0.85 },
        opacity: { duration: 0.45 },
        x: { delay: index * 0.035, duration: 0.55, ease: [0.22, 1, 0.36, 1] },
        scale: { type: 'spring', stiffness: 260, damping: 28 },
      }}
      style={{ zIndex: 24 - team.rank }}
    >
      {isTop && <div className={`lb-card-glow lb-glow-${team.rank}`} />}

      {isTop && (
        <motion.div
          className="lb-card-particle"
          animate={{
            x: [0, 22, -12, 16, 0],
            y: [0, -18, 12, -8, 0],
            opacity: [0.2, 0.55, 0.28, 0.5, 0.2],
          }}
          transition={{ repeat: Infinity, duration: 9 + team.rank, ease: 'easeInOut' }}
        />
      )}

      <motion.div
        className="lb-card-inner"
        animate={{
          y: isTop ? [0, -5, 0] : [0, -2.5, 0],
        }}
        transition={{
          repeat: Infinity,
          duration: isTop ? 5.5 : 7,
          delay: index * 0.12,
          ease: 'easeInOut',
        }}
      >
        <div className="lb-col-rank">
          <RankVisual rank={team.rank} />
        </div>

        <div className="lb-col-team">
          <motion.span className="lb-team-name" layout>
            {team.name}
          </motion.span>
          <div className="lb-team-meta">
            <CreditBadge credits={team.credits} />
            <div className="lb-items-row">
              <AnimatePresence>
                {team.items.slice(0, 5).map(item => (
                  <motion.span
                    key={item.id}
                    className="lb-item-pip"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    title={item.name}
                  >
                    {item.icon}
                  </motion.span>
                ))}
              </AnimatePresence>
              {team.items.length > 5 && (
                <span className="lb-items-more">+{team.items.length - 5}</span>
              )}
            </div>
          </div>
        </div>

        <div className="lb-col-score">
          <ScoreDisplay value={team.score} emphasize={team.rank === 1} />
          <span className="lb-score-label">PTS</span>
        </div>
      </motion.div>

      {rankJustImproved && (
        <motion.div
          className="lb-rankup-ribbon"
          initial={{ opacity: 0, scale: 0.6, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 28 }}
        >
          RANK UP
        </motion.div>
      )}
    </motion.div>
  );
}
