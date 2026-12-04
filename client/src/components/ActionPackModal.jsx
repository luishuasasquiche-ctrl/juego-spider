import React from 'react';

export function ActionPackModal({ state, onChooseAction }) {
  if (!state || state.phase !== 'playing') return null;

  const isChoose = state.turnStage === 'choose';
  const isReveal = state.turnStage === 'pack_reveal' && state.activePackCard;
  if (!isChoose && !isReveal) return null;

  const isMyTurn = state.currentTurnPlayerId === state.yourId;
  const activePlayer = state.players.find((p) => p.id === state.currentTurnPlayerId);
  const goodPct = state.packGoodChance ?? 50;
  const badPct = 100 - goodPct;

  if (isReveal) {
    const card = state.activePackCard;
    const isGood = card.kind === 'good';
    return (
      <div className="turn-choice-overlay">
        <div className={`revealed-pack-card ${isGood ? 'card-good' : 'card-bad'}`}>
          <div className="card-kind-pill">
            {isGood ? '🟢 ACCIÓN BUENA' : '🔴 ACCIÓN MALA'}
          </div>
          <div style={{ fontSize: '3.6rem', margin: '8px 0' }}>{card.icon}</div>
          <h2 className="font-display" style={{ fontSize: '2.2rem', color: '#fff', lineHeight: 1.05 }}>
            {card.title}
          </h2>
          <p style={{ marginTop: 10, fontSize: '0.98rem', color: '#f4f4f5', lineHeight: 1.35 }}>
            {card.desc}
          </p>
          <div style={{ marginTop: 14, fontSize: '0.8rem', color: '#fde68a', fontWeight: 700 }}>
            Carta para {card.playerName} • Próximo Pack: 🟢 {goodPct}% / 🔴 {badPct}%
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="turn-choice-overlay">
      <div className="turn-choice-box">
        <h2 className="font-display turn-choice-title">
          {isMyTurn
            ? '¡ES TU TURNO! ELIGE TU JUGADA'
            : `TURNO DE ${(activePlayer?.name || '...').toUpperCase()}`}
        </h2>
        <p className="turn-choice-sub">
          {isMyTurn
            ? 'Puedes levantar un vaso normal o arriesgarte con un Action Pack'
            : 'Esperando a que elija entre Vaso Normal o Action Pack...'}
        </p>

        <div className="cup-vs-pack-row">
          {/* LEFT: RED SOLO CUP */}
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
              {/* Upside-down glossy red Solo cup */}
              <path d="M 30 18 L 110 18 L 128 144 Q 70 156 12 144 Z" fill="url(#cupGrad)" />
              <ellipse cx="70" cy="18" rx="40" ry="7" fill="#b91c1c" />
              {/* Solo cup ribs */}
              <path d="M 24 62 Q 70 69 116 62" stroke="rgba(255,255,255,0.22)" strokeWidth="2.5" fill="none" />
              <path d="M 20 92 Q 70 99 120 92" stroke="rgba(255,255,255,0.2)" strokeWidth="2.5" fill="none" />
              <path d="M 16 120 Q 70 128 124 120" stroke="rgba(255,255,255,0.18)" strokeWidth="2.5" fill="none" />
              {/* White rolled rim */}
              <path d="M 10 144 Q 70 158 130 144" stroke="#f8fafc" strokeWidth="7" strokeLinecap="round" fill="none" />
            </svg>

            <div className="choice-btn-tag">VASO</div>
            <div className="choice-caption">Levanta 1 vaso normal</div>
          </button>

          <div className="vs-or font-display">O</div>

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

            <div className="choice-btn-tag">PACK</div>

            {/* Live Green/Red Probability Indicator (matching screenshot 4!) */}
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
