const fs = require('fs');
const path = require('path');
const http = require('http');
const express = require('express');
const cors = require('cors');
const { Server } = require('socket.io');
const { SpiderRoom, generateRoomCode, ALL_CARDS } = require('./gameEngine');

const app = express();
app.use(cors());

const publicDir = path.join(__dirname, '..', 'public');
const defaultSoundsDir = path.join(__dirname, '..', 'sonido-default');

// Serve real MP3/WAV/OGG sounds from /sonido-default folder dynamically!
if (fs.existsSync(defaultSoundsDir)) {
  app.use('/sonido-default', express.static(defaultSoundsDir));
}

function listDefaultSounds() {
  if (!fs.existsSync(defaultSoundsDir)) return [];
  const allowed = new Set(['.mp3', '.wav', '.ogg', '.webm', '.m4a']);
  return fs
    .readdirSync(defaultSoundsDir)
    .filter((file) => allowed.has(path.extname(file).toLowerCase()))
    .sort()
    .map((file) => {
      const base = path.basename(file, path.extname(file));
      const label = base
        .replace(/[-_]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
      return {
        id: file,
        label,
        url: `/sonido-default/${encodeURIComponent(file)}`
      };
    });
}

app.get('/api/default-sounds', (req, res) => {
  res.json({ sounds: listDefaultSounds() });
});

app.get('/api/cards', (req, res) => {
  res.json({ cards: ALL_CARDS });
});

app.use(express.static(publicDir));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', rooms: rooms.size, defaultSounds: listDefaultSounds().length });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  },
  maxHttpBufferSize: 1e6
});

const rooms = new Map();
const socketRoom = new Map();

function deleteRoom(code) {
  const room = rooms.get(code);
  if (room) {
    room.cleanup();
    rooms.delete(code);
  }
}

io.on('connection', (socket) => {
  socket.on('create_room', ({ name }, callback) => {
    const code = generateRoomCode(rooms);
    const room = new SpiderRoom(code, io, deleteRoom, listDefaultSounds);
    rooms.set(code, room);

    const res = room.addPlayer(socket.id, name);
    if (res.error) {
      deleteRoom(code);
      return callback && callback({ error: res.error });
    }

    socket.join(code);
    socketRoom.set(socket.id, code);
    if (callback) callback({ ok: true, code });
  });

  socket.on('join_room', ({ code, name }, callback) => {
    const cleanCode = (code || '').trim().toUpperCase();
    const room = rooms.get(cleanCode);
    if (!room) {
      return callback && callback({ error: `No existe ninguna sala con el código "${cleanCode}".` });
    }

    const res = room.addPlayer(socket.id, name);
    if (res.error) {
      return callback && callback({ error: res.error });
    }

    socket.join(cleanCode);
    socketRoom.set(socket.id, cleanCode);
    if (callback) callback({ ok: true, code: cleanCode });
  });

  socket.on('leave_room', () => {
    const code = socketRoom.get(socket.id);
    if (!code) return;
    const room = rooms.get(code);
    socket.leave(code);
    socketRoom.delete(socket.id);
    if (room) room.removePlayer(socket.id);
  });

  socket.on('update_profile', (payload) => {
    const room = rooms.get(socketRoom.get(socket.id));
    if (room) room.updatePlayerProfile(socket.id, payload || {});
  });

  socket.on('set_scare_audio', (payload) => {
    const room = rooms.get(socketRoom.get(socket.id));
    if (room) room.setScareAudio(socket.id, payload || {});
  });

  socket.on('update_settings', (payload) => {
    const room = rooms.get(socketRoom.get(socket.id));
    if (room) room.updateSettings(socket.id, payload || {});
  });

  socket.on('add_bot', (_, callback) => {
    const room = rooms.get(socketRoom.get(socket.id));
    if (!room) return;
    if (room.hostId !== socket.id) return callback && callback({ error: 'Solo el host puede añadir bots.' });
    const res = room.addBot();
    if (callback) callback(res);
  });

  socket.on('remove_bot', ({ botId }) => {
    const room = rooms.get(socketRoom.get(socket.id));
    if (!room || room.hostId !== socket.id) return;
    room.removeBot(botId);
  });

  socket.on('start_game', (_, callback) => {
    const room = rooms.get(socketRoom.get(socket.id));
    if (!room) return;
    const res = room.startGame(socket.id);
    if (callback) callback(res);
  });

  socket.on('return_lobby', () => {
    const room = rooms.get(socketRoom.get(socket.id));
    if (room) room.returnToLobby(socket.id);
  });

  socket.on('place_spider', ({ cupIndex }) => {
    const room = rooms.get(socketRoom.get(socket.id));
    if (room) room.placeSpider(socket.id, cupIndex);
  });

  socket.on('hover_cup', ({ cupIndex }) => {
    const room = rooms.get(socketRoom.get(socket.id));
    if (room) room.hoverCup(socket.id, cupIndex);
  });

  socket.on('pick_cup', ({ cupIndex }) => {
    const room = rooms.get(socketRoom.get(socket.id));
    if (room) room.pickCup(socket.id, cupIndex);
  });

  socket.on('choose_turn_action', ({ choice }) => {
    const room = rooms.get(socketRoom.get(socket.id));
    if (room) room.chooseTurnAction(socket.id, choice);
  });

  socket.on('confirm_pack_card', () => {
    const room = rooms.get(socketRoom.get(socket.id));
    if (room) room.confirmPackCard(socket.id);
  });

  socket.on('card_target', (payload) => {
    const room = rooms.get(socketRoom.get(socket.id));
    if (room) room.handleCardTarget(socket.id, payload || {});
  });

  socket.on('choose_next_target', ({ targetPlayerId }) => {
    const room = rooms.get(socketRoom.get(socket.id));
    if (room) room.chooseNextPlayer(socket.id, targetPlayerId);
  });

  socket.on('send_emote', ({ text }) => {
    const room = rooms.get(socketRoom.get(socket.id));
    if (room) room.sendEmote(socket.id, text);
  });

  socket.on('disconnect', () => {
    const code = socketRoom.get(socket.id);
    if (!code) return;
    socketRoom.delete(socket.id);
    const room = rooms.get(code);
    if (room) room.removePlayer(socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🕷️  SPIDER ROULETTE Server listo en http://localhost:${PORT} (${listDefaultSounds().length} sonidos default cargados)\n`);
});
