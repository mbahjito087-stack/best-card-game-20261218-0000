// Card catalogue for Aetherfall. Four suits, each with its own colour, shape and job:
// Ember burns, Tide shields and draws, Thorn heals and bites back, Star bends the rules.

export const SUITS = {
  ember: { label: 'Ember', mark: '◆', colour: '#f97316' },
  tide: { label: 'Tide', mark: '●', colour: '#38bdf8' },
  thorn: { label: 'Thorn', mark: '♣', colour: '#84cc16' },
  star: { label: 'Star', mark: '★', colour: '#eab308' },
};

// kind: attack | guard | skill.  power is the headline number the effect scales from.
export const CARD_POOL = [
  { id: 'cinder-jab', name: 'Cinder Jab', suit: 'ember', cost: 1, kind: 'attack', power: 6, glyph: '◆', rarity: 1,
    text: 'Deal <b>6</b> damage.' },
  { id: 'lantern-flare', name: 'Lantern Flare', suit: 'ember', cost: 2, kind: 'attack', power: 9, glyph: '✺', rarity: 2,
    text: 'Deal <b>9</b> damage. Apply <b>2 Burn</b>.' },
  { id: 'pyre-rite', name: 'Pyre Rite', suit: 'ember', cost: 3, kind: 'attack', power: 15, glyph: '▲', rarity: 3,
    text: 'Deal <b>15</b> damage. Lose <b>2 HP</b>.' },
  { id: 'ember-ward', name: 'Ember Ward', suit: 'ember', cost: 1, kind: 'guard', power: 7, glyph: '⬟', rarity: 1,
    text: 'Gain <b>7 Shield</b>. Deal <b>2</b> damage.' },
  { id: 'wildfire', name: 'Wildfire Waltz', suit: 'ember', cost: 2, kind: 'attack', power: 5, glyph: '≋', rarity: 2,
    text: 'Deal <b>5</b> damage <b>twice</b>.' },

  { id: 'tidewall', name: 'Tidewall', suit: 'tide', cost: 1, kind: 'guard', power: 8, glyph: '≈', rarity: 1,
    text: 'Gain <b>8 Shield</b>.' },
  { id: 'undertow', name: 'Undertow', suit: 'tide', cost: 2, kind: 'attack', power: 7, glyph: '◍', rarity: 2,
    text: 'Deal <b>7</b> damage. Apply <b>1 Chill</b>.' },
  { id: 'deep-current', name: 'Deep Current', suit: 'tide', cost: 1, kind: 'skill', power: 2, glyph: '↻', rarity: 2,
    text: 'Draw <b>2</b> cards. Gain <b>4 Shield</b>.' },
  { id: 'moonlit-surge', name: 'Moonlit Surge', suit: 'tide', cost: 3, kind: 'guard', power: 16, glyph: '☾', rarity: 3,
    text: 'Gain <b>16 Shield</b>. Draw <b>1</b> card.' },
  { id: 'frost-lantern', name: 'Frost Lantern', suit: 'tide', cost: 2, kind: 'skill', power: 2, glyph: '❄', rarity: 2,
    text: 'Apply <b>2 Chill</b>. Gain <b>6 Shield</b>.' },

  { id: 'briar-spear', name: 'Briar Spear', suit: 'thorn', cost: 1, kind: 'attack', power: 5, glyph: '♣', rarity: 1,
    text: 'Deal <b>5</b> damage. Heal <b>3 HP</b>.' },
  { id: 'rootguard', name: 'Rootguard', suit: 'thorn', cost: 2, kind: 'guard', power: 10, glyph: '♧', rarity: 1,
    text: 'Gain <b>10 Shield</b>. Heal <b>2 HP</b>.' },
  { id: 'bloom-pact', name: 'Bloom Pact', suit: 'thorn', cost: 2, kind: 'skill', power: 9, glyph: '✿', rarity: 2,
    text: 'Heal <b>9 HP</b>.' },
  { id: 'thorn-crown', name: 'Thorn Crown', suit: 'thorn', cost: 3, kind: 'attack', power: 11, glyph: '♛', rarity: 3,
    text: 'Deal <b>11</b> damage. Heal <b>5 HP</b>.' },
  { id: 'seed-bomb', name: 'Seed Bomb', suit: 'thorn', cost: 0, kind: 'attack', power: 3, glyph: '●', rarity: 1,
    text: 'Deal <b>3</b> damage. Draw <b>1</b> card.' },

  { id: 'starfall', name: 'Starfall', suit: 'star', cost: 3, kind: 'attack', power: 13, glyph: '★', rarity: 3,
    text: 'Deal <b>13</b> damage. Gain <b>1 Light</b>.' },
  { id: 'wish-spark', name: 'Wish Spark', suit: 'star', cost: 0, kind: 'skill', power: 1, glyph: '✦', rarity: 2,
    text: 'Gain <b>1 Light</b>. Draw <b>1</b> card.' },
  { id: 'constellation', name: 'Constellation', suit: 'star', cost: 2, kind: 'skill', power: 3, glyph: '✧', rarity: 2,
    text: 'Draw <b>3</b> cards.' },
  { id: 'nova-veil', name: 'Nova Veil', suit: 'star', cost: 2, kind: 'guard', power: 9, glyph: '☀', rarity: 2,
    text: 'Gain <b>9 Shield</b>. Deal <b>4</b> damage.' },
  { id: 'eclipse-edge', name: 'Eclipse Edge', suit: 'star', cost: 2, kind: 'attack', power: 8, glyph: '◐', rarity: 2,
    text: 'Deal <b>8</b> damage, <b>+6</b> if foe is Burning or Chilled.' },
];

