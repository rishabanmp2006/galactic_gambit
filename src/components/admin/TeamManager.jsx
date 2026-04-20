import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useGameStore from '../../store/gameStore';
import { getCreditRange, ITEM_POOL } from '../../utils/helpers';

export default function TeamManager() {
  const teams = useGameStore(s => s.teams);
  const addTeam = useGameStore(s => s.addTeam);
  const removeTeam = useGameStore(s => s.removeTeam);
  const updateTeam = useGameStore(s => s.updateTeam);
  const updateCredits = useGameStore(s => s.updateCredits);
  const updateScore = useGameStore(s => s.updateScore);
  const assignItem = useGameStore(s => s.assignItem);
  const removeItem = useGameStore(s => s.removeItem);
  const resetTeams = useGameStore(s => s.resetTeams);

  const [newTeamName, setNewTeamName] = useState('');
  const [expandedTeam, setExpandedTeam] = useState(null);

  const sortedTeams = [...teams].sort((a, b) => a.rank - b.rank);

  const handleAddTeam = () => {
    if (newTeamName.trim()) {
      addTeam(newTeamName.trim());
      setNewTeamName('');
    }
  };

  return (
    <div className="admin-panel">
      <div className="admin-panel-header">
        <h2>👥 Team Manager</h2>
        <span className="team-count">{teams.length} teams</span>
      </div>

      {/* Add Team */}
      <div className="admin-add-team">
        <input
          type="text"
          value={newTeamName}
          onChange={e => setNewTeamName(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleAddTeam()}
          placeholder="New team name..."
          className="admin-input"
          id="add-team-input"
        />
        <button onClick={handleAddTeam} className="admin-btn admin-btn-primary" id="add-team-btn">
          + Add
        </button>
        <button onClick={resetTeams} className="admin-btn admin-btn-danger" id="reset-teams-btn" title="Reset to default teams">
          ↺ Reset
        </button>
      </div>

      {/* Team List */}
      <div className="admin-team-list">
        <AnimatePresence>
          {sortedTeams.map(team => {
            const range = getCreditRange(team.credits);
            const isExpanded = expandedTeam === team.id;

            return (
              <motion.div
                key={team.id}
                className={`admin-team-card ${isExpanded ? 'expanded' : ''}`}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -100 }}
              >
                {/* Header row */}
                <div
                  className="admin-team-header"
                  onClick={() => setExpandedTeam(isExpanded ? null : team.id)}
                >
                  <div className="admin-team-rank" style={{ color: team.rank <= 3 ? '#ffd700' : '#fff' }}>
                    #{team.rank}
                  </div>
                  <div className="admin-team-info">
                    <input
                      type="text"
                      value={team.name}
                      onChange={e => updateTeam(team.id, { name: e.target.value })}
                      className="admin-team-name-input"
                      onClick={e => e.stopPropagation()}
                    />
                    <span className="admin-team-range" style={{ color: range.color }}>
                      {range.label}
                    </span>
                  </div>
                  <div className="admin-team-quick-stats">
                    <span className="quick-stat">💰 {team.credits}</span>
                    <span className="quick-stat">⭐ {team.score}</span>
                    <span className="quick-stat">🃏 {team.items.length}</span>
                  </div>
                  <button
                    className="admin-team-expand"
                    onClick={e => {
                      e.stopPropagation();
                      setExpandedTeam(isExpanded ? null : team.id);
                    }}
                  >
                    {isExpanded ? '▲' : '▼'}
                  </button>
                </div>

                {/* Expanded details */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      className="admin-team-details"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      {/* Credits */}
                      <div className="admin-field">
                        <label>Credits (0-1000)</label>
                        <div className="admin-field-row">
                          <input
                            type="range"
                            min="0"
                            max="1000"
                            value={team.credits}
                            onChange={e => updateCredits(team.id, parseInt(e.target.value))}
                            className="admin-slider"
                          />
                          <input
                            type="number"
                            min="0"
                            max="1000"
                            value={team.credits}
                            onChange={e => updateCredits(team.id, parseInt(e.target.value) || 0)}
                            className="admin-number-input"
                          />
                        </div>
                      </div>

                      {/* Score */}
                      <div className="admin-field">
                        <label>Score</label>
                        <input
                          type="number"
                          value={team.score}
                          onChange={e => updateScore(team.id, parseInt(e.target.value) || 0)}
                          className="admin-number-input admin-score-input"
                        />
                      </div>

                      {/* Items */}
                      <div className="admin-field">
                        <label>Items ({team.items.length})</label>
                        <div className="admin-items-grid">
                          {team.items.map(item => (
                            <div key={item.id} className="admin-item-chip">
                              <span>{item.icon} {item.name}</span>
                              <button
                                onClick={() => removeItem(team.id, item.id)}
                                className="admin-item-remove"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                        <select
                          className="admin-select"
                          value=""
                          onChange={e => {
                            const item = ITEM_POOL.find(i => i.id === e.target.value);
                            if (item) {
                              assignItem(team.id, { ...item, id: `${item.id}-${Date.now()}` });
                            }
                          }}
                        >
                          <option value="">+ Add item...</option>
                          {ITEM_POOL.map(item => (
                            <option key={item.id} value={item.id}>
                              {item.icon} {item.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Delete */}
                      <button
                        onClick={() => removeTeam(team.id)}
                        className="admin-btn admin-btn-danger admin-btn-sm"
                      >
                        🗑️ Remove Team
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
