// Authoritative Spider Roulette Game Engine
const PLAYER_COLORS = [
  { id: 'blue', hex: '#4da6ff', name: 'Azul' },
  { id: 'yellow', hex: '#ffd93d', name: 'Amarillo' },
  { id: 'orange', hex: '#ff944d', name: 'Naranja' },
  { id: 'purple', hex: '#b066ff', name: 'Morado' },
  { id: 'green', hex: '#5cd65c', name: 'Verde' },
  { id: 'pink', hex: '#ff66b2', name: 'Rosa' }
];

const ACCESSORIES = ['none', 'horns', 'beanie', 'crown', 'glasses', 'mummy'];

const BOT_NAMES = ['AquinoBot', 'DuxoBot', 'EstailusBot', 'SoarBot', 'AracnoBot', 'TrolBot'];

const POWERUP_TYPES = ['peek', 'swap', 'shield', 'skip'];

function generateRoomCode(existingRooms) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let tries = 0; tries < 50; tries++) {
    code = '';
    for (let i = 0; i < 4; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    if (!existingRooms.has(code)) return code;
  }
  return 'SPDR';
}

function getGridDimensions(gridSize) {
  if (gridSize === '4x5') return { rows: 4, cols: 5, total: 20 };
  return { rows: 5, cols: 6, total: 30 };
}

class SpiderRoom {
  constructor(code, io, onEmpty) {
    this.code = code;
    this.io = io;
    this.onEmpty = onEmpty;
    this.phase = 'lobby'; // lobby | intro | hiding | playing | gameover
    this.round = 1;
    this.hostId = null;

    this.settings = {
      gridSize: '5x6',
      spidersPerPlayer: 3,
      lives: 2,
      memoryMode: true,
      actionPacks: true
    };

    this.players = new Map(); // id -> player obj
    this.scareClips = new Map(); // playerId -> { audioData, pitch }

    // Board state (server-authoritative — never leaked to clients)
    this.cups = []; // [{ index, opened, openedBy, spiders: [ownerId], powerup: null | type }]
    this.turnOrder = [];
    this.currentTurnIndex = 0;
    this.resolving = false;
    this.phaseEndsAt = null;
    this.phaseTimer = null;
    this.botTimers = [];
    this.winnerId = null;
    this.lastEvent = null;
  }

  getPlayerCount() {
    return this.players.size;
  }

  getHumanCount() {
    let count = 0;
    for (const p of this.players.values()) {
      if (!p.isBot) count++;
    }
    return count;
  }

  pickAvailableColor() {
    const used = new Set([...this.players.values()].map(p => p.color));
    const free = PLAYER_COLORS.find(c => !used.has(c.hex));
    return free ? free.hex : PLAYER_COLORS[this.players.size % PLAYER_COLORS.length].hex;
  }

  addPlayer(socketId, name) {
    if (this.players.size >= 6) return { error: 'La sala está llena (máximo 6 jugadores).' };
    if (this.phase !== 'lobby') return { error: 'La partida ya comenzó. Espera a la siguiente ronda.' };

    const cleanName = (name || 'Jugador').trim().slice(0, 16) || 'Jugador';
    const player = {
      id: socketId,
      name: cleanName,
      isBot: false,
      color: this.pickAvailableColor(),
      accessory: ACCESSORIES[this.players.size % ACCESSORIES.length],
      alive: true,
      lives: this.settings.lives,
      shield: false,
      hasScareAudio: false,
      scarePitch: 'normal',
      spidersPlaced: [], // array of cup indices placed this round (only sent to owner!)
      readyHiding: false,
      cards: [],
      stats: { safePicks: 0, bitesInflicted: 0, selfBites: 0, spidersSurvived: 0 },
      connected: true
    };

    this.players.set(socketId, player);
    if (!this.hostId) this.hostId = socketId;
    this.broadcastState();
    return { player };
  }

