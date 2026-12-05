import React, { useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import { HomeScreen } from './components/HomeScreen';
import { LobbyScreen } from './components/LobbyScreen';
import { GameHUD } from './components/GameHUD';
import { ActionPackModal } from './components/ActionPackModal';
import { JumpscareOverlay } from './components/JumpscareOverlay';
import { VictoryScreen } from './components/VictoryScreen';
import { SpiderTableScene } from './scene/SpiderTableScene';
import { soundEngine } from './audio/soundEngine';

export default function App() {
  const [connected, setConnected] = useState(false);
  const [roomState, setRoomState] = useState(null);
  const [error, setError] = useState('');
  const [volume, setVolume] = useState(() => soundEngine.getVolume());
  const [muted, setMuted] = useState(false);
  const [toast, setToast] = useState('');
  const [scare, setScare] = useState(null);
  const [swapFirstCup, setSwapFirstCup] = useState(-1);
  const [emotes, setEmotes] = useState([]);
  const [charPositions, setCharPositions] = useState({});

  const socketRef = useRef(null);
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const roomStateRef = useRef(null);
  const swapFirstCupRef = useRef(-1);
  const toastTimerRef = useRef(null);
  const emotesRef = useRef([]);
  const lastPosUpdateRef = useRef(0);

  roomStateRef.current = roomState;
  swapFirstCupRef.current = swapFirstCup;
  emotesRef.current = emotes;

  const showToast = useCallback((msg, duration = 2800) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(''), duration);
  }, []);

  useEffect(() => {
    const socket = io();
    socketRef.current = socket;

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    socket.on('room_state', (state) => {
      const prevPhase = roomStateRef.current?.phase;
      setRoomState(state);
      if (state.phase === 'gameover' && prevPhase !== 'gameover') {
        soundEngine.playVictory();
      }
      if (state.turnStage !== 'card_swap' || state.currentTurnPlayerId !== state.yourId) {
        setSwapFirstCup(-1);
        sceneRef.current?.setSwapFirstCup(-1);
      }
    });

    socket.on('round_intro', ({ round }) => {
      if (round > 1) showToast(`🔄 Ronda ${round} — ¡Reponiendo los vasos!`);
    });

    socket.on('only_spiders_left', () => {
      showToast('🔥 ¡PELIGRO! ¡Solo quedan arañas en los vasos restantes!', 3600);
    });

    socket.on('sudden_death_cards', () => {
      showToast('⚡ ¡DUELO FINAL DE CARTAS! Sin vasos: decide el ganador con Action Packs', 4000);
    });

    socket.on('spiders_scattered', () => {
      showToast('🕷️ ¡2 arañas coincidieron en el mismo vaso y una escapó a otro vaso al azar!', 3400);
    });

    socket.on('cup_fake_safe', ({ cupIndex }) => {
      sceneRef.current?.triggerFakeSafe(cupIndex);
      soundEngine.playFakeRelief();
    });

    socket.on('pack_opened', ({ card }) => {
      if (card.kind === 'good') {
        soundEngine.playPowerup();
      } else {
        soundEngine.playBadCard();
      }
    });

    socket.on('player_hover', ({ playerId, cupIndex }) => {
      const st = roomStateRef.current;
      if (!st || playerId === st.yourId) return;
      const p = st.players.find((pl) => pl.id === playerId);
      sceneRef.current?.setRemoteHover(playerId, cupIndex, p?.color || '#ffd93d');
    });

    socket.on('cup_lifting', ({ cupIndex }) => {
      sceneRef.current?.setRemoteHover(null, -1);
      sceneRef.current?.triggerCupLift(cupIndex);
    });

    socket.on('cups_lifting_multi', ({ cupIndices }) => {
      sceneRef.current?.setRemoteHover(null, -1);
      sceneRef.current?.triggerMultiCupLift(cupIndices);
    });

    socket.on('cup_revealed', (payload) => {
      sceneRef.current?.triggerCupReveal(payload);

      if (payload.hasSpider) {
        if (!payload.extraMultiPop) {
          if (payload.blockedByShield) {
            soundEngine.playShieldBlock();
          } else {
            soundEngine.playScare({
              audioData: payload.scareAudio,
              scareUrl: payload.scareUrl,
              pitch: payload.scarePitch || 'normal',
              isAISpider: Boolean(payload.isAISpider)
            });
          }
          setScare({
            ...payload,
            hasCustomVoice: Boolean(payload.scareAudio)
          });
          setTimeout(() => setScare(null), payload.blockedByShield ? 1900 : 2800);
        }
      } else if (!payload.silentMulti) {
        soundEngine.playSafeCup();
      }
    });

    socket.on('peek_result', ({ cupIndex, hasSpider }) => {
      sceneRef.current?.markPeekedCup(cupIndex, hasSpider);
      soundEngine.playPowerup();
      showToast(
        hasSpider
          ? '🔍 ¡CUIDADO! Hay una ARAÑA bajo ese vaso (marcado en rojo)'
          : '🔍 ¡SEGURO! Ese vaso está vacío (marcado en verde)',
        4800
      );
    });

    socket.on('powerup_used', ({ playerName, targetName, blocked, eliminated, type, cupIndex }) => {
      if (type === 'shield') {
        soundEngine.playPowerup();
        showToast(`🛡️ ¡${playerName} activó un ESCUDO anti-arañas!`);
      } else if (type === 'heal') {
        soundEngine.playPowerup();
        showToast(`❤️ ¡${playerName} recuperó una vida extra!`);
      } else if (type === 'reveal_safe') {
        sceneRef.current?.triggerRadarDestroy(cupIndex);
        soundEngine.playSafeCup();
        showToast(`✨ ¡${playerName} despejó un vaso vacío con Pisada Segura!`);
      } else if (type === 'venom_dart') {
        soundEngine.playBadCard();
        showToast(
          blocked
            ? `🛡️ ¡${targetName} bloqueó con su escudo el Dardo Venenoso de ${playerName}!`
            : eliminated
              ? `☠️ ¡${playerName} ELIMINÓ a ${targetName} con un Dardo Venenoso!`
              : `☠️ ¡${playerName} le quitó 1 vida a ${targetName} con un Dardo Venenoso!`,
          3400
        );
      } else if (type === 'radar') {
        sceneRef.current?.triggerRadarDestroy(cupIndex);
        soundEngine.playPowerup();
        showToast(`🎯 ¡${playerName} eliminó una araña con el Exterminador!`);
      } else if (type === 'skip') {
        soundEngine.playPowerup();
        showToast(`⏭️ ¡${playerName} saltó su turno a salvo!`);
      } else if (type === 'peek') {
        showToast(`🔍 ${playerName} espió secretamente un vaso...`);
      } else if (type === 'add_spider') {
        soundEngine.playBadCard();
        showToast(`🕷️ ¡Apareció una ARAÑA SALVAJE extra en la mesa!`);
      }
    });

    socket.on('player_emote', ({ playerId, text }) => {
      const id = `${Date.now()}_${Math.random()}`;
      setEmotes((prev) => [...prev.filter((e) => e.playerId !== playerId), { id, playerId, text }]);
      setTimeout(() => {
        setEmotes((prev) => prev.filter((e) => e.id !== id));
      }, 2400);
    });

    return () => {
      socket.disconnect();
    };
  }, [showToast]);

  const inGame = Boolean(roomState && roomState.phase !== 'lobby');

  useEffect(() => {
    if (!inGame || !mountRef.current) return;

    const scene = new SpiderTableScene(mountRef.current, {
      onCupHover: (cupIndex) => {
        const st = roomStateRef.current;
        if (
          st?.phase === 'playing' &&
          st.currentTurnPlayerId === st.yourId &&
          st.turnStage !== 'choose' &&
          st.turnStage !== 'pack_reveal'
        ) {
          socketRef.current?.emit('hover_cup', { cupIndex });
        }
      },
      onCupClick: (cupIndex) => {
        const st = roomStateRef.current;
        if (!st) return;

        if (st.phase === 'hiding') {
          soundEngine.playHideSpider();
          socketRef.current?.emit('place_spider', { cupIndex });
          return;
        }

        if (st.phase === 'playing' && st.currentTurnPlayerId === st.yourId) {
          if (st.turnStage === 'card_peek' || st.turnStage === 'pick_pattern') {
            socketRef.current?.emit('card_target', { cupIndex });
            return;
          }
          if (st.turnStage === 'pick_cup') {
            socketRef.current?.emit('pick_cup', { cupIndex });
          }
        }
      },
      onCharacterPositions: (posMap) => {
        if (emotesRef.current.length === 0) return;
        const t = performance.now();
        if (t - lastPosUpdateRef.current > 90) {
          lastPosUpdateRef.current = t;
          setCharPositions(posMap);
        }
      }
    });

    sceneRef.current = scene;
    if (roomStateRef.current) {
      scene.updateRoomState(roomStateRef.current);
    }

    return () => {
      scene.dispose();
      sceneRef.current = null;
    };
  }, [inGame]);

  useEffect(() => {
    if (inGame && sceneRef.current && roomState) {
      sceneRef.current.updateRoomState(roomState);
    }
  }, [inGame, roomState]);

  const handleCreateRoom = (name) => {
    setError('');
    soundEngine.ensureContext();
    socketRef.current?.emit('create_room', { name }, (res) => {
      if (res?.error) setError(res.error);
    });
  };

  const handleJoinRoom = (code, name) => {
    setError('');
    soundEngine.ensureContext();
    socketRef.current?.emit('join_room', { code, name }, (res) => {
      if (res?.error) setError(res.error);
    });
  };

  const handleLeave = () => {
    socketRef.current?.emit('leave_room');
    setRoomState(null);
    setSwapFirstCup(-1);
    setScare(null);
  };

  const handleVolumeChange = (v) => {
    setVolume(v);
    soundEngine.setVolume(v);
    if (v > 0 && muted) setMuted(false);
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
  };

  if (!roomState) {
    return (
      <HomeScreen
        onCreateRoom={handleCreateRoom}
        onJoinRoom={handleJoinRoom}
        error={error}
        connected={connected}
      />
    );
  }

  if (roomState.phase === 'lobby') {
    return (
      <LobbyScreen
        state={roomState}
        volume={volume}
        muted={muted}
        onVolumeChange={handleVolumeChange}
        onToggleMute={handleToggleMute}
        onLeave={handleLeave}
        onStart={() =>
          socketRef.current?.emit('start_game', {}, (res) => {
            if (res?.error) showToast(res.error);
          })
        }
        onAddBot={() =>
          socketRef.current?.emit('add_bot', {}, (res) => {
            if (res?.error) showToast(res.error);
          })
        }
        onRemoveBot={(botId) => socketRef.current?.emit('remove_bot', { botId })}
        onUpdateProfile={(payload) => socketRef.current?.emit('update_profile', payload)}
        onUpdateSettings={(payload) => socketRef.current?.emit('update_settings', payload)}
        onSetScareAudio={(payload) => socketRef.current?.emit('set_scare_audio', payload)}
      />
    );
  }

  return (
    <div className="game-container">
      <div className="canvas-mount" ref={mountRef} />

      <GameHUD
        state={roomState}
        volume={volume}
        muted={muted}
        onVolumeChange={handleVolumeChange}
        onToggleMute={handleToggleMute}
        onLeave={handleLeave}
        swapFirstCup={swapFirstCup}
        onSendEmote={(text) => socketRef.current?.emit('send_emote', { text })}
        emotes={emotes}
        charPositions={charPositions}
      />

      <ActionPackModal
        state={roomState}
        onChooseAction={(choice) => socketRef.current?.emit('choose_turn_action', { choice })}
        onConfirmCard={() => socketRef.current?.emit('confirm_pack_card')}
      />

      {toast && <div className="toast-msg">{toast}</div>}

      <JumpscareOverlay scare={scare} />

      <VictoryScreen
        state={roomState}
        onPlayAgain={() => socketRef.current?.emit('start_game', {})}
        onReturnLobby={() => socketRef.current?.emit('return_lobby')}
      />
    </div>
  );
}
