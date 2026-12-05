import React, { useEffect, useState } from 'react';

const RARITY_STYLES = {
  common: { label: '⚪ COMÚN', cls: 'rarity-common' },
  rare: { label: '🔵 RARA', cls: 'rarity-rare' },
  epic: { label: '🟡 ÉPICA', cls: 'rarity-epic' }
};

export function ActionPackModal({ state, onChooseAction, onConfirmCard }) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (state?.turnStage !== 'pack_reveal') return;
    const id = setInterval(() => setNow(Date.now()), 120);
    return () => clearInterval(id);
  }, [state?.turnStage]);

  if (!state || state.phase !== 'playing') return null;

  const isChoose = state.turnStage === 'choose';
  const isReveal = state.turnStage === 'pack_reveal' && state.activePackCard;
  if (!isChoose && !isReveal) return null;

  const isMyTurn = state.currentTurnPlayerId === state.yourId;
  const activePlayer = state.players.find((p) => p.id === state.currentTurnPlayerId);
  const goodPct = state.packGoodChance ?? 44;
  const badPct = 100 - goodPct;

  if (isReveal) {
    const card = state.activePackCard;
    const isGood = card.kind === 'good';
    const rarity = RARITY_STYLES[card.rarity] || RARITY_STYLES.common;
    const secsLeft = card.endsAt ? Math.max(0, Math.ceil((card.endsAt - now) / 1000)) : 0;

    return (
      <div className="turn-choice-overlay comic-burst-bg">
        <div className="trading-card-reveal-wrap">
          <div className="font-display trading-turn-label">
            {isMyTurn ? 'TU TURNO' : `TURNO DE ${(card.playerName || '').toUpperCase()}`}
          </div>

          {/* Upgraded Glossy White-Bordered Spider Roulette Trading Card */}
          <div className={`trading-card-frame ${isGood ? 'tc-good' : 'tc-bad'} ${rarity.cls}`}>
            <div className="trading-card-art-box">
              <img src={card.image} alt={card.title} className="trading-card-img" />
              <div className="trading-card-shine" />
              <div className={`trading-card-title-top font-display ${isGood ? 'title-good' : 'title-bad'}`}>
                {card.title}
              </div>
              <div className={`trading-card-rarity ${rarity.cls}`}>{rarity.label}</div>
              {card.tag && <div className="trading-card-effect-pill">{card.tag}</div>}
            </div>
          </div>

          {/* Detailed Card Description + Countdown + OK Button */}
          <div className="trading-card-footer">
            <div className="tc-name-row">
              <span>{card.title}</span>
              <span className={`tc-color-dot ${isGood ? 'dot-good' : 'dot-bad'}`} />
            </div>
            <p className="tc-desc">{card.desc}</p>
            <div className="tc-odds-note">
              Próximo Pack: 🟢 {goodPct}% Buena / 🔴 {badPct}% Mala
            </div>
            {isMyTurn ? (
              <button type="button" className="btn btn-gold tc-ok-btn" onClick={onConfirmCard}>
                OK — CONTINUAR
              </button>
            ) : (
              <div style={{ fontSize: '0.84rem', color: '#fde68a', marginTop: 10, fontWeight: 700 }}>
                {card.waitForOk
                  ? `Esperando a que ${card.playerName} presione OK...`
                  : `Ejecutando carta de ${card.playerName} ${secsLeft > 0 ? `(${secsLeft}s)...` : '...'}`}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  const suddenDeath = Boolean(state.suddenDeathCards);

  return (
    <div className="turn-choice-overlay">
      <div className="turn-choice-box">
        <h2 className="font-display turn-choice-title">
          {suddenDeath
            ? '⚡ DUELO FINAL DE CARTAS ⚡'
            : isMyTurn
              ? '¡ES TU TURNO! ELIGE TU JUGADA'
              : `TURNO DE ${(activePlayer?.name || '...').toUpperCase()}`}
        </h2>
        <p className="turn-choice-sub">
          {suddenDeath
            ? isMyTurn
              ? '¡No quedan vasos! Abre un Action Pack de muerte súbita para decidir al ganador'
              : `Esperando a que ${activePlayer?.name || '...'} abra el Action Pack final...`
            : isMyTurn
              ? 'Puedes levantar un vaso normal o arriesgarte con un Action Pack'
              : 'Esperando a que elija entre Vaso Normal o Action Pack...'}
        </p>

        <div className="cup-vs-pack-row">
          {/* LEFT: RED SOLO CUP (Hidden in Sudden Death Card Duel when 0 cups left!) */}
          {!suddenDeath && (
            <>
              <button
                type="button"
                className={`choice-tile choice-cup ${!isMyTurn ? 'spectator' : ''}`}
                disabled={!isMyTurn}
                onClick={() => onChooseAction('cup')}
              >
                <svg viewBox="0 0 140 165" width="128" height="150" className="cup-art">
                  <defs>
                    <linearGradient id="cupGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#991b1b" />
                      <stop offset="35%" stopColor="#ef4444" />
                      <stop offset="70%" stopColor="#dc2626" />
                      <stop offset="100%" stopColor="#7f1d1d" />
                    </linearGradient>
                  </defs>
                  <path d="M 30 18 L 110 18 L 128 144 Q 70 156 12 144 Z" fill="url(#cupGrad)" />
                  <ellipse cx="70" cy="18" rx="40" ry="7" fill="#b91c1c" />
                  <path d="M 24 62 Q 70 69 116 62" stroke="rgba(255,255,255,0.22)" strokeWidth="2.5" fill="none" />
                  <path d="M 20 92 Q 70 99 120 92" stroke="rgba(255,255,255,0.2)" strokeWidth="2.5" fill="none" />
                  <path d="M 16 120 Q 70 128 124 120" stroke="rgba(255,255,255,0.18)" strokeWidth="2.5" fill="none" />
                  <path d="M 10 144 Q 70 158 130 144" stroke="#f8fafc" strokeWidth="7" strokeLinecap="round" fill="none" />
                </svg>

                <div className="choice-btn-tag">VASO</div>
                <div className="choice-caption">Levanta 1 vaso normal</div>
              </button>

              <div className="vs-or font-display">O</div>
            </>
          )}

          {/* RIGHT: ACTION PACK BOOSTER */}
          <button
            type="button"
            className={`choice-tile choice-pack ${!isMyTurn ? 'spectator' : ''}`}
            disabled={!isMyTurn}
            onClick={() => onChooseAction('pack')}
          >
            <div className="pack-booster-art">
              <div className="pack-crimp" />
              <div className="pack-inner">
                <div className="pack-title font-display">
                  <span>ACTION</span>
                  <span>PACK</span>
                </div>
                <div className="pack-spider-badge">
                  <span style={{ fontSize: '2.1rem' }}>🕷️</span>
                  <span className="pack-q">?</span>
                </div>
                <div className="pack-1card">1 CARTA</div>
              </div>
              <div className="pack-crimp" />
            </div>

            <div className="choice-btn-tag">{suddenDeath ? 'ABRIR PACK' : 'PACK'}</div>

            <div className="pack-odds-row">
              <span className="odds-good">🟢 {goodPct}%</span>
              <span className="odds-sep">/</span>
              <span className="odds-bad">🔴 {badPct}%</span>
            </div>
            <div className="odds-bar">
              <div className="odds-bar-good" style={{ width: `${goodPct}%` }} />
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
