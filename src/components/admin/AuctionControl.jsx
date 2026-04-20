import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useGameStore from '../../store/gameStore';
import { generateId, ITEM_POOL, CUSTOM_CARD_UPLOAD_KEY } from '../../utils/helpers';

export default function AuctionControl() {
  const auctionItem = useGameStore(s => s.auctionItem);
  const auctionTimer = useGameStore(s => s.auctionTimer);
  const auctionRunning = useGameStore(s => s.auctionRunning);
  const auctionRevealPhase = useGameStore(s => s.auctionRevealPhase);
  const setAuctionItem = useGameStore(s => s.setAuctionItem);
  const setAuctionTimer = useGameStore(s => s.setAuctionTimer);
  const setAuctionRunning = useGameStore(s => s.setAuctionRunning);
  const setAuctionRevealPhase = useGameStore(s => s.setAuctionRevealPhase);
  const triggerAuctionReveal = useGameStore(s => s.triggerAuctionReveal);
  const startAuctionTimer = useGameStore(s => s.startAuctionTimer);
  const cardImages = useGameStore(s => s.cardImages);
  const setCardImage = useGameStore(s => s.setCardImage);
  const removeCardImage = useGameStore(s => s.removeCardImage);
  const auctionCatalog = useGameStore(s => s.auctionCatalog);
  const addAuctionItem = useGameStore(s => s.addAuctionItem);
  const removeAuctionCatalogItem = useGameStore(s => s.removeAuctionCatalogItem);
  const removePoolItem = useGameStore(s => s.removePoolItem);
  const deletedPoolItemIds = useGameStore(s => s.deletedPoolItemIds);
  const updateAuctionCatalogItem = useGameStore(s => s.updateAuctionCatalogItem);

  const [tab, setTab] = useState('catalog');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', icon: '🎴' });
  const [timerInput, setTimerInput] = useState(30);
  const [selectedItemId, setSelectedItemId] = useState(null);
  const fileRef = useRef(null);

  const allItems = [...ITEM_POOL.filter(i => !deletedPoolItemIds.includes(i.id)), ...auctionCatalog];

  const handleImageUpload = (itemId, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 600;
        let w = img.width, h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) { h = h * maxDim / w; w = maxDim; }
          else { w = w * maxDim / h; h = maxDim; }
        }
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        setCardImage(itemId, canvas.toDataURL('image/jpeg', 0.7));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleCreate = () => {
    if (!form.name.trim()) return;
    addAuctionItem({ name: form.name.trim(), description: form.description.trim() || 'A mysterious item...', icon: form.icon });
    setForm({ name: '', description: '', icon: '🎴' });
    setTab('catalog');
  };

  const handleEditSave = (id) => {
    updateAuctionCatalogItem(id, { name: form.name, description: form.description, icon: form.icon });
    setEditingId(null);
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setForm({ name: item.name, description: item.description, icon: item.icon || '🎴' });
  };

  const handleReveal = (itemId) => {
    const item = allItems.find(i => i.id === itemId);
    if (item) triggerAuctionReveal(item);
  };

  const phaseColor = auctionRevealPhase === 'bidding' ? '#34d399'
    : auctionRevealPhase === 'revealing' ? '#fbbf24'
    : auctionRevealPhase === 'revealed' ? '#4fc3f7' : '#555';

  return (
    <div className="admin-panel">
      <div className="admin-panel-header">
        <h2>🔮 Auction Control</h2>
        <span className="team-count" style={{ color: phaseColor }}>
          {auctionRevealPhase === 'revealing' ? '🎬 REVEALING'
            : auctionRevealPhase === 'revealed' ? '✅ REVEALED'
            : auctionRunning ? `⏱ BIDDING ${auctionTimer}s` : 'IDLE'}
        </span>
      </div>

      <div className="auction-sub-tabs">
        {[['catalog', '📦 Catalog'], ['create', '➕ New Card'], ['timer', '⏱ Timer']].map(([id, label]) => (
          <button key={id} className={`auction-sub-tab ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
          {tab === 'catalog' && (
            <div className="admin-field">
              <label style={{ marginBottom: 12, display: 'block' }}>
                All Items ({allItems.length}) — 🎬 to reveal on display
              </label>
              <div className="auction-card-grid-v2">
                {allItems.map(item => {
                  const img = cardImages[item.id];
                  const isEditing = editingId === item.id;
                  const isCustom = auctionCatalog.some(c => c.id === item.id);
                  return (
                    <motion.div key={item.id} className={`auction-card-v2 ${selectedItemId === item.id ? 'selected' : ''}`} layout whileHover={{ scale: 1.02 }}>
                      <div className="auction-card-v2-preview" onClick={() => setSelectedItemId(item.id)}>
                        {img ? <img src={img} alt={item.name} className="auction-card-v2-img" /> : <span className="auction-card-v2-icon">{item.icon}</span>}
                        {isCustom && <span className="auction-card-custom-badge">CUSTOM</span>}
                      </div>
                      {isEditing ? (
                        <div className="auction-card-v2-edit">
                          <input className="admin-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Name" />
                          <textarea className="admin-textarea" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2} placeholder="Description" />
                          <div className="auction-card-v2-edit-actions">
                            <button className="admin-btn admin-btn-success admin-btn-sm" onClick={() => handleEditSave(item.id)}>✓ Save</button>
                            <button className="admin-btn admin-btn-sm" onClick={() => setEditingId(null)}>✕</button>
                          </div>
                        </div>
                      ) : (
                        <div className="auction-card-v2-info" onClick={() => setSelectedItemId(item.id)}>
                          <span className="auction-card-v2-name">{item.name}</span>
                          <span className="auction-card-v2-desc">{item.description}</span>
                        </div>
                      )}
                      {!isEditing && (
                        <div className="auction-card-v2-actions">
                          <label className="admin-btn admin-btn-sm admin-btn-primary" title="Upload image">
                            📷<input type="file" accept="image/*" onChange={e => handleImageUpload(item.id, e)} style={{ display: 'none' }} />
                          </label>
                          {img && <button className="admin-btn admin-btn-sm" title="Remove image" onClick={() => removeCardImage(item.id)}>✕</button>}
                          {isCustom && <button className="admin-btn admin-btn-sm" title="Edit" onClick={() => startEdit(item)}>✎</button>}
                          <button className="admin-btn admin-btn-sm admin-btn-success" title="Reveal on display" onClick={() => handleReveal(item.id)}>🎬</button>
                          <button className="admin-btn admin-btn-sm admin-btn-danger" title="Delete" onClick={() => {
                            if (isCustom) { removeAuctionCatalogItem(item.id); } else { removePoolItem(item.id); }
                            removeCardImage(item.id);
                            if (selectedItemId === item.id) setSelectedItemId(null);
                          }}>🗑</button>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'create' && (
            <div className="admin-field">
              <label>Create New Auction Card</label>
              <div className="admin-custom-item" style={{ marginBottom: 10 }}>
                <input type="text" value={form.icon} onChange={e => setForm(f => ({ ...f, icon: e.target.value }))} className="admin-input admin-icon-input" placeholder="Icon" maxLength={2} />
                <input type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="admin-input" placeholder="Card name..." />
              </div>
              <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="admin-textarea" placeholder="Card description..." rows={3} />
              <div className="auction-action-row" style={{ marginTop: 12 }}>
                <label className="admin-btn admin-btn-primary admin-btn-sm">
                  📷 Upload Preview Image
                  <input ref={fileRef} type="file" accept="image/*" onChange={e => handleImageUpload(CUSTOM_CARD_UPLOAD_KEY, e)} style={{ display: 'none' }} />
                </label>
                {cardImages[CUSTOM_CARD_UPLOAD_KEY] && (
                  <span className="admin-pending-thumb-wrap">
                    <img src={cardImages[CUSTOM_CARD_UPLOAD_KEY]} alt="" className="admin-pending-thumb" />
                    <button className="admin-btn admin-btn-sm admin-btn-danger" onClick={() => removeCardImage(CUSTOM_CARD_UPLOAD_KEY)}>✕</button>
                  </span>
                )}
              </div>
              <motion.button onClick={handleCreate} disabled={!form.name.trim()} className="admin-btn admin-btn-primary" style={{ marginTop: 14, width: '100%' }} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                ➕ Add to Catalog
              </motion.button>
            </div>
          )}

          {tab === 'timer' && (
            <div className="admin-field">
              <label>Bidding Timer</label>
              {auctionItem && (
                <div className="admin-auction-status" style={{ marginBottom: 14 }}>
                  {cardImages[auctionItem.id] ? <img src={cardImages[auctionItem.id]} alt="" className="auction-status-thumb" /> : <span className="auction-status-icon">{auctionItem.icon}</span>}
                  <div>
                    <strong>{auctionItem.name}</strong><br />
                    <small style={{ color: phaseColor }}>Phase: {auctionRevealPhase} • {auctionRunning ? `⏱ ${auctionTimer}s remaining` : 'Timer paused'}</small>
                  </div>
                </div>
              )}
              {!auctionItem && <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: 14 }}>No active auction. Reveal an item from Catalog tab first.</p>}
              {auctionItem && auctionRevealPhase === 'idle' && (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: 14 }}>Trigger the 🎬 reveal from the Catalog tab first.</p>
              )}
              {auctionItem && auctionRevealPhase === 'revealing' && (
                <p style={{ color: '#fbbf24', fontSize: '0.8rem', marginBottom: 14 }}>⏳ Reveal animation in progress...</p>
              )}
              {auctionItem && auctionRevealPhase === 'revealed' && (
                <p style={{ color: '#4fc3f7', fontSize: '0.8rem', marginBottom: 14 }}>✅ Card revealed on display. Set timer and start bidding when ready.</p>
              )}
              <div className="admin-timer-controls">
                <input type="number" value={timerInput} onChange={e => setTimerInput(parseInt(e.target.value) || 0)} className="admin-number-input" min={5} max={300} />
                <span className="admin-timer-unit">sec</span>
                {!auctionRunning ? (
                  <button
                    onClick={() => startAuctionTimer(timerInput)}
                    disabled={auctionRevealPhase !== 'revealed'}
                    title={auctionRevealPhase !== 'revealed' ? 'Wait for card reveal to complete first' : undefined}
                    className="admin-btn admin-btn-success"
                  >
                    ▶ Start Timer
                  </button>
                ) : (
                  <button onClick={() => setAuctionRunning(false)} className="admin-btn admin-btn-warning">⏸ Pause</button>
                )}
                <button onClick={() => { setAuctionItem(null); setAuctionTimer(0); setAuctionRunning(false); setAuctionRevealPhase('idle'); }} className="admin-btn admin-btn-danger admin-btn-sm">✕ Clear</button>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
