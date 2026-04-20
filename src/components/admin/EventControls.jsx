import { useState } from 'react';
import { motion } from 'framer-motion';
import useGameStore from '../../store/gameStore';
import { formatTime } from '../../utils/helpers';

export default function EventControls() {
  const globalTimer = useGameStore(s => s.globalTimer);
  const globalTimerRunning = useGameStore(s => s.globalTimerRunning);
  const setGlobalTimer = useGameStore(s => s.setGlobalTimer);
  const setGlobalTimerRunning = useGameStore(s => s.setGlobalTimerRunning);
  const roundNumber = useGameStore(s => s.roundNumber);
  const setRound = useGameStore(s => s.setRound);
  const addTickerMessage = useGameStore(s => s.addTickerMessage);
  const clearTicker = useGameStore(s => s.clearTicker);
  const revealedRanks = useGameStore(s => s.revealedRanks);
  const revealNextRank = useGameStore(s => s.revealNextRank);
  const resetReveal = useGameStore(s => s.resetReveal);
  const setScreen = useGameStore(s => s.setScreen);
  const teams = useGameStore(s => s.teams);

  const [timerMinutes, setTimerMinutes] = useState(5);
  const [tickerText, setTickerText] = useState('');

  const handleSetTimer = () => {
    setGlobalTimer(timerMinutes * 60);
    setGlobalTimerRunning(true);
  };

  const handleAddTicker = () => {
    if (tickerText.trim()) {
      addTickerMessage(tickerText.trim());
      setTickerText('');
    }
  };

  const quickMessages = [
    '🔔 Bidding is now OPEN!',
    '⏰ 1 minute remaining!',
    '🚫 Trading is CLOSED',
    '🎲 Round transition in progress...',
    '⚡ Bonus round activated!',
    '🏁 Final round begins NOW!',
  ];

  return (
    <div className="admin-panel">
      <div className="admin-panel-header">
        <h2>🎮 Event Controls</h2>
      </div>

      {/* Round Control */}
      <div className="admin-field">
        <label>Current Round</label>
        <div className="round-switcher">
          {[1, 2, 3].map(r => (
            <motion.button
              key={r}
              className={`round-btn ${roundNumber === r ? 'active' : ''}`}
              onClick={() => {
                setRound(r);
                addTickerMessage(`📢 ROUND ${r} has begun!`);
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span className="round-btn-num">R{r}</span>
              <span className="round-btn-label">
                {r === 1 ? 'Auction' : r === 2 ? 'Disaster' : 'Escape'}
              </span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Global Timer */}
      <div className="admin-field">
        <label>Global Timer</label>
        <div className="admin-timer-controls">
          <input
            type="number"
            value={timerMinutes}
            onChange={e => setTimerMinutes(parseInt(e.target.value) || 0)}
            className="admin-number-input"
            min={1}
            max={60}
          />
          <span className="admin-timer-unit">min</span>
          <button onClick={handleSetTimer} className="admin-btn admin-btn-primary">
            ▶ Start
          </button>
          <button
            onClick={() => setGlobalTimerRunning(!globalTimerRunning)}
            className="admin-btn admin-btn-warning"
          >
            {globalTimerRunning ? '⏸' : '▶'}
          </button>
          <button
            onClick={() => { setGlobalTimer(0); setGlobalTimerRunning(false); }}
            className="admin-btn admin-btn-danger admin-btn-sm"
          >
            ✕
          </button>
        </div>
        {globalTimer > 0 && (
          <div className="admin-timer-display">
            ⏱ {formatTime(globalTimer)} {globalTimerRunning ? '(running)' : '(paused)'}
          </div>
        )}
      </div>

      {/* Ticker Messages */}
      <div className="admin-field">
        <label>Alert Ticker</label>
        <div className="admin-ticker-input">
          <input
            type="text"
            value={tickerText}
            onChange={e => setTickerText(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAddTicker()}
            className="admin-input"
            placeholder="Type broadcast message..."
          />
          <button onClick={handleAddTicker} className="admin-btn admin-btn-primary">
            📡 Send
          </button>
        </div>
        <div className="quick-messages-grid">
          {quickMessages.map((msg, i) => (
            <button
              key={i}
              className="quick-msg-btn"
              onClick={() => addTickerMessage(msg)}
            >
              {msg}
            </button>
          ))}
        </div>
        <button onClick={clearTicker} className="admin-btn admin-btn-danger admin-btn-sm" style={{ marginTop: 8 }}>
          🗑️ Clear Ticker
        </button>
      </div>

      {/* Final Ranking Reveal */}
      <div className="admin-field">
        <label>Final Ranking Reveal</label>
        <div className="reveal-controls">
          <button
            onClick={() => {
              setScreen('finalRanking');
              revealNextRank();
            }}
            className="admin-btn admin-btn-primary reveal-btn"
          >
            🎭 Reveal Next ({revealedRanks}/{teams.length})
          </button>
          <button onClick={resetReveal} className="admin-btn admin-btn-danger admin-btn-sm">
            ↺ Reset
          </button>
        </div>
        <div className="reveal-progress">
          <div
            className="reveal-progress-bar"
            style={{ width: `${(revealedRanks / teams.length) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