  addBot() {
    if (this.players.size >= 6) return { error: 'Máximo 6 jugadores en la sala.' };
    if (this.phase !== 'lobby') return { error: 'Solo se pueden añadir bots en el lobby.' };

    const botId = `bot_${Date.now()}_${Math.floor(Math.random() * 9999)}`;
    const usedNames = new Set([...this.players.values()].map(p => p.name));
    const botName = BOT_NAMES.find(n => !usedNames.has(n)) || `Bot_${this.players.size + 1}`;

    const bot = {
      id: botId,
      name: botName,
      isBot: true,
      color: this.pickAvailableColor(),
      accessory: ACCESSORIES[this.players.size % ACCESSORIES.length],
      alive: true,
      lives: this.settings.lives,
      shield: false,
      hasScareAudio: false,
      scarePitch: ['normal', 'demon', 'chipmunk'][Math.floor(Math.random() * 3)],
      spidersPlaced: [],
      readyHiding: false,
      cards: [],
      stats: { safePicks: 0, bitesInflicted: 0, selfBites: 0, spidersSurvived: 0 },
      connected: true
    };

    this.players.set(botId, bot);
    this.broadcastState();
    return { bot };
  }

  removeBot(botId) {
    const p = this.players.get(botId);
    if (!p || !p.isBot || this.phase !== 'lobby') return;
    this.players.delete(botId);
    this.broadcastState();
  }

  removePlayer(socketId) {
    const player = this.players.get(socketId);
    if (!player) return;

    if (this.phase === 'lobby') {
      this.players.delete(socketId);
      this.scareClips.delete(socketId);
    } else {
      player.connected = false;
      player.alive = false;
      player.lives = 0;
    }

    if (this.hostId === socketId) {
      const nextHuman = [...this.players.values()].find(p => !p.isBot && p.connected);
      this.hostId = nextHuman ? nextHuman.id : null;
    }

    if (this.getHumanCount() === 0 || [...this.players.values()].every(p => p.isBot || !p.connected)) {
      this.cleanup();
      if (this.onEmpty) this.onEmpty(this.code);
      return;
    }

    if (this.phase === 'playing') {
      const currentTurnId = this.getCurrentTurnPlayerId();
      if (currentTurnId === socketId && !this.resolving) {
        this.advanceTurn();
      } else {
        this.checkWinCondition();
      }
    } else if (this.phase === 'hiding') {
      this.checkAllFinishedHiding();
    }

    this.broadcastState();
  }

  updatePlayerProfile(socketId, { color, accessory, name }) {
    const p = this.players.get(socketId);
    if (!p || this.phase !== 'lobby') return;
    if (color && PLAYER_COLORS.some(c => c.hex === color)) p.color = color;
    if (accessory && ACCESSORIES.includes(accessory)) p.accessory = accessory;
    if (name && typeof name === 'string') {
      const clean = name.trim().slice(0, 16);
      if (clean) p.name = clean;
    }
    this.broadcastState();
  }

  setScareAudio(socketId, { audioData, pitch }) {
    const p = this.players.get(socketId);
    if (!p) return;
    if (!audioData) {
      this.scareClips.delete(socketId);
      p.hasScareAudio = false;
      p.scarePitch = 'normal';
    } else {
      // Limit ~450KB base64 string to keep realtime fast
      if (typeof audioData !== 'string' || audioData.length > 600000) return;
      const safePitch = ['normal', 'demon', 'chipmunk'].includes(pitch) ? pitch : 'normal';
      this.scareClips.set(socketId, { audioData, pitch: safePitch });
      p.hasScareAudio = true;
      p.scarePitch = safePitch;
    }
    this.broadcastState();
  }

  updateSettings(socketId, newSettings) {
    if (socketId !== this.hostId || this.phase !== 'lobby') return;
    if (['5x6', '4x5'].includes(newSettings.gridSize)) this.settings.gridSize = newSettings.gridSize;
    if ([2, 3, 4].includes(Number(newSettings.spidersPerPlayer))) {
      this.settings.spidersPerPlayer = Number(newSettings.spidersPerPlayer);
    }
    if ([1, 2, 3].includes(Number(newSettings.lives))) {
      this.settings.lives = Number(newSettings.lives);
    }
    if (typeof newSettings.memoryMode === 'boolean') this.settings.memoryMode = newSettings.memoryMode;
    if (typeof newSettings.actionPacks === 'boolean') this.settings.actionPacks = newSettings.actionPacks;
    this.broadcastState();
  }

