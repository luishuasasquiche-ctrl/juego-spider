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
  moveFromCup,
  onChooseNextPlayer,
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
  const actingChooser = state.players.find((p) => p.id === state.actingChooserId);
  const isMyTurn = state.phase === 'playing' && state.currentTurnPlayerId === state.yourId;
  const isMeRivalChooser =
    state.phase === 'playing' &&
    state.turnStage === 'card_rival_picks' &&
    state.actingChooserId === state.yourId;

  const totalPhaseMs =
    state.phase === 'intro' ? 3400 : state.turnStage === 'choose' ? 18000 : 24000;
  const remainingMs = state.phaseEndsAt ? Math.max(0, state.phaseEndsAt - now) : 0;
  const pct = Math.min(100, (remainingMs / totalPhaseMs) * 100);

  let bannerTitle = '';
  let bannerSub = '';

  if (state.phase === 'intro') {
    bannerTitle = 'WELCOME PLAYERS...';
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
    if (isMeRivalChooser) {
      bannerTitle = `😈 ¡ELIGE UN VASO PARA ${(currentTurnPlayer?.name || '').toUpperCase()}!`;
      bannerSub = 'Haz clic en cualquier vaso rojo (tus arañas están bloqueadas en gris)';
    } else if (state.turnStage === 'card_rival_picks') {
      bannerTitle = `😈 ${(actingChooser?.name || 'UN RIVAL').toUpperCase()} ELIGE TU VASO`;
      bannerSub = `Está escogiendo qué vaso tendrá que levantar ${currentTurnPlayer?.name || '...'}`;
    } else if (isMyTurn) {
      if (state.turnStage === 'card_peek') {
        bannerTitle = '🔍 OJO DE ARAÑA';
        bannerSub = 'Haz clic en 1 vaso para espiar en secreto qué hay debajo';
      } else if (state.turnStage === 'card_minesweeper') {
        bannerTitle = '🔦 ESCÁNER BUSCAMINAS';
        bannerSub = 'Haz clic en cualquier vaso para escanear cuántas arañas hay en esa fila';
      } else if (state.turnStage === 'card_move_spider') {
        bannerTitle = '🕷️ MOVER MI ARAÑA';
        bannerSub =
          moveFromCup === -1
            ? 'Paso 1: Haz clic en una de TUS arañas (vaso dorado)'
            : 'Paso 2: Haz clic en el nuevo vaso donde quieres moverla';
      } else if (state.turnStage === 'card_pick_for_other') {
        bannerTitle = '🎯 ELIGE POR OTRO';
        bannerSub = 'Haz clic en el vaso que obligarás a levantar al SIGUIENTE jugador';
      } else if (state.turnStage === 'card_choose_next') {
        bannerTitle = '👉 DESIGNAR TURNO';
        bannerSub = 'Elige qué rival jugará ahora (tú te libras de sacar vaso)';
      } else if (state.turnStage === 'pick_pattern' && state.pickPattern === 'full_row') {
        bannerTitle = '💀 ¡TODA LA FILA!';
        bannerSub = 'Haz clic en cualquier fila para abrir TODOS sus vasos a la vez';
      } else if (state.turnStage === 'pick_pattern' && state.pickPattern === 'square_4') {
        bannerTitle = '💀 ¡CUADRADO 2×2!';
        bannerSub = 'Haz clic para abrir un bloque cuadrado de 4 vasos a la vez';
      } else if (state.blackoutActive) {
        bannerTitle = '🕯️ ¡APAGÓN TOTAL!';
        bannerSub = 'Mueve tu linterna en la oscuridad y elige 1 vaso';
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

  const hideTopBanner =
    state.phase === 'playing' &&
    (state.turnStage === 'choose' ||
      state.turnStage === 'pack_reveal' ||
      state.turnStage === 'resolving_action');

  const showChooseNextModal =
    state.phase === 'playing' && state.turnStage === 'card_choose_next' && isMyTurn;
  const aliveRivals = state.players.filter((p) => p.alive && p.id !== state.yourId);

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
        <div className={`phase-banner ${isMyTurn || isMeRivalChooser ? 'your-turn' : ''}`}>
          <h2 className="font-display">{bannerTitle}</h2>
          <div className="phase-sub">{bannerSub}</div>
          {state.phaseEndsAt && state.phase !== 'gameover' && (
            <div className="timer-track">
              <div className="timer-fill" style={{ width: `${pct}%` }} />
            </div>
          )}
        </div>
      )}

      {/* Designar Turno (Choose Next Player) Modal */}
      {showChooseNextModal && (
        <div className="modal-backdrop" style={{ pointerEvents: 'auto' }}>
          <div className="modal-card" style={{ maxWidth: 420, textAlign: 'center' }}>
            <h3 className="font-display" style={{ fontSize: '2rem', color: '#4ade80' }}>
              👉 DESIGNAR TURNO
            </h3>
            <p style={{ fontSize: '0.88rem', color: '#d4d4d8', marginTop: 4, marginBottom: 16 }}>
              Te libraste de sacar vaso. ¿Quién quieres que juegue ahora?
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {aliveRivals.map((rival) => (
                <button
                  key={rival.id}
                  type="button"
                  className="btn"
                  style={{
                    justifyContent: 'space-between',
                    borderColor: rival.color,
                    background: 'rgba(255,255,255,0.06)'
                  }}
                  onClick={() => onChooseNextPlayer(rival.id)}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 12, height: 12, borderRadius: '50%', background: rival.color }} />
                    <span>{rival.name}</span>
                  </span>
                  <span>
                    {Array.from({ length: rival.lives }).map((_, i) => (
                      <span key={i}>❤️</span>
                    ))}
                    {rival.shield ? ` 🛡️${rival.shieldTurns || 1}` : ''}
                  </span>
                </button>
              ))}
            </div>
          </div>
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

      {/* Top Right Controls (Pack Odds + Direction + Volume + Leave) */}
      <div className="top-right-controls">
        {state.phase === 'playing' && (
          <div className="pack-mini-pill" title="Sentido de los turnos">
            {state.turnDirection === -1 ? '🔄 Inv' : '➡️'}
          </div>
        )}
        {state.settings?.actionPacks && state.phase === 'playing' && (
          <div className="pack-mini-pill" title="Probabilidad actual del Action Pack">
            🃏 <span style={{ color: '#4ade80' }}>{state.packGoodChance ?? 44}%</span>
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
