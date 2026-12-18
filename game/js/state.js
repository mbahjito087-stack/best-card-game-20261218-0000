// Duel engine: run state, card effects, resonance chains and the opponents' readable AI.
// Rendering lives in render.js; this file only decides what happens.

import { CARD_BY_ID, OPPONENTS, RELICS, buildStartingDeck } from './cards.js';

// Small seeded generator so screenshot states and replays can be made deterministic.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function shuffle(list, rng) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function newRun(seed = Date.now() % 100000) {
  const rng = makeRng(seed);
  const state = {
    rng,
    screen: 'title',
    helpOpen: false,
    duelIndex: 0,
    round: 1,
    busy: false,
    hero: { hp: 42, maxHp: 42, shield: 0, burn: 0, chill: 0 },
    foe: { hp: 32, maxHp: 32, shield: 0, burn: 0, chill: 0, power: 0 },
    energy: 3,
    baseEnergy: 3,
    deck: shuffle(buildStartingDeck(), rng),
    hand: [],
    discard: [],
    chainSuit: null,
    chainCount: 0,
    intent: null,
    lastIntentKind: null,
    charged: false,
    relics: [],
    phoenixUsed: false,
    draftChoices: [],
    log: 'The lanterns are lit. Your move, spark.',
    taunt: OPPONENTS[0].taunts[0],
    lastPlayed: null,
    selected: -1,
    stats: { damage: 0, combos: 0, cards: 0, turns: 0, duelsWon: 0 },
  };
  startDuel(state, 0, { fresh: true });
  return state;
}

export function opponentOf(state) {
  return OPPONENTS[state.duelIndex];
}

export function startDuel(state, index, { fresh = false } = {}) {
  const foe = OPPONENTS[index];
  state.duelIndex = index;
  state.round = 1;
  state.foe = { hp: foe.hp, maxHp: foe.hp, shield: 0, burn: 0, chill: 0, power: 0 };
  state.hero.shield = 0;
  state.hero.burn = 0;
  state.hero.chill = 0;
  state.charged = false;
  state.lastIntentKind = null;
  if (fresh) {
    state.hero.hp = state.hero.maxHp;
    state.deck = shuffle(buildStartingDeck(), state.rng);
    state.discard = [];
  } else {
    // Between duels the whole deck comes home and is reshuffled.
    state.deck = shuffle([...state.deck, ...state.hand, ...state.discard], state.rng);
    state.discard = [];
  }
  state.hand = [];
  state.taunt = foe.taunts[Math.floor(state.rng() * foe.taunts.length)];
  state.log = `${foe.name} steps into the lantern light.`;
  chooseIntent(state);
  beginPlayerTurn(state, { opening: true });
}

export function drawCards(state, count) {
  for (let i = 0; i < count; i += 1) {
    if (state.deck.length === 0) {
      if (state.discard.length === 0) return;
      state.deck = shuffle(state.discard, state.rng);
      state.discard = [];
    }
    if (state.hand.length < 7) state.hand.push(state.deck.pop());
  }
}

export function beginPlayerTurn(state, { opening = false } = {}) {
  const events = [];
  state.chainSuit = null;
  state.chainCount = 0;
  state.selected = -1;
  state.hero.shield = 0;
  if (!opening && state.hero.burn > 0) {
    const dealt = hurtHero(state, state.hero.burn, events, { piercing: true });
    events.push({ type: 'burn-hero', amount: dealt });
    state.hero.burn = Math.max(0, state.hero.burn - 1);
  }
  const bonusDraw = state.relics.includes('wide-pockets') ? 1 : 0;
  state.energy = Math.max(1, state.baseEnergy - state.hero.chill);
  state.hero.chill = 0;
  drawCards(state, 5 + bonusDraw - state.hand.length > 0 ? 5 + bonusDraw - state.hand.length : 0);
  if (opening) drawCards(state, Math.max(0, 5 + bonusDraw - state.hand.length));
  state.stats.turns += opening ? 0 : 1;
  return events;
}

// Resonance: chaining one suit makes each next card of that suit stronger.
export function resonanceBonus(state, card) {
  if (state.chainSuit !== card.suit || state.chainCount === 0) return 0;
  const step = state.relics.includes('resonant-bell') ? 4 : 2;
  return step * state.chainCount;
}

function hurtFoe(state, raw, events) {
  const blocked = Math.min(state.foe.shield, raw);
  state.foe.shield -= blocked;
  const dealt = raw - blocked;
  state.foe.hp = Math.max(0, state.foe.hp - dealt);
  state.stats.damage += dealt;
  events.push({ type: 'damage-foe', amount: dealt, blocked });
  return dealt;
}

function hurtHero(state, raw, events, { piercing = false } = {}) {
  const blocked = piercing ? 0 : Math.min(state.hero.shield, raw);
  state.hero.shield -= blocked;
  const dealt = raw - blocked;
  state.hero.hp = Math.max(0, state.hero.hp - dealt);
  events.push({ type: 'damage-hero', amount: dealt, blocked });
  if (state.hero.hp === 0 && state.relics.includes('phoenix-ash') && !state.phoenixUsed) {
    state.phoenixUsed = true;
    state.hero.hp = 14;
    events.push({ type: 'phoenix' });
    state.log = 'Phoenix Ash flares — you rise at 14 HP!';
  }
  return dealt;
}

