import React, { useState, useRef } from 'react';
import {
  Mic,
  Square,
  Play,
  Trash2,
  Copy,
  Check,
  Settings,
  Bot,
  Crown,
  X,
  Eye,
  EyeOff
} from 'lucide-react';
import { ScareRecorder } from '../audio/scareRecorder';
import { soundEngine } from '../audio/soundEngine';

const COLORS = [
  { hex: '#4da6ff', label: 'Azul' },
  { hex: '#ffd93d', label: 'Amarillo' },
  { hex: '#ff944d', label: 'Naranja' },
  { hex: '#b066ff', label: 'Morado' },
  { hex: '#5cd65c', label: 'Verde' },
  { hex: '#ff66b2', label: 'Rosa' }
];

const ACCESSORIES = [
  { id: 'none', label: 'Ninguno' },
  { id: 'horns', label: '😈 Cuernos' },
  { id: 'beanie', label: '🧢 Gorro' },
  { id: 'crown', label: '👑 Corona' },
  { id: 'glasses', label: '🕶️ Lentes' },
  { id: 'mummy', label: '🧻 Momia' }
];

// Positions around the giant spiderweb matching the video's tangled characters!
const WEB_SLOTS = [
  { left: '24%', top: '39%', tilt: '172deg' },
  { left: '43%', top: '53%', tilt: '-22deg' },
  { left: '63%', top: '35%', tilt: '14deg' },
  { left: '60%', top: '63%', tilt: '-10deg' },
  { left: '34%', top: '26%', tilt: '12deg' },
  { left: '50%', top: '25%', tilt: '-16deg' }
];

function CartoonBeanSVG({ color, accessory, hasScare }) {
  return (
    <svg width="96" height="112" viewBox="0 0 100 120">
      {/* Silk web lines holding the character */}
      <line x1="12" y1="45" x2="88" y2="68" stroke="rgba(255,255,255,0.45)" strokeWidth="2" />
      <line x1="18" y1="80" x2="86" y2="38" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />

      {/* Arms waving */}
      <path d="M 24 62 Q 6 52 10 38" stroke="#111" strokeWidth="7" strokeLinecap="round" fill="none" />
      <path d="M 24 62 Q 6 52 10 38" stroke={color} strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M 76 62 Q 94 50 90 36" stroke="#111" strokeWidth="7" strokeLinecap="round" fill="none" />
      <path d="M 76 62 Q 94 50 90 36" stroke={color} strokeWidth="4" strokeLinecap="round" fill="none" />

      {/* Legs */}
      <path d="M 38 96 L 34 112" stroke="#111" strokeWidth="7" strokeLinecap="round" />
      <path d="M 38 96 L 34 112" stroke={color} strokeWidth="4" strokeLinecap="round" />
      <path d="M 62 96 L 66 112" stroke="#111" strokeWidth="7" strokeLinecap="round" />
      <path d="M 62 96 L 66 112" stroke={color} strokeWidth="4" strokeLinecap="round" />

      {/* Bean Body */}
      <rect x="24" y="22" width="52" height="76" rx="26" fill={color} stroke="#111" strokeWidth="3.5" />

      {/* Mummy wraps if selected */}
      {accessory === 'mummy' && (
        <g stroke="#e5e0d5" strokeWidth="6" strokeLinecap="round" opacity="0.92">
          <line x1="25" y1="36" x2="75" y2="42" />
          <line x1="25" y1="62" x2="75" y2="56" />
          <line x1="26" y1="78" x2="74" y2="83" />
        </g>
      )}

      {/* Eyes */}
      <ellipse cx="40" cy="48" rx="6.5" ry="7.5" fill="#fff" stroke="#111" strokeWidth="2" />
      <circle cx="41" cy="49" r="3" fill="#111" />
      <ellipse cx="60" cy="48" rx="6.5" ry="7.5" fill="#fff" stroke="#111" strokeWidth="2" />
      <circle cx="59" cy="49" r="3" fill="#111" />

      {/* Nervous mouth */}
      <ellipse cx="50" cy="64" rx="8" ry="5" fill="#111" />
      <path d="M 45 66 Q 50 62 55 66" fill="#ef4444" />

      {/* Accessories */}
      {accessory === 'horns' && (
        <g fill="#dc2626" stroke="#111" strokeWidth="2">
          <polygon points="30,27 20,8 40,22" />
          <polygon points="70,27 80,8 60,22" />
        </g>
      )}
      {accessory === 'crown' && (
        <polygon points="34,24 38,8 50,18 62,8 66,24" fill="#ffd700" stroke="#111" strokeWidth="2" />
      )}
      {accessory === 'beanie' && (
        <g>
          <path d="M 24 34 Q 50 4 76 34 Z" fill="#272736" stroke="#111" strokeWidth="2.5" />
          <circle cx="50" cy="12" r="6" fill="#ef4444" stroke="#111" strokeWidth="2" />
        </g>
      )}
      {accessory === 'glasses' && (
        <g fill="#111" stroke="#fff" strokeWidth="1.2">
          <rect x="30" y="42" width="18" height="11" rx="3" />
          <rect x="52" y="42" width="18" height="11" rx="3" />
          <line x1="48" y1="47" x2="52" y2="47" stroke="#111" strokeWidth="3" />
        </g>
      )}

      {/* Custom scare mic indicator */}
      {hasScare && (
        <g transform="translate(72, 16)">
          <circle cx="0" cy="0" r="11" fill="#ef4444" stroke="#fde047" strokeWidth="2" />
          <text x="0" y="4" textAnchor="middle" fontSize="11" fill="#fff">🎙️</text>
        </g>
      )}
    </svg>
  );
}

