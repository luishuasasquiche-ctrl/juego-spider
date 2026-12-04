import React, { useState, useRef, useEffect } from 'react';
import { Volume2, Volume1, VolumeX } from 'lucide-react';

export function VolumeControl({ volume, muted, onVolumeChange, onToggleMute, showLabel = false }) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const pct = muted ? 0 : Math.round(volume * 100);
  const Icon = muted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  return (
    <div ref={boxRef} className="volume-wrapper">
      <button
        type="button"
        className={showLabel ? 'btn btn-compact' : 'icon-btn'}
        onClick={() => setOpen((o) => !o)}
        title="Ajustar volumen del juego"
      >
        <Icon size={18} color={muted || volume === 0 ? '#f87171' : '#fff'} />
        {showLabel && <span>{pct}%</span>}
      </button>

      {open && (
        <div className="volume-popover">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#fde68a' }}>
              SONIDO ({pct}%)
            </span>
            <button
              type="button"
              className="seg-btn"
              style={{ padding: '2px 8px', fontSize: '0.72rem' }}
              onClick={onToggleMute}
            >
              {muted ? 'Activar' : 'Silenciar'}
            </button>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={pct}
            onChange={(e) => onVolumeChange(Number(e.target.value) / 100)}
            className="volume-slider"
          />
        </div>
      )}
    </div>
  );
}
