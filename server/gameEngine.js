// Authoritative Spider Roulette Game Engine
// Complete Custom Deck (8 Good + 9 Bad = 17 Cards):
// - Good: Salto Seguro, Ojo de Araña, Reversa, Escáner Buscaminas, Designar Turno, Escudo (2 turnos), Vida Extra, Mover mi Araña (ultra rara), Elige por Otro (ultra rara, 1x partida)
// - Bad: Doble Vaso, Mano del Destino, Traición, El Rival Elige por Ti (sin sus propias arañas), Apagón Total, Tornado (parcial), FLIP 3, Toda la Fila, Cuadrado 2x2, Ruleta de Esquinas (1x partida)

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
    id: 'skip_turn',
    kind: 'good',
    rarity: 'common',
    rarityLabel: 'COMÚN',
    title: 'SALTO SEGURO',
    image: '/cards/skip_turn.jpg',
    tag: '⏭️ Omitir turno',
    desc: '¡Omites tu turno sin levantar ningún vaso! Pasa directo al siguiente jugador.'
  },
  {
    id: 'reverse',
    kind: 'good',
    rarity: 'common',
    rarityLabel: 'COMÚN',
    title: 'REVERSA',
    image: '/cards/reverse.svg',
    tag: '🔄 Invierte turnos',
    desc: 'Invierte el sentido de los turnos (como en UNO) y te libras de levantar vaso este turno.'
  },
  {
    id: 'peek',
    kind: 'good',
    rarity: 'common',
    rarityLabel: 'COMÚN',
    title: 'OJO DE ARAÑA',
    image: '/cards/peek.jpg',
    tag: '🔍 Espiar 1 vaso',
    desc: 'Espía en secreto debajo de 1 vaso de la mesa para ver si es seguro y pasas turno.'
  },
  {
    id: 'minesweeper',
    kind: 'good',
    rarity: 'common',
    rarityLabel: 'COMÚN',
    title: 'BUSCAMINAS',
    image: '/cards/minesweeper.svg',
    tag: '🔦 Escáner de fila',
    desc: 'Elige una fila y solo a ti te dice cuántas arañas hay escondidas en toda esa fila.'
  },
  {
    id: 'choose_next',
    kind: 'good',
    rarity: 'rare',
    rarityLabel: 'RARA',
    title: 'DESIGNAR TURNO',
    image: '/cards/choose_next.svg',
    tag: '👉 Tú eliges quién sigue',
    desc: 'Omites sacar un vaso y decides libremente qué rival tiene que jugar ahora mismo.'
  },
  {
    id: 'shield',
    kind: 'good',
    rarity: 'rare',
    rarityLabel: 'RARA',
    title: 'ESCUDO ARÁCNIDO',
    image: '/cards/shield.jpg',
    tag: '🛡️ Escudo (2 turnos)',
    desc: 'Activas un escudo que bloquea 1 araña durante máximo 2 turnos y pasas turno a salvo.'
  },
  {
    id: 'heal',
    kind: 'good',
    rarity: 'epic',
    rarityLabel: 'ÉPICA',
    title: 'VIDA EXTRA',
    image: '/cards/heal.jpg',
    tag: '❤️ +1 Vida / Escudo',
    desc: 'Recuperas +1 corazón perdido (o ganas un escudo de 2 turnos si tienes vida llena).'
  },
  {
    id: 'move_spider',
    kind: 'good',
    rarity: 'epic',
    rarityLabel: 'ÉPICA',
    weightMult: 0.42,
    title: 'MOVER MI ARAÑA',
    image: '/cards/move_spider.svg',
    tag: '🕷️ Reubicar araña',
    desc: 'Te permite mover en secreto 1 de tus arañas escondidas a otro vaso cerrado de la mesa.'
  },
  {
    id: 'pick_for_other',
    kind: 'good',
    rarity: 'epic',
    rarityLabel: 'ÉPICA',
    weightMult: 0.42,
    oncePerMatch: true,
    title: 'ELIGE POR OTRO',
    image: '/cards/pick_for_other.svg',
    tag: '🎯 1× partida • Forzar vaso',
    desc: 'Tú eliges un vaso específico de la mesa y obligas al siguiente jugador a levantarlo (máx. 1 vez por partida).'
  }
];

