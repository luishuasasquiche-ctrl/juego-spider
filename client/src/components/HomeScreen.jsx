import React, { useState, useEffect } from 'react';
import { Users, PlusCircle, LogIn } from 'lucide-react';

export function HomeScreen({ onCreateRoom, onJoinRoom, error, connected }) {
  const [name, setName] = useState(() => localStorage.getItem('sr_name') || '');
  const [joinCode, setJoinCode] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room');
    if (roomParam) {
      setJoinCode(roomParam.toUpperCase().slice(0, 4));
    }
  }, []);

  const saveName = (val) => {
    setName(val);
    localStorage.setItem('sr_name', val);
  };

  const handleCreate = (e) => {
    e.preventDefault();
    onCreateRoom(name.trim() || 'Jugador');
  };

  const handleJoin = (e) => {
    e.preventDefault();
    if (!joinCode.trim()) return;
    onJoinRoom(joinCode.trim().toUpperCase(), name.trim() || 'Jugador');
  };

  return (
    <div className="home-screen">
      {/* Decorative Spiderweb Background */}
      <svg className="web-bg-svg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
        <g stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" fill="none">
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1="600"
                y1="400"
                x2={600 + Math.cos(rad) * 820}
                y2={400 + Math.sin(rad) * 820}
              />
            );
          })}
          {[90, 175, 265, 365, 480, 610].map((r) => (
            <circle key={r} cx="600" cy="400" r={r} strokeDasharray="10 4" />
          ))}
        </g>
      </svg>

      <div className="home-card">
        <div className="title-logo">
          <div style={{ fontSize: '2.7rem', marginBottom: 4 }}>🕷️🥤</div>
          <h1 className="font-horror">SPIDER ROULETTE</h1>
          <p className="subtitle">Esconde tus arañas, graba tu susto y no te equivoques de vaso</p>
        </div>

        {error && <div className="error-banner">{error}</div>}

        <div className="input-group">
          <label>Tu apodo en la mesa</label>
          <input
            className="text-input"
            placeholder="Ej: Aquino, Duxo, Luis..."
            maxLength={16}
            value={name}
            onChange={(e) => saveName(e.target.value)}
          />
        </div>

        <button
          className="btn btn-primary btn-full"
          disabled={!connected}
          onClick={handleCreate}
        >
          <PlusCircle size={20} />
          {connected ? 'CREAR SALA NUEVA' : 'Conectando al servidor...'}
        </button>

        <div className="divider">o únete con código</div>

        <form onSubmit={handleJoin} className="join-row">
          <input
            className="text-input code-input"
            placeholder="XXXX"
            maxLength={4}
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
          />
          <button
            type="submit"
            className="btn btn-gold"
            disabled={!connected || joinCode.trim().length < 4}
          >
            <LogIn size={19} />
            ENTRAR
          </button>
        </form>

        <div
          style={{
            marginTop: 18,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            fontSize: '0.8rem',
            color: '#a1a1aa'
          }}
        >
          <Users size={15} />
          <span>2 a 6 jugadores online • También incluye Bots IA</span>
        </div>
      </div>
    </div>
  );
}