  startGame(socketId) {
    if (socketId !== this.hostId) return { error: 'Solo el host puede iniciar la partida.' };
    if (this.players.size < 2) return { error: 'Se necesitan al menos 2 jugadores (puedes añadir un Bot).' };

    this.round = 1;
    this.winnerId = null;

    // Reset all players
    for (const p of this.players.values()) {
      p.alive = true;
      p.lives = this.settings.lives;
      p.shield = false;
      p.cards = [];
      p.spidersPlaced = [];
      p.readyHiding = false;
      p.stats = { safePicks: 0, bitesInflicted: 0, selfBites: 0, spidersSurvived: 0 };
    }

    // Randomize initial turn order
    this.turnOrder = [...this.players.keys()].sort(() => Math.random() - 0.5);
    this.currentTurnIndex = 0;

    this.startRoundIntro();
    return { ok: true };
  }

  returnToLobby(socketId) {
    if (socketId !== this.hostId) return;
    this.clearTimers();
    this.phase = 'lobby';
    this.resolving = false;
    this.winnerId = null;
    this.cups = [];
    // Remove disconnected players
    for (const [id, p] of this.players.entries()) {
      if (!p.isBot && !p.connected) {
        this.players.delete(id);
      } else {
        p.alive = true;
        p.lives = this.settings.lives;
        p.shield = false;
        p.cards = [];
        p.spidersPlaced = [];
        p.readyHiding = false;
      }
    }
    this.broadcastState();
  }

  startRoundIntro() {
    this.clearTimers();
    const { total } = getGridDimensions(this.settings.gridSize);
    this.cups = Array.from({ length: total }, (_, index) => ({
      index,
      opened: false,
      openedBy: null,
      spiders: [],
      powerup: null
    }));

    for (const p of this.players.values()) {
      p.spidersPlaced = [];
      p.readyHiding = !p.alive;
    }

    this.phase = 'intro';
    this.resolving = false;
    this.phaseEndsAt = Date.now() + 3400;
    this.io.to(this.code).emit('round_intro', { round: this.round, totalCups: total });
    this.broadcastState();

    this.phaseTimer = setTimeout(() => {
      this.startHidingPhase();
    }, 3400);
  }

  startHidingPhase() {
    this.clearTimers();
    this.phase = 'hiding';
    const hideDurationMs = 24000;
    this.phaseEndsAt = Date.now() + hideDurationMs;
    this.broadcastState();

    // Schedule bot spider placements
    for (const p of this.players.values()) {
      if (p.isBot && p.alive) {
        const delay = 1400 + Math.random() * 3200;
        const t = setTimeout(() => this.botHideSpiders(p), delay);
        this.botTimers.push(t);
      }
    }

    this.phaseTimer = setTimeout(() => {
      this.autoFillRemainingSpiders();
      this.startPlayingPhase();
    }, hideDurationMs);
  }

  botHideSpiders(bot) {
    if (this.phase !== 'hiding' || !bot.alive || bot.readyHiding) return;
    const total = this.cups.length;
    const chosen = new Set(bot.spidersPlaced);
    while (chosen.size < this.settings.spidersPerPlayer) {
      chosen.add(Math.floor(Math.random() * total));
    }
    for (const idx of chosen) {
      if (!bot.spidersPlaced.includes(idx)) {
        bot.spidersPlaced.push(idx);
        this.cups[idx].spiders.push(bot.id);
      }
    }
    bot.readyHiding = true;
    this.broadcastState();
    this.checkAllFinishedHiding();
  }