const BAD_CARDS = [
  {
    id: 'double_pick',
    kind: 'bad',
    rarity: 'common',
    rarityLabel: 'COMÚN',
    title: 'DOBLE VASO',
    image: '/cards/double_pick.jpg',
    tag: '💀 Abrir 2 vasos',
    desc: 'Mala suerte... ¡Debes levantar 2 vasos seguidos en este mismo turno!'
  },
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
    id: 'betrayal',
    kind: 'bad',
    rarity: 'common',
    rarityLabel: 'COMÚN',
    title: 'TRAICIÓN',
    image: '/cards/betrayal.svg',
    tag: '💡 Delatan tu araña',
    desc: '¡Te quemaron! Uno de los vasos con TU araña brilla 3s para todos los rivales y además levantas 1 vaso.'
  },
  {
    id: 'rival_picks',
    kind: 'bad',
    rarity: 'rare',
    rarityLabel: 'RARA',
    title: 'EL RIVAL ELIGE',
    image: '/cards/rival_picks.svg',
    tag: '😈 Rival escoge tu vaso',
    desc: 'Un rival escoge qué vaso debes levantar tú (no puede elegir los vasos donde él escondió sus arañas).'
  },
  {
    id: 'blackout',
    kind: 'bad',
    rarity: 'rare',
    rarityLabel: 'RARA',
    title: 'APAGÓN TOTAL',
    image: '/cards/blackout.svg',
    tag: '🕯️ Elegir a oscuras',
    desc: 'Se apaga la lámpara de la mesa durante tu turno; solo verás con una mini linterna al elegir tu vaso.'
  },
  {
    id: 'tornado',
    kind: 'bad',
    rarity: 'rare',
    rarityLabel: 'RARA',
    title: 'TORNADO',
    image: '/cards/tornado.svg',
    tag: '🌪️ Mueve algunos vasos',
    desc: 'Un remolino intercambia algunos vasos de la mesa al azar (no toda la mesa) y luego levantas 1 vaso.'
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
    id: 'full_row',
    kind: 'bad',
    rarity: 'epic',
    rarityLabel: 'ÉPICA',
    title: 'TODA LA FILA',
    image: '/cards/full_row.svg',
    tag: '➡️ Abre 1 fila completa',
    desc: '¡PELIGRO MÁXIMO! Elige una fila y se abrirán TODOS los vasos de esa fila horizontal a la vez.'
  },
  {
    id: 'square_4',
    kind: 'bad',
    rarity: 'epic',
    rarityLabel: 'ÉPICA',
    title: 'CUADRADO 2×2',
    image: '/cards/square_4.svg',
    tag: '🟧 4 vasos en cuadro',
    desc: '¡TRAMPA MORTAL! Elige un sector y se abrirá un bloque cuadrado de 4 vasos (2×2) a la vez.'
  },
  {
    id: 'corner_roulette',
    kind: 'bad',
    rarity: 'epic',
    rarityLabel: 'ÉPICA',
    oncePerMatch: true,
    title: 'RULETA ESQUINAS',
    image: '/cards/corner_roulette.svg',
    tag: '🎲 1× partida • 4 esquinas',
    desc: 'Se levantan automáticamente los 4 vasos de las esquinas de la mesa a la vez (máx. 1 vez por partida).'
  }
];

