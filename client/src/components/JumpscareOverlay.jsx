import React from 'react';

export function JumpscareOverlay({ scare }) {
  if (!scare) return null;

  const {
    playerName,
    ownerName,
    ownerColor,
    isSelfBite,
    blockedByShield,
    eliminated,
    delayedAmbush,
    isAISpider,
    spiderCount,
    hasCustomVoice
  } = scare;

  return (
    <div
      className={`jumpscare-overlay ${blockedByShield ? 'shielded' : ''} ${delayedAmbush ? 'ambush-strobe' : ''}`}
    >
      <div className={`scare-banner ${blockedByShield ? 'shielded' : ''}`}>
        {blockedByShield ? (
          <>
            <div className="font-display" style={{ fontSize: '2.1rem', color: '#38bdf8' }}>
              🛡️ ¡ESCUDO ACTIVADO!
            </div>
            <div style={{ fontSize: '1rem', marginTop: 4 }}>
              <strong>{playerName}</strong> bloqueó la araña de{' '}
              <strong style={{ color: ownerColor }}>{ownerName}</strong>
            </div>
          </>
        ) : (
          <>
            <div className="font-horror" style={{ fontSize: 'clamp(2rem, 5vw, 3.1rem)', color: '#ef4444' }}>
              {delayedAmbush
                ? '🕷️ ¡TE LA CREÍSTE! ¡SÍ HABÍA ARAÑA! 🕷️'
                : spiderCount > 1
                  ? `🕷️ ¡${spiderCount} ARAÑAS A LA VEZ! 🕷️`
                  : '🕷️ ¡TE MORDIÓ! 🕷️'}
            </div>
            <div style={{ fontSize: '1.1rem', marginTop: 4, fontWeight: 700 }}>
              {isSelfBite ? (
                <span>
                  🤡 ¡<strong>{playerName}</strong> pisó SU PROPIA araña!
                </span>
              ) : (
                <span>
                  ¡Araña de <strong style={{ color: ownerColor }}>{ownerName}</strong> atrapó a{' '}
                  <strong>{playerName}</strong>!
                </span>
              )}
            </div>
            <div style={{ fontSize: '0.85rem', color: '#fca5a5', marginTop: 5 }}>
              {eliminated ? '💀 ¡ELIMINADO Y ENVUELTO EN TELARAÑA!' : '💔 Pierde 1 vida'}
              {isAISpider ? ' • 🔊 Grito IA' : hasCustomVoice ? ' • 🎙️ Voz grabada' : ' • 💀 Jumpscare'}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
