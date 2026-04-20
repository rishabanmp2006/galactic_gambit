import { motion, AnimatePresence, useMotionValue, useTransform, animate, useMotionValueEvent } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import useGameStore from '../../store/gameStore';

function SmoothScore({ value, emphasize }) {
  const motionVal = useMotionValue(value);
  const display = useTransform(motionVal, v => Math.round(v).toLocaleString());
  const [text, setText] = useState(() => Math.round(value).toLocaleString());
  useMotionValueEvent(display, 'change', setText);
  useEffect(() => {
    const ctrl = animate(motionVal, value, { duration: emphasize ? 1.45 : 1.15, ease: [0.22, 1, 0.36, 1] });
    return ctrl.stop;
  }, [value, motionVal, emphasize]);
  return (
    <motion.span
      className={`lb-score-num ${emphasize ? 'lb-score-champ' : ''}`}
      animate={emphasize ? { textShadow: ['0 0 18px rgba(255,215,0,0.35)', '0 0 32px rgba(255,215,0,0.65)', '0 0 18px rgba(255,215,0,0.35)'] } : {}}
      transition={{ repeat: emphasize ? Infinity : 0, duration: 2.2, ease: 'easeInOut' }}
    >{text}</motion.span>
  );
}

function StarField() {
  const points = useMemo(() =>
    Array.from({ length: 80 }, (_, i) => ({
      id: i, x: Math.random() * 100, y: Math.random() * 100,
      size: 0.6 + Math.random() * 1.8,
      opacity: 0.08 + Math.random() * 0.28,
      dur: 2.5 + Math.random() * 7,
    })), []);
  return (
    <div className="lb-star-field" aria-hidden>
      {points.map(p => (
        <motion.div key={p.id} className="lb-star"
          style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.size, height: p.size }}
          animate={{ opacity: [p.opacity, p.opacity * 0.2, p.opacity] }}
          transition={{ duration: p.dur, repeat: Infinity, ease: 'easeInOut', delay: p.id * 0.04 }}
        />
      ))}
    </div>
  );
}

function RankBadge({ rank }) {
  const medals = {
    1: { color: '#e8c84a', glow: 'rgba(232,200,74,0.55)' },
    2: { color: '#b0c4d8', glow: 'rgba(176,196,216,0.45)' },
    3: { color: '#c4824a', glow: 'rgba(196,130,74,0.45)' },
  };
  const m = medals[rank];
  if (m) {
    return (
      <motion.div className="lb-rank-badge lb-rank-medal"
        style={{ '--mc': m.color, '--mg': m.glow }}
        animate={{ boxShadow: [`0 0 8px ${m.glow}`, `0 0 20px ${m.glow}`, `0 0 8px ${m.glow}`] }}
        transition={{ repeat: Infinity, duration: 2.8, ease: 'easeInOut' }}>
        <span className="lb-rank-num-inner">{String(rank).padStart(2,'0')}</span>
      </motion.div>
    );
  }
  return (
    <div className="lb-rank-badge lb-rank-standard">
      <span className="lb-rank-num-inner lb-rank-dim">{String(rank).padStart(2,'0')}</span>
    </div>
  );
}

function TeamRow({ team, index, rankJustImproved }) {
  const isTop3 = team.rank <= 3;
  const isFirst = team.rank === 1;
  const barPct = Math.max(2, Math.min(100, (team.score / 10000) * 100));

  return (
    <motion.div layout
      className={`lb-row ${isTop3 ? `lb-row-top lb-row-r${team.rank}` : ''} ${rankJustImproved ? 'lb-row-rankup' : ''}`}
      initial={{ x: -60, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 60, opacity: 0, scale: 0.92 }}
      transition={{
        layout: { type: 'spring', stiffness: 320, damping: 32 },
        x: { delay: index * 0.035, duration: 0.55, ease: [0.22, 1, 0.36, 1] },
        opacity: { delay: index * 0.035, duration: 0.45 },
      }}>
      <AnimatePresence>
        {rankJustImproved && (
          <motion.div className="lb-rankup-flash"
            initial={{ opacity: 0.5 }} animate={{ opacity: 0 }} exit={{ opacity: 0 }}
            transition={{ duration: 1.4 }} />
        )}
      </AnimatePresence>
      {isTop3 && <div className={`lb-row-accent-line lb-accent-r${team.rank}`} />}
      <div className="lb-row-inner">
        <div className="lb-col-r"><RankBadge rank={team.rank} /></div>
        <div className="lb-col-team">
          <div className="lb-team-label-row">
            <span className={`lb-team-name ${isFirst ? 'lb-name-gold' : ''}`}>{team.name}</span>
            <AnimatePresence>
              {rankJustImproved && (
                <motion.span className="lb-rankup-chip"
                  initial={{ opacity: 0, x: -10, scale: 0.7 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 24 }}>
                  ↑ RANK UP
                </motion.span>
              )}
            </AnimatePresence>
          </div>
          <div className="lb-bar-track">
            <motion.div className={`lb-bar-fill ${isFirst ? 'lb-bar-gold' : isTop3 ? 'lb-bar-top' : ''}`}
              initial={{ width: 0 }}
              animate={{ width: `${barPct}%` }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: index * 0.04 + 0.15 }}
            />
          </div>
          <div className="lb-team-sub">
            <span className="lb-credit-chip">⬡ {team.credits.toLocaleString()}</span>
            {team.items.slice(0, 4).map(item => (
              <span key={item.id} className="lb-item-dot" title={item.name}>{item.icon}</span>
            ))}
            {team.items.length > 4 && <span className="lb-items-over">+{team.items.length - 4}</span>}
          </div>
        </div>
        <div className="lb-col-score">
          <SmoothScore value={team.score} emphasize={isFirst} />
          <span className="lb-pts-label">PTS</span>
        </div>
      </div>
    </motion.div>
  );
}

