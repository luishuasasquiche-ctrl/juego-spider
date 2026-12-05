import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, Ban } from 'lucide-react';

const RARITY_META = {
  common: { label: '⚪ COMÚN', cls: 'rarity-common' },
  rare: { label: '🔵 RARA', cls: 'rarity-rare' },
  epic: { label: '🟡 ÉPICA', cls: 'rarity-epic' }
};

export function CardAlbumModal({ open, onClose, isHost, disabledCards = [], onToggleCard }) {
  const [cards, setCards] = useState([]);
  const [filter, setFilter] = useState('all'); // all | good | bad
  const [selectedCard, setSelectedCard] = useState(null);

  useEffect(() => {
    if (!open) return;
    fetch('/api/cards')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.cards)) setCards(data.cards);
      })
      .catch(() => {});
  }, [open]);

  if (!open) return null;

  const disabledSet = new Set(disabledCards || []);
  const goodCount = cards.filter((c) => c.kind === 'good').length;
  const badCount = cards.filter((c) => c.kind === 'bad').length;
  const filtered = cards.filter((c) => (filter === 'all' ? true : c.kind === filter));

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="album-modal" onClick={(e) => e.stopPropagation()}>
        <div className="album-header">
          <div>
            <h3 className="font-display" style={{ fontSize: '2rem', color: '#ffd93d', lineHeight: 1 }}>
              🃏 ÁLBUM DE CARTAS
            </h3>
            <p style={{ fontSize: '0.8rem', color: '#a1a1aa', marginTop: 3 }}>
              {isHost
                ? 'Explora todas las cartas del Action Pack y activa o quita las que quieras para esta partida.'
                : 'Explora todas las cartas del Action Pack que pueden salir durante la partida.'}
            </p>
          </div>
          <button className="icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="album-tabs">
          <button
            className={`album-tab ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            Todas ({cards.length})
          </button>
          <button
            className={`album-tab tab-good ${filter === 'good' ? 'active' : ''}`}
            onClick={() => setFilter('good')}
          >
            🟢 Buenas ({goodCount})
          </button>
          <button
            className={`album-tab tab-bad ${filter === 'bad' ? 'active' : ''}`}
            onClick={() => setFilter('bad')}
          >
            🔴 Malas ({badCount})
          </button>
        </div>

        {/* Scrollable Collectible Grid */}
        <div className="album-grid">
          {filtered.map((card) => {
            const isDisabled = disabledSet.has(card.id);
            const isGood = card.kind === 'good';
            const rarity = RARITY_META[card.rarity] || RARITY_META.common;

            return (
              <div
                key={card.id}
                className={`album-card-item ${isGood ? 'ac-good' : 'ac-bad'} ${isDisabled ? 'ac-disabled' : ''}`}
                onClick={() => setSelectedCard(card)}
              >
                <div className={`album-mini-frame ${rarity.cls}`}>
                  <div className="album-mini-art">
                    <img src={card.image} alt={card.title} />
                    <div className={`album-mini-title font-display ${isGood ? 'title-good' : 'title-bad'}`}>
                      {card.title}
                    </div>
                    <div className={`album-mini-rarity ${rarity.cls}`}>{rarity.label}</div>
                    {isDisabled && <div className="album-disabled-stamp">QUITADA</div>}
                  </div>
                </div>

                <div className="album-card-meta">
                  <div style={{ fontWeight: 800, fontSize: '0.84rem', color: isGood ? '#4ade80' : '#f87171' }}>
                    {card.tag}
                  </div>
                  <p className="album-card-desc">{card.desc}</p>

                  {isHost && (
                    <button
                      type="button"
                      className={`album-toggle-btn ${isDisabled ? 'off' : 'on'}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleCard(card.id);
                      }}
                    >
                      {isDisabled ? <Ban size={13} /> : <CheckCircle2 size={13} />}
                      {isDisabled ? 'Quitada (Activar)' : 'Activa en partida'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Zoomed Card Detail Lightbox */}
        {selectedCard && (
          <div className="modal-backdrop" style={{ zIndex: 70 }} onClick={() => setSelectedCard(null)}>
            <div className="trading-card-reveal-wrap" onClick={(e) => e.stopPropagation()}>
              <div
                className={`trading-card-frame ${selectedCard.kind === 'good' ? 'tc-good' : 'tc-bad'} ${(RARITY_META[selectedCard.rarity] || RARITY_META.common).cls}`}
              >
                <div className="trading-card-art-box">
                  <img src={selectedCard.image} alt={selectedCard.title} className="trading-card-img" />
                  <div className="trading-card-shine" />
                  <div
                    className={`trading-card-title-top font-display ${selectedCard.kind === 'good' ? 'title-good' : 'title-bad'}`}
                  >
                    {selectedCard.title}
                  </div>
                  <div
                    className={`trading-card-rarity ${(RARITY_META[selectedCard.rarity] || RARITY_META.common).cls}`}
                  >
                    {(RARITY_META[selectedCard.rarity] || RARITY_META.common).label}
                  </div>
                  {selectedCard.tag && <div className="trading-card-effect-pill">{selectedCard.tag}</div>}
                </div>
              </div>
              <div className="trading-card-footer">
                <p className="tc-desc" style={{ fontSize: '0.96rem' }}>
                  {selectedCard.desc}
                </p>
                <button
                  type="button"
                  className="btn tc-ok-btn"
                  onClick={() => setSelectedCard(null)}
                >
                  CERRAR
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