const ALL_CARDS = [...GOOD_CARDS, ...BAD_CARDS];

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

  if (pattern === 'full_row') {
    const list = [];
    for (let col = 0; col < cols; col++) {
      list.push(r * cols + col);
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

function getCornerIndices(rows, cols) {
  return [0, cols - 1, (rows - 1) * cols, rows * cols - 1];
}

function pickWeightedCard(cards, progress01) {
  if (!cards || cards.length === 0) return null;
  const p = Math.max(0, Math.min(1, progress01));

  const tierWeight = {
    common: 76 - p * 44,
    rare: 18 + p * 18,
    epic: 6 + p * 26
  };

  let total = 0;
  const weights = cards.map((card) => {
    let w = tierWeight[card.rarity] || 20;
    if (card.id === 'skip_turn' || card.id === 'double_pick') {
      w *= 1.45;
    }
    if (typeof card.weightMult === 'number') {
      w *= card.weightMult;
    }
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
      actionPacks: true,
      disabledCards: []
    };

    this.players = new Map();
    this.scareClips = new Map();

    this.cups = [];
    this.turnOrder = [];
    this.currentTurnIndex = 0;
    this.turnDirection = 1; // 1 = normal, -1 = reversed (UNO Reverse!)

    // Special Card State
    this.turnStage = 'pick_cup';
    // turnStages: choose | pack_reveal | pick_cup | pick_pattern | card_peek | card_minesweeper | card_choose_next | card_move_spider | card_pick_for_other | card_rival_picks
    this.pickPattern = null;
    this.actingChooserId = null; // Used when a rival picks for the active player (rival_picks)
    this.blackoutActive = false;
    this.usedOnceCards = new Set();

    this.packGoodChance = 44;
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
      shieldTurns: 0,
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
      shieldTurns: 0,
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
      if ((currentTurnId === socketId || this.actingChooserId === socketId) && !this.resolving) {
        this.advanceTurn(false);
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

    if (typeof newSettings.toggleCardId === 'string') {
      const id = newSettings.toggleCardId;
      const targetCard = ALL_CARDS.find((c) => c.id === id);
      if (targetCard) {
        const disabled = new Set(this.settings.disabledCards || []);
        if (disabled.has(id)) {
          disabled.delete(id);
        } else {
          const sameKind = targetCard.kind === 'good' ? GOOD_CARDS : BAD_CARDS;
          const remainingActive = sameKind.filter((c) => c.id !== id && !disabled.has(c.id));
          if (remainingActive.length >= 1) {
            disabled.add(id);
          }
        }
        this.settings.disabledCards = [...disabled];
      }
    }

    this.broadcastState();
  }

  startGame(socketId) {
    if (socketId !== this.hostId) return { error: 'Solo el host puede iniciar la partida.' };
    if (this.players.size < 2) return { error: 'Se necesitan al menos 2 jugadores (puedes añadir un Bot).' };

    this.round = 1;
    this.winnerId = null;
    this.packGoodChance = 44;
    this.turnDirection = 1;
    this.blackoutActive = false;
    this.actingChooserId = null;
    this.usedOnceCards = new Set();
    this.onlySpidersAnnounced = false;

    for (const p of this.players.values()) {
      p.alive = true;
      p.lives = this.settings.lives;
      p.shield = false;
      p.shieldTurns = 0;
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
    this.blackoutActive = false;
    this.actingChooserId = null;
    for (const [id, p] of this.players.entries()) {
      if (!p.isBot && !p.connected) {
        this.players.delete(id);
      } else {
        p.alive = true;
        p.lives = this.settings.lives;
        p.shield = false;
        p.shieldTurns = 0;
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
    this.blackoutActive = false;
    this.actingChooserId = null;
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
      const idx = (this.currentTurnIndex + i * this.turnDirection + len * 10) % len;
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

  getRelativeAlivePlayer(stepSign = 1) {
    const len = this.turnOrder.length;
    const curId = this.getCurrentTurnPlayerId();
    for (let i = 1; i <= len; i++) {
      const idx = (this.currentTurnIndex + i * stepSign * this.turnDirection + len * 10) % len;
      const pid = this.turnOrder[idx];
      const p = this.players.get(pid);
      if (p && p.alive && pid !== curId) return p;
    }
    return null;
  }

  tickShieldOnTurnEnd(player, justActivatedShield = false) {
    if (!player || !player.alive || !player.shield || justActivatedShield) return;
    player.shieldTurns = Math.max(0, (player.shieldTurns || 1) - 1);
    if (player.shieldTurns <= 0) {
      player.shield = false;
      player.shieldTurns = 0;
      this.io.to(this.code).emit('powerup_used', {
        playerId: player.id,
        playerName: player.name,
        type: 'shield_expired'
      });
    }
  }

  finishByRemainingLives() {
    this.clearTimers();
    const alive = [...this.players.values()].filter((p) => p.alive);
    alive.sort((a, b) => {
      if (b.lives !== a.lives) return b.lives - a.lives;
      return (b.stats?.safePicks || 0) - (a.stats?.safePicks || 0);
    });
    this.phase = 'gameover';
    this.resolving = false;
    this.activePackCard = null;
    this.pendingCardRef = null;
    this.pickPattern = null;
    this.blackoutActive = false;
    this.actingChooserId = null;
    this.winnerId = alive[0]?.id || null;
    this.broadcastState();
  }

  beginTurn() {
    this.clearTimers();
    if (this.phase !== 'playing') return;
    if (this.checkWinCondition()) return;

    const closedCups = this.cups.filter((c) => !c.opened);
    if (closedCups.length === 0) {
      this.finishByRemainingLives();
      return;
    }

    const closedSafe = closedCups.filter((c) => c.spiders.length === 0);
    if (closedSafe.length === 0 && !this.onlySpidersAnnounced) {
      this.onlySpidersAnnounced = true;
      this.io.to(this.code).emit('only_spiders_left');
    }

    const activePlayer = this.players.get(this.getCurrentTurnPlayerId());
    if (!activePlayer || !activePlayer.alive) {
      this.advanceTurn(false);
      return;
    }

    this.resolving = false;
    this.picksRemaining = 1;
    this.pickPattern = null;
    this.blackoutActive = false;
    this.actingChooserId = null;
    this.activePackCard = null;
    this.pendingCardRef = null;

    if (this.settings.actionPacks) {
      this.turnStage = 'choose';
      const chooseDurationMs = 18000;
      this.phaseEndsAt = Date.now() + chooseDurationMs;
      this.broadcastState();

      if (activePlayer.isBot) {
        const delay = 1100 + Math.random() * 1100;
        const t = setTimeout(() => {
          if (this.phase !== 'playing' || this.turnStage !== 'choose') return;
          const packBias = closedSafe.length === 0 ? 0.72 : this.packGoodChance >= 54 ? 0.52 : 0.42;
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

    const { rows, cols } = getGridDimensions(this.settings.gridSize);
    const progress = this.getMatchProgress();
    const closedCups = this.cups.filter((c) => !c.opened);
    const ownClosedSpiderCups = closedCups.filter((c) => c.spiders.includes(player.id));
    const closedCorners = getCornerIndices(rows, cols).filter((i) => this.cups[i] && !this.cups[i].opened);
    const aliveRivals = [...this.players.values()].filter((p) => p.alive && p.id !== player.id);
    const disabled = new Set(this.settings.disabledCards || []);

    const roll = Math.random() * 100;
    const isGood = roll < this.packGoodChance;

    let card;
    if (isGood) {
      const validGoods = GOOD_CARDS.filter((c) => {
        if (disabled.has(c.id)) return false;
        if (c.oncePerMatch && this.usedOnceCards.has(c.id)) return false;
        if (c.id === 'peek' && closedCups.length === 0) return false;
        if (c.id === 'minesweeper' && closedCups.length === 0) return false;
        if (c.id === 'choose_next' && aliveRivals.length < 1) return false;
        if (c.id === 'move_spider' && (ownClosedSpiderCups.length === 0 || closedCups.length < 2)) return false;
        if (c.id === 'pick_for_other' && (closedCups.length === 0 || aliveRivals.length < 1)) return false;
        return true;
      });
      const fallbackGoods = GOOD_CARDS.filter((c) => !disabled.has(c.id) && !(c.oncePerMatch && this.usedOnceCards.has(c.id)));
      card = pickWeightedCard(validGoods.length > 0 ? validGoods : fallbackGoods, progress) || GOOD_CARDS[0];
      this.packGoodChance = Math.max(26, this.packGoodChance - 5);
    } else {
      const validBads = BAD_CARDS.filter((c) => {
        if (disabled.has(c.id)) return false;
        if (c.oncePerMatch && this.usedOnceCards.has(c.id)) return false;
        if (c.id === 'double_pick' && closedCups.length < 2) return false;
        if (c.id === 'flip_3' && closedCups.length < 3) return false;
        if (c.id === 'full_row' && closedCups.length < 3) return false;
        if (c.id === 'square_4' && closedCups.length < 4) return false;
        if (c.id === 'tornado' && closedCups.length < 4) return false;
        if (c.id === 'betrayal' && ownClosedSpiderCups.length === 0) return false;
        if (c.id === 'rival_picks' && (closedCups.length < 2 || aliveRivals.length < 1)) return false;
        if (c.id === 'corner_roulette' && closedCorners.length < 2) return false;
        return true;
      });
      const fallbackBads = BAD_CARDS.filter((c) => !disabled.has(c.id) && !(c.oncePerMatch && this.usedOnceCards.has(c.id)));
      card = pickWeightedCard(validBads.length > 0 ? validBads : fallbackBads, progress) || BAD_CARDS[0];
      this.packGoodChance = Math.min(68, this.packGoodChance + 4);
    }

    if (card.oncePerMatch) {
      this.usedOnceCards.add(card.id);
    }

    // Human players control when to continue by clicking OK (generous 28s AFK safety fallback).
    // Bots pause 3.8s so everyone can read the bot's card clearly before it resolves!
    const revealDurationMs = player.isBot ? 3800 : 28000;
    this.cardRevealEndsAt = Date.now() + revealDurationMs;

    this.activePackCard = {
      ...card,
      playerId: player.id,
      playerName: player.name,
      playerColor: player.color,
      endsAt: this.cardRevealEndsAt,
      waitForOk: !player.isBot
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

    // --- GOOD CARDS (each sets turnStage='resolving_action' briefly so everyone clearly sees the action on the 3D table before next player's modal!) ---
    if (card.id === 'skip_turn') {
      this.resolving = true;
      this.turnStage = 'resolving_action';
      this.io.to(this.code).emit('powerup_used', { playerId: player.id, playerName: player.name, type: 'skip' });
      this.broadcastState();
      this.phaseTimer = setTimeout(() => this.advanceTurn(false), 2000);
      return;
    }

    if (card.id === 'reverse') {
      this.resolving = true;
      this.turnStage = 'resolving_action';
      this.turnDirection *= -1;
      this.io.to(this.code).emit('powerup_used', {
        playerId: player.id,
        playerName: player.name,
        type: 'reverse',
        direction: this.turnDirection
      });
      this.broadcastState();
      this.phaseTimer = setTimeout(() => this.advanceTurn(false), 2200);
      return;
    }

    if (card.id === 'shield') {
      this.resolving = true;
      this.turnStage = 'resolving_action';
      player.shield = true;
      player.shieldTurns = 2;
      this.io.to(this.code).emit('powerup_used', { playerId: player.id, playerName: player.name, type: 'shield' });
      this.broadcastState();
      this.phaseTimer = setTimeout(() => this.advanceTurn(true), 2200);
      return;
    }

    if (card.id === 'heal') {
      this.resolving = true;
      this.turnStage = 'resolving_action';
      let grantedShield = false;
      if (player.lives < this.settings.lives) {
        player.lives += 1;
      } else {
        player.shield = true;
        player.shieldTurns = 2;
        grantedShield = true;
      }
      this.io.to(this.code).emit('powerup_used', { playerId: player.id, playerName: player.name, type: 'heal' });
      this.broadcastState();
      this.phaseTimer = setTimeout(() => this.advanceTurn(grantedShield), 2200);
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
        this.phaseTimer = setTimeout(() => this.advanceTurn(false), 16000);
      }
      return;
    }

    if (card.id === 'minesweeper') {
      this.turnStage = 'card_minesweeper';
      this.phaseEndsAt = Date.now() + 16000;
      this.broadcastState();
      if (player.isBot) {
        const closed = this.cups.filter((c) => !c.opened);
        const pick = closed[Math.floor(Math.random() * closed.length)];
        const t = setTimeout(() => this.handleCardTarget(player.id, { cupIndex: pick.index }), 1100);
        this.botTimers.push(t);
      } else {
        this.phaseTimer = setTimeout(() => this.advanceTurn(false), 16000);
      }
      return;
    }

    if (card.id === 'choose_next') {
      const rivals = [...this.players.values()].filter((p) => p.alive && p.id !== player.id);
      if (rivals.length <= 1) {
        this.advanceTurn(false);
        return;
      }
      this.turnStage = 'card_choose_next';
      this.phaseEndsAt = Date.now() + 15000;
      this.broadcastState();
      if (player.isBot) {
        const chosen = rivals[Math.floor(Math.random() * rivals.length)];
        const t = setTimeout(() => this.chooseNextPlayer(player.id, chosen.id), 1200);
        this.botTimers.push(t);
      } else {
        this.phaseTimer = setTimeout(() => {
          const rand = rivals[Math.floor(Math.random() * rivals.length)];
          this.chooseNextPlayer(player.id, rand.id);
        }, 15000);
      }
      return;
    }

    if (card.id === 'move_spider') {
      const ownCups = this.cups.filter((c) => !c.opened && c.spiders.includes(player.id));
      const destCups = this.cups.filter((c) => !c.opened && !c.spiders.includes(player.id));
      if (ownCups.length === 0 || destCups.length === 0) {
        this.advanceTurn(false);
        return;
      }
      this.turnStage = 'card_move_spider';
      this.phaseEndsAt = Date.now() + 18000;
      this.broadcastState();
      if (player.isBot) {
        const fromCup = ownCups[Math.floor(Math.random() * ownCups.length)];
        const toCup = destCups[Math.floor(Math.random() * destCups.length)];
        const t = setTimeout(
          () => this.handleCardTarget(player.id, { cupIndex: fromCup.index, cupIndexB: toCup.index }),
          1200
        );
        this.botTimers.push(t);
      } else {
        this.phaseTimer = setTimeout(() => this.advanceTurn(false), 18000);
      }
      return;
    }

    if (card.id === 'pick_for_other') {
      this.turnStage = 'card_pick_for_other';
      this.phaseEndsAt = Date.now() + 18000;
      this.broadcastState();
      if (player.isBot) {
        const closed = this.cups.filter((c) => !c.opened);
        const ownSpiders = closed.filter((c) => c.spiders.includes(player.id));
        const target = ownSpiders.length > 0 ? ownSpiders[0] : closed[Math.floor(Math.random() * closed.length)];
        const t = setTimeout(() => this.handleCardTarget(player.id, { cupIndex: target.index }), 1200);
        this.botTimers.push(t);
      } else {
        this.phaseTimer = setTimeout(() => {
          const closed = this.cups.filter((c) => !c.opened);
          if (closed.length > 0) this.handleCardTarget(player.id, { cupIndex: closed[0].index });
          else this.advanceTurn(false);
        }, 18000);
      }
      return;
    }

    // --- BAD CARDS ---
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

    if (card.id === 'full_row' || card.id === 'square_4') {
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
        this.advanceTurn(false);
      }
      return;
    }

    if (card.id === 'betrayal') {
      this.resolving = true;
      this.turnStage = 'resolving_action';
      const ownCups = this.cups.filter((c) => !c.opened && c.spiders.includes(player.id));
      if (ownCups.length > 0) {
        const exposed = ownCups[Math.floor(Math.random() * ownCups.length)];
        this.io.to(this.code).emit('betrayal_reveal', {
          cupIndex: exposed.index,
          playerId: player.id,
          playerName: player.name,
          color: player.color
        });
      }
      this.broadcastState();
      // Full 3.2s pause so EVERYONE sees the glowing betrayed spider cup before player picks!
      this.phaseTimer = setTimeout(() => this.enterPickCupStage(player, 22000), 3200);
      return;
    }

    if (card.id === 'blackout') {
      this.blackoutActive = true;
      this.io.to(this.code).emit('powerup_used', { playerId: player.id, playerName: player.name, type: 'blackout' });
      this.enterPickCupStage(player, 24000);
      return;
    }

    if (card.id === 'tornado') {
      this.resolving = true;
      this.turnStage = 'resolving_action';
      const closed = this.cups.filter((c) => !c.opened).sort(() => Math.random() - 0.5);
      // Move ONLY 2 or 3 pairs (4-6 cups), NOT the whole table!
      const pairCount = Math.min(closed.length >= 6 ? 3 : 2, Math.floor(closed.length / 2));
      const pairs = [];
      for (let i = 0; i < pairCount; i++) {
        const a = closed[i * 2];
        const b = closed[i * 2 + 1];
        this.swapTwoCupsInternal(a.index, b.index);
        pairs.push([a.index, b.index]);
      }
      this.io.to(this.code).emit('tornado_swaps', {
        playerId: player.id,
        playerName: player.name,
        pairs
      });
      this.broadcastState();
      // Clear 2.2s pause so everyone watches the swirling cups finish swapping!
      this.phaseTimer = setTimeout(() => this.enterPickCupStage(player, 22000), 2200);
      return;
    }

    if (card.id === 'rival_picks') {
      const chooser = this.getRelativeAlivePlayer(-1);
      if (!chooser) {
        this.enterPickCupStage(player, 22000);
        return;
      }
      this.turnStage = 'card_rival_picks';
      this.actingChooserId = chooser.id;
      this.phaseEndsAt = Date.now() + 18000;
      this.broadcastState();

      if (chooser.isBot) {
        const closed = this.cups.filter((c) => !c.opened);
        // STRICT FAIRNESS: Bot rival CANNOT pick cups containing its OWN spiders!
        const allowed = closed.filter((c) => !c.spiders.includes(chooser.id));
        const pool = allowed.length > 0 ? allowed : closed;
        const pick = pool[Math.floor(Math.random() * pool.length)];
        const tHover = setTimeout(() => {
          if (this.phase === 'playing' && this.turnStage === 'card_rival_picks') {
            this.io.to(this.code).emit('player_hover', { playerId: chooser.id, cupIndex: pick.index });
          }
        }, 900);
        const tPick = setTimeout(() => {
          if (this.phase === 'playing' && this.turnStage === 'card_rival_picks') {
            this.handleCardTarget(chooser.id, { cupIndex: pick.index });
          }
        }, 1900);
        this.botTimers.push(tHover, tPick);
      } else {
        this.phaseTimer = setTimeout(() => {
          const closed = this.cups.filter((c) => !c.opened);
          const allowed = closed.filter((c) => !c.spiders.includes(chooser.id));
          const pool = allowed.length > 0 ? allowed : closed;
          if (pool.length > 0) {
            this.handleCardTarget(chooser.id, { cupIndex: pool[Math.floor(Math.random() * pool.length)].index });
          } else {
            this.advanceTurn(false);
          }
        }, 18000);
      }
      return;
    }

    if (card.id === 'corner_roulette') {
      const { rows, cols } = getGridDimensions(this.settings.gridSize);
      const targets = getCornerIndices(rows, cols)
        .map((i) => this.cups[i])
        .filter((c) => c && !c.opened);
      if (targets.length === 0) {
        this.advanceTurn(false);
        return;
      }
      this.resolving = true;
      this.io.to(this.code).emit('cups_lifting_multi', {
        playerId: player.id,
        cupIndices: targets.map((c) => c.index)
      });
      this.phaseTimer = setTimeout(() => {
        this.resolvePatternReveal(player, targets);
      }, 900);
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
      p.spidersPlaced = p.spidersPlaced.map((idx) => {
        if (idx === idxA) return idxB;
        if (idx === idxB) return idxA;
        return idx;
      });
    }
  }

  chooseNextPlayer(socketId, targetPlayerId) {
    if (this.phase !== 'playing' || this.resolving || this.turnStage !== 'card_choose_next') return;
    if (socketId !== this.getCurrentTurnPlayerId()) return;
    const target = this.players.get(targetPlayerId);
    if (!target || !target.alive || targetPlayerId === socketId) return;

    this.clearTimers();
    this.resolving = true;
    this.turnStage = 'resolving_action';
    const finishingPlayer = this.players.get(socketId);
    this.tickShieldOnTurnEnd(finishingPlayer, false);

    this.io.to(this.code).emit('powerup_used', {
      playerId: socketId,
      playerName: finishingPlayer?.name || '',
      targetName: target.name,
      type: 'choose_next'
    });
    this.broadcastState();

    const targetIdx = this.turnOrder.indexOf(targetPlayerId);
    this.phaseTimer = setTimeout(() => {
      if (targetIdx !== -1) {
        this.currentTurnIndex = targetIdx;
        this.beginTurn();
      } else {
        this.advanceTurn(false);
      }
    }, 1900);
  }

  enterPatternPickStage(player, pattern, durationMs = 22000) {
    this.clearTimers();
    const closed = this.cups.filter((c) => !c.opened);
    if (closed.length === 0) {
      this.advanceTurn(false);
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
      this.phaseTimer = setTimeout(() => this.advanceTurn(false), 1200);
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
        player.shieldTurns = 0;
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
        this.advanceTurn(false);
      }
    }, blockedByShield ? 2100 : 3200);
  }

  handleCardTarget(socketId, { cupIndex, cupIndexB }) {
    if (this.phase !== 'playing' || this.resolving) return;

    // Special case: RIVAL_PICKS is triggered by actingChooserId (the rival), NOT currentTurnPlayerId!
    if (this.turnStage === 'card_rival_picks') {
      if (socketId !== this.actingChooserId) return;
      const cup = this.cups[cupIndex];
      if (!cup || cup.opened) return;

      const chooser = this.players.get(socketId);
      const victim = this.players.get(this.getCurrentTurnPlayerId());
      if (!chooser || !victim) return;

      // STRICT FAIRNESS: Reject if chooser put their own spider here (unless no other closed cups exist)
      const closed = this.cups.filter((c) => !c.opened);
      const hasNonOwnOption = closed.some((c) => !c.spiders.includes(chooser.id));
      if (hasNonOwnOption && cup.spiders.includes(chooser.id)) {
        if (!chooser.isBot) {
          this.io.to(socketId).emit('action_rejected', {
            message: '🚫 No puedes elegir un vaso donde TÚ escondiste tu propia araña.'
          });
        }
        return;
      }

      this.clearTimers();
      this.resolving = true;
      this.actingChooserId = null;

      this.io.to(this.code).emit('powerup_used', {
        playerId: chooser.id,
        playerName: chooser.name,
        targetName: victim.name,
        type: 'rival_picked_cup'
      });

      this.io.to(this.code).emit('cup_lifting', { playerId: victim.id, cupIndex });
      this.phaseTimer = setTimeout(() => {
        this.resolveCupReveal(victim, cup);
      }, 800);
      return;
    }

    if (socketId !== this.getCurrentTurnPlayerId()) return;
    const player = this.players.get(socketId);
    if (!player || !player.alive) return;

    if (this.turnStage === 'card_peek') {
      const cup = this.cups[cupIndex];
      if (!cup || cup.opened) return;
      this.clearTimers();
      this.resolving = true;
      this.turnStage = 'resolving_action';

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
      this.phaseTimer = setTimeout(() => this.advanceTurn(false), 2300);
      return;
    }

    if (this.turnStage === 'card_minesweeper') {
      const cup = this.cups[cupIndex];
      if (!cup || cup.opened) return;
      this.clearTimers();
      this.resolving = true;
      this.turnStage = 'resolving_action';

      const { cols } = getGridDimensions(this.settings.gridSize);
      const row = Math.floor(cupIndex / cols);
      let count = 0;
      for (let col = 0; col < cols; col++) {
        const c = this.cups[row * cols + col];
        if (c && !c.opened && c.spiders.length > 0) count += c.spiders.length;
      }

      if (!player.isBot) {
        this.io.to(socketId).emit('minesweeper_result', { row: row + 1, count });
      }
      this.io.to(this.code).emit('powerup_used', {
        playerId: socketId,
        playerName: player.name,
        type: 'minesweeper'
      });
      this.broadcastState();
      this.phaseTimer = setTimeout(() => this.advanceTurn(false), 2600);
      return;
    }

    if (this.turnStage === 'card_move_spider') {
      const fromCup = this.cups[cupIndex];
      const toCup = this.cups[cupIndexB];
      if (!fromCup || !toCup || fromCup.opened || toCup.opened || cupIndex === cupIndexB) return;
      if (!fromCup.spiders.includes(player.id)) return;

      this.clearTimers();
      this.resolving = true;
      this.turnStage = 'resolving_action';

      const idx = fromCup.spiders.indexOf(player.id);
      if (idx !== -1) fromCup.spiders.splice(idx, 1);
      toCup.spiders.push(player.id);

      const pIdx = player.spidersPlaced.indexOf(cupIndex);
      if (pIdx !== -1) player.spidersPlaced[pIdx] = cupIndexB;

      this.io.to(this.code).emit('powerup_used', {
        playerId: player.id,
        playerName: player.name,
        type: 'move_spider'
      });
      this.broadcastState();
      this.phaseTimer = setTimeout(() => this.advanceTurn(false), 2200);
      return;
    }

    if (this.turnStage === 'card_pick_for_other') {
      const cup = this.cups[cupIndex];
      if (!cup || cup.opened) return;
      const victim = this.getRelativeAlivePlayer(1);
      if (!victim) {
        this.advanceTurn(false);
        return;
      }

      this.clearTimers();
      this.resolving = true;

      this.io.to(this.code).emit('powerup_used', {
        playerId: player.id,
        playerName: player.name,
        targetName: victim.name,
        type: 'pick_for_other'
      });

      this.io.to(this.code).emit('cup_lifting', { playerId: victim.id, cupIndex });
      this.phaseTimer = setTimeout(() => {
        // Victim suffers the result of the forced cup!
        this.resolveCupReveal(victim, cup);
      }, 850);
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
      this.advanceTurn(false);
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
    const isChooser = this.turnStage === 'card_rival_picks' && socketId === this.actingChooserId;
    if (socketId !== this.getCurrentTurnPlayerId() && !isChooser) return;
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
    this.blackoutActive = false;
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
        if (this.picksRemaining > 0 && remainingClosed > 0 && player.id === this.getCurrentTurnPlayerId()) {
          this.enterPickCupStage(player, 20000);
        } else {
          this.advanceTurn(false);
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
      player.shieldTurns = 0;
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
        if (
          player.alive &&
          this.picksRemaining > 0 &&
          remainingClosed > 0 &&
          player.id === this.getCurrentTurnPlayerId()
        ) {
          this.enterPickCupStage(player, 20000);
        } else {
          this.advanceTurn(false);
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

  advanceTurn(justActivatedShield = false) {
    const finishingPlayer = this.players.get(this.getCurrentTurnPlayerId());
    this.tickShieldOnTurnEnd(finishingPlayer, justActivatedShield);
    this.blackoutActive = false;
    this.actingChooserId = null;

    if (this.checkWinCondition()) return;
    const len = this.turnOrder.length;
    for (let i = 1; i <= len; i++) {
      const nextIdx = (this.currentTurnIndex + i * this.turnDirection + len * 10) % len;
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
      this.blackoutActive = false;
      this.actingChooserId = null;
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
        shieldTurns: p.shieldTurns || 0,
        hasScareAudio: p.hasScareAudio,
        scarePreset: p.scarePreset,
        scarePitch: p.scarePitch,
        readyHiding: p.readyHiding,
        spidersRemainingToHide: Math.max(0, this.settings.spidersPerPlayer - p.spidersPlaced.length),
        stats: p.stats,
        connected: p.connected
      }));

      const isMovingOwnSpider =
        this.phase === 'playing' &&
        this.turnStage === 'card_move_spider' &&
        viewerId === activeTurnId;

      const showOwnSpiders =
        this.phase === 'hiding' ||
        isMovingOwnSpider ||
        (this.phase === 'playing' && !this.settings.memoryMode);

      const isRivalChooser =
        this.phase === 'playing' &&
        this.turnStage === 'card_rival_picks' &&
        viewerId === this.actingChooserId;

      const sanitizedCups = this.cups.map((c) => ({
        index: c.index,
        opened: c.opened,
        openedBy: c.openedBy,
        hadSpider: c.opened ? c.spiders.length > 0 : undefined,
        isOwnSpider: showOwnSpiders && !c.opened && viewer.spidersPlaced.includes(c.index),
        blockedForChooser: isRivalChooser && !c.opened && c.spiders.includes(viewerId),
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
        turnDirection: this.turnDirection,
        currentTurnPlayerId: activeTurnId,
        actingChooserId: this.actingChooserId,
        turnStage: this.turnStage,
        pickPattern: this.pickPattern,
        blackoutActive: this.blackoutActive && viewerId === activeTurnId,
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
  ACCESSORIES,
  ALL_CARDS
};
