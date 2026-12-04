import React from 'react';
import { Trophy, RotateCcw, Home } from 'lucide-react';

export function VictoryScreen({ state, onPlayAgain, onReturnLobby }) {
  if (state.phase !== 'gameover') return null;

  const winner = state.players.find((p) => p.id === state.winnerId);
  const isHost = state.hostId === state.yourId;

  // Fun match awards!
  const mostTreacherous = [...state.players].sort(
    (a, b) => (b.stats?.bitesInflicted || 0) - (a.stats?.bitesInflicted || 0)
  )[0];
  const mostSafe = [...state.players].sort(
    (a, b) => (b.stats?.safePicks || 0) - (a.stats?.safePicks || 0)
  )[0];
  const selfVictim = state.players.find((p) => (p.stats?.selfBites || 0) > 0);

  return (
    <div className="victory-overlay">
      <div className="victory-card">
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}>
          <Trophy size={54} color="#ffd93d" />
        </div>
        <h2 className="font-horror" style={{ fontSize: '2.8rem', color: '#ffd93d', lineHeight: 1 }}>
          {winner ? `¡${winner.name.toUpperCase()} GANA!` : '¡EMPATE ARÁCNIDO!'}
        </h2>
        <p style={{ color: '#d4d4d8', marginTop: 6, fontSize: '0.95rem' }}>
          {winner
            ? 'Sobrevivió a todos los vasos y se queda con una habitación llena de arañas 🕷️'
            : 'Nadie sobrevivió a la mesa...'}
        </p>

        <div className="stats-grid">
          {mostTreacherous && mostTreacherous.stats?.bitesInflicted > 0 && (
            <div className="stat-pill">
              <div style={{ fontSize: '0.72rem', color: '#f87171', fontWeight: 700 }}>😈 MÁS TRAICIONERO</div>
              <div style={{ fontWeight: 800, fontSize: '1rem', marginTop: 3, color: mostTreacherous.color }}>
                {mostTreacherous.name}
              </div>
              <div style={{ fontSize: '0.78rem', color: '#a1a1aa' }}>
                {mostTreacherous.stats.bitesInflicted} mordida(s)
              </div>
            </div>
          )}

          {mostSafe && (
            <div className="stat-pill">
              <div style={{ fontSize: '0.72rem', color: '#4ade80', fontWeight: 700 }}>🍀 SUERTE PURA</div>
              <div style={{ fontWeight: 800, fontSize: '1rem', marginTop: 3, color: mostSafe.color }}>
                {mostSafe.name}
              </div>
              <div style={{ fontSize: '0.78rem', color: '#a1a1aa' }}>
                {mostSafe.stats?.safePicks || 0} vasos limpios
              </div>
            </div>
          )}

          {selfVictim && (
            <div className="stat-pill">
              <div style={{ fontSize: '0.72rem', color: '#fbbf24', fontWeight: 700 }}>🤡 MEMORIA DE PEZ</div>
              <div style={{ fontWeight: 800, fontSize: '1rem', marginTop: 3, color: selfVictim.color }}>
                {selfVictim.name}
              </div>
              <div style={{ fontSize: '0.78rem', color: '#a1a1aa' }}>
                Pisó su propia araña
              </div>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          {isHost ? (
            <>
              <button className="btn btn-primary" onClick={onPlayAgain}>
                <RotateCcw size={18} />
                REVANCHA RÁPIDA
              </button>
              <button className="btn" onClick={onReturnLobby}>
                <Home size={18} />
                VOLVER AL LOBBY
              </button>
            </>
          ) : (
            <div style={{ color: '#fde68a', fontSize: '0.9rem' }}>
              Esperando a que el host inicie la revancha...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