function healHero(state, amount, events) {
  const healed = Math.min(state.hero.maxHp - state.hero.hp, amount);
  state.hero.hp += healed;
  if (healed > 0) events.push({ type: 'heal-hero', amount: healed });
  return healed;
}

function gainShield(state, who, amount, events) {
  state[who].shield += amount;
  events.push({ type: `shield-${who}`, amount });
}

// Plays hand[index] if affordable; returns the events the renderer should celebrate.
export function playCard(state, index) {
  const cardId = state.hand[index];
  const card = CARD_BY_ID[cardId];
  if (!card || state.energy < card.cost || state.screen !== 'play') return null;
  const events = [];
  state.hand.splice(index, 1);
  state.discard.push(cardId);
  state.energy -= card.cost;
  state.lastPlayed = cardId;
  state.selected = -1;
  state.stats.cards += 1;

  const bonus = resonanceBonus(state, card);
  if (bonus > 0) {
    state.stats.combos += 1;
    events.push({ type: 'resonance', amount: bonus, suit: card.suit, chain: state.chainCount + 1 });
  }
  if (state.chainSuit === card.suit) state.chainCount += 1;
  else { state.chainSuit = card.suit; state.chainCount = 1; }

  const edge = state.relics.includes('gilded-edge') ? 2 : 0;
  const hit = (base) => hurtFoe(state, base + bonus + edge, events);
  const guard = (base) => gainShield(state, 'hero', base + bonus, events);
  const mend = (base) => healHero(state, base + bonus, events);

  switch (card.id) {
    case 'cinder-jab': hit(6); break;
    case 'lantern-flare': hit(9); state.foe.burn += 2; events.push({ type: 'burn-apply', amount: 2 }); break;
    case 'pyre-rite': hit(15); hurtHero(state, 2, events, { piercing: true }); break;
    case 'ember-ward': guard(7); hit(2); break;
    case 'wildfire': hit(5); if (state.foe.hp > 0) hurtFoe(state, 5 + edge, events); break;
    case 'tidewall': guard(8); break;
    case 'undertow': hit(7); state.foe.chill += 1; events.push({ type: 'chill-apply', amount: 1 }); break;
    case 'deep-current': drawCards(state, 2); guard(4); events.push({ type: 'draw', amount: 2 }); break;
    case 'moonlit-surge': guard(16); drawCards(state, 1); events.push({ type: 'draw', amount: 1 }); break;
    case 'frost-lantern': state.foe.chill += 2; gainShield(state, 'hero', 6 + bonus, events);
      events.push({ type: 'chill-apply', amount: 2 }); break;
    case 'briar-spear': hit(5); mend(3); break;
    case 'rootguard': guard(10); mend(2); break;
    case 'bloom-pact': mend(9); break;
    case 'thorn-crown': hit(11); mend(5); break;
    case 'seed-bomb': hit(3); drawCards(state, 1); events.push({ type: 'draw', amount: 1 }); break;
    case 'starfall': hit(13); state.energy += 1; events.push({ type: 'energy', amount: 1 }); break;
    case 'wish-spark': state.energy += 1; drawCards(state, 1); events.push({ type: 'energy', amount: 1 }); break;
    case 'constellation': drawCards(state, 3); events.push({ type: 'draw', amount: 3 }); break;
    case 'nova-veil': guard(9); hit(4); break;
    case 'eclipse-edge': hit(8 + (state.foe.burn > 0 || state.foe.chill > 0 ? 6 : 0)); break;
    default: hit(card.power);
  }
  state.log = `${card.name}${bonus > 0 ? ` — resonance +${bonus}!` : ''}`;
  if (state.foe.hp <= 0) events.push({ type: 'foe-down' });
  if (state.hero.hp <= 0) events.push({ type: 'hero-down' });
  return events;
}