  placeSpider(socketId, cupIndex) {
    if (this.phase !== 'hiding') return;
    const p = this.players.get(socketId);
    if (!p || !p.alive || p.readyHiding) return;
    if (cupIndex < 0 || cupIndex >= this.cups.length) return;

    // Toggle if already placed by this player
    const existingPos = p.spidersPlaced.indexOf(cupIndex);
    if (existingPos !== -1) {
      p.spidersPlaced.splice(existingPos, 1);
      const cupSpiders = this.cups[cupIndex].spiders;
      const idx = cupSpiders.indexOf(socketId);
      if (idx !== -1) cupSpiders.splice(idx, 1);
      this.broadcastState();
      return;
    }

    if (p.spidersPlaced.length >= this.settings.spidersPerPlayer) return;

    p.spidersPlaced.push(cupIndex);
    this.cups[cupIndex].spiders.push(socketId);

    if (p.spidersPlaced.length >= this.settings.spidersPerPlayer) {
      p.readyHiding = true;
    }

    this.broadcastState();
    this.checkAllFinishedHiding();
  }

  checkAllFinishedHiding() {
    if (this.phase !== 'hiding') return;
    const allReady = [...this.players.values()].every(p => !p.alive || p.readyHiding);
    if (allReady) {
      this.clearTimers();
      this.phaseTimer = setTimeout(() => {
        this.startPlayingPhase();
      }, 900);
    }
  }

  autoFillRemainingSpiders() {
    const total = this.cups.length;
    for (const p of this.players.values()) {
      if (!p.alive) continue;
      while (p.spidersPlaced.length < this.settings.spidersPerPlayer) {
        const candidate = Math.floor(Math.random() * total);
        if (!p.spidersPlaced.includes(candidate)) {
          p.spidersPlaced.push(candidate);
          this.cups[candidate].spiders.push(p.id);
        }
      }
      p.readyHiding = true;
    }
  }

  startPlayingPhase() {
    this.clearTimers();

    // Place hidden Action Packs under empty cups if enabled
    if (this.settings.actionPacks) {
      const emptyCups = this.cups.filter(c => c.spiders.length === 0 && !c.opened);
      const shuffled = emptyCups.sort(() => Math.random() - 0.5);
      const numPacks = Math.min(shuffled.length, Math.max(3, Math.floor(this.cups.length * 0.16)));
      for (let i = 0; i < numPacks; i++) {
        shuffled[i].powerup = POWERUP_TYPES[i % POWERUP_TYPES.length];
      }
    }

    this.phase = 'playing';
    this.resolving = false;

    // Ensure current turn points to an alive player
    this.ensureValidTurnIndex();
    this.beginTurn();
  }

  ensureValidTurnIndex() {
    const len = this.turnOrder.length;
    for (let i = 0; i < len; i++) {
      const idx = (this.currentTurnIndex + i) % len;
      const p = this.players.get(this.turnOrder[idx]);
      if (p && p.alive) {
        this.currentTurnIndex = idx;
        return;
      }
    }
  }

  getCurrentTurnPlayerId() {
    return this.turnOrder[this.currentTurnIndex] || null;
  }

  beginTurn() {
    this.clearTimers();
    if (this.phase !== 'playing') return;

    // Check if board needs a refill (no closed empty cups left or <= 1 closed cup left)
    const closedCups = this.cups.filter(c => !c.opened);
    const closedSafe = closedCups.filter(c => c.spiders.length === 0);
    if (closedCups.length <= 1 || closedSafe.length === 0) {
      this.round += 1;
      this.io.to(this.code).emit('board_refill', { round: this.round });
      this.phaseTimer = setTimeout(() => {
        this.startRoundIntro();
      }, 2200);
      return;
    }

    const turnDurationMs = 25000;
    this.phaseEndsAt = Date.now() + turnDurationMs;
    this.resolving = false;
    this.broadcastState();

    const activePlayer = this.players.get(this.getCurrentTurnPlayerId());
    if (!activePlayer || !activePlayer.alive) {
      this.advanceTurn();
      return;
    }

    if (activePlayer.isBot) {
      this.scheduleBotTurn(activePlayer);
    } else {
      this.phaseTimer = setTimeout(() => {
        // Auto-pick random closed cup if human AFKs
        const choices = this.cups.filter(c => !c.opened);
        if (choices.length > 0 && !this.resolving) {
          const rand = choices[Math.floor(Math.random() * choices.length)];
          this.pickCup(activePlayer.id, rand.index);
        }
      }, turnDurationMs);
    }
  }

