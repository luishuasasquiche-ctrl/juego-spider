// Authoritative Spider Roulette Game Engine (with Cup vs Action Pack 50/50 Dynamic Odds)
const PLAYER_COLORS = [
  { id: 'blue', hex: '#4da6ff', name: 'Azul' },
  { id: 'yellow', hex: '#ffd93d', name: 'Amarillo' },
  { id: 'orange', hex: '#ff944d', name: 'Naranja' },
  { id: 'purple', hex: '#b066ff', name: 'Morado' },
  { id: 'green', hex: '#5cd65c', name: 'Verde' },
  { id: 'pink', hex: '#ff66b2', name: 'Rosa' }
];

const ACCESSORIES = ['none', 'horns', 'beanie', 'crown', 'glasses', 'mummy'];

const BOT_NAMES = ['AracnoBot', 'SombraBot', 'VasoBot', 'TrolBot', 'MiedoBot', 'VelozBot'];

const VALID_PITCHES = ['normal', 'demon', 'chipmunk', 'robot', 'ghost'];
const VALID_SCARE_PRESETS = [
  'custom',
  'random',
  'fnaf',
  'vine_boom',
  'fail_horn',
  'alarm',
  'duck_boing',
  'banshee'
];

const GOOD_CARDS = [
  {
    id: 'shield',
    kind: 'good',
    title: 'ESCUDO ARÁCNIDO',
    icon: '🛡️',
    desc: 'Activa un escudo protector y pasas turno a salvo.'
  },
  {
    id: 'skip_turn',
    kind: 'good',
    title: 'SALTO SEGURO',
    icon: '⏭️',
    desc: '¡Te salvas este turno! Pasa directo al siguiente jugador.'
  },
  {
    id: 'heal',
    kind: 'good',
    title: 'VIDA EXTRA',
    icon: '❤️',
    desc: 'Recuperas +1 vida (o escudo si estás lleno) y pasas turno.'
  },
  {
    id: 'radar',
    kind: 'good',
    title: 'RADAR EXTERMINADOR',
    icon: '🎯',
    desc: 'Elimina automáticamente 1 araña de la mesa sin riesgo y pasas turno.'
  },
  {
    id: 'peek',
    kind: 'good',
    title: 'OJO DE ARAÑA',
    icon: '🔍',
    desc: 'Espía en secreto debajo de 1 vaso de la mesa y pasas turno.'
  },
  {
    id: 'swap',
    kind: 'good',
    title: 'CAMBIO MAESTRO',
    icon: '🔄',
    desc: 'Intercambia de lugar 2 vasos de la mesa y pasas turno.'
  }
];

