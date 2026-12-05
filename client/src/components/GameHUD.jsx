import React, { useEffect, useState } from 'react';
import { LogOut } from 'lucide-react';
import { VolumeControl } from './VolumeControl';

const QUICK_EMOTES = ['😱', '😂', '👀', '🕷️', '¡AHÍ NO!', 'CONFÍA', '💀'];

export function GameHUD({
  state,
  volume,
  muted,
  onVolumeChange,
  onToggleMute,
  onLeave,
  swapFirstCup,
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

  const totalPhaseMs =
    state.phase === 'intro' ? 3400 : state.turnStage === 'choose' ? 18000 : 24000;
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
      if (state.turnStage === 'card_peek') {
        bannerTitle = '🔍 OJO DE ARAÑA';
        bannerSub = 'Haz clic en 1 vaso para espiar en secreto qué hay debajo';
      } else if (state.turnStage === 'pick_pattern' && state.pickPattern === 'row_4') {
        bannerTitle = '💀 ¡FILA DE 4!';
        bannerSub = 'Haz clic en una fila para abrir 4 vasos en línea a la vez';
      } else if (state.turnStage === 'pick_pattern' && state.pickPattern === 'square_4') {
        bannerTitle = '💀 ¡CUADRADO 2×2!';
        bannerSub = 'Haz clic para abrir un bloque cuadrado de 4 vasos a la vez';
      } else if (state.picksRemaining >= 3) {
        bannerTitle = `💀 ¡FLIP 3! (FALTAN ${state.picksRemaining} VASOS)`;
        bannerSub = `Elige un vaso rojo... Quedan ${state.totalSpidersHidden} arañas en la mesa`;
      } else if (state.picksRemaining === 2) {
        bannerTitle = `💀 ¡DOBLE VASO! (FALTAN ${state.picksRemaining})`;
        bannerSub = `Elige un vaso rojo... Quedan ${state.totalSpidersHidden} arañas en la mesa`;
      } else {
        bannerTitle = '¡ES TU TURNO!';
        bannerSub = `Elige un vaso rojo... Quedan ${state.totalSpidersHidden} arañas en la mesa`;
      }
    } else {
      bannerTitle = `TURNO DE ${currentTurnPlayer?.name?.toUpperCase() || '...'}`;
      bannerSub = `Quedan ${state.totalSpidersHidden} arañas escondidas en la mesa`;
    }
  }

  const hideTopBanner = state.phase === 'playing' && (state.turnStage === 'choose' || state.turnStage === 'pack_reveal');

  return (
    <div className="hud-layer">
      {/* Floating Emote Speech Bubbles over 3D Characters */}
      {emotes.map((em) => {
        const pos = charPositions[em.playerId];
        if (!pos) return null;
        return (
          <div key={em.id} className="speech-bubble" style={{ left: pos.x, top: pos.y }}>
            {em.text}
          </div>
        );
      })}

      {/* Top Center Phase Banner */}
      {!hideTopBanner && (
        <div className={`phase-banner ${isMyTurn ? 'your-turn' : ''}`}>
          <h2 className="font-display">{bannerTitle}</h2>
          <div className="phase-sub">{bannerSub}</div>
          {state.phaseEndsAt && state.phase !== 'gameover' && (
            <div className="timer-track">
              <div className="timer-fill" style={{ width: `${pct}%` }} />
            </div>
          )}
        </div>
      )}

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
                  {p.hasScareAudio && p.scarePreset === 'custom' ? '🎙️' : ''}
                  {p.shield && p.alive ? `🛡️${p.shieldTurns || 1}` : ''}
                </span>
              </div>

              <div className="player-hud-icons">
                {!p.alive ? (
                  <span style={{ color: '#f87171', fontSize: '0.75rem', fontWeight: 700 }}>
                    💀 ELIMINADO
                  </span>
                ) : state.phase === 'hiding' ? (
                  <span style={{ fontSize: '0.78rem', color: p.readyHiding ? '#4ade80' : '#fde047' }}>
                    {p.readyHiding ? '✅ Listo' : `🕷️ Faltan ${p.spidersRemainingToHide}`}
                  </span>
                ) : (
                  <>
                    {Array.from({ length: p.maxLives }).map((_, i) => (
                      <span key={i} style={{ opacity: i < p.lives ? 1 : 0.22 }}>
                        ❤️
                      </span>
                    ))}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Top Right Controls (Volume Slider + Leave) */}
      <div className="top-right-controls">
        {state.settings?.actionPacks && state.phase === 'playing' && (
          <div className="pack-mini-pill" title="Probabilidad actual del Action Pack">
            🃏 <span style={{ color: '#4ade80' }}>{state.packGoodChance ?? 50}%</span>
          </div>
        )}
        <VolumeControl
          volume={volume}
          muted={muted}
          onVolumeChange={onVolumeChange}
          onToggleMute={onToggleMute}
        />
        <button className="icon-btn" onClick={onLeave} title="Salir de la partida">
          <LogOut size={18} />
        </button>
      </div>

      {/* Bottom HUD: Quick Emotes */}
      <div className="bottom-hud" style={{ justifyContent: 'flex-end' }}>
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
