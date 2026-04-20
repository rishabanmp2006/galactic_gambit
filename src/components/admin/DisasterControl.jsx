import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useGameStore from '../../store/gameStore';
import { DISASTER_PRESETS, generateId } from '../../utils/helpers';

export default function DisasterControl() {
  const disasterAlert = useGameStore(s => s.disasterAlert);
  const triggerDisaster = useGameStore(s => s.triggerDisaster);
  const dismissDisaster = useGameStore(s => s.dismissDisaster);
  const savedDisasters = useGameStore(s => s.savedDisasters);
  const addSavedDisaster = useGameStore(s => s.addSavedDisaster);
  const removeSavedDisaster = useGameStore(s => s.removeSavedDisaster);
  const updateSavedDisaster = useGameStore(s => s.updateSavedDisaster);
  const removePresetDisaster = useGameStore(s => s.removePresetDisaster);
  const deletedPresetTitles = useGameStore(s => s.deletedPresetTitles);
  const disasterVideos = useGameStore(s => s.disasterVideos);
  const setDisasterVideo = useGameStore(s => s.setDisasterVideo);
  const removeDisasterVideo = useGameStore(s => s.removeDisasterVideo);

  const [tab, setTab] = useState('presets'); // 'presets' | 'saved' | 'create'
  const [form, setForm] = useState({ title: '', description: '' });
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ title: '', description: '' });
  const [pendingVideoKey] = useState('__pending_disaster_video__');
  const createVideoRef = useRef(null);
  const editVideoRef = useRef(null);

  const handleVideoUpload = (key, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setDisasterVideo(key, ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleTriggerCustom = () => {
    if (!form.title.trim()) return;
    const disaster = { title: form.title.trim(), description: form.description.trim() || 'A new threat emerges!' };
    if (disasterVideos[pendingVideoKey]) {
      // Move pending video to a temp key tied to the disaster title
      const key = `trigger_${Date.now()}`;
      setDisasterVideo(key, disasterVideos[pendingVideoKey]);
      removeDisasterVideo(pendingVideoKey);
      triggerDisaster({ ...disaster, videoKey: key });
    } else {
      triggerDisaster(disaster);
    }
    setForm({ title: '', description: '' });
  };

  const handleSaveDisaster = () => {
    if (!form.title.trim()) return;
    const newId = generateId();
    addSavedDisaster({ id: newId, title: form.title.trim(), description: form.description.trim() || 'A new threat emerges!' });
    if (disasterVideos[pendingVideoKey]) {
      setDisasterVideo(newId, disasterVideos[pendingVideoKey]);
      removeDisasterVideo(pendingVideoKey);
    }
    setForm({ title: '', description: '' });
    setTab('saved');
  };

  const startEdit = (d) => {
    setEditingId(d.id);
    setEditForm({ title: d.title, description: d.description });
  };

  const saveEdit = (id) => {
    updateSavedDisaster(id, editForm);
    setEditingId(null);
  };

  return (
    <div className="admin-panel">
      <div className="admin-panel-header">
        <h2>⚠️ Disaster Control</h2>
        {disasterAlert && (
          <motion.span className="disaster-active-badge" animate={{ opacity: [1, 0.5, 1] }} transition={{ repeat: Infinity, duration: 0.8 }}>
            🔴 ACTIVE
          </motion.span>
        )}
      </div>

      {/* Active disaster banner */}
      <AnimatePresence>
        {disasterAlert && (
          <motion.div className="admin-disaster-active" initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <strong style={{ color: '#ff4444' }}>{disasterAlert.title}</strong>
              <small style={{ color: 'var(--text-secondary)' }}>{disasterAlert.description}</small>
            </div>
            <button onClick={dismissDisaster} className="admin-btn admin-btn-success admin-btn-sm">✅ Dismiss</button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sub-tabs */}
      <div className="auction-sub-tabs">
        {[['presets', '⚡ Presets'], ['saved', `📋 Saved (${savedDisasters.length})`], ['create', '➕ Create']].map(([id, label]) => (
          <button key={id} className={`auction-sub-tab ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
          {tab === 'presets' && (
            <div className="admin-field">
              <label style={{ marginBottom: 12, display: 'block' }}>Quick-trigger preset disasters</label>
              <div className="disaster-presets-grid">
                {DISASTER_PRESETS.filter(p => !deletedPresetTitles.includes(p.title)).map((preset, i) => (
                  <div key={i} style={{ position: 'relative', display: 'flex', alignItems: 'stretch', gap: 4 }}>
                    <motion.button className="disaster-preset-btn" style={{ flex: 1 }} onClick={() => triggerDisaster(preset)} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                      <span className="disaster-preset-title">{preset.title}</span>
                      <span className="disaster-preset-desc">{preset.description}</span>
                    </motion.button>
                    <button
                      className="admin-btn admin-btn-sm admin-btn-danger"
                      title="Delete preset"
                      style={{ alignSelf: 'center', flexShrink: 0 }}
                      onClick={() => removePresetDisaster(preset.title)}
                    >🗑</button>
                  </div>
                ))}
                {DISASTER_PRESETS.filter(p => !deletedPresetTitles.includes(p.title)).length === 0 && (
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>All presets deleted. Create custom disasters in the Create tab.</p>
                )}
              </div>
            </div>
          )}

          {tab === 'saved' && (
            <div className="admin-field">
              <label style={{ marginBottom: 12, display: 'block' }}>Your saved disasters</label>
              {savedDisasters.length === 0 && (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>No saved disasters yet. Create one in the Create tab.</p>
              )}
              <div className="disaster-saved-list">
                {savedDisasters.map(d => (
                  <motion.div key={d.id} className="disaster-saved-item" layout>
                    {editingId === d.id ? (
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <input className="admin-input" value={editForm.title} onChange={e => setEditForm(f => ({ ...f, title: e.target.value }))} placeholder="Title" />
                        <textarea className="admin-textarea" value={editForm.description} onChange={e => setEditForm(f => ({ ...f, description: e.target.value }))} rows={2} />
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <label className="admin-btn admin-btn-sm admin-btn-primary" style={{ fontSize: '0.72rem' }}>
                            🎥 {disasterVideos[d.id] ? 'Change Video' : 'Upload Video'}
                            <input ref={editVideoRef} type="file" accept="video/*" onChange={e => handleVideoUpload(d.id, e)} style={{ display: 'none' }} />
                          </label>
                          {disasterVideos[d.id] && (
                            <button className="admin-btn admin-btn-sm admin-btn-danger" onClick={() => removeDisasterVideo(d.id)}>✕ Remove</button>
                          )}
                          {disasterVideos[d.id] && <span style={{ fontSize: '0.7rem', color: '#34d399' }}>✅ Video ready</span>}
                        </div>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="admin-btn admin-btn-success admin-btn-sm" onClick={() => saveEdit(d.id)}>✓ Save</button>
                          <button className="admin-btn admin-btn-sm" onClick={() => setEditingId(null)}>✕</button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-primary)', marginBottom: 2 }}>{d.title}</div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>{d.description}</div>
                          {disasterVideos[d.id] && <div style={{ fontSize: '0.68rem', color: '#34d399', marginTop: 2 }}>🎥 Has video</div>}
                        </div>
                        <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                          <button className="admin-btn admin-btn-sm admin-btn-danger" onClick={() => triggerDisaster({ ...d, videoKey: d.id })}>🚨 Trigger</button>
                          <button className="admin-btn admin-btn-sm" onClick={() => startEdit(d)}>✎</button>
                          <button className="admin-btn admin-btn-sm admin-btn-danger" onClick={() => { removeSavedDisaster(d.id); removeDisasterVideo(d.id); }}>🗑</button>
                        </div>
                      </>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {tab === 'create' && (
            <div className="admin-field">
              <label>Create Disaster</label>
              <input
                type="text"
                value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                className="admin-input"
                placeholder="⚠️ DISASTER TITLE..."
              />
              <textarea
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                className="admin-textarea"
                placeholder="Description of the disaster effect..."
                rows={3}
                style={{ marginTop: 8 }}
              />
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10 }}>
                <label className="admin-btn admin-btn-sm admin-btn-primary" style={{ fontSize: '0.75rem' }}>
                  🎥 {disasterVideos[pendingVideoKey] ? 'Change Video' : 'Upload Video'}
                  <input ref={createVideoRef} type="file" accept="video/*" onChange={e => handleVideoUpload(pendingVideoKey, e)} style={{ display: 'none' }} />
                </label>
                {disasterVideos[pendingVideoKey] && (
                  <button className="admin-btn admin-btn-sm admin-btn-danger" onClick={() => removeDisasterVideo(pendingVideoKey)}>✕ Remove</button>
                )}
                {disasterVideos[pendingVideoKey] && <span style={{ fontSize: '0.72rem', color: '#34d399' }}>✅ Video ready</span>}
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                <button onClick={handleTriggerCustom} disabled={!form.title.trim()} className="admin-btn admin-btn-danger" style={{ flex: 1 }}>
                  🚨 Trigger Now
                </button>
                <button onClick={handleSaveDisaster} disabled={!form.title.trim()} className="admin-btn admin-btn-primary" style={{ flex: 1 }}>
                  💾 Save to List
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
