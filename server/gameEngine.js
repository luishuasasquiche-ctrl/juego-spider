// Authoritative Spider Roulette Game Engine
// - Single-Match Finish (NO table reset to Round 2 — escalates into Sudden Death Card Duel if 0 cups remain!)
// - 3-Tier Rarity System (common / rare / epic) that dynamically scales with match progress
// - Real MP3s from sonido-default, Cup vs Action Pack, FILA DE 4 & CUADRADO 2x2, Delayed Ambush Scares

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

const GOOD_CARDS = [
  {
    id: 'peek',
    kind: 'good',
    rarity: 'common',
    rarityLabel: 'COMÚN',
    title: 'OJO DE ARAÑA',
    image: '/cards/peek.jpg',
    tag: '🔍 Espiar 1 vaso',
    desc: 'Espía en secreto debajo de 1 vaso de la mesa para saber si es seguro y pasas turno.'
  },
  {
    id: 'skip_turn',
    kind: 'good',
    rarity: 'common',
    rarityLabel: 'COMÚN',
    title: 'SALTO SEGURO',
    image: '/cards/skip_turn.jpg',
    tag: '⏭️ Saltar turno',
    desc: '¡Te salvas este turno sin tocar ningún vaso! Pasa directo al siguiente jugador.'
  },
  {
    id: 'reveal_safe',
    kind: 'good',
    rarity: 'common',
    rarityLabel: 'COMÚN',
    title: 'PISADA SEGURA',
    image: '/cards/reveal_safe.svg',
    tag: '✨ Limpiar 1 vaso vacío',
    desc: 'Retira automáticamente 1 vaso vacío de la mesa sin riesgo y pasas turno a salvo.'
  },
  {
    id: 'shield',
    kind: 'good',
    rarity: 'rare',
    rarityLabel: 'RARA',
    title: 'ESCUDO ARÁCNIDO',
    image: '/cards/shield.jpg',
    tag: '🛡️ Bloquea 1 araña',
    desc: 'Activas un escudo protector que bloquea la próxima araña que te muerda y pasas turno.'
  },
  {
    id: 'radar',
    kind: 'good',
    rarity: 'rare',
    rarityLabel: 'RARA',
    title: 'EXTERMINADOR',
    image: '/cards/radar.jpg',
    tag: '🎯 Destruye 1 araña',
    desc: 'Un láser detecta y elimina automáticamente 1 araña oculta de la mesa sin riesgo.'
  },
  {
    id: 'heal',
    kind: 'good',
    rarity: 'epic',
    rarityLabel: 'ÉPICA',
    title: 'VIDA EXTRA',
    image: '/cards/heal.jpg',
    tag: '❤️ +1 Vida / Escudo',
    desc: 'Recuperas +1 corazón perdido (o ganas un escudo si ya tienes vida completa).'
  },
  {
    id: 'venom_dart',
    kind: 'good',
    rarity: 'epic',
    rarityLabel: 'ÉPICA',
    title: 'DARDO VENENOSO',
    image: '/cards/venom_dart.svg',
    tag: '☠️ -1 Vida a un rival',
    desc: '¡Golpe letal! Lanzas un dardo que le quita 1 vida directa a un rival al azar.'
  }
];

