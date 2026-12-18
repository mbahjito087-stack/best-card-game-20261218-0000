// Rendering: builds the table, portraits, cards and overlays from duel state.

import { CARD_BY_ID, OPPONENTS, RELICS, SUITS } from './cards.js';
import { finalGrade, opponentOf, resonanceBonus } from './state.js';

const $ = (id) => document.getElementById(id);
const esc = (text) => String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function buildBackdrop() {
  const stars = $('stars');
  let seed = 7;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 90; i += 1) {
    const star = document.createElement('i');
    const size = 1.5 + rand() * 2.6;
    star.style.cssText = `left:${rand() * 100}%;top:${rand() * 100}%;width:${size}px;height:${size}px;animation-delay:${rand() * 3}s`;
    stars.appendChild(star);
  }
  const spots = [[36, 64], [150, 30], [1096, 34], [1196, 78], [250, 18], [980, 16]];
  for (const [x, y] of spots) {
    const lantern = document.createElement('div');
    lantern.className = 'lantern';
    lantern.style.left = `${x}px`;
    lantern.style.top = `${y}px`;
    lantern.innerHTML = '<div class="cap"></div><div class="lamp"></div>';
    $('lanterns').appendChild(lantern);
  }
}

export function cardElement(card, { keyHint = null, extraClass = '' } = {}) {
  const el = document.createElement('article');
  el.className = `card suit-${card.suit} ${extraClass}`;
  const suit = SUITS[card.suit];
  const kindLabel = card.kind === 'relic' ? 'Relic' : `${suit.label} · ${card.kind}`;
  el.innerHTML = `
    <div class="cost"><b>${card.cost}</b></div>
    <div class="suit-mark">${suit.mark}</div>
    <h3 class="card-name">${esc(card.name)}</h3>
    <div class="art"><div class="orbit"></div><div class="glyph">${card.glyph}</div><div class="hill"></div></div>
    <div class="type-line">${kindLabel}</div>
    <p class="card-text">${card.text}</p>
    ${keyHint ? `<div class="key-hint">${keyHint}</div>` : ''}
    <div class="rarity">${'✦'.repeat(card.rarity)}</div>`;
  return el;
}

function statusChips(fighter, isFoe) {
  const chips = [];
  if (fighter.shield > 0) chips.push(`<span class="status-chip chip-shield">⛨ Shield ${fighter.shield}</span>`);
  if (fighter.burn > 0) chips.push(`<span class="status-chip chip-burn">◆ Burn ${fighter.burn}</span>`);
  if (fighter.chill > 0) chips.push(`<span class="status-chip chip-chill">❄ Chill ${fighter.chill}</span>`);
  if (isFoe && fighter.power > 0) chips.push(`<span class="status-chip chip-power">▲ Enraged +${fighter.power}</span>`);
  return chips.length ? chips.join('') : '<span class="status-chip" style="color:#94a3b8">No effects</span>';
}

function plateHtml(name, sub, fighter, isFoe) {
  const pct = Math.max(0, Math.min(100, (fighter.hp / fighter.maxHp) * 100));
  return `
    <div class="plate-name">${esc(name)}</div>
    <div class="plate-sub">${esc(sub)}</div>
    <div class="hp-row">
      <span class="hp-label">♥ LIFE</span>
      <div class="hp-bar"><div class="hp-fill" style="width:${pct}%"></div></div>
      <span class="hp-num">${fighter.hp} / ${fighter.maxHp}</span>
    </div>
    <div class="status-row">${statusChips(fighter, isFoe)}</div>`;
}