  scheduleBotTurn(bot) {
    const closedCups = this.cups.filter(c => !c.opened);
    if (closedCups.length === 0) return;

    // Bots remember most of their own spiders (85% accuracy — occasionally forget like humans!)
    const preferred = closedCups.filter(c => !bot.spidersPlaced.includes(c.index));
    const pool = preferred.length > 0 && Math.random() < 0.88 ? preferred : closedCups;

    // Hover 2-3 cups to build psychological tension!
    const hoverSteps = 2 + Math.floor(Math.random() * 2);
    let elapsed = 600;
    for (let i = 0; i < hoverSteps; i++) {
      const hoverCup = pool[Math.floor(Math.random() * pool.length)];
      const t = setTimeout(() => {
        if (this.phase !== 'playing' || this.resolving) return;
        this.io.to(this.code).emit('player_hover', { playerId: bot.id, cupIndex: hoverCup.index });
      }, elapsed);
      this.botTimers.push(t);
      elapsed += 650 + Math.random() * 550;
    }

    // Possibly throw a cheeky emote
    if (Math.random() < 0.35) {
      const emotes = ['👀', '😰', '🤔', 'CONFÍA', '¡A VER!'];
      const tEmote = setTimeout(() => {
        if (this.phase === 'playing') {
          this.io.to(this.code).emit('player_emote', {
            playerId: bot.id,
            text: emotes[Math.floor(Math.random() * emotes.length)]
          });
        }
      }, elapsed - 300);
      this.botTimers.push(tEmote);
    }

    // Use shield card automatically if bot has one
    const shieldIdx = bot.cards.indexOf('shield');
    if (shieldIdx !== -1 && !bot.shield) {
      const tCard = setTimeout(() => {
        if (this.phase === 'playing' && !this.resolving) {
          this.usePowerup(bot.id, { type: 'shield' });
        }
      }, elapsed - 150);
      this.botTimers.push(tCard);
    }

    const chosen = pool[Math.floor(Math.random() * pool.length)];
    const tPick = setTimeout(() => {
      if (this.phase !== 'playing' || this.resolving) return;
      this.pickCup(bot.id, chosen.index);
    }, elapsed + 400);
    this.botTimers.push(tPick);
  }

  hoverCup(socketId, cupIndex) {
    if (this.phase !== 'playing' || this.resolving) return;
    if (socketId !== this.getCurrentTurnPlayerId()) return;
    this.io.to(this.code).emit('player_hover', { playerId: socketId, cupIndex });
  }

  pickCup(socketId, cupIndex) {
    if (this.phase !== 'playing' || this.resolving) return;
    if (socketId !== this.getCurrentTurnPlayerId()) return;
    const cup = this.cups[cupIndex];
    if (!cup || cup.opened) return;

    const player = this.players.get(socketId);
    if (!player || !player.alive) return;

    this.clearTimers();
    this.resolving = true;

    // Broadcast dramatic lift start
    this.io.to(this.code).emit('cup_lifting', {
      playerId: socketId,
      cupIndex
    });

    // Suspense delay before reveal!
    this.phaseTimer = setTimeout(() => {
      this.resolveCupReveal(player, cup);
    }, 800);
  }

