// Deterministic staged states for screenshots: ?shot=cover|play|victory|defeat&seed=7
// Each one is a real reachable moment of the game, arranged so a still frame reads clearly.

export function applyShot(state, shot) {
  if (shot === 'cover') {
    state.screen = 'title';
    state.duelIndex = 1;
    state.round = 4;
    state.hero = { hp: 31, maxHp: 42, shield: 6, burn: 0, chill: 0 };
    state.foe = { hp: 24, maxHp: 50, shield: 0, burn: 2, chill: 1, power: 0 };
    state.energy = 2;
    state.baseEnergy = 3;
    state.hand = ['cinder-jab', 'tidewall', 'starfall', 'briar-spear', 'wish-spark'];
    state.deck = new Array(14).fill('cinder-jab');
    state.discard = new Array(7).fill('tidewall');
    state.lastPlayed = 'lantern-flare';
    state.chainSuit = 'ember';
    state.chainCount = 2;
    state.relics = ['resonant-bell'];
    state.intent = { kind: 'attack', amount: 11, label: 'Strike 11', note: 'A wave with a grudge.' };
    state.taunt = 'The tide always collects its debt.';
    state.log = 'Lantern Flare — resonance +4!';
  } else if (shot === 'play') {
    state.screen = 'play';
    state.duelIndex = 2;
    state.round = 5;
    state.hero = { hp: 27, maxHp: 54, shield: 9, burn: 0, chill: 0 };
    state.foe = { hp: 17, maxHp: 64, shield: 0, burn: 3, chill: 1, power: 2 };
    state.energy = 2;
    state.baseEnergy = 4;
    state.hand = ['ember-ward', 'wildfire', 'moonlit-surge', 'thorn-crown', 'eclipse-edge'];
    state.deck = new Array(11).fill('cinder-jab');
    state.discard = new Array(10).fill('tidewall');
    state.lastPlayed = 'lantern-flare';
    state.chainSuit = 'ember';
    state.chainCount = 2;
    state.relics = ['bright-wick', 'iron-roots'];
    state.intent = { kind: 'attack', amount: 20, label: 'Unleash 20', note: 'The charged blow falls. Guard now!' };
    state.taunt = 'Impossible. The dark does not bleed!';
    state.log = 'Lantern Flare — resonance +4! The King is burning.';
    state.selected = -1;
    state.stats = { damage: 118, combos: 6, cards: 21, turns: 9, duelsWon: 2 };
  } else if (shot === 'victory') {
    state.screen = 'win';
    state.duelIndex = 2;
    state.round = 6;
    state.hero = { hp: 23, maxHp: 54, shield: 9, burn: 0, chill: 0 };
    state.foe = { hp: 0, maxHp: 64, shield: 0, burn: 2, chill: 0, power: 2 };
    state.energy = 1;
    state.baseEnergy = 4;
    state.hand = ['tidewall', 'wish-spark', 'briar-spear'];
    state.deck = new Array(9).fill('cinder-jab');
    state.discard = new Array(14).fill('tidewall');
    state.lastPlayed = 'starfall';
    state.relics = ['bright-wick', 'iron-roots'];
    state.intent = { kind: 'attack', amount: 20, label: 'Unleash 20', note: 'The charged blow falls. Guard now!' };
    state.taunt = 'Impossible. The dark does not bleed!';
    state.log = 'Starfall ends the duel!';
    state.stats = { damage: 146, combos: 9, cards: 27, turns: 12, duelsWon: 3 };
  } else if (shot === 'defeat') {
    state.screen = 'lose';
    state.duelIndex = 2;
    state.round = 7;
    state.hero = { hp: 0, maxHp: 64, shield: 0, burn: 1, chill: 0 };
    state.foe = { hp: 18, maxHp: 64, shield: 6, burn: 0, chill: 0, power: 2 };
    state.energy = 0;
    state.baseEnergy = 4;
    state.hand = ['cinder-jab', 'bloom-pact', 'constellation'];
    state.deck = new Array(7).fill('cinder-jab');
    state.discard = new Array(16).fill('tidewall');
    state.lastPlayed = 'pyre-rite';
    state.relics = ['bright-wick', 'gilded-edge'];
    state.intent = { kind: 'drain', amount: 8, label: 'Drain 8', note: 'He drinks your light and heals 6.' };
    state.taunt = 'Kneel, and I shall eat you last.';
    state.log = 'The Hollow King drains the last of your light.';
    state.stats = { damage: 112, combos: 5, cards: 24, turns: 13, duelsWon: 2 };
  }
  return state;
}
