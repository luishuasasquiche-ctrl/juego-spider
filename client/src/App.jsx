import React, { useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import { HomeScreen } from './components/HomeScreen';
import { LobbyScreen } from './components/LobbyScreen';
import { GameHUD } from './components/GameHUD';
import { JumpscareOverlay } from './components/JumpscareOverlay';
import { VictoryScreen } from './components/VictoryScreen';
import { SpiderTableScene } from './scene/SpiderTableScene';
import { soundEngine } from './audio/soundEngine';

const POWERUP_NAMES = {
  peek: '🔍 ESPIAR',
  swap: '🔄 INTERCAMBIAR',
  shield: '🛡️ ESCUDO',
  skip: '⏭️ REBOTE'
};

export default function App() {
  const [connected, setConnected] = useState(false);
  const [roomState, setRoomState] = useState(null);
  const [error, setError] = useState('');
  const [muted, setMuted] = useState(false);
  const [toast, setToast] = useState('');
  const [scare, setScare] = useState(null);
  const [activeCard, setActiveCard] = useState(null);
  const [swapFirstCup, setSwapFirstCup] = useState(-1);
  const [emotes, setEmotes] = useState([]);
  const [charPositions, setCharPositions] = useState({});

  const socketRef = useRef(null);
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const roomStateRef = useRef(null);
  const activeCardRef = useRef(null);
  const swapFirstCupRef = useRef(-1);
  const toastTimerRef = useRef(null);
  const emotesRef = useRef([]);
  const lastPosUpdateRef = useRef(0);

  roomStateRef.current = roomState;
  activeCardRef.current = activeCard;
  swapFirstCupRef.current = swapFirstCup;
  emotesRef.current = emotes;

  const showToast = useCallback((msg, duration = 2600) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(''), duration);
  }, []);

  // Connect Socket.IO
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
      if (state.phase !== 'playing' || state.currentTurnPlayerId !== state.yourId) {
        setActiveCard(null);
        setSwapFirstCup(-1);
        sceneRef.current?.setSwapFirstCup(-1);
      }
    });

    socket.on('round_intro', ({ round }) => {
      if (round > 1) showToast(`🔄 Ronda ${round} — ¡Reponiendo los vasos!`);
    });

    socket.on('board_refill', () => {
      showToast('🕷️ ¡Solo quedan arañas! Reponiendo la mesa...', 2200);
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

    socket.on('cup_revealed', (payload) => {
      sceneRef.current?.triggerCupReveal(payload);

      if (payload.hasSpider) {
        if (payload.blockedByShield) {
          soundEngine.playShieldBlock();
        } else {
          soundEngine.playCustomScare(payload.scareAudio, payload.scarePitch);
        }
        setScare({
          ...payload,
          hasCustomVoice: Boolean(payload.scareAudio)
        });
        setTimeout(() => setScare(null), payload.blockedByShield ? 1900 : 2700);
      } else {
        soundEngine.playSafeCup();
        if (payload.earnedPowerup) {
          soundEngine.playPowerup();
          showToast(
            `🃏 ¡${payload.playerName} encontró la carta ${POWERUP_NAMES[payload.earnedPowerup]}!`,
            2800
          );
        }
      }
    });

    socket.on('peek_result', ({ cupIndex, hasSpider }) => {
      sceneRef.current?.markPeekedCup(cupIndex, hasSpider);
      soundEngine.playPowerup();
      showToast(
        hasSpider
          ? '🔍 ¡CUIDADO! Hay una ARAÑA bajo ese vaso (marcado en rojo)'
          : '🔍 ¡SEGURO! Ese vaso está vacío (marcado en verde)',
        4200
      );
    });

    socket.on('powerup_used', ({ playerName, type, cupIndex, cupIndexB }) => {
      if (type === 'swap') {
        sceneRef.current?.triggerSwapAnimation(cupIndex, cupIndexB);
        showToast(`🔄 ¡${playerName} intercambió dos vasos!`);
      } else if (type === 'shield') {
        soundEngine.playPowerup();
        showToast(`🛡️ ¡${playerName} activó un ESCUDO anti-arañas!`);
      } else if (type === 'skip') {
        soundEngine.playPowerup();
        showToast(`⏭️ ¡${playerName} rebotó su turno!`);
      } else if (type === 'peek') {
        showToast(`🔍 ${playerName} espió secretamente un vaso...`);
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

  // Mount & sync Three.js 3D scene when inside a match (not lobby/home)
  const inGame = Boolean(roomState && roomState.phase !== 'lobby');

  useEffect(() => {
    if (!inGame || !mountRef.current) return;

    const scene = new SpiderTableScene(mountRef.current, {
      onCupHover: (cupIndex) => {
        const st = roomStateRef.current;
        if (st?.phase === 'playing' && st.currentTurnPlayerId === st.yourId) {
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
          const card = activeCardRef.current;
          if (card === 'peek') {
            socketRef.current?.emit('use_powerup', { type: 'peek', cupIndex });
            setActiveCard(null);
            return;
          }
          if (card === 'swap') {
            const first = swapFirstCupRef.current;
            if (first === -1) {
              setSwapFirstCup(cupIndex);
              sceneRef.current?.setSwapFirstCup(cupIndex);
            } else if (first === cupIndex) {
              setSwapFirstCup(-1);
              sceneRef.current?.setSwapFirstCup(-1);
            } else {
              socketRef.current?.emit('use_powerup', {
                type: 'swap',
                cupIndex: first,
                cupIndexB: cupIndex
              });
              setActiveCard(null);
              setSwapFirstCup(-1);
              sceneRef.current?.setSwapFirstCup(-1);
            }
            return;
          }

          socketRef.current?.emit('pick_cup', { cupIndex });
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

  // Push room state updates to active Three.js scene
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
    setActiveCard(null);
    setSwapFirstCup(-1);
    setScare(null);
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
  };

  const handleSelectCard = (cardType) => {
    if (cardType === 'shield' || cardType === 'skip') {
      socketRef.current?.emit('use_powerup', { type: cardType });
      setActiveCard(null);
      return;
    }
    if (activeCard === cardType) {
      setActiveCard(null);
      setSwapFirstCup(-1);
      sceneRef.current?.setSwapFirstCup(-1);
    } else {
      setActiveCard(cardType);
      setSwapFirstCup(-1);
      sceneRef.current?.setSwapFirstCup(-1);
    }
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
        muted={muted}
        onToggleMute={handleToggleMute}
        onLeave={handleLeave}
        activeCard={activeCard}
        swapFirstCup={swapFirstCup}
        onSelectCard={handleSelectCard}
        onSendEmote={(text) => socketRef.current?.emit('send_emote', { text })}
        emotes={emotes}
        charPositions={charPositions}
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
