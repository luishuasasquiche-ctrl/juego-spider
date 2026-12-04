import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, LogOut, Shield, Eye, RefreshCw, FastForward } from 'lucide-react';

const CARD_META = {
  peek: { label: 'ESPIAR', icon: Eye, desc: 'Mira 1 vaso en secreto' },
  swap: { label: 'CAMBIAR', icon: RefreshCw, desc: 'Intercambia 2 vasos' },
  shield: { label: 'ESCUDO', icon: Shield, desc: 'Bloquea 1 araña' },
  skip: { label: 'REBOTE', icon: FastForward, desc: 'Pasa tu turno' }
};

const QUICK_EMOTES = ['😱', '😂', '👀', '🕷️', '¡AHÍ NO!', 'CONFÍA', '💀'];

export function GameHUD({
  state,
  muted,
  onToggleMute,
  onLeave,
  activeCard,
  swapFirstCup,
  onSelectCard,
  onSendEmote,
  emotes,
  charPositions
}) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 120);
    return () => clearInterval(id);
  }, []);

  const me = state.players.find((p) => p.id === state.yourId);
  const currentTurnPlayer = state.players.find((p) => p.id === state.currentTurnPlayerId);
  const isMyTurn = state.phase === 'playing' && state.currentTurnPlayerId === state.yourId;

  const totalPhaseMs = state.phase === 'intro' ? 3400 : 24000;
  const remainingMs = state.phaseEndsAt ? Math.max(0, state.phaseEndsAt - now) : 0;
  const pct = Math.min(100, (remainingMs / totalPhaseMs) * 100);

  let bannerTitle = '';
  let bannerSub = '';

  if (state.phase === 'intro') {
    bannerTitle = state.round === 1 ? 'WELCOME PLAYERS...' : `RONDA ${state.round} — NUEVOS VASOS`;
    bannerSub = 'Prepárate para esconder tus arañas...';
  } else if (state.phase === 'hiding') {
    if (!me?.alive) {
      bannerTitle = 'MODO ESPECTADOR';
      bannerSub = 'Los sobrevivientes están escondiendo sus arañas...';
    } else if (me.readyHiding) {
      bannerTitle = '¡ARAÑAS ESCONDIDAS!';
      bannerSub = 'Esperando a los demás jugadores...';
    } else {
      bannerTitle = 'ESCONDE TUS ARAÑAS';
      bannerSub = `Haz clic en ${me.spidersRemainingToHide} vaso${me.spidersRemainingToHide > 1 ? 's' : ''} para esconder tus arañas`;
    }
  } else if (state.phase === 'playing') {
    if (isMyTurn) {
      if (activeCard === 'peek') {
        bannerTitle = '🔍 MODO ESPIAR';
        bannerSub = 'Haz clic en el vaso que quieres mirar en secreto';
      } else if (activeCard === 'swap') {
        bannerTitle = '🔄 MODO INTERCAMBIAR';
        bannerSub =
          swapFirstCup === -1
            ? 'Elige el PRIMER vaso para intercambiar'
            : 'Ahora elige el SEGUNDO vaso para intercambiar';
      } else {
        bannerTitle = '¡ES TU TURNO!';
        bannerSub = `Elige un vaso rojo... Quedan ${state.totalSpidersHidden} arañas en la mesa`;
      }
    } else {
      bannerTitle = `TURNO DE ${currentTurnPlayer?.name?.toUpperCase() || '...'}`;
      bannerSub = `Quedan ${state.totalSpidersHidden} arañas escondidas en la mesa`;
    }
  }

  return (
    <div className="hud-layer">
      {/* Floating Emote Speech Bubbles over 3D Characters */}
      {emotes.map((em) => {
        const pos = charPositions[em.playerId];
        if (!pos) return null;
        return (
          <div
            key={em.id}
            className="speech-bubble"
            style={{ left: pos.x, top: pos.y }}
          >
            {em.text}
          </div>
        );
      })}

      {/* Top Center Phase Banner */}
      <div className={`phase-banner ${isMyTurn ? 'your-turn' : ''}`}>
        <h2 className="font-display">{bannerTitle}</h2>
        <div className="phase-sub">{bannerSub}</div>
        {state.phaseEndsAt && state.phase !== 'gameover' && (
          <div className="timer-track">
            <div className="timer-fill" style={{ width: `${pct}%` }} />
          </div>
        )}
      </div>

      {/* Left Player Status Stack */}
      <div className="corner-players">
        {state.players.map((p) => {
          const isTurn = state.phase === 'playing' && p.id === state.currentTurnPlayerId;
          return (
            <div
              key={p.id}
              className={`player-hud-card ${isTurn ? 'active-turn' : ''} ${!p.alive ? 'eliminated' : ''}`}
              style={{ borderLeftColor: p.color }}
            >
              <div className="player-hud-top">
                <span style={{ color: p.color }}>
                  {p.name} {p.id === state.yourId ? '(Tú)' : ''}
                </span>
                <span style={{ fontSize: '0.78rem' }}>
                  {p.hasScareAudio ? '🎙️' : ''}
                  {p.shield && p.alive ? '🛡️' : ''}
                </span>
              </div>

              <div className="player-hud-icons">
                {!p.alive ? (
                  <span style={{ color: '#f87171', fontSize: '0.75rem', fontWeight: 700 }}>
                    💀 ELIMINADO
                  </span>
                ) : state.phase === 'hiding' ? (
                  <span style={{ fontSize: '0.78rem', color: p.readyHiding ? '#4ade80' : '#fde047' }}>
                    {p.readyHiding
                      ? '✅ Listo'
                      : `🕷️ Faltan ${p.spidersRemainingToHide}`}
                  </span>
                ) : (
                  <>
                    {Array.from({ length: p.maxLives }).map((_, i) => (
                      <span key={i} style={{ opacity: i < p.lives ? 1 : 0.22 }}>
                        ❤️
                      </span>
                    ))}
                    {p.cardCount > 0 && (
                      <span style={{ marginLeft: 'auto', fontSize: '0.75rem', color: '#c084fc' }}>
                        🃏 {p.cardCount}
                      </span>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Top Right Controls */}
      <div className="top-right-controls">
        <button className="icon-btn" onClick={onToggleMute} title={muted ? 'Activar sonido' : 'Silenciar'}>
          {muted ? <VolumeX size={19} color="#f87171" /> : <Volume2 size={19} />}
        </button>
        <button className="icon-btn" onClick={onLeave} title="Salir de la partida">
          <LogOut size={18} />
        </button>
      </div>

      {/* Bottom HUD: Action Pack Cards & Quick Emotes */}
      <div className="bottom-hud">
        <div className="action-hand">
          {me?.alive &&
            me.cards?.map((cardType, idx) => {
              const meta = CARD_META[cardType];
              if (!meta) return null;
              const Icon = meta.icon;
              const isSelected = activeCard === cardType;
              return (
                <button
                  key={`${cardType}_${idx}`}
                  className={`power-card ${isSelected ? 'selected' : ''}`}
                  disabled={!isMyTurn}
                  title={meta.desc}
                  onClick={() => onSelectCard(cardType)}
                >
                  <Icon size={20} color="#fde047" />
                  <span style={{ fontSize: '0.74rem', fontWeight: 800 }}>{meta.label}</span>
                  <span style={{ fontSize: '0.62rem', color: '#d8b4fe' }}>{meta.desc}</span>
                </button>
              );
            })}
        </div>

        <div className="emote-bar">
          {QUICK_EMOTES.map((em) => (
            <button key={em} className="emote-btn" onClick={() => onSendEmote(em)}>
              {em}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