export default function Leaderboard() {
  const teams = useGameStore(s => s.teams);
  const roundNumber = useGameStore(s => s.roundNumber);
  const sortedTeams = [...teams].sort((a, b) => a.rank - b.rank);

  const prevRanks = useRef({});
  const [rankUpIds, setRankUpIds] = useState(() => ({}));

  useEffect(() => {
    const next = {};
    const ups = {};
    teams.forEach(t => {
      const pr = prevRanks.current[t.id];
      if (pr !== undefined && t.rank < pr) ups[t.id] = true;
      next[t.id] = t.rank;
    });
    prevRanks.current = next;
    if (Object.keys(ups).length > 0) {
      setRankUpIds(u => ({ ...u, ...ups }));
      const tid = setTimeout(() => {
        setRankUpIds(u => { const c = { ...u }; Object.keys(ups).forEach(id => { delete c[id]; }); return c; });
      }, 1600);
      return () => clearTimeout(tid);
    }
  }, [teams]);

  return (
    <div className="lb-fullscreen">
      <StarField />
      <div className="lb-nebula lb-n1" />
      <div className="lb-nebula lb-n2" />
      <div className="lb-nebula lb-n3" />

      {/* Grid horizon */}
      <div className="lb-horizon" aria-hidden>
        <div className="lb-horizon-glow" />
      </div>

      {/* Masthead */}
      <motion.div className="lb-masthead"
        initial={{ y: -28, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}>
        <div className="lb-masthead-left">
          <span className="lb-eyebrow">COMMAND OVERLAY · LIVE STANDINGS</span>
          <h1 className="lb-title">
            <span className="lb-title-muted">MISSION</span>
            <span className="lb-title-bright"> LEADERBOARD</span>
          </h1>
        </div>
        <motion.div className="lb-round-panel"
          animate={{ borderColor: ['rgba(79,195,247,0.12)', 'rgba(79,195,247,0.42)', 'rgba(79,195,247,0.12)'] }}
          transition={{ repeat: Infinity, duration: 3.5 }}>
          <motion.span className="lb-round-pulse"
            animate={{ scale: [1, 1.7, 1], opacity: [0.9, 0.2, 0.9] }}
            transition={{ repeat: Infinity, duration: 2 }} />
          <span className="lb-round-label">ROUND</span>
          <span className="lb-round-num">{String(roundNumber).padStart(2, '0')}</span>
        </motion.div>
      </motion.div>

      {/* Column header */}
      <div className="lb-col-header">
        <div className="lb-ch-rank">RANK</div>
        <div className="lb-ch-team">SQUADRON</div>
        <div className="lb-ch-score">SCORE</div>
      </div>

      {/* Rows */}
      <div className="lb-rows-viewport">
        <AnimatePresence mode="popLayout">
          {sortedTeams.map((team, index) => (
            <TeamRow key={team.id} team={team} index={index} rankJustImproved={!!rankUpIds[team.id]} />
          ))}
        </AnimatePresence>
      </div>

      {/* Status bar */}
      <div className="lb-status-bar">
        <div className="lb-sb-section">
          <motion.span className="lb-sb-dot"
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ repeat: Infinity, duration: 1.6 }} />
          <span className="lb-sb-text">TELEMETRY ACTIVE</span>
        </div>
        <div className="lb-sb-section">
          <span className="lb-sb-text">{sortedTeams.length} SQUADS REGISTERED</span>
        </div>
        <div className="lb-sb-section">
          <span className="lb-sb-text">GALACTIC GAMBIT · MISSION CONTROL</span>
        </div>
      </div>
    </div>
  );
}