export function LobbyScreen({
  state,
  onLeave,
  onStart,
  onAddBot,
  onRemoveBot,
  onUpdateProfile,
  onUpdateSettings,
  onSetScareAudio
}) {
  const [copied, setCopied] = useState(false);
  const [hideCode, setHideCode] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [recording, setRecording] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [micError, setMicError] = useState('');
  const [localScareUrl, setLocalScareUrl] = useState(null);
  const [pitch, setPitch] = useState('normal');

  const recorderRef = useRef(null);
  const me = state.players.find((p) => p.id === state.yourId);
  const isHost = state.hostId === state.yourId;

  const copyInviteLink = () => {
    const url = `${window.location.origin}${window.location.pathname}?room=${state.code}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const toggleRecording = () => {
    setMicError('');
    if (recording) {
      recorderRef.current?.stop();
      setRecording(false);
      setMicLevel(0);
      return;
    }

    const rec = new ScareRecorder();
    recorderRef.current = rec;
    setRecording(true);
    rec.start(
      3200,
      (lvl) => setMicLevel(lvl),
      (dataUrl) => {
        setRecording(false);
        setMicLevel(0);
        setLocalScareUrl(dataUrl);
        onSetScareAudio({ audioData: dataUrl, pitch });
      },
      (errMsg) => {
        setRecording(false);
        setMicLevel(0);
        setMicError(errMsg);
      }
    );
  };

  const changePitch = (newPitch) => {
    setPitch(newPitch);
    if (localScareUrl) {
      onSetScareAudio({ audioData: localScareUrl, pitch: newPitch });
    }
  };

  const clearScare = () => {
    setLocalScareUrl(null);
    onSetScareAudio({ audioData: null, pitch: 'normal' });
  };

  return (
    <div className="lobby-screen">
      {/* Giant Iconic Spiderweb Background SVG */}
      <svg
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
        viewBox="0 0 1200 760"
        preserveAspectRatio="xMidYMid slice"
      >
        <g stroke="rgba(255,255,255,0.42)" strokeWidth="2.2" fill="none">
          {[0, 25, 52, 82, 115, 145, 178, 210, 240, 272, 305, 335].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1="560"
                y1="380"
                x2={560 + Math.cos(rad) * 850}
                y2={380 + Math.sin(rad) * 850}
              />
            );
          })}
          {[75, 155, 240, 335, 445, 570].map((r) => (
            <ellipse key={r} cx="560" cy="380" rx={r * 1.15} ry={r * 0.88} />
          ))}
        </g>
      </svg>

      {/* Top Row: Customizer Left | LOBBY Title Center | Record Your Own Scare Right */}
      <div className="lobby-header">
        <div className="lobby-side-panel">
          <div className="glass-box">
            <div style={{ fontSize: '0.78rem', color: '#a1a1aa', textTransform: 'uppercase', letterSpacing: 1 }}>
              Tu Personaje
            </div>
            <div className="color-dots">
              {COLORS.map((c) => (
                <button
                  key={c.hex}
                  title={c.label}
                  className={`color-dot ${me?.color === c.hex ? 'active' : ''}`}
                  style={{ background: c.hex }}
                  onClick={() => onUpdateProfile({ color: c.hex })}
                />
              ))}
            </div>
            <div className="acc-pills">
              {ACCESSORIES.map((acc) => (
                <button
                  key={acc.id}
                  className={`acc-pill ${me?.accessory === acc.id ? 'active' : ''}`}
                  onClick={() => onUpdateProfile({ accessory: acc.id })}
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>

          <div className="glass-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <span style={{ fontSize: '0.78rem', color: '#a1a1aa', textTransform: 'uppercase' }}>
                En la Telaraña ({state.players.length}/6)
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              {state.players.map((p) => (
                <div
                  key={p.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '0.88rem',
                    fontWeight: 600
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ width: 10, height: 10, borderRadius: '50%', background: p.color }} />
                    {p.name}
                    {p.id === state.hostId && <Crown size={14} color="#ffd93d" />}
                    {p.hasScareAudio && <span title="Grabó su propio susto">🎙️</span>}
                  </span>
                  {isHost && p.isBot && (
                    <button
                      onClick={() => onRemoveBot(p.id)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#f87171',
                        cursor: 'pointer'
                      }}
                      title="Quitar bot"
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <h1 className="lobby-title font-display">LOBBY...</h1>

        {/* Iconic RECORD YOUR OWN SCARE Studio Card */}
        <div className="scare-badge-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span className="font-display" style={{ fontSize: '1.35rem', color: '#fff', lineHeight: 1 }}>
              <span className={`scare-rec-dot ${recording ? 'recording' : ''}`} />
              GRABA TU PROPIO SUSTO!
            </span>
          </div>
          <p style={{ fontSize: '0.74rem', color: '#fef2f2', marginTop: 4, lineHeight: 1.25 }}>
            Sonará tu voz (máx. 3s) cuando alguien destape tu araña.
          </p>

          {recording && (
            <div className="meter-bar">
              <div className="meter-fill" style={{ width: `${Math.max(8, micLevel * 100)}%` }} />
            </div>
          )}

          {micError && (
            <div style={{ fontSize: '0.72rem', color: '#fef08a', marginTop: 5 }}>{micError}</div>
          )}

          <div style={{ display: 'flex', gap: 6, marginTop: 9 }}>
            <button
              onClick={toggleRecording}
              className="btn"
              style={{
                flex: 1,
                padding: '7px 10px',
                fontSize: '0.82rem',
                background: recording ? '#fef08a' : 'rgba(0,0,0,0.55)',
                color: recording ? '#111' : '#fff',
                borderColor: '#fff'
              }}
            >
              {recording ? <Square size={14} /> : <Mic size={14} />}
              {recording ? 'PARAR' : localScareUrl ? 'REGRABAR' : 'GRABAR'}
            </button>

            {localScareUrl && (
              <>
                <button
                  onClick={() => soundEngine.playCustomScare(localScareUrl, pitch)}
                  className="btn"
                  style={{ padding: '7px 9px', borderColor: '#fde047' }}
                  title="Probar mi susto"
                >
                  <Play size={14} />
                </button>
                <button
                  onClick={clearScare}
                  className="btn"
                  style={{ padding: '7px 9px' }}
                  title="Borrar grabación"
                >
                  <Trash2 size={14} />
                </button>
              </>
            )}
          </div>

          {localScareUrl && (
            <div className="pitch-pills">
              {[
                { id: 'normal', label: 'Normal' },
                { id: 'demon', label: '👹 Demonio' },
                { id: 'chipmunk', label: '🐿️ Ardilla' }
              ].map((opt) => (
                <button
                  key={opt.id}
                  className={`pitch-pill ${pitch === opt.id ? 'active' : ''}`}
                  onClick={() => changePitch(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Center Stage: Tangled Players on the Giant Web */}
      <div className="web-stage">
        {state.players.map((p, idx) => {
          const slot = WEB_SLOTS[idx % WEB_SLOTS.length];
          return (
            <div
              key={p.id}
              className="tangled-player"
              style={{
                left: slot.left,
                top: slot.top,
                '--tilt': slot.tilt,
                animationDelay: `${idx * 0.45}s`
              }}
            >
              <CartoonBeanSVG color={p.color} accessory={p.accessory} hasScare={p.hasScareAudio} />
              <div className="tangled-label">
                {p.id === state.hostId && <Crown size={13} color="#ffd93d" />}
                <span>{p.name}</span>
                {p.isBot && <span style={{ fontSize: '0.68rem', color: '#93c5fd' }}>BOT</span>}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Controls: BACK | INVITE | BOT | SETTINGS | START | ROOM CODE */}
      <div className="lobby-footer">
        <button className="btn" onClick={onLeave}>
          SALIR
        </button>

        <div className="lobby-center-actions">
          <button className="btn" onClick={copyInviteLink}>
            {copied ? <Check size={17} color="#4ade80" /> : <Copy size={17} />}
            {copied ? '¡LINK COPIADO!' : 'INVITAR'}
          </button>

          {isHost && (
            <>
              <button
                className="btn"
                onClick={onAddBot}
                disabled={state.players.length >= 6}
                title="Añadir bot para practicar o rellenar"
              >
                <Bot size={18} />
                + BOT
              </button>

              <button className="btn" onClick={() => setShowSettings(true)}>
                <Settings size={18} />
                REGLAS
              </button>

              <button
                className="btn btn-primary"
                disabled={state.players.length < 2}
                onClick={onStart}
                style={{ paddingLeft: 28, paddingRight: 28 }}
              >
                ▶ INICIAR
              </button>
            </>
          )}
        </div>

        <div className="room-code-box" onClick={copyInviteLink} title="Clic para copiar link de invitación">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
            <span className="rc-label">ROOM CODE</span>
            <span
              onClick={(e) => {
                e.stopPropagation();
                setHideCode(!hideCode);
              }}
              style={{ cursor: 'pointer', color: '#a1a1aa' }}
              title="Ocultar código (Modo Streamer)"
            >
              {hideCode ? <Eye size={13} /> : <EyeOff size={13} />}
            </span>
          </div>
          <div className="rc-val">{hideCode ? '••••' : state.code}</div>
        </div>
      </div>

      {/* Host Game Rules Modal */}
      {showSettings && isHost && (
        <div className="modal-backdrop" onClick={() => setShowSettings(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 className="font-display" style={{ fontSize: '1.8rem', color: '#ffd93d' }}>
                REGLAS DE LA MESA
              </h3>
              <button className="icon-btn" onClick={() => setShowSettings(false)}>
                <X size={18} />
              </button>
            </div>

            <div className="setting-row">
              <span>Tamaño de mesa</span>
              <div className="seg-btns">
                {[
                  { id: '5x6', label: '30 Vasos (5×6)' },
                  { id: '4x5', label: '20 Vasos (4×5)' }
                ].map((opt) => (
                  <button
                    key={opt.id}
                    className={`seg-btn ${state.settings.gridSize === opt.id ? 'active' : ''}`}
                    onClick={() => onUpdateSettings({ gridSize: opt.id })}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="setting-row">
              <span>Arañas por jugador</span>
              <div className="seg-btns">
                {[2, 3, 4].map((n) => (
                  <button
                    key={n}
                    className={`seg-btn ${state.settings.spidersPerPlayer === n ? 'active' : ''}`}
                    onClick={() => onUpdateSettings({ spidersPerPlayer: n })}
                  >
                    🕷️ {n}
                  </button>
                ))}
              </div>
            </div>

            <div className="setting-row">
              <span>Vidas por jugador</span>
              <div className="seg-btns">
                {[1, 2, 3].map((n) => (
                  <button
                    key={n}
                    className={`seg-btn ${state.settings.lives === n ? 'active' : ''}`}
                    onClick={() => onUpdateSettings({ lives: n })}
                  >
                    ❤️ {n}
                  </button>
                ))}
              </div>
            </div>

            <div className="setting-row">
              <div>
                <div>Modo Memoria</div>
                <div style={{ fontSize: '0.73rem', color: '#a1a1aa' }}>
                  Oculta tus propias arañas al empezar (¡acuérdate dónde las pusiste!)
                </div>
              </div>
              <button
                className={`seg-btn ${state.settings.memoryMode ? 'active' : ''}`}
                onClick={() => onUpdateSettings({ memoryMode: !state.settings.memoryMode })}
              >
                {state.settings.memoryMode ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="setting-row" style={{ borderBottom: 'none' }}>
              <div>
                <div>Action Packs (Cartas)</div>
                <div style={{ fontSize: '0.73rem', color: '#a1a1aa' }}>
                  Cartas escondidas: Espiar, Intercambiar, Escudo y Rebote
                </div>
              </div>
              <button
                className={`seg-btn ${state.settings.actionPacks ? 'active' : ''}`}
                onClick={() => onUpdateSettings({ actionPacks: !state.settings.actionPacks })}
              >
                {state.settings.actionPacks ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
