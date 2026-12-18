// Aetherfall entry point: input, turn flow, effects and screen changes.

import { CARD_BY_ID, OPPONENTS } from './cards.js';
import {
  beginPlayerTurn, newRun, offerDraft, playCard, resolveIntent, startDuel, takeRelic,
} from './state.js';
import { buildBackdrop, burst, floatNumber, renderOverlay, renderTable, turnBanner } from './render.js';
import { isMuted, setMuted, sfx } from './audio.js';
import { applyShot } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || undefined;
let state = newRun(seed);
const shot = params.get('shot');
if (shot) {
  applyShot(state, shot);
  document.body.classList.add('shot');
}

const FOE_XY = [640, 150];
const HERO_XY = [320, 560];

function refresh() {
  document.body.dataset.screen = state.screen;
  renderTable(state, onPlayCard);
  renderOverlay(state, actions);
  document.getElementById('sound-btn').textContent = `Sound: ${isMuted() ? 'off' : 'on'}`;
}

function celebrate(events) {
  for (const event of events) {
    switch (event.type) {
      case 'damage-foe':
        floatNumber(event.blocked && event.amount === 0 ? 'BLOCKED' : `-${event.amount}`, FOE_XY[0] - 30, FOE_XY[1] - 40);
        burst(FOE_XY[0], FOE_XY[1], '#ffb454', event.amount >= 12 ? 26 : 15);
        document.getElementById('foe-portrait').classList.remove('hit');
        void document.getElementById('foe-portrait').offsetWidth;
        document.getElementById('foe-portrait').classList.add('hit');
        sfx.hit(event.amount >= 12);
        break;
      case 'damage-hero':
        floatNumber(event.blocked && event.amount === 0 ? 'BLOCKED' : `-${event.amount}`, HERO_XY[0], HERO_XY[1] - 60, 'bad');
        burst(HERO_XY[0] + 60, HERO_XY[1], '#ff8a7a', 13);
        sfx.hurt();
        break;
      case 'heal-hero': floatNumber(`+${event.amount} HP`, HERO_XY[0], HERO_XY[1] - 70, 'good'); sfx.heal(); break;
      case 'heal-foe': floatNumber(`+${event.amount} HP`, FOE_XY[0] - 40, FOE_XY[1] - 50, 'bad'); break;
      case 'shield-hero': floatNumber(`⛨ +${event.amount}`, HERO_XY[0] + 130, HERO_XY[1] - 70, 'good'); sfx.shield(); break;
      case 'shield-foe': floatNumber(`⛨ +${event.amount}`, FOE_XY[0] + 90, FOE_XY[1] - 30); sfx.shield(); break;
      case 'burn-apply': floatNumber(`Burn ${event.amount}`, FOE_XY[0] + 80, FOE_XY[1] + 6); sfx.burn(); break;
      case 'burn-foe': floatNumber(`-${event.amount} burn`, FOE_XY[0] - 70, FOE_XY[1] - 66); sfx.burn(); break;
      case 'burn-hero': floatNumber(`-${event.amount} burn`, HERO_XY[0] + 40, HERO_XY[1] - 96, 'bad'); sfx.burn(); break;
      case 'chill-apply': floatNumber('Chilled!', FOE_XY[0] + 80, FOE_XY[1] + 34, 'good'); break;
      case 'resonance':
        floatNumber(`RESONANCE +${event.amount}`, 560, 330);
        burst(640, 400, '#ffd76a', 22);
        break;
      case 'energy': floatNumber('+1 Light', 1010, 520, 'good'); break;
      case 'phoenix': turnBanner('PHOENIX ASH!'); burst(640, 560, '#ffb454', 34); sfx.draft(); break;
      case 'enrage': turnBanner('ENRAGED!'); sfx.burn(); break;
      case 'charge': turnBanner('CHARGING…'); sfx.denied(); break;
      default: break;
    }
  }
}

function onPlayCard(index) {
  if (state.screen !== 'play' || state.busy || state.helpOpen) return;
  const card = CARD_BY_ID[state.hand[index]];
  if (!card) return;
  if (state.energy < card.cost) {
    state.log = `Not enough Light for ${card.name} (needs ${card.cost}).`;
    sfx.denied();
    refresh();
    return;
  }
  sfx.play();
  const events = playCard(state, index);
  refresh();
  if (events) celebrate(events);
  if (state.foe.hp <= 0) setTimeout(winDuel, 750);
  else if (state.hero.hp <= 0) setTimeout(loseRun, 750);
}

function winDuel() {
  state.stats.duelsWon += 1;
  burst(640, 220, '#ffd76a', 42);
  if (state.duelIndex >= OPPONENTS.length - 1) {
    state.screen = 'win';
    sfx.win();
  } else {
    state.screen = 'draft';
    offerDraft(state);
    sfx.draft();
  }
  refresh();
}

function loseRun() {
  state.screen = 'lose';
  sfx.lose();
  refresh();
}

function endTurn() {
  if (state.screen !== 'play' || state.busy || state.helpOpen) return;
  state.busy = true;
  state.selected = -1;
  refresh();
  setTimeout(() => {
    const events = resolveIntent(state);
    refresh();
    celebrate(events);
    if (state.foe.hp <= 0) { state.busy = false; setTimeout(winDuel, 700); return; }
    if (state.hero.hp <= 0) { state.busy = false; setTimeout(loseRun, 700); return; }
    setTimeout(() => {
      const turnEvents = beginPlayerTurn(state);
      state.busy = false;
      state.log = `Round ${state.round} — your move. ${state.intent.note}`;
      refresh();
      celebrate(turnEvents);
      sfx.deal();
      if (state.hero.hp <= 0) setTimeout(loseRun, 700);
    }, 620);
  }, 480);
}

const actions = {
  start() {
    state.screen = 'play';
    state.log = 'Round 1 — chain a suit, mind the intent parchment.';
    sfx.turn();
    turnBanner('DUEL I');
    refresh();
  },
  pickRelic(relicId) {
    takeRelic(state, relicId);
    const next = state.duelIndex + 1;
    startDuel(state, next);
    state.screen = 'play';
    sfx.turn();
    turnBanner(`DUEL ${['I', 'II', 'III'][next]}`);
    refresh();
  },
  restart() {
    const keepShot = null;
    state = newRun(keepShot || undefined);
    state.screen = 'play';
    sfx.turn();
    refresh();
  },
  closeHelp() {
    state.helpOpen = false;
    refresh();
  },
};

document.getElementById('end-turn').addEventListener('click', endTurn);
document.getElementById('help-btn').addEventListener('click', () => { state.helpOpen = true; refresh(); });
document.getElementById('sound-btn').addEventListener('click', () => { setMuted(!isMuted()); refresh(); });
document.getElementById('restart-btn').addEventListener('click', actions.restart);

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'h') { state.helpOpen = !state.helpOpen; refresh(); return; }
  if (key === 'm') { setMuted(!isMuted()); refresh(); return; }
  if (key === 'r') { actions.restart(); return; }
  if (state.screen === 'title' && (key === 'enter' || key === ' ')) { actions.start(); return; }
  if ((state.screen === 'win' || state.screen === 'lose') && key === 'enter') { actions.restart(); return; }
  if (state.screen !== 'play' || state.helpOpen) return;
  if (key === 'enter' || key === ' ') { event.preventDefault(); endTurn(); return; }
  const index = Number(key) - 1;
  if (index >= 0 && index < state.hand.length) onPlayCard(index);
});

// Fit the fixed 1280x800 stage into any desktop window without distorting it.
function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  document.getElementById('stage').style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitStage);

buildBackdrop();
fitStage();
refresh();