  resolveCupReveal(player, cup) {
    cup.opened = true;
    cup.openedBy = player.id;

    if (cup.spiders.length > 0) {
      // SPIDER FOUND!!
      // Prefer an opponent spider owner for maximum betrayal drama
      const opponentOwners = cup.spiders.filter(id => id !== player.id);
      const mainOwnerId = opponentOwners.length > 0 ? opponentOwners[0] : cup.spiders[0];
      const owner = this.players.get(mainOwnerId);
      const isSelfBite = mainOwnerId === player.id;
      const clip = this.scareClips.get(mainOwnerId) || null;

      let blockedByShield = false;
      if (player.shield) {
        blockedByShield = true;
        player.shield = false;
        player.stats.spidersSurvived += 1;
      } else {
        player.lives = Math.max(0, player.lives - 1);
        if (player.lives <= 0) {
          player.alive = false;
        }
        if (isSelfBite) {
          player.stats.selfBites += 1;
        } else if (owner) {
          owner.stats.bitesInflicted += 1;
        }
      }

      this.io.to(this.code).emit('cup_revealed', {
        cupIndex: cup.index,
        playerId: player.id,
        playerName: player.name,
        hasSpider: true,
        spiderCount: cup.spiders.length,
        ownerId: mainOwnerId,
        ownerName: owner ? owner.name : 'Araña Salvaje',
        ownerColor: owner ? owner.color : '#ff4444',
        isSelfBite,
        blockedByShield,
        eliminated: !player.alive,
        remainingLives: player.lives,
        scareAudio: clip ? clip.audioData : null,
        scarePitch: clip ? clip.pitch : (owner ? owner.scarePitch : 'normal')
      });

      this.broadcastState();

      this.phaseTimer = setTimeout(() => {
        if (!this.checkWinCondition()) {
          this.advanceTurn();
        }
      }, blockedByShield ? 2100 : 3000);
    } else {
      // SAFE CUP!
      player.stats.safePicks += 1;
      let earnedPowerup = null;
      if (cup.powerup && player.cards.length < 3) {
        earnedPowerup = cup.powerup;
        player.cards.push(earnedPowerup);
        cup.powerup = null;
      }

      this.io.to(this.code).emit('cup_revealed', {
        cupIndex: cup.index,
        playerId: player.id,
        playerName: player.name,
        hasSpider: false,
        earnedPowerup
      });

      this.broadcastState();

      this.phaseTimer = setTimeout(() => {
        this.advanceTurn();
      }, earnedPowerup ? 1500 : 1050);
    }
  }

  usePowerup(socketId, { type, cupIndex, cupIndexB }) {
    if (this.phase !== 'playing' || this.resolving) return;
    if (socketId !== this.getCurrentTurnPlayerId()) return;
    const player = this.players.get(socketId);
    if (!player || !player.alive) return;

    const cardIdx = player.cards.indexOf(type);
    if (cardIdx === -1) return;

    if (type === 'shield') {
      if (player.shield) return;
      player.cards.splice(cardIdx, 1);
      player.shield = true;
      this.io.to(this.code).emit('powerup_used', {
        playerId: socketId,
        playerName: player.name,
        type: 'shield'
      });
      this.broadcastState();
      return;
    }

    if (type === 'skip') {
      player.cards.splice(cardIdx, 1);
      this.io.to(this.code).emit('powerup_used', {
        playerId: socketId,
        playerName: player.name,
        type: 'skip'
      });
      this.advanceTurn();
      return;
    }

    if (type === 'peek') {
      const cup = this.cups[cupIndex];
      if (!cup || cup.opened) return;
      player.cards.splice(cardIdx, 1);
      // Only send secret result to the peeking player!
      this.io.to(socketId).emit('peek_result', {
        cupIndex,
        hasSpider: cup.spiders.length > 0,
        spiderCount: cup.spiders.length
      });
      this.io.to(this.code).emit('powerup_used', {
        playerId: socketId,
        playerName: player.name,
        type: 'peek',
        cupIndex
      });
      this.broadcastState();
      return;
    }

    if (type === 'swap') {
      const cupA = this.cups[cupIndex];
      const cupB = this.cups[cupIndexB];
      if (!cupA || !cupB || cupA.opened || cupB.opened || cupIndex === cupIndexB) return;
      player.cards.splice(cardIdx, 1);

      // Swap spiders & powerups
      const tempSpiders = cupA.spiders;
      const tempPowerup = cupA.powerup;
      cupA.spiders = cupB.spiders;
      cupA.powerup = cupB.powerup;
      cupB.spiders = tempSpiders;
      cupB.powerup = tempPowerup;

      // Also update players' spidersPlaced records so bots/non-memory mode stay synced
      for (const p of this.players.values()) {
        p.spidersPlaced = p.spidersPlaced.map(idx => {
          if (idx === cupIndex) return cupIndexB;
          if (idx === cupIndexB) return cupIndex;
          return idx;
        });
      }

      this.io.to(this.code).emit('powerup_used', {
        playerId: socketId,
        playerName: player.name,
        type: 'swap',
        cupIndex,
        cupIndexB
      });
      this.broadcastState();
    }
  }