export function renderTable(state, onPlayCard) {
  const foe = opponentOf(state);
  // Duel progress track.
  $('duel-track').innerHTML = OPPONENTS.map((opp, i) => {
    const cls = i < state.duelIndex || state.screen === 'win' ? 'done' : i === state.duelIndex ? 'now' : '';
    const short = ['Mira', 'Brine', 'Hollow King'][i];
    return `<span class="track-dot ${cls}"><span class="pip"></span>Duel ${['I', 'II', 'III'][i]} · ${short}</span>`;
  }).join('');

  // Opponent: fanned card backs, portrait, plate, telegraphed intent, taunt.
  const foeHand = $('foe-hand');
  foeHand.innerHTML = '';
  const backCount = 5;
  for (let i = 0; i < backCount; i += 1) {
    const back = document.createElement('div');
    back.className = 'foe-back';
    const offset = i - (backCount - 1) / 2;
    back.style.transform = `translateX(${offset * 62}px) rotate(${offset * 9}deg) translateY(${Math.abs(offset) * 7}px)`;
    foeHand.appendChild(back);
  }
  $('foe-portrait').innerHTML = `
    <div class="face" style="background:${foe.face}"></div>
    <div class="hood" style="background:${foe.hood}"></div>
    <div class="cloak" style="background:${foe.hood}"></div>
    <div class="head" style="background:${foe.head}"></div>
    <div class="eye l"></div><div class="eye r"></div><div class="mouth"></div>
    <div class="gem" style="background:${foe.gem};color:${foe.gem}"></div>`;
  $('foe-plate').innerHTML = plateHtml(foe.name, `${foe.title} · Round ${state.round}`, state.foe, true);
  $('intent').innerHTML = `
    <div class="intent-kicker">⚠ NEXT MOVE — PLAN AROUND IT</div>
    <div class="intent-main">${esc(state.intent ? state.intent.label : '—')}</div>
    <div class="intent-note">${esc(state.intent ? state.intent.note : '')}</div>`;
  $('taunt').innerHTML = `<b>${esc(foe.name.toUpperCase())}</b>“${esc(state.taunt)}”`;

  // Hero plate, energy pips, piles.
  $('hero-plate').innerHTML = plateHtml('You · The Spark-Bearer',
    state.relics.length ? `Relics: ${state.relics.map((id) => RELICS.find((r) => r.id === id).name).join(', ')}` : 'No relics yet — win a duel to draft one',
    state.hero, false);
  const maxPips = Math.max(state.baseEnergy, state.energy);
  $('energy').innerHTML = `<div class="energy-label">LIGHT ${state.energy}/${state.baseEnergy}</div>
    <div class="pips">${Array.from({ length: maxPips }, (_, i) =>
      `<span class="energy-pip ${i < state.energy ? 'full' : ''}"></span>`).join('')}</div>`;
  $('deck-pile').innerHTML = `<div>DECK<span class="pile-count">${state.deck.length}</span>cards</div>`;
  $('discard-pile').innerHTML = `<div>DISCARD<span class="pile-count">${state.discard.length}</span>cards</div>`;
  $('end-turn').disabled = state.screen !== 'play' || state.busy;

  // Resonance banner + log line.
  const chain = state.chainCount;
  $('resonance').textContent = chain >= 2
    ? `✦ RESONANCE ×${chain} · next ${SUITS[state.chainSuit].label} card +${(state.relics.includes('resonant-bell') ? 4 : 2) * chain} ✦`
    : chain === 1
      ? `${SUITS[state.chainSuit].mark} ${SUITS[state.chainSuit].label} chain started — play another ${SUITS[state.chainSuit].label} card for +${state.relics.includes('resonant-bell') ? 4 : 2}`
      : 'Chain one suit to build Resonance: 2nd card +2, 3rd +4…';
  $('log').textContent = state.log;

  // Last played card in the arena.
  const slot = $('played-slot');
  slot.innerHTML = '';
  if (state.lastPlayed && CARD_BY_ID[state.lastPlayed]) {
    slot.appendChild(cardElement(CARD_BY_ID[state.lastPlayed], { extraClass: 'played-card' }));
  }

  // The player's fanned hand.
  const hand = $('hand');
  hand.innerHTML = '';
  const n = state.hand.length;
  state.hand.forEach((cardId, i) => {
    const card = CARD_BY_ID[cardId];
    const el = cardElement(card, { keyHint: i + 1 });
    const offset = i - (n - 1) / 2;
    const affordable = state.energy >= card.cost && state.screen === 'play' && !state.busy;
    el.classList.toggle('unaffordable', !affordable);
    el.classList.toggle('playable', affordable);
    el.classList.toggle('selected', state.selected === i);
    const spacing = n > 5 ? 118 : 142;
    const lift = state.selected === i ? -56 : 0;
    const base = `translateX(${offset * spacing}px) rotate(${offset * 5.5}deg) translateY(${Math.abs(offset) * Math.abs(offset) * 7 + lift}px)`;
    el.style.left = `calc(50% - 84px)`;
    el.style.transform = base;
    el.style.zIndex = String(10 + i);
    el.style.animationDelay = `${i * 70}ms`;
    el.title = `${card.name} — click or press ${i + 1}`;
    el.addEventListener('mouseenter', () => {
      el.style.transform = `translateX(${offset * spacing}px) rotate(0deg) translateY(-64px) scale(1.09)`;
    });
    el.addEventListener('mouseleave', () => { el.style.transform = base; });
    el.addEventListener('click', () => onPlayCard(i));
    hand.appendChild(el);
  });
}