const BAD_CARDS = [
  {
    id: 'double_pick',
    kind: 'bad',
    title: '¡DOBLE VASO!',
    icon: '💀',
    desc: 'Mala suerte... ¡Debes levantar 2 VASOS en este turno!'
  },
  {
    id: 'forced_random',
    kind: 'bad',
    title: 'MANO DEL DESTINO',
    icon: '🎲',
    desc: '¡Sin elegir! Se levantará un vaso al azar por ti ahora mismo.'
  },
  {
    id: 'add_spider',
    kind: 'bad',
    title: 'INVASIÓN ARÁCNIDA',
    icon: '🕷️',
    desc: 'Aparece 1 araña salvaje extra en la mesa y debes elegir un vaso.'
  },
  {
    id: 'shuffle_cups',
    kind: 'bad',
    title: 'TERREMOTO EN MESA',
    icon: '🌪️',
    desc: '¡Varios vasos se revuelven al azar! Ahora debes levantar 1 vaso.'
  },
  {
    id: 'rush_pick',
    kind: 'bad',
    title: 'CONTRA RELOJ',
    icon: '⏱️',
    desc: '¡Solo tienes 8 segundos para elegir un vaso o será al azar!'
  }
];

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
    this.scareClips = new Map(); // playerId -> { audioData, pitch, preset }

    // Board state (server-authoritative — never leaked to clients)
    this.cups = []; // [{ index, opened, openedBy, spiders: [ownerId] }]
    this.turnOrder = [];
    this.currentTurnIndex = 0;

    // Action Pack Turn System (50/50 starting odds; bad card slightly increases good odds!)
    this.turnStage = 'pick_cup'; // choose | pack_reveal | pick_cup | card_peek | card_swap
    this.packGoodChance = 50; // starts 50/50; +4% on bad card (max 78%), -4% on good card (min 30%)
    this.picksRemaining = 1;
    this.activePackCard = null;

    this.resolving = false;
    this.phaseEndsAt = null;
    this.phaseTimer = null;
    this.botTimers = [];
    this.winnerId = null;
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
      scarePreset: 'random',
      scarePitch: 'normal',
      spidersPlaced: [],
      readyHiding: false,
      stats: { safePicks: 0, bitesInflicted: 0, selfBites: 0, spidersSurvived: 0, packsOpened: 0 },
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
      scarePreset: 'random',
      scarePitch: VALID_PITCHES[Math.floor(Math.random() * VALID_PITCHES.length)],
      spidersPlaced: [],
      readyHiding: false,
      stats: { safePicks: 0, bitesInflicted: 0, selfBites: 0, spidersSurvived: 0, packsOpened: 0 },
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

  setScareAudio(socketId, { audioData, pitch, preset }) {
    const p = this.players.get(socketId);
    if (!p) return;

    const safePitch = VALID_PITCHES.includes(pitch) ? pitch : p.scarePitch || 'normal';
    const safePreset = VALID_SCARE_PRESETS.includes(preset) ? preset : p.scarePreset || 'random';
    p.scarePitch = safePitch;
    p.scarePreset = safePreset;

    if (audioData === null) {
      this.scareClips.delete(socketId);
      p.hasScareAudio = false;
      if (p.scarePreset === 'custom') p.scarePreset = 'random';
    } else if (typeof audioData === 'string') {
      if (audioData.length > 600000) return;
      this.scareClips.set(socketId, { audioData, pitch: safePitch });
      p.hasScareAudio = true;
      p.scarePreset = 'custom';
    } else if (this.scareClips.has(socketId)) {
      const existing = this.scareClips.get(socketId);
      existing.pitch = safePitch;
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
    this.packGoodChance = 50; // Starts 50/50 every match!

    for (const p of this.players.values()) {
      p.alive = true;
      p.lives = this.settings.lives;
      p.shield = false;
      p.spidersPlaced = [];
      p.readyHiding = false;
      p.stats = { safePicks: 0, bitesInflicted: 0, selfBites: 0, spidersSurvived: 0, packsOpened: 0 };
    }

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
    this.activePackCard = null;
    for (const [id, p] of this.players.entries()) {
      if (!p.isBot && !p.connected) {
        this.players.delete(id);
      } else {
        p.alive = true;
        p.lives = this.settings.lives;
        p.shield = false;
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
      spiders: []
    }));

    for (const p of this.players.values()) {
      p.spidersPlaced = [];
      p.readyHiding = !p.alive;
    }

    this.phase = 'intro';
    this.resolving = false;
    this.activePackCard = null;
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

    for (const p of this.players.values()) {
      if (p.isBot && p.alive) {
        const delay = 1400 + Math.random() * 3000;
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
    this.phase = 'playing';
    this.resolving = false;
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

  checkBoardRefillNeeded() {
    const closedCups = this.cups.filter(c => !c.opened);
    const closedSafe = closedCups.filter(c => c.spiders.length === 0);
    if (closedCups.length <= 1 || closedSafe.length === 0) {
      this.round += 1;
      this.io.to(this.code).emit('board_refill', { round: this.round });
      this.phaseTimer = setTimeout(() => {
        this.startRoundIntro();
      }, 2200);
      return true;
    }
    return false;
  }

  beginTurn() {
    this.clearTimers();
    if (this.phase !== 'playing') return;
    if (this.checkBoardRefillNeeded()) return;

    const activePlayer = this.players.get(this.getCurrentTurnPlayerId());
    if (!activePlayer || !activePlayer.alive) {
      this.advanceTurn();
      return;
    }

    this.resolving = false;
    this.picksRemaining = 1;
    this.activePackCard = null;

    if (this.settings.actionPacks) {
      // Stage 1 of turn: CUP vs ACTION PACK (once per turn!)
      this.turnStage = 'choose';
      const chooseDurationMs = 18000;
      this.phaseEndsAt = Date.now() + chooseDurationMs;
      this.broadcastState();

      if (activePlayer.isBot) {
        const delay = 1100 + Math.random() * 1100;
        const t = setTimeout(() => {
          if (this.phase !== 'playing' || this.turnStage !== 'choose') return;
          // Bots pick Action Pack ~42% of the time (more often if odds > 55%)
          const packBias = this.packGoodChance >= 58 ? 0.55 : 0.4;
          if (Math.random() < packBias) {
            this.chooseTurnAction(activePlayer.id, 'pack');
          } else {
            this.chooseTurnAction(activePlayer.id, 'cup');
          }
        }, delay);
        this.botTimers.push(t);
      } else {
        this.phaseTimer = setTimeout(() => {
          if (this.phase === 'playing' && this.turnStage === 'choose') {
            this.chooseTurnAction(activePlayer.id, 'cup');
          }
        }, chooseDurationMs);
      }
    } else {
      this.enterPickCupStage(activePlayer, 25000);
    }
  }

  chooseTurnAction(socketId, choice) {
    if (this.phase !== 'playing' || this.turnStage !== 'choose' || this.resolving) return;
    if (socketId !== this.getCurrentTurnPlayerId()) return;
    const player = this.players.get(socketId);
    if (!player || !player.alive) return;

    this.clearTimers();

    if (choice === 'cup') {
      this.enterPickCupStage(player, 24000);
      return;
    }

    if (choice === 'pack') {
      this.openActionPack(player);
    }
  }

  openActionPack(player) {
    this.resolving = true;
    this.turnStage = 'pack_reveal';
    player.stats.packsOpened += 1;

    // Roll against dynamic packGoodChance (starts 50/50!)
    const roll = Math.random() * 100;
    const isGood = roll < this.packGoodChance;

    let card;
    if (isGood) {
      // Filter out 'radar' if no closed spider cups exist
      const closedSpiders = this.cups.filter(c => !c.opened && c.spiders.length > 0);
      const closedCups = this.cups.filter(c => !c.opened);
      const validGoods = GOOD_CARDS.filter(c => {
        if (c.id === 'radar' && closedSpiders.length === 0) return false;
        if (c.id === 'swap' && closedCups.length < 2) return false;
        return true;
      });
      card = validGoods[Math.floor(Math.random() * validGoods.length)] || GOOD_CARDS[0];
      // Good card came out: decrease good chance slightly (-3%, floor 32%)
      this.packGoodChance = Math.max(32, this.packGoodChance - 3);
    } else {
      const closedEmpty = this.cups.filter(c => !c.opened && c.spiders.length === 0);
      const closedCups = this.cups.filter(c => !c.opened);
      const validBads = BAD_CARDS.filter(c => {
        if (c.id === 'double_pick' && closedCups.length < 2) return false;
        if (c.id === 'add_spider' && closedEmpty.length === 0) return false;
        if (c.id === 'shuffle_cups' && closedCups.length < 4) return false;
        return true;
      });
      card = validBads[Math.floor(Math.random() * validBads.length)] || BAD_CARDS[0];
      // Bad card came out: increase good chance slightly (+3%, cap 77%, e.g. 50% -> 53%)!
      this.packGoodChance = Math.min(77, this.packGoodChance + 3);
    }

    this.activePackCard = {
      ...card,
      playerId: player.id,
      playerName: player.name,
      playerColor: player.color
    };

    this.io.to(this.code).emit('pack_opened', {
      playerId: player.id,
      playerName: player.name,
      playerColor: player.color,
      card,
      newGoodChance: this.packGoodChance
    });
    this.broadcastState();

    // Pause ~2.5s for everyone to see the card reveal dramatic flip, then apply effect!
    this.phaseTimer = setTimeout(() => {
      this.applyActionPackCard(player, card);
    }, 2500);
  }

  applyActionPackCard(player, card) {
    this.resolving = false;
    this.activePackCard = null;

    if (card.id === 'shield') {
      player.shield = true;
      this.io.to(this.code).emit('powerup_used', {
        playerId: player.id,
        playerName: player.name,
        type: 'shield'
      });
      this.broadcastState();
      this.phaseTimer = setTimeout(() => this.advanceTurn(), 1100);
      return;
    }

    if (card.id === 'skip_turn') {
      this.io.to(this.code).emit('powerup_used', {
        playerId: player.id,
        playerName: player.name,
        type: 'skip'
      });
      this.advanceTurn();
      return;
    }

    if (card.id === 'heal') {
      if (player.lives < this.settings.lives) {
        player.lives += 1;
      } else {
        player.shield = true;
      }
      this.io.to(this.code).emit('powerup_used', {
        playerId: player.id,
        playerName: player.name,
        type: 'heal'
      });
      this.broadcastState();
      this.phaseTimer = setTimeout(() => this.advanceTurn(), 1100);
      return;
    }

    if (card.id === 'radar') {
      const spiderCups = this.cups.filter(c => !c.opened && c.spiders.length > 0);
      if (spiderCups.length > 0) {
        // Prefer opponent spider
        const opp = spiderCups.filter(c => c.spiders.some(id => id !== player.id));
        const pool = opp.length > 0 ? opp : spiderCups;
        const target = pool[Math.floor(Math.random() * pool.length)];
        target.opened = true;
        target.openedBy = player.id;
        this.io.to(this.code).emit('powerup_used', {
          playerId: player.id,
          playerName: player.name,
          type: 'radar',
          cupIndex: target.index
        });
      }
      this.broadcastState();
      this.phaseTimer = setTimeout(() => this.advanceTurn(), 1500);
      return;
    }

    if (card.id === 'peek') {
      this.turnStage = 'card_peek';
      this.phaseEndsAt = Date.now() + 16000;
      this.broadcastState();
      if (player.isBot) {
        const closed = this.cups.filter(c => !c.opened);
        const pick = closed[Math.floor(Math.random() * closed.length)];
        const t = setTimeout(() => this.handleCardTarget(player.id, { cupIndex: pick.index }), 1100);
        this.botTimers.push(t);
      } else {
        this.phaseTimer = setTimeout(() => this.advanceTurn(), 16000);
      }
      return;
    }

    if (card.id === 'swap') {
      this.turnStage = 'card_swap';
      this.phaseEndsAt = Date.now() + 18000;
      this.broadcastState();
      if (player.isBot) {
        const closed = this.cups.filter(c => !c.opened).sort(() => Math.random() - 0.5);
        if (closed.length >= 2) {
          const t = setTimeout(
            () => this.handleCardTarget(player.id, { cupIndex: closed[0].index, cupIndexB: closed[1].index }),
            1200
          );
          this.botTimers.push(t);
        } else {
          this.advanceTurn();
        }
      } else {
        this.phaseTimer = setTimeout(() => this.advanceTurn(), 18000);
      }
      return;
    }

    // BAD CARDS!
    if (card.id === 'double_pick') {
      this.picksRemaining = 2;
      this.enterPickCupStage(player, 24000);
      return;
    }

    if (card.id === 'forced_random') {
      const closed = this.cups.filter(c => !c.opened);
      if (closed.length > 0) {
        const rand = closed[Math.floor(Math.random() * closed.length)];
        this.turnStage = 'pick_cup';
        this.picksRemaining = 1;
        this.pickCup(player.id, rand.index);
      } else {
        this.advanceTurn();
      }
      return;
    }

    if (card.id === 'add_spider') {
      const empty = this.cups.filter(c => !c.opened && c.spiders.length === 0);
      if (empty.length > 0) {
        const chosen = empty[Math.floor(Math.random() * empty.length)];
        chosen.spiders.push('__wild__');
        this.io.to(this.code).emit('powerup_used', {
          playerId: player.id,
          playerName: player.name,
          type: 'add_spider'
        });
      }
      this.enterPickCupStage(player, 22000);
      return;
    }

    if (card.id === 'shuffle_cups') {
      const closed = this.cups.filter(c => !c.opened).sort(() => Math.random() - 0.5);
      const pairs = Math.min(3, Math.floor(closed.length / 2));
      for (let i = 0; i < pairs; i++) {
        const a = closed[i * 2];
        const b = closed[i * 2 + 1];
        this.swapTwoCupsInternal(a.index, b.index);
        this.io.to(this.code).emit('powerup_used', {
          playerId: player.id,
          playerName: player.name,
          type: 'swap',
          cupIndex: a.index,
          cupIndexB: b.index,
          silent: i > 0
        });
      }
      this.broadcastState();
      this.phaseTimer = setTimeout(() => this.enterPickCupStage(player, 22000), 900);
      return;
    }

    if (card.id === 'rush_pick') {
      this.enterPickCupStage(player, 8500);
      return;
    }

    this.enterPickCupStage(player, 24000);
  }

  swapTwoCupsInternal(idxA, idxB) {
    const cupA = this.cups[idxA];
    const cupB = this.cups[idxB];
    if (!cupA || !cupB) return;
    const tmp = cupA.spiders;
    cupA.spiders = cupB.spiders;
    cupB.spiders = tmp;

    for (const p of this.players.values()) {
      p.spidersPlaced = p.spidersPlaced.map(idx => {
        if (idx === idxA) return idxB;
        if (idx === idxB) return idxA;
        return idx;
      });
    }
  }

  handleCardTarget(socketId, { cupIndex, cupIndexB }) {
    if (this.phase !== 'playing' || this.resolving) return;
    if (socketId !== this.getCurrentTurnPlayerId()) return;
    const player = this.players.get(socketId);
    if (!player || !player.alive) return;

    if (this.turnStage === 'card_peek') {
      const cup = this.cups[cupIndex];
      if (!cup || cup.opened) return;
      this.clearTimers();
      this.resolving = true;

      if (!player.isBot) {
        this.io.to(socketId).emit('peek_result', {
          cupIndex,
          hasSpider: cup.spiders.length > 0,
          spiderCount: cup.spiders.length
        });
      }
      this.io.to(this.code).emit('powerup_used', {
        playerId: socketId,
        playerName: player.name,
        type: 'peek',
        cupIndex
      });
      this.broadcastState();
      this.phaseTimer = setTimeout(() => this.advanceTurn(), 1400);
      return;
    }

    if (this.turnStage === 'card_swap') {
      const cupA = this.cups[cupIndex];
      const cupB = this.cups[cupIndexB];
      if (!cupA || !cupB || cupA.opened || cupB.opened || cupIndex === cupIndexB) return;
      this.clearTimers();
      this.resolving = true;

      this.swapTwoCupsInternal(cupIndex, cupIndexB);
      this.io.to(this.code).emit('powerup_used', {
        playerId: socketId,
        playerName: player.name,
        type: 'swap',
        cupIndex,
        cupIndexB
      });
      this.broadcastState();
      this.phaseTimer = setTimeout(() => this.advanceTurn(), 1200);
    }
  }

  enterPickCupStage(player, durationMs = 24000) {
    this.clearTimers();
    if (this.checkBoardRefillNeeded()) return;

    this.turnStage = 'pick_cup';
    this.resolving = false;
    this.phaseEndsAt = Date.now() + durationMs;
    this.broadcastState();

    if (player.isBot) {
      this.scheduleBotPickCup(player);
    } else {
      this.phaseTimer = setTimeout(() => {
        const choices = this.cups.filter(c => !c.opened);
        if (choices.length > 0 && !this.resolving) {
          const rand = choices[Math.floor(Math.random() * choices.length)];
          this.pickCup(player.id, rand.index);
        }
      }, durationMs);
    }
  }

  scheduleBotPickCup(bot) {
    const closedCups = this.cups.filter(c => !c.opened);
    if (closedCups.length === 0) return;

    const preferred = closedCups.filter(c => !bot.spidersPlaced.includes(c.index));
    const pool = preferred.length > 0 && Math.random() < 0.88 ? preferred : closedCups;

    const hoverSteps = 2 + Math.floor(Math.random() * 2);
    let elapsed = 550;
    for (let i = 0; i < hoverSteps; i++) {
      const hoverCup = pool[Math.floor(Math.random() * pool.length)];
      const t = setTimeout(() => {
        if (this.phase !== 'playing' || this.resolving) return;
        this.io.to(this.code).emit('player_hover', { playerId: bot.id, cupIndex: hoverCup.index });
      }, elapsed);
      this.botTimers.push(t);
      elapsed += 600 + Math.random() * 450;
    }

    if (Math.random() < 0.35) {
      const emotes = ['👀', '😰', '🤔', 'CONFÍA', '¡A VER!'];
      const tEmote = setTimeout(() => {
        if (this.phase === 'playing') {
          this.io.to(this.code).emit('player_emote', {
            playerId: bot.id,
            text: emotes[Math.floor(Math.random() * emotes.length)]
          });
        }
      }, elapsed - 250);
      this.botTimers.push(tEmote);
    }

    const chosen = pool[Math.floor(Math.random() * pool.length)];
    const tPick = setTimeout(() => {
      if (this.phase !== 'playing' || this.resolving) return;
      this.pickCup(bot.id, chosen.index);
    }, elapsed + 350);
    this.botTimers.push(tPick);
  }

  hoverCup(socketId, cupIndex) {
    if (this.phase !== 'playing' || this.resolving || this.turnStage === 'choose') return;
    if (socketId !== this.getCurrentTurnPlayerId()) return;
    this.io.to(this.code).emit('player_hover', { playerId: socketId, cupIndex });
  }

  pickCup(socketId, cupIndex) {
    if (this.phase !== 'playing' || this.resolving || this.turnStage !== 'pick_cup') return;
    if (socketId !== this.getCurrentTurnPlayerId()) return;
    const cup = this.cups[cupIndex];
    if (!cup || cup.opened) return;

    const player = this.players.get(socketId);
    if (!player || !player.alive) return;

    this.clearTimers();
    this.resolving = true;

    this.io.to(this.code).emit('cup_lifting', {
      playerId: socketId,
      cupIndex
    });

    this.phaseTimer = setTimeout(() => {
      this.resolveCupReveal(player, cup);
    }, 800);
  }

  resolveCupReveal(player, cup) {
    cup.opened = true;
    cup.openedBy = player.id;
    this.picksRemaining = Math.max(0, this.picksRemaining - 1);

    if (cup.spiders.length > 0) {
      const opponentOwners = cup.spiders.filter(id => id !== player.id);
      const mainOwnerId = opponentOwners.length > 0 ? opponentOwners[0] : cup.spiders[0];
      const owner = this.players.get(mainOwnerId);
      const isSelfBite = mainOwnerId === player.id;
      const clip = owner && owner.scarePreset === 'custom' ? this.scareClips.get(mainOwnerId) : null;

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
        scarePreset: owner ? owner.scarePreset : 'random',
        scarePitch: clip ? clip.pitch : (owner ? owner.scarePitch : 'normal')
      });

      this.broadcastState();

      this.phaseTimer = setTimeout(() => {
        if (!this.checkWinCondition()) {
          if (player.alive && this.picksRemaining > 0) {
            this.enterPickCupStage(player, 20000);
          } else {
            this.advanceTurn();
          }
        }
      }, blockedByShield ? 2100 : 3000);
    } else {
      // SAFE CUP!
      player.stats.safePicks += 1;
      this.io.to(this.code).emit('cup_revealed', {
        cupIndex: cup.index,
        playerId: player.id,
        playerName: player.name,
        hasSpider: false
      });

      this.broadcastState();

      this.phaseTimer = setTimeout(() => {
        if (this.picksRemaining > 0) {
          this.enterPickCupStage(player, 20000);
        } else {
          this.advanceTurn();
        }
      }, 1050);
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
      this.activePackCard = null;
      this.winnerId = alivePlayers.length === 1 ? alivePlayers[0].id : null;
      this.broadcastState();
      return true;
    }
    return false;
  }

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
        scarePreset: p.scarePreset,
        scarePitch: p.scarePitch,
        readyHiding: p.readyHiding,
        spidersRemainingToHide: Math.max(0, this.settings.spidersPerPlayer - p.spidersPlaced.length),
        stats: p.stats,
        connected: p.connected
      }));

      const showOwnSpiders =
        this.phase === 'hiding' || (this.phase === 'playing' && !this.settings.memoryMode);

      const sanitizedCups = this.cups.map(c => ({
        index: c.index,
        opened: c.opened,
        openedBy: c.openedBy,
        hadSpider: c.opened ? c.spiders.length > 0 : undefined,
        isOwnSpider: showOwnSpiders && !c.opened && viewer.spidersPlaced.includes(c.index),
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
        turnStage: this.turnStage,
        packGoodChance: this.packGoodChance,
        picksRemaining: this.picksRemaining,
        activePackCard: this.activePackCard,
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