export const CARD_BY_ID = Object.fromEntries(CARD_POOL.map((card) => [card.id, card]));

// The opening deck: two copies of the commons, one of each rare, 26 cards in all.
export function buildStartingDeck() {
  const deck = [];
  for (const card of CARD_POOL) {
    deck.push(card.id);
    if (card.rarity === 1) deck.push(card.id);
  }
  deck.push('cinder-jab', 'tidewall', 'briar-spear');
  return deck;
}

// Relics are drafted one-from-three after each won duel; they bend the rest of the run.
export const RELICS = [
  { id: 'bright-wick', name: 'Bright Wick', suit: 'star', cost: 0, kind: 'relic', power: 1, glyph: '✦', rarity: 3,
    text: '<b>+1 Light</b> every turn, for the rest of the run.' },
  { id: 'iron-roots', name: 'Iron Roots', suit: 'thorn', cost: 0, kind: 'relic', power: 12, glyph: '♣', rarity: 3,
    text: '<b>+12 max HP</b> and heal <b>12 HP</b> now.' },
  { id: 'resonant-bell', name: 'Resonant Bell', suit: 'tide', cost: 0, kind: 'relic', power: 2, glyph: '♪', rarity: 3,
    text: 'Resonance bonus is <b>doubled</b> (+4, +8, …).' },
  { id: 'phoenix-ash', name: 'Phoenix Ash', suit: 'ember', cost: 0, kind: 'relic', power: 1, glyph: '✺', rarity: 3,
    text: 'The first time you would fall, rise again at <b>14 HP</b>.' },
  { id: 'wide-pockets', name: 'Wide Pockets', suit: 'tide', cost: 0, kind: 'relic', power: 1, glyph: '◍', rarity: 3,
    text: 'Draw <b>+1 card</b> at the start of every turn.' },
  { id: 'gilded-edge', name: 'Gilded Edge', suit: 'ember', cost: 0, kind: 'relic', power: 2, glyph: '◆', rarity: 3,
    text: 'Every attack deals <b>+2 damage</b>.' },
];

// Three duelists, each with a readable style the player can plan around.
export const OPPONENTS = [
  {
    name: 'Mira the Lantern-Keeper', title: 'Duel I · Keeper of the First Flame', hp: 38,
    gem: '#ffb454', hood: 'linear-gradient(160deg,#7c2d12,#431407)', head: 'linear-gradient(165deg,#ffd9b0,#e8a06a)',
    face: 'radial-gradient(circle at 50% 30%, #5b2a52, #1c1030 78%)',
    style: 'Steady strikes. She guards when hurt.',
    taunts: ['Mind the wick, little spark.', 'The lanterns remember every duel.', 'Warm hands, cold feet — begin!'],
    hurt: 'Oh! The flame leans your way…', win: 'The first lantern bows to you.',
  },
  {
    name: 'Captain Brine', title: 'Duel II · Scourge of the Sunken Stair', hp: 50,
    gem: '#38bdf8', hood: 'linear-gradient(160deg,#155e75,#082f49)', head: 'linear-gradient(165deg,#c9e7d8,#7fb59a)',
    face: 'radial-gradient(circle at 50% 30%, #0e4a5e, #071a30 78%)',
    style: 'Chills your Light, then hits like a wave.',
    taunts: ['I have sunk better duelists than you.', 'The tide always collects its debt.', 'Hold your breath, spark.'],
    hurt: 'Blast! My hull is taking water!', win: 'Down goes the Captain. The stair is yours.',
  },
  {
    name: 'The Hollow King', title: 'Duel III · He Who Ate the Fifth Lantern', hp: 64,
    gem: '#c4b5fd', hood: 'linear-gradient(160deg,#3b0764,#12041f)', head: 'linear-gradient(165deg,#e7e5e4,#a8a29e)',
    face: 'radial-gradient(circle at 50% 30%, #2e1065, #090314 80%)',
    style: 'Charges a devastating blow. Guard or burn him down.',
    taunts: ['Four lanterns lit. One already mine.', 'Your light looks… delicious.', 'Kneel, and I shall eat you last.'],
    hurt: 'Impossible. The dark does not bleed!', win: 'The fifth lantern flares back to life.',
  },
];