const BAD_CARDS = [
  {
    id: 'forced_random',
    kind: 'bad',
    rarity: 'common',
    rarityLabel: 'COMÚN',
    title: 'MANO DEL DESTINO',
    image: '/cards/forced_random.jpg',
    tag: '🎲 1 vaso al azar',
    desc: '¡No puedes elegir! La mano del destino levanta 1 vaso totalmente aleatorio por ti.'
  },
  {
    id: 'rush_pick',
    kind: 'bad',
    rarity: 'common',
    rarityLabel: 'COMÚN',
    title: 'CONTRA RELOJ',
    image: '/cards/rush_pick.svg',
    tag: '⏱️ Solo 7 segundos',
    desc: '¡Pánico total! Tienes solo 7 segundos para elegir un vaso o se elegirá al azar.'
  },
  {
    id: 'add_spider',
    kind: 'bad',
    rarity: 'common',
    rarityLabel: 'COMÚN',
    title: 'ARAÑA IA SALVAJE',
    image: '/cards/add_spider.jpg',
    tag: '🕷️ +1 Araña IA + elegir',
    desc: 'La IA esconde 1 araña furiosa extra en la mesa y además debes elegir 1 vaso.'
  },
  {
    id: 'double_pick',
    kind: 'bad',
    rarity: 'rare',
    rarityLabel: 'RARA',
    title: 'DOBLE VASO',
    image: '/cards/double_pick.jpg',
    tag: '💀 Abrir 2 vasos',
    desc: 'Mala suerte... ¡Debes levantar 2 vasos seguidos en este mismo turno!'
  },
  {
    id: 'direct_bite',
    kind: 'bad',
    rarity: 'rare',
    rarityLabel: 'RARA',
    title: 'MORDIDA RÁPIDA',
    image: '/cards/direct_bite.svg',
    tag: '🩸 -1 Vida directa',
    desc: '¡Una araña cae directo del techo sobre ti y te quita 1 vida (o rompe tu escudo)!'
  },
  {
    id: 'flip_3',
    kind: 'bad',
    rarity: 'epic',
    rarityLabel: 'ÉPICA',
    title: 'FLIP 3',
    image: '/cards/flip_3.jpg',
    tag: '🔥 Abrir 3 vasos',
    desc: '¡TERROR PURO! Debes levantar 3 vasos seguidos en este mismo turno.'
  },
  {
    id: 'row_4',
    kind: 'bad',
    rarity: 'epic',
    rarityLabel: 'ÉPICA',
    title: 'FILA DE 4',
    image: '/cards/row_4.svg',
    tag: '➡️ 4 vasos en fila',
    desc: '¡PELIGRO MÁXIMO! Elige una fila y se abrirán 4 vasos en línea al mismo tiempo.'
  },
  {
    id: 'square_4',
    kind: 'bad',
    rarity: 'epic',
    rarityLabel: 'ÉPICA',
    title: 'CUADRADO 2×2',
    image: '/cards/square_4.svg',
    tag: '🟧 4 vasos en cuadro',
    desc: '¡TRAMPA MORTAL! Elige un sector y se abrirá un bloque cuadrado de 4 vasos (2×2).'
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

function getPatternCupIndices(anchorIndex, pattern, rows, cols) {
  const r = Math.floor(anchorIndex / cols);
  const c = anchorIndex % cols;

  if (pattern === 'row_4') {
    const startCol = Math.min(c, Math.max(0, cols - 4));
    const list = [];
    for (let k = 0; k < 4 && startCol + k < cols; k++) {
      list.push(r * cols + (startCol + k));
    }
    return list;
  }

  if (pattern === 'square_4') {
    const startRow = Math.min(r, Math.max(0, rows - 2));
    const startCol = Math.min(c, Math.max(0, cols - 2));
    return [
      startRow * cols + startCol,
      startRow * cols + (startCol + 1),
      (startRow + 1) * cols + startCol,
      (startRow + 1) * cols + (startCol + 1)
    ];
  }

  return [anchorIndex];
}

// Weighted rarity picker: Early game favors simple (common) cards; strong (rare/epic) cards ramp up as match progresses!
function pickWeightedCard(cards, progress01) {
  if (!cards || cards.length === 0) return null;
  const p = Math.max(0, Math.min(1, progress01));

  // Common starts dominant (~76%) and drops to ~28% late game
  // Rare starts ~18% and rises to ~38%
  // Epic starts very rare (~6%) and climbs to ~34% late game to finish the match!
  const tierWeight = {
    common: 76 - p * 48,
    rare: 18 + p * 20,
    epic: 6 + p * 28
  };

  let total = 0;
  const weights = cards.map((card) => {
    const w = tierWeight[card.rarity] || 20;
    total += w;
    return w;
  });

  let roll = Math.random() * total;
  for (let i = 0; i < cards.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return cards[i];
  }
  return cards[cards.length - 1];
}

class SpiderRoom {
  constructor(code, io, onEmpty, getDefaultSoundsFn) {
    this.code = code;
    this.io = io;
    this.onEmpty = onEmpty;
    this.getDefaultSounds = getDefaultSoundsFn || (() => []);
    this.phase = 'lobby';
    this.round = 1;
    this.hostId = null;

    this.settings = {
      gridSize: '5x6',
      spidersPerPlayer: 3,
      lives: 2,
      memoryMode: true,
      actionPacks: true
    };

    this.players = new Map();
    this.scareClips = new Map();

    this.cups = [];
    this.turnOrder = [];
    this.currentTurnIndex = 0;

    // Action Pack state (single-match escalation!)
    this.turnStage = 'pick_cup'; // choose | pack_reveal | pick_cup | card_peek | pick_pattern
    this.pickPattern = null;
    this.packGoodChance = 44; // Slightly more likely to be BAD (44/56)
    this.suddenDeathCards = false; // True if 0 cups remain and 2+ players still alive
    this.onlySpidersAnnounced = false;
    this.picksRemaining = 1;
    this.activePackCard = null;
    this.pendingCardRef = null;
    this.cardRevealEndsAt = null;

    this.resolving = false;
    this.phaseEndsAt = null;
    this.phaseTimer = null;
    this.botTimers = [];
    this.winnerId = null;
  }

  getMatchProgress() {
    if (this.cups.length === 0) return 0;
    const opened = this.cups.filter((c) => c.opened).length;
    return opened / this.cups.length;
  }

  pickDefaultSoundUrl(preferredId = 'random', isAI = false) {
    const sounds = this.getDefaultSounds();
    if (!sounds || sounds.length === 0) return null;

    if (isAI) {
      const fnaf = sounds.find((s) => s.id.toLowerCase().includes('fnfa') || s.id.toLowerCase().includes('fnaf'));
      if (fnaf) return fnaf.url;
    }

    if (preferredId && preferredId !== 'random' && preferredId !== 'custom') {
      const exact = sounds.find((s) => s.id === preferredId);
      if (exact) return exact.url;
    }

    return sounds[Math.floor(Math.random() * sounds.length)].url;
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
    const used = new Set([...this.players.values()].map((p) => p.color));
    const free = PLAYER_COLORS.find((c) => !used.has(c.hex));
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
    const usedNames = new Set([...this.players.values()].map((p) => p.name));
    const botName = BOT_NAMES.find((n) => !usedNames.has(n)) || `Bot_${this.players.size + 1}`;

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
      scarePreset: 'fnfa.mp3',
      scarePitch: 'normal',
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
      const nextHuman = [...this.players.values()].find((p) => !p.isBot && p.connected);
      this.hostId = nextHuman ? nextHuman.id : null;
    }

    if (this.getHumanCount() === 0 || [...this.players.values()].every((p) => p.isBot || !p.connected)) {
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
    if (color && PLAYER_COLORS.some((c) => c.hex === color)) p.color = color;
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
    p.scarePitch = safePitch;

    if (typeof preset === 'string' && preset.length <= 120) {
      const sounds = this.getDefaultSounds();
      const validIds = new Set(['custom', 'random', ...sounds.map((s) => s.id)]);
      if (validIds.has(preset)) p.scarePreset = preset;
    }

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
    this.packGoodChance = 44;
    this.suddenDeathCards = false;
    this.onlySpidersAnnounced = false;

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
    this.pendingCardRef = null;
    this.pickPattern = null;
    this.suddenDeathCards = false;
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
    this.pendingCardRef = null;
    this.pickPattern = null;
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
    const allReady = [...this.players.values()].every((p) => !p.alive || p.readyHiding);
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

  scatterDuplicateSpiders() {
    let movedCount = 0;
    for (const cup of this.cups) {
      if (cup.spiders.length > 1) {
        cup.spiders.sort(() => Math.random() - 0.5);
        while (cup.spiders.length > 1) {
          const emptyCups = this.cups.filter((c) => c.spiders.length === 0 && !c.opened);
          if (emptyCups.length === 0) break;
          const movedOwnerId = cup.spiders.pop();
          const destCup = emptyCups[Math.floor(Math.random() * emptyCups.length)];
          destCup.spiders.push(movedOwnerId);

          const owner = this.players.get(movedOwnerId);
          if (owner) {
            const oldPos = owner.spidersPlaced.indexOf(cup.index);
            if (oldPos !== -1) owner.spidersPlaced[oldPos] = destCup.index;
          }
          movedCount++;
        }
      }
    }

    if (movedCount > 0) {
      this.io.to(this.code).emit('spiders_scattered', { count: movedCount });
    }
  }

  startPlayingPhase() {
    this.clearTimers();
    this.scatterDuplicateSpiders();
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

  // SINGLE-MATCH GUARANTEE: Never resets the board to Round 2!
  // If only spider cups remain -> announce tension and keep going!
  // If 0 cups remain -> switch straight into SUDDEN DEATH CARD DUEL until 1 survivor wins!
  checkSuddenDeathState() {
    const closedCups = this.cups.filter((c) => !c.opened);
    const closedSafe = closedCups.filter((c) => c.spiders.length === 0);

    if (closedCups.length === 0) {
      if (!this.suddenDeathCards) {
        this.suddenDeathCards = true;
        this.io.to(this.code).emit('sudden_death_cards');
      }
      return 'cards_only';
    }

    if (closedSafe.length === 0 && !this.onlySpidersAnnounced) {
      this.onlySpidersAnnounced = true;
      this.io.to(this.code).emit('only_spiders_left');
    }

    return 'normal';
  }

  beginTurn() {
    this.clearTimers();
    if (this.phase !== 'playing') return;
    if (this.checkWinCondition()) return;

    const activePlayer = this.players.get(this.getCurrentTurnPlayerId());
    if (!activePlayer || !activePlayer.alive) {
      this.advanceTurn();
      return;
    }

    const mode = this.checkSuddenDeathState();

    this.resolving = false;
    this.picksRemaining = 1;
    this.pickPattern = null;
    this.activePackCard = null;
    this.pendingCardRef = null;

    if (mode === 'cards_only') {
      // Zero cups left -> Sudden Death Card Duel (100% resolves the match right here!)
      this.turnStage = 'choose';
      const chooseMs = 15000;
      this.phaseEndsAt = Date.now() + chooseMs;
      this.broadcastState();

      if (activePlayer.isBot) {
        const t = setTimeout(() => {
          if (this.phase === 'playing' && this.turnStage === 'choose') {
            this.openActionPack(activePlayer);
          }
        }, 1200);
        this.botTimers.push(t);
      } else {
        this.phaseTimer = setTimeout(() => {
          if (this.phase === 'playing' && this.turnStage === 'choose') {
            this.openActionPack(activePlayer);
          }
        }, chooseMs);
      }
      return;
    }

    if (this.settings.actionPacks) {
      this.turnStage = 'choose';
      const chooseDurationMs = 18000;
      this.phaseEndsAt = Date.now() + chooseDurationMs;
      this.broadcastState();

      if (activePlayer.isBot) {
        const delay = 1100 + Math.random() * 1100;
        const t = setTimeout(() => {
          if (this.phase !== 'playing' || this.turnStage !== 'choose') return;
          // If only spider cups remain, bots smartly prefer Action Pack!
          const closedSafe = this.cups.filter((c) => !c.opened && c.spiders.length === 0).length;
          const packBias = closedSafe === 0 ? 0.78 : this.packGoodChance >= 54 ? 0.52 : 0.42;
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

    if (choice === 'cup' && !this.suddenDeathCards) {
      this.enterPickCupStage(player, 24000);
      return;
    }

    if (choice === 'pack' || this.suddenDeathCards) {
      this.openActionPack(player);
    }
  }

  openActionPack(player) {
    this.resolving = true;
    this.turnStage = 'pack_reveal';
    player.stats.packsOpened += 1;

    const progress = this.getMatchProgress();
    const closedCups = this.cups.filter((c) => !c.opened);
    const closedEmpty = closedCups.filter((c) => c.spiders.length === 0);
    const closedSpiders = closedCups.filter((c) => c.spiders.length > 0);

    const roll = Math.random() * 100;
    const isGood = roll < this.packGoodChance;

    let card;
    if (this.suddenDeathCards) {
      // Sudden Death Card Duel pool (decisive cards only so match ALWAYS ends!)
      if (isGood) {
        const sdGoods = GOOD_CARDS.filter((c) => ['venom_dart', 'shield', 'skip_turn'].includes(c.id));
        card = pickWeightedCard(sdGoods, 1.0) || GOOD_CARDS[GOOD_CARDS.length - 1];
        this.packGoodChance = Math.max(26, this.packGoodChance - 5);
      } else {
        card = BAD_CARDS.find((c) => c.id === 'direct_bite');
        this.packGoodChance = Math.min(68, this.packGoodChance + 4);
      }
    } else if (isGood) {
      const validGoods = GOOD_CARDS.filter((c) => {
        if (c.id === 'radar' && closedSpiders.length === 0) return false;
        if (c.id === 'reveal_safe' && closedEmpty.length === 0) return false;
        if (c.id === 'peek' && closedCups.length === 0) return false;
        return true;
      });
      card = pickWeightedCard(validGoods, progress) || GOOD_CARDS[0];
      this.packGoodChance = Math.max(26, this.packGoodChance - 5);
    } else {
      const validBads = BAD_CARDS.filter((c) => {
        if (c.id === 'double_pick' && closedCups.length < 2) return false;
        if (c.id === 'flip_3' && closedCups.length < 3) return false;
        if ((c.id === 'row_4' || c.id === 'square_4') && closedCups.length < 4) return false;
        if (c.id === 'add_spider' && closedEmpty.length === 0) return false;
        if ((c.id === 'forced_random' || c.id === 'rush_pick') && closedCups.length === 0) return false;
        return true;
      });
      card = pickWeightedCard(validBads, progress) || BAD_CARDS[0];
      this.packGoodChance = Math.min(68, this.packGoodChance + 4);
    }

    // Extra +3s reading time so players can enjoy the art & read details clearly!
    const revealDurationMs = player.isBot ? 5200 : 7400;
    this.cardRevealEndsAt = Date.now() + revealDurationMs;

    this.activePackCard = {
      ...card,
      playerId: player.id,
      playerName: player.name,
      playerColor: player.color,
      endsAt: this.cardRevealEndsAt
    };
    this.pendingCardRef = { player, card };

    this.io.to(this.code).emit('pack_opened', {
      playerId: player.id,
      playerName: player.name,
      playerColor: player.color,
      card,
      newGoodChance: this.packGoodChance
    });
    this.broadcastState();

    this.phaseTimer = setTimeout(() => {
      if (this.pendingCardRef) {
        const { player: pRef, card: cRef } = this.pendingCardRef;
        this.pendingCardRef = null;
        this.applyActionPackCard(pRef, cRef);
      }
    }, revealDurationMs);
  }

  confirmPackCard(socketId) {
    if (this.phase !== 'playing' || this.turnStage !== 'pack_reveal' || !this.pendingCardRef) return;
    if (socketId !== this.getCurrentTurnPlayerId()) return;
    this.clearTimers();
    const { player, card } = this.pendingCardRef;
    this.pendingCardRef = null;
    this.applyActionPackCard(player, card);
  }

  applyActionPackCard(player, card) {
    this.resolving = false;
    this.activePackCard = null;
    this.cardRevealEndsAt = null;

    if (card.id === 'shield') {
      player.shield = true;
      this.io.to(this.code).emit('powerup_used', { playerId: player.id, playerName: player.name, type: 'shield' });
      this.broadcastState();
      this.phaseTimer = setTimeout(() => this.advanceTurn(), 1100);
      return;
    }

    if (card.id === 'skip_turn') {
      this.io.to(this.code).emit('powerup_used', { playerId: player.id, playerName: player.name, type: 'skip' });
      this.advanceTurn();
      return;
    }

    if (card.id === 'reveal_safe') {
      const emptyCups = this.cups.filter((c) => !c.opened && c.spiders.length === 0);
      if (emptyCups.length > 0) {
        const target = emptyCups[Math.floor(Math.random() * emptyCups.length)];
        target.opened = true;
        target.openedBy = player.id;
        player.stats.safePicks += 1;
        this.io.to(this.code).emit('powerup_used', {
          playerId: player.id,
          playerName: player.name,
          type: 'reveal_safe',
          cupIndex: target.index
        });
      }
      this.broadcastState();
      this.phaseTimer = setTimeout(() => this.advanceTurn(), 1200);
      return;
    }

    if (card.id === 'heal') {
      if (player.lives < this.settings.lives) {
        player.lives += 1;
      } else {
        player.shield = true;
      }
      this.io.to(this.code).emit('powerup_used', { playerId: player.id, playerName: player.name, type: 'heal' });
      this.broadcastState();
      this.phaseTimer = setTimeout(() => this.advanceTurn(), 1100);
      return;
    }

    if (card.id === 'venom_dart') {
      // Deals 1 direct life damage to a random alive opponent!
      const rivals = [...this.players.values()].filter((p) => p.alive && p.id !== player.id);
      if (rivals.length > 0) {
        const victim = rivals[Math.floor(Math.random() * rivals.length)];
        let blocked = false;
        if (victim.shield) {
          victim.shield = false;
          blocked = true;
        } else {
          victim.lives = Math.max(0, victim.lives - 1);
          if (victim.lives <= 0) victim.alive = false;
          player.stats.bitesInflicted += 1;
        }
        this.io.to(this.code).emit('powerup_used', {
          playerId: player.id,
          playerName: player.name,
          targetName: victim.name,
          blocked,
          eliminated: !victim.alive,
          type: 'venom_dart'
        });
      }
      this.broadcastState();
      this.phaseTimer = setTimeout(() => {
        if (!this.checkWinCondition()) this.advanceTurn();
      }, 1700);
      return;
    }

    if (card.id === 'radar') {
      const spiderCups = this.cups.filter((c) => !c.opened && c.spiders.length > 0);
      if (spiderCups.length > 0) {
        const opp = spiderCups.filter((c) => c.spiders.some((id) => id !== player.id));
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
        const closed = this.cups.filter((c) => !c.opened);
        const pick = closed[Math.floor(Math.random() * closed.length)];
        const t = setTimeout(() => this.handleCardTarget(player.id, { cupIndex: pick.index }), 1100);
        this.botTimers.push(t);
      } else {
        this.phaseTimer = setTimeout(() => this.advanceTurn(), 16000);
      }
      return;
    }

    // BAD CARDS!
    if (card.id === 'direct_bite') {
      let blockedByShield = false;
      if (player.shield) {
        player.shield = false;
        blockedByShield = true;
        player.stats.spidersSurvived += 1;
      } else {
        player.lives = Math.max(0, player.lives - 1);
        if (player.lives <= 0) player.alive = false;
      }

      const scareUrl = this.pickDefaultSoundUrl('fnfa.mp3', true);
      this.io.to(this.code).emit('cup_revealed', {
        cupIndex: -1,
        playerId: player.id,
        playerName: player.name,
        hasSpider: true,
        delayedAmbush: false,
        isAISpider: true,
        spiderCount: 1,
        ownerId: '__wild__',
        ownerName: 'MORDIDA DEL TECHO',
        ownerColor: '#ef4444',
        isSelfBite: false,
        blockedByShield,
        eliminated: !player.alive,
        remainingLives: player.lives,
        scareAudio: null,
        scareUrl,
        scarePitch: 'normal'
      });

      this.broadcastState();
      this.phaseTimer = setTimeout(() => {
        if (!this.checkWinCondition()) this.advanceTurn();
      }, 2400);
      return;
    }

    if (card.id === 'rush_pick') {
      this.enterPickCupStage(player, 7500);
      return;
    }

    if (card.id === 'double_pick') {
      this.picksRemaining = 2;
      this.enterPickCupStage(player, 24000);
      return;
    }

    if (card.id === 'flip_3') {
      this.picksRemaining = 3;
      this.enterPickCupStage(player, 26000);
      return;
    }

    if (card.id === 'row_4' || card.id === 'square_4') {
      this.enterPatternPickStage(player, card.id, 22000);
      return;
    }

    if (card.id === 'forced_random') {
      const closed = this.cups.filter((c) => !c.opened);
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
      const empty = this.cups.filter((c) => !c.opened && c.spiders.length === 0);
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

    this.enterPickCupStage(player, 24000);
  }

  enterPatternPickStage(player, pattern, durationMs = 22000) {
    this.clearTimers();
    const closed = this.cups.filter((c) => !c.opened);
    if (closed.length === 0) {
      this.advanceTurn();
      return;
    }

    this.turnStage = 'pick_pattern';
    this.pickPattern = pattern;
    this.resolving = false;
    this.phaseEndsAt = Date.now() + durationMs;
    this.broadcastState();

    if (player.isBot) {
      const pick = closed[Math.floor(Math.random() * closed.length)];
      const tHover = setTimeout(() => {
        if (this.phase === 'playing' && this.turnStage === 'pick_pattern') {
          this.io.to(this.code).emit('player_hover', { playerId: player.id, cupIndex: pick.index });
        }
      }, 900);
      const tPick = setTimeout(() => {
        if (this.phase === 'playing' && this.turnStage === 'pick_pattern') {
          this.handlePatternPick(player.id, pick.index);
        }
      }, 1900);
      this.botTimers.push(tHover, tPick);
    } else {
      this.phaseTimer = setTimeout(() => {
        const avail = this.cups.filter((c) => !c.opened);
        if (avail.length > 0 && !this.resolving && this.turnStage === 'pick_pattern') {
          this.handlePatternPick(player.id, avail[Math.floor(Math.random() * avail.length)].index);
        }
      }, durationMs);
    }
  }

  handlePatternPick(socketId, anchorIndex) {
    if (this.phase !== 'playing' || this.resolving || this.turnStage !== 'pick_pattern') return;
    if (socketId !== this.getCurrentTurnPlayerId()) return;
    const player = this.players.get(socketId);
    if (!player || !player.alive) return;

    const { rows, cols } = getGridDimensions(this.settings.gridSize);
    const patternIndices = getPatternCupIndices(anchorIndex, this.pickPattern, rows, cols);
    const targets = patternIndices.map((i) => this.cups[i]).filter((c) => c && !c.opened);

    if (targets.length === 0) return;

    this.clearTimers();
    this.resolving = true;

    const targetIndices = targets.map((c) => c.index);
    this.io.to(this.code).emit('cups_lifting_multi', {
      playerId: socketId,
      cupIndices: targetIndices
    });

    this.phaseTimer = setTimeout(() => {
      this.resolvePatternReveal(player, targets);
    }, 850);
  }

  resolvePatternReveal(player, targets) {
    const spiderCups = [];
    const safeCups = [];

    for (const cup of targets) {
      cup.opened = true;
      cup.openedBy = player.id;
      if (cup.spiders.length > 0) {
        spiderCups.push(cup);
      } else {
        safeCups.push(cup);
        player.stats.safePicks += 1;
      }
    }

    for (const sc of safeCups) {
      this.io.to(this.code).emit('cup_revealed', {
        cupIndex: sc.index,
        playerId: player.id,
        playerName: player.name,
        hasSpider: false,
        silentMulti: spiderCups.length > 0
      });
    }

    if (spiderCups.length === 0) {
      this.pickPattern = null;
      this.broadcastState();
      this.phaseTimer = setTimeout(() => this.advanceTurn(), 1200);
      return;
    }

    const shouldDelay = !player.shield && Math.random() < 0.35;
    if (shouldDelay) {
      for (const spCup of spiderCups) {
        this.io.to(this.code).emit('cup_fake_safe', {
          cupIndex: spCup.index,
          playerId: player.id,
          playerName: player.name
        });
      }
      const delayMs = 1400 + Math.floor(Math.random() * 650);
      this.phaseTimer = setTimeout(() => {
        this.triggerMultiSpiderHit(player, spiderCups, true);
      }, delayMs);
    } else {
      this.triggerMultiSpiderHit(player, spiderCups, false);
    }
  }

  triggerMultiSpiderHit(player, spiderCups, delayedAmbush = false) {
    const mainCup = spiderCups[0];
    const opponentOwners = mainCup.spiders.filter((id) => id !== player.id);
    const mainOwnerId = opponentOwners.length > 0 ? opponentOwners[0] : mainCup.spiders[0];
    const isWildAI = mainOwnerId === '__wild__';
    const owner = isWildAI ? null : this.players.get(mainOwnerId);
    const isSelfBite = mainOwnerId === player.id;
    const isAISpider = isWildAI || Boolean(owner?.isBot);
    const clip =
      owner && !owner.isBot && owner.scarePreset === 'custom' ? this.scareClips.get(mainOwnerId) : null;

    let blockedByShield = false;
    let totalDamage = 0;

    for (const spCup of spiderCups) {
      if (player.shield) {
        player.shield = false;
        blockedByShield = true;
        player.stats.spidersSurvived += 1;
      } else {
        totalDamage += 1;
      }
      const spOwnerId = spCup.spiders[0];
      if (spOwnerId === player.id) {
        player.stats.selfBites += 1;
      } else {
        const spOwner = this.players.get(spOwnerId);
        if (spOwner) spOwner.stats.bitesInflicted += 1;
      }
    }

    if (totalDamage > 0) {
      blockedByShield = false;
      player.lives = Math.max(0, player.lives - totalDamage);
      if (player.lives <= 0) player.alive = false;
    }

    const scareUrl = clip
      ? null
      : this.pickDefaultSoundUrl(owner ? owner.scarePreset : 'random', isAISpider);

    spiderCups.forEach((spCup, idx) => {
      this.io.to(this.code).emit('cup_revealed', {
        cupIndex: spCup.index,
        playerId: player.id,
        playerName: player.name,
        hasSpider: true,
        delayedAmbush,
        isAISpider,
        spiderCount: spiderCups.length,
        extraMultiPop: idx > 0,
        ownerId: mainOwnerId,
        ownerName: isWildAI ? 'ARAÑA IA SALVAJE' : owner ? owner.name : 'Araña Salvaje',
        ownerColor: isWildAI ? '#ef4444' : owner ? owner.color : '#ff4444',
        isSelfBite,
        blockedByShield,
        eliminated: !player.alive,
        remainingLives: player.lives,
        scareAudio: idx === 0 && clip ? clip.audioData : null,
        scareUrl: idx === 0 ? scareUrl : null,
        scarePitch: clip ? clip.pitch : owner ? owner.scarePitch : 'normal'
      });
    });

    this.pickPattern = null;
    this.broadcastState();

    this.phaseTimer = setTimeout(() => {
      if (!this.checkWinCondition()) {
        this.advanceTurn();
      }
    }, blockedByShield ? 2100 : 3200);
  }

  handleCardTarget(socketId, { cupIndex }) {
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

    if (this.turnStage === 'pick_pattern') {
      this.handlePatternPick(socketId, cupIndex);
    }
  }

  enterPickCupStage(player, durationMs = 24000) {
    this.clearTimers();
    const closed = this.cups.filter((c) => !c.opened);
    if (closed.length === 0) {
      this.advanceTurn();
      return;
    }

    this.turnStage = 'pick_cup';
    this.pickPattern = null;
    this.resolving = false;
    this.phaseEndsAt = Date.now() + durationMs;
    this.broadcastState();

    if (player.isBot) {
      this.scheduleBotPickCup(player);
    } else {
      this.phaseTimer = setTimeout(() => {
        const choices = this.cups.filter((c) => !c.opened);
        if (choices.length > 0 && !this.resolving) {
          const rand = choices[Math.floor(Math.random() * choices.length)];
          this.pickCup(player.id, rand.index);
        }
      }, durationMs);
    }
  }

  scheduleBotPickCup(bot) {
    const closedCups = this.cups.filter((c) => !c.opened);
    if (closedCups.length === 0) return;

    const preferred = closedCups.filter((c) => !bot.spidersPlaced.includes(c.index));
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
      const shouldDelayAmbush = !player.shield && Math.random() < 0.38;

      if (shouldDelayAmbush) {
        this.io.to(this.code).emit('cup_fake_safe', {
          cupIndex: cup.index,
          playerId: player.id,
          playerName: player.name
        });
        const ambushDelayMs = 1450 + Math.floor(Math.random() * 750);
        this.phaseTimer = setTimeout(() => {
          this.triggerSpiderHit(player, cup, true);
        }, ambushDelayMs);
      } else {
        this.triggerSpiderHit(player, cup, false);
      }
    } else {
      player.stats.safePicks += 1;
      this.io.to(this.code).emit('cup_revealed', {
        cupIndex: cup.index,
        playerId: player.id,
        playerName: player.name,
        hasSpider: false
      });

      this.broadcastState();

      this.phaseTimer = setTimeout(() => {
        const remainingClosed = this.cups.filter((c) => !c.opened).length;
        if (this.picksRemaining > 0 && remainingClosed > 0) {
          this.enterPickCupStage(player, 20000);
        } else {
          this.advanceTurn();
        }
      }, 1050);
    }
  }

  triggerSpiderHit(player, cup, delayedAmbush = false) {
    const opponentOwners = cup.spiders.filter((id) => id !== player.id);
    const mainOwnerId = opponentOwners.length > 0 ? opponentOwners[0] : cup.spiders[0];
    const isWildAI = mainOwnerId === '__wild__';
    const owner = isWildAI ? null : this.players.get(mainOwnerId);
    const isSelfBite = mainOwnerId === player.id;
    const isAISpider = isWildAI || Boolean(owner?.isBot);
    const clip =
      owner && !owner.isBot && owner.scarePreset === 'custom' ? this.scareClips.get(mainOwnerId) : null;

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

    const scareUrl = clip
      ? null
      : this.pickDefaultSoundUrl(owner ? owner.scarePreset : 'random', isAISpider);

    this.io.to(this.code).emit('cup_revealed', {
      cupIndex: cup.index,
      playerId: player.id,
      playerName: player.name,
      hasSpider: true,
      delayedAmbush,
      isAISpider,
      spiderCount: cup.spiders.length,
      ownerId: mainOwnerId,
      ownerName: isWildAI ? 'ARAÑA IA SALVAJE' : owner ? owner.name : 'Araña Salvaje',
      ownerColor: isWildAI ? '#ef4444' : owner ? owner.color : '#ff4444',
      isSelfBite,
      blockedByShield,
      eliminated: !player.alive,
      remainingLives: player.lives,
      scareAudio: clip ? clip.audioData : null,
      scareUrl,
      scarePitch: clip ? clip.pitch : owner ? owner.scarePitch : 'normal'
    });

    this.broadcastState();

    this.phaseTimer = setTimeout(() => {
      if (!this.checkWinCondition()) {
        const remainingClosed = this.cups.filter((c) => !c.opened).length;
        if (player.alive && this.picksRemaining > 0 && remainingClosed > 0) {
          this.enterPickCupStage(player, 20000);
        } else {
          this.advanceTurn();
        }
      }
    }, blockedByShield ? 2100 : 3100);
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
    const alivePlayers = [...this.players.values()].filter((p) => p.alive);
    if (alivePlayers.length <= 1) {
      this.clearTimers();
      this.phase = 'gameover';
      this.resolving = false;
      this.activePackCard = null;
      this.pendingCardRef = null;
      this.pickPattern = null;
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

      const sanitizedPlayers = [...this.players.values()].map((p) => ({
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

      const sanitizedCups = this.cups.map((c) => ({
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
        pickPattern: this.pickPattern,
        suddenDeathCards: this.suddenDeathCards,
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