function heroFan(side, cardIds) {
  const fan = document.createElement('div');
  fan.className = `hero-fan ${side}`;
  cardIds.forEach((id, i) => {
    const el = cardElement(CARD_BY_ID[id]);
    const offset = i - 1;
    el.style.left = `${150 + offset * 128}px`;
    el.style.bottom = '0';
    el.style.transform = `rotate(${offset * 13}deg) translateY(${Math.abs(offset) * 26}px)`;
    el.style.zIndex = String(5 - Math.abs(offset));
    fan.appendChild(el);
  });
  return fan;
}

export function renderOverlay(state, actions) {
  const overlay = $('overlay');
  overlay.innerHTML = '';
  const open = state.screen !== 'play' || state.helpOpen;
  overlay.classList.toggle('open', open);
  if (!open) return;
  const veil = document.createElement('div');
  veil.className = 'veil';
  overlay.appendChild(veil);

  if (state.helpOpen) {
    const panel = document.createElement('div');
    panel.className = 'panel help-panel';
    panel.innerHTML = `
      <h2>How to Duel</h2>
      <div class="help-grid">
        <div class="help-item"><b>1 · Spend Light.</b> Each card costs Light (the amber drop). You refill to ${state.baseEnergy} every turn.</div>
        <div class="help-item"><b>2 · Read the intent.</b> The parchment shows the foe's next move. Strike incoming? Play a Guard card.</div>
        <div class="help-item"><b>3 · Chain a suit.</b> Cards of one suit in a row build Resonance: +2, then +4, then +6 power.</div>
        <div class="help-item"><b>4 · Status bites.</b> Burn ticks each turn, Chill weakens strikes and steals Light, Shield blocks damage.</div>
        <div class="help-item"><b>5 · Win three duels.</b> Mira, Captain Brine, then the Hollow King. Draft a relic after each victory.</div>
        <div class="help-item"><b>Keys.</b> 1–7 play a card · Enter ends the turn · H help · M mute · R restart.</div>
      </div>
      <div class="suit-legend">
        <div style="color:#c2410c">◆ Ember — burn &amp; burst</div>
        <div style="color:#0369a1">● Tide — shield &amp; draw</div>
        <div style="color:#3f7a12">♣ Thorn — heal &amp; bite</div>
        <div style="color:#a16207">★ Star — Light &amp; tricks</div>
      </div>
      <button class="big-btn" id="help-close" type="button">Back to the duel</button>`;
    overlay.appendChild(panel);
    panel.querySelector('#help-close').addEventListener('click', actions.closeHelp);
    return;
  }

  if (state.screen === 'title') {
    overlay.appendChild(heroFan('left', ['lantern-flare', 'starfall', 'tidewall']));
    overlay.appendChild(heroFan('right', ['thorn-crown', 'moonlit-surge', 'wildfire']));
    const panel = document.createElement('div');
    panel.className = 'panel';
    panel.style.top = '46%';
    panel.innerHTML = `
      <h1 class="game-title">AETHERFALL</h1>
      <div class="game-subtitle">DUEL OF THE FIVE LANTERNS</div>
      <div class="title-rule"></div>
      <p class="title-blurb">A card duel beneath five stolen lanterns. Chain one suit to build
        <b>Resonance</b>, read your foe's telegraphed intent, draft relics between duels —
        and take the fifth lantern back from the Hollow King.</p>
      <button class="big-btn" id="start-btn" type="button">✦ &nbsp;BEGIN THE DUEL&nbsp; ✦</button>
      <div class="title-foes">
        ${OPPONENTS.map((opp) => `<div class="foe-chip">
          <div class="chip-gem" style="color:${opp.gem}">◆</div>
          <b>${esc(opp.name)}</b><span>${esc(opp.style)}</span></div>`).join('')}
      </div>
      <div class="title-keys">Click a card or press <kbd>1</kbd>–<kbd>7</kbd> · <kbd>Enter</kbd> end turn · <kbd>H</kbd> how to play</div>`;
    overlay.appendChild(panel);
    panel.querySelector('#start-btn').addEventListener('click', actions.start);
    return;
  }

  if (state.screen === 'draft') {
    const panel = document.createElement('div');
    panel.className = 'panel draft-panel';
    panel.innerHTML = `
      <h2>✦ Draft a Relic ✦</h2>
      <p class="draft-note">${esc(opponentOf(state).win)} Choose one relic to carry into the next duel — it lasts the whole run.</p>
      <div class="draft-row"></div>
      <p class="draft-note">Your life carries over: ${state.hero.hp} / ${state.hero.maxHp} HP. Choose wisely, spark.</p>`;
    const row = panel.querySelector('.draft-row');
    state.draftChoices.forEach((relicId) => {
      const relic = RELICS.find((r) => r.id === relicId);
      const el = cardElement(relic);
      el.addEventListener('click', () => actions.pickRelic(relicId));
      row.appendChild(el);
    });
    overlay.appendChild(panel);
    return;
  }

  if (state.screen === 'win' || state.screen === 'lose') {
    const won = state.screen === 'win';
    const panel = document.createElement('div');
    panel.className = 'panel end-panel';
    panel.innerHTML = `
      <div class="grade-badge">${finalGrade(state)}</div>
      <div class="end-kicker">${won ? 'ALL FIVE LANTERNS BURN BRIGHT' : 'THE LANTERNS GUTTER AND DIM'}</div>
      <h2 class="end-title ${won ? 'win' : 'lose'}">${won ? 'VICTORY!' : 'DEFEATED'}</h2>
      <p class="end-line">${won
        ? 'The Hollow King shatters like a dropped lamp, and the fifth lantern flares back to life above the table. The night is yours, Spark-Bearer.'
        : `${esc(opponentOf(state).name)} snuffs your last spark… but lanterns can always be relit. Shuffle up and duel again.`}</p>
      <div class="end-stats">
        <div class="stat-box"><span class="stat-num">${state.stats.duelsWon} / 3</span><span class="stat-label">Duels won</span></div>
        <div class="stat-box"><span class="stat-num">${state.stats.damage}</span><span class="stat-label">Damage dealt</span></div>
        <div class="stat-box"><span class="stat-num">${state.stats.combos}</span><span class="stat-label">Resonance hits</span></div>
        <div class="stat-box"><span class="stat-num">${state.hero.hp}</span><span class="stat-label">Life remaining</span></div>
      </div>
      <button class="big-btn" id="again-btn" type="button">${won ? '✦ Duel again ✦' : 'Relight &amp; retry'}</button>`;
    overlay.appendChild(panel);
    panel.querySelector('#again-btn').addEventListener('click', actions.restart);
  }
}

export function floatNumber(text, x, y, cls = '') {
  const el = document.createElement('div');
  el.className = `float-num ${cls}`;
  el.textContent = text;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  $('fx-layer').appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

export function burst(x, y, colour = '#ffd76a', count = 16) {
  const layer = $('fx-layer');
  for (let i = 0; i < count; i += 1) {
    const spark = document.createElement('div');
    spark.className = 'spark';
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
    const dist = 46 + Math.random() * 86;
    spark.style.left = `${x}px`;
    spark.style.top = `${y}px`;
    spark.style.background = colour;
    spark.style.boxShadow = `0 0 10px ${colour}`;
    spark.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
    spark.style.setProperty('--dy', `${Math.sin(angle) * dist - 34}px`);
    layer.appendChild(spark);
    setTimeout(() => spark.remove(), 900);
  }
}

export function turnBanner(text) {
  const el = document.createElement('div');
  el.className = 'turn-banner';
  el.textContent = text;
  $('fx-layer').appendChild(el);
  setTimeout(() => el.remove(), 1300);
}

export { resonanceBonus };