  sendEmote(socketId, text) {
    const p = this.players.get(socketId);
    if (!p || typeof text !== 'string') return;
    const clean = text.trim().slice(0, 20);
    if (!clean) return;
    this.io.to(this.code).emit('player_emote', { playerId: socketId, text: clean });
  }

  advanceTurn() {
    if (this.checkWinCondition()) return;
    const len = this.turnOrder.length;
    for (let i = 1; i <= len; i++) {
      const nextIdx = (this.currentTurnIndex + i) % len;
      const p = this.players.get(this.turnOrder[nextIdx]);
      if (p && p.alive) {
        this.currentTurnIndex = nextIdx;
        this.beginTurn();
        return;
      }
    }
  }

  checkWinCondition() {
    const alivePlayers = [...this.players.values()].filter(p => p.alive);
    if (alivePlayers.length <= 1) {
      this.clearTimers();
      this.phase = 'gameover';
      this.resolving = false;
      this.winnerId = alivePlayers.length === 1 ? alivePlayers[0].id : null;
      this.broadcastState();
      return true;
    }
    return false;
  }

  // Send personalized state to each human player so spider secrets NEVER leak!
  broadcastState() {
    const dims = getGridDimensions(this.settings.gridSize);
    const activeTurnId = this.getCurrentTurnPlayerId();
    const spidersLeft = this.cups.reduce((acc, c) => acc + (!c.opened ? c.spiders.length : 0), 0);

    for (const [viewerId, viewer] of this.players.entries()) {
      if (viewer.isBot || !viewer.connected) continue;

      const sanitizedPlayers = [...this.players.values()].map(p => ({
        id: p.id,
        name: p.name,
        isBot: p.isBot,
        color: p.color,
        accessory: p.accessory,
        alive: p.alive,
        lives: p.lives,
        maxLives: this.settings.lives,
        shield: p.shield,
        hasScareAudio: p.hasScareAudio,
        scarePitch: p.scarePitch,
        readyHiding: p.readyHiding,
        spidersRemainingToHide: Math.max(0, this.settings.spidersPerPlayer - p.spidersPlaced.length),
        cardCount: p.cards.length,
        cards: p.id === viewerId ? p.cards : [],
        stats: p.stats,
        connected: p.connected
      }));

      // Only reveal viewer's own spiders during hiding (or during playing if memoryMode is OFF)
      const showOwnSpiders =
        this.phase === 'hiding' || (this.phase === 'playing' && !this.settings.memoryMode);

      const sanitizedCups = this.cups.map(c => ({
        index: c.index,
        opened: c.opened,
        openedBy: c.openedBy,
        hadSpider: c.opened ? c.spiders.length > 0 : undefined,
        isOwnSpider: showOwnSpiders && !c.opened && viewer.spidersPlaced.includes(c.index),
        // Reveal remaining spiders on gameover!
        revealedSpiders: this.phase === 'gameover' && !c.opened ? c.spiders.length : undefined
      }));

      this.io.to(viewerId).emit('room_state', {
        code: this.code,
        phase: this.phase,
        round: this.round,
        hostId: this.hostId,
        settings: this.settings,
        grid: dims,
        players: sanitizedPlayers,
        turnOrder: this.turnOrder,
        currentTurnPlayerId: activeTurnId,
        phaseEndsAt: this.phaseEndsAt,
        cups: sanitizedCups,
        totalSpidersHidden: spidersLeft,
        winnerId: this.winnerId,
        yourId: viewerId
      });
    }
  }

  clearTimers() {
    if (this.phaseTimer) {
      clearTimeout(this.phaseTimer);
      this.phaseTimer = null;
    }
    for (const t of this.botTimers) clearTimeout(t);
    this.botTimers = [];
  }

  cleanup() {
    this.clearTimers();
  }
}

module.exports = {
  SpiderRoom,
  generateRoomCode,
  PLAYER_COLORS,
  ACCESSORIES
};