// The opponent's next move, chosen openly so the player can counter it.
export function chooseIntent(state) {
  const foe = opponentOf(state);
  const hpFrac = state.foe.hp / state.foe.maxHp;
  const roll = state.rng();
  let intent;
  if (state.charged) {
    intent = { kind: 'attack', amount: 18 + state.foe.power, label: `Unleash ${18 + state.foe.power}`,
      note: 'The charged blow falls. Guard now!' };
    state.charged = false;
  } else if (state.duelIndex === 0) {
    if (hpFrac < 0.4 && roll < 0.45) intent = { kind: 'guard', amount: 9, label: 'Guard 9', note: 'Mira shelters her flame.' };
    else if (roll < 0.22 && state.lastIntentKind !== 'hex') intent = { kind: 'hex', amount: 2, label: 'Kindle: 2 Burn', note: 'Burn ticks at your turn start.' };
    else intent = { kind: 'attack', amount: 7 + Math.floor(state.rng() * 4) + state.foe.power, label: '', note: 'A steady lantern strike.' };
  } else if (state.duelIndex === 1) {
    if (hpFrac < 0.35 && roll < 0.4) intent = { kind: 'guard', amount: 12, label: 'Guard 12', note: 'Brine braces behind the swell.' };
    else if (roll < 0.34 && state.lastIntentKind !== 'chill') intent = { kind: 'chill', amount: 1, label: 'Rime: −1 Light', note: 'You will start next turn with less Light.' };
    else intent = { kind: 'attack', amount: 9 + Math.floor(state.rng() * 4) + state.foe.power, label: '', note: 'A wave with a grudge.' };
  } else if (roll < 0.3 && state.lastIntentKind !== 'charge' && state.round > 1) {
    intent = { kind: 'charge', amount: 0, label: 'Charging…', note: 'Next turn: an 18-damage Unleash. Burn or guard!' };
  } else if (hpFrac < 0.45 && roll < 0.55) {
    intent = { kind: 'drain', amount: 8, label: 'Drain 8', note: 'He drinks your light and heals 6.' };
  } else {
    intent = { kind: 'attack', amount: 10 + Math.floor(state.rng() * 4) + state.foe.power, label: '', note: 'The dark reaches for you.' };
  }
  if (intent.kind === 'attack' && !intent.label) intent.label = `Strike ${intent.amount}`;
  state.intent = intent;
  return intent;
}

// Resolves the telegraphed intent at the end of the player's turn.
export function resolveIntent(state) {
  const events = [];
  const intent = state.intent;
  state.foe.shield = 0;
  if (state.foe.burn > 0) {
    const dealt = state.foe.burn;
    state.foe.hp = Math.max(0, state.foe.hp - dealt);
    state.stats.damage += dealt;
    events.push({ type: 'burn-foe', amount: dealt });
    state.foe.burn = Math.max(0, state.foe.burn - 1);
    if (state.foe.hp <= 0) { events.push({ type: 'foe-down' }); return events; }
  }
  const chillCut = intent.kind === 'attack' || intent.kind === 'drain' ? state.foe.chill * 2 : 0;
  switch (intent.kind) {
    case 'attack': {
      const amount = Math.max(1, intent.amount - chillCut);
      hurtHero(state, amount, events);
      state.log = `${opponentOf(state).name} strikes for ${amount}${chillCut ? ` (chilled −${chillCut})` : ''}.`;
      break;
    }
    case 'guard':
      gainShield(state, 'foe', intent.amount, events);
      state.log = `${opponentOf(state).name} guards ${intent.amount}.`;
      break;
    case 'hex':
      state.hero.burn += intent.amount;
      events.push({ type: 'burn-hero-apply', amount: intent.amount });
      state.log = `Kindled! You will burn for ${intent.amount}.`;
      break;
    case 'chill':
      state.hero.chill += intent.amount;
      events.push({ type: 'chill-hero', amount: intent.amount });
      state.log = 'Rime crusts your lantern: −1 Light next turn.';
      break;
    case 'charge':
      state.charged = true;
      state.foe.power += 0;
      events.push({ type: 'charge' });
      state.log = 'The Hollow King is charging. Guard next turn!';
      break;
    case 'drain': {
      const amount = Math.max(1, intent.amount - chillCut);
      hurtHero(state, amount, events);
      state.foe.hp = Math.min(state.foe.maxHp, state.foe.hp + 6);
      events.push({ type: 'heal-foe', amount: 6 });
      state.log = `Drained for ${amount}; the King heals 6.`;
      break;
    }
    default: break;
  }
  state.foe.chill = Math.max(0, state.foe.chill - 1);
  state.lastIntentKind = intent.kind;
  // Desperate duelists hit harder: enrage under a third of their health, once.
  if (state.foe.hp > 0 && state.foe.hp / state.foe.maxHp < 0.33 && state.foe.power === 0) {
    state.foe.power = 2;
    events.push({ type: 'enrage' });
    state.taunt = opponentOf(state).hurt;
    state.log += ' Enraged: +2 to every strike!';
  }
  if (state.hero.hp <= 0) events.push({ type: 'hero-down' });
  state.round += 1;
  chooseIntent(state);
  return events;
}

export function offerDraft(state) {
  const available = RELICS.filter((relic) => !state.relics.includes(relic.id));
  state.draftChoices = shuffle(available, state.rng).slice(0, 3).map((relic) => relic.id);
  return state.draftChoices;
}

export function takeRelic(state, relicId) {
  state.relics.push(relicId);
  if (relicId === 'bright-wick') state.baseEnergy += 1;
  if (relicId === 'iron-roots') {
    state.hero.maxHp += 12;
    state.hero.hp = Math.min(state.hero.maxHp, state.hero.hp + 12);
  }
}

export function finalGrade(state) {
  const score = state.stats.damage + state.stats.combos * 8 + state.hero.hp * 2
    + state.stats.duelsWon * 60 - state.stats.turns * 2;
  if (state.screen === 'win' && score >= 330) return 'S';
  if (score >= 260) return 'A';
  if (score >= 190) return 'B';
  if (score >= 120) return 'C';
  return 'D';
}
