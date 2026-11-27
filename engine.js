/*
 * Tiny point-and-click engine (Cube Escape style).
 * You shouldn't need to edit this file — write the game in story.js.
 *
 * Debug helpers (add to the URL):
 *   ?debug            outline hotspots + drag on the scene to measure a rectangle
 *   ?debug&room=hall  start directly in a room (use the room's id)
 */
(() => {
  'use strict';

  const S = window.STORY;
  const params = new URLSearchParams(location.search);
  const DEBUG = params.has('debug');
  const TEXT = Object.assign(
    { cantUse: "That doesn't work here.", cantCombine: "Those don't go together.", pickedUp: 'Picked up: {item}' },
    S.text
  );

  const state = {
    room: params.get('room') || S.startRoom,
    inventory: [],
    selected: null,
    flags: new Set(),
    poses: {}, // characterId -> current pose name
    busy: false,
    ended: false,
  };

  const $ = (id) => document.getElementById(id);
  const list = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const fmt = (t) => String(t ?? '').replaceAll('{player}', S.player.name);

  // ---------- conditions ----------
  // { has, notHas, flag, notFlag } — each can be a string or an array. All must be true.
  function check(c) {
    if (!c) return true;
    const has = (i) => state.inventory.includes(i);
    const flag = (f) => state.flags.has(f);
    return (
      list(c.has).every(has) &&
      !list(c.notHas).some(has) &&
      list(c.flag).every(flag) &&
      !list(c.notFlag).some(flag)
    );
  }

  // ---------- rendering ----------
  function render() {
    renderRoom();
    renderInventory();
  }

  // ---------- characters & poses ----------
  function character(id) {
    return id === 'player' ? S.player : S.characters[id];
  }

  // A pose value can be a string ('assets/ta-angry.png' or an emoji) or { image } / { icon }
  function poseLook(v) {
    if (v == null) return {};
    if (typeof v === 'string') return /[./]/.test(v) ? { image: v } : { icon: v };
    return v;
  }

  // What a character looks like right now (or in `override` pose, for one dialogue line)
  function look(id, override) {
    const c = character(id);
    if (!c) return null;
    const poseName = override || state.poses[id] || c.pose;
    const p = poseLook(c.poses?.[poseName]);
    return { name: c.name, image: p.image ?? c.image, icon: p.icon ?? c.icon };
  }

  // Returns true if something visible was added
  function picture(container, thing) {
    if (thing?.image) {
      const img = document.createElement('img');
      img.className = 'pic';
      img.src = thing.image;
      img.alt = thing.name || '';
      container.append(img);
      return true;
    }
    if (thing?.icon) {
      const span = document.createElement('span');
      span.className = 'pic';
      span.textContent = thing.icon;
      container.append(span);
      return true;
    }
    return false;
  }

  function renderRoom() {
    const room = S.rooms[state.room];
    if (!room) return say(`Missing room "${state.room}" in story.js`);

    // image can be a path, or a list of { when, image } — the first match wins
    const bg = Array.isArray(room.image)
      ? (room.image.find((v) => check(v.when)) || {}).image
      : room.image;
    const scene = $('scene');
    scene.style.backgroundImage = bg ? `url("${bg}")` : 'none';
    scene.style.backgroundColor = room.color || '#111';
    scene.dataset.placeholder = bg ? '' : room.name;
    $('room-name').textContent = fmt(room.name);

    const box = $('hotspots');
    box.innerHTML = '';
    for (const h of room.hotspots || []) {
      if (!check(h.showIf)) continue;
      const el = document.createElement('button');
      el.className = 'hotspot';
      Object.assign(el.style, { left: h.x + '%', top: h.y + '%', width: h.w + '%', height: h.h + '%' });
      // Hotspots with an icon/image glow around the picture; bare ones (drawn into
      // the room art) still get a soft box so the player knows they're clickable.
      // `character: 'ta'` on a hotspot shows that character's current pose
      const shown = h.character ? look(h.character) : h;
      if (!picture(el, shown)) el.classList.add('bare');
      const label = DEBUG ? h.id : S.showLabels !== false ? h.label ?? shown?.name : null;
      if (label) {
        const tag = document.createElement('span');
        tag.className = 'tag';
        tag.textContent = fmt(label);
        el.append(tag);
      }
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        interact(h);
      });
      box.append(el);
    }

    const exits = $('exits');
    exits.innerHTML = '';
    for (const ex of room.exits || []) {
      if (!check(ex.showIf)) continue;
      const b = document.createElement('button');
      b.className = 'exit ' + (ex.dir || 'right');
      b.textContent = { left: '◀', right: '▶', up: '▲', back: '▼' }[ex.dir] || '▶';
      b.title = fmt(ex.label || '');
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        if (state.busy || state.ended) return;
        select(null);
        runBusy(ex.do || [{ go: ex.to }]);
      });
      exits.append(b);
    }
  }

  function renderInventory() {
    const inv = $('inventory');
    inv.innerHTML = '';
    const slots = Math.max(S.inventorySlots || 8, state.inventory.length);
    for (let i = 0; i < slots; i++) {
      const id = state.inventory[i];
      const slot = document.createElement('div');
      slot.className = 'slot';
      if (id) {
        const item = S.items[id] || { name: id, icon: '❓' };
        slot.classList.add('filled');
        picture(slot, item.image || item.icon ? item : { icon: '❓' });
        slot.title = fmt(item.name);
        if (state.selected === id) slot.classList.add('selected');
        slot.addEventListener('click', () => clickItem(id));
      }
      inv.append(slot);
    }
  }

  function say(t) {
    $('message').textContent = fmt(t);
  }

  function select(id) {
    state.selected = id;
    renderInventory();
  }

  // ---------- player input ----------
  async function clickItem(id) {
    if (state.busy || state.ended) return;
    const sel = state.selected;
    if (sel === id) return select(null);

    if (sel) {
      // Try combining two inventory items
      const combo = (S.combos || []).find(
        (c) => ((c.a === sel && c.b === id) || (c.a === id && c.b === sel)) && check(c.when)
      );
      select(null);
      if (combo) return runBusy(combo.do);
      return say(TEXT.cantCombine);
    }

    const item = S.items[id] || { name: id };
    // Items with `interactions` (e.g. a phone) do something when clicked
    const action = (item.interactions || []).find((i) => check(i.when));
    if (action) return runBusy(action.do);

    select(id);
    say(item.desc ? `${item.name} — ${item.desc}` : item.name);
  }

  async function interact(h) {
    if (state.busy || state.ended) return;
    const options = h.interactions || [];
    const using = state.selected;
    let match;
    if (using) {
      match = options.find((i) => i.use === using && check(i.when));
      select(null);
      if (!match) return say(TEXT.cantUse);
    } else {
      match = options.find((i) => !i.use && check(i.when));
      if (!match) return;
    }
    await runBusy(match.do);
  }

  // ---------- actions ----------
  async function runBusy(actions) {
    state.busy = true;
    try {
      await run(actions);
    } finally {
      state.busy = false;
      if (!state.ended) render();
    }
  }

  async function run(actions) {
    for (const a of list(actions)) {
      if (state.ended) return;
      if (a.say != null) say(a.say);
      if (a.link) $('message').append(' ', makeLink(a.link));
      if (a.popup) await popup(a.popup);
      for (const [id, p] of Object.entries(a.pose || {})) state.poses[id] = p;
      if (a.lines) await dialogue(a.lines, a.talk);
      for (const id of list(a.give)) {
        if (!state.inventory.includes(id)) state.inventory.push(id);
        say(TEXT.pickedUp.replace('{item}', S.items[id]?.name || id));
      }
      for (const id of list(a.remove)) state.inventory = state.inventory.filter((x) => x !== id);
      for (const f of list(a.set)) state.flags.add(f);
      for (const f of list(a.unset)) state.flags.delete(f);
      if (a.scare) await scare(a.scare);
      if (a.wait) await sleep(a.wait);
      if (a.code) {
        const ok = await codepad(a.code);
        if (ok === true) await run(a.code.success);
        else if (ok === false) await run(a.code.fail);
      }
      if (a.go) await goTo(a.go);
      if (a.end) return showEnding(a.end);
      render();
    }
  }

  async function goTo(id) {
    if (!S.rooms[id]) return say(`Missing room "${id}" in story.js`);
    state.room = id;
    say('');
    render();
    const entry = (S.rooms[id].onEnter || []).find((i) => check(i.when));
    if (entry) await run(entry.do);
  }

  // ---------- dialogue ----------
  async function dialogue(lines, defaultWho) {
    const box = $('dialogue');
    box.classList.add('show');
    for (const line of list(lines)) {
      const { who = defaultWho, text, pose } = typeof line === 'string' ? { text: line } : line;
      const sp = who ? look(who, pose) : null; // null = narrator
      const portrait = $('dlg-portrait');
      portrait.innerHTML = '';
      picture(portrait, sp);
      $('dlg-name').textContent = sp ? fmt(sp.name) : '';
      const t = $('dlg-text');
      t.classList.toggle('narration', !sp);
      await typeAndWait(t, fmt(text));
    }
    box.classList.remove('show');
  }

  function typeAndWait(el, text) {
    return new Promise((resolve) => {
      let i = 0;
      let done = false;
      el.textContent = '';
      const timer = setInterval(() => {
        i++;
        el.textContent = text.slice(0, i);
        if (i >= text.length) finish();
      }, 22);
      function finish() {
        clearInterval(timer);
        el.textContent = text;
        done = true;
      }
      function advance(e) {
        if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        if (!done) return finish();
        $('dialogue').removeEventListener('click', advance);
        document.removeEventListener('keydown', advance);
        resolve();
      }
      $('dialogue').addEventListener('click', advance);
      document.addEventListener('keydown', advance);
    });
  }

  // ---------- code prompt ----------
  // Resolves true (right), false (wrong) or null (player backed out).
  function codepad(cfg) {
    return new Promise((resolve) => {
      const pad = $('codepad');
      const input = $('code-input');
      $('code-prompt').textContent = fmt(cfg.prompt || 'Enter the code');
      input.value = '';
      pad.classList.add('show');
      setTimeout(() => input.focus(), 0);
      const norm = (s) => String(s).trim().toLowerCase();
      const close = (result) => {
        pad.classList.remove('show');
        $('code-ok').onclick = $('code-cancel').onclick = input.onkeydown = null;
        resolve(result);
      };
      $('code-ok').onclick = () => close(list(cfg.answer).map(norm).includes(norm(input.value)));
      $('code-cancel').onclick = () => close(null);
      input.onkeydown = (e) => {
        if (e.key === 'Enter') $('code-ok').click();
        if (e.key === 'Escape') close(null);
      };
    });
  }

  // ---------- jump scare ----------
  async function scare(cfg) {
    const c = typeof cfg === 'string' ? { text: cfg } : cfg;
    const f = $('flash');
    const stage = $('stage');
    f.textContent = fmt(c.text || '');
    f.style.backgroundImage = c.image ? `url("${c.image}")` : 'none';
    f.classList.remove('on');
    stage.classList.remove('shake');
    void f.offsetWidth; // restart CSS animations
    f.classList.add('on');
    stage.classList.add('shake');
    if (c.sound) new Audio(c.sound).play().catch(() => {});
    await sleep(900);
  }

  // ---------- links & popups ----------
  // A link is a URL string or { text, url }
  function makeLink(l) {
    const { url, text } = typeof l === 'string' ? { url: l } : l;
    const el = document.createElement('a');
    el.href = url;
    el.target = '_blank';
    el.rel = 'noopener';
    el.textContent = fmt(text || url);
    el.style.color = '#e55';
    return el;
  }

  // A window over the room: { title, text, link, button }
  function popup(cfg) {
    return new Promise((resolve) => {
      const el = document.createElement('div');
      el.className = 'overlay panel-center show';
      const h = document.createElement('h1');
      h.textContent = fmt(cfg.title || '');
      const p = document.createElement('p');
      p.textContent = fmt(cfg.text || '');
      el.append(h, p);
      if (cfg.link) {
        const a = makeLink(cfg.link);
        a.style.fontSize = '1.3em';
        el.append(a);
      }
      const b = document.createElement('button');
      b.className = 'btn';
      b.textContent = cfg.button || 'Close';
      b.onclick = () => {
        el.remove();
        resolve();
      };
      el.append(b);
      $('stage').append(el);
    });
  }

  // ---------- ending ----------
  function showEnding(end) {
    state.ended = true;
    $('end-title').textContent = fmt(end.title);
    $('end-text').textContent = fmt(end.text || '');
    $('ending').classList.add('show');
  }

  // ---------- debug: drag to measure hotspot rectangles ----------
  function setupDebug() {
    document.body.classList.add('debug');
    const stage = $('stage');
    let start = null;
    const pct = (e) => {
      const r = stage.getBoundingClientRect();
      return {
        x: +(((e.clientX - r.left) / r.width) * 100).toFixed(1),
        y: +(((e.clientY - r.top) / r.height) * 100).toFixed(1),
      };
    };
    stage.addEventListener('mousedown', (e) => {
      if (e.target.closest('.overlay, .exit')) return;
      start = pct(e);
    });
    stage.addEventListener('mouseup', (e) => {
      if (!start) return;
      const end = pct(e);
      const r = {
        x: Math.min(start.x, end.x),
        y: Math.min(start.y, end.y),
        w: +Math.abs(end.x - start.x).toFixed(1),
        h: +Math.abs(end.y - start.y).toFixed(1),
      };
      start = null;
      if (r.w < 1 && r.h < 1) return;
      const s = `x: ${r.x}, y: ${r.y}, w: ${r.w}, h: ${r.h}`;
      console.log(s);
      say(`📐 ${s}  (copied)`);
      navigator.clipboard?.writeText(s).catch(() => {});
    });
    window.game = { state, run: runBusy }; // poke at it from the console
  }

  // ---------- start ----------
  function init() {
    document.title = fmt(S.title);
    $('title-name').textContent = fmt(S.title);
    $('title-sub').textContent = fmt(S.subtitle || '');
    $('again-btn').onclick = () => location.reload();
    $('start-btn').onclick = () => {
      $('title-screen').classList.remove('show');
      runBusy([...list(S.intro), { go: state.room }]);
    };
    // Preload every pose image so switching poses doesn't flicker
    for (const c of [S.player, ...Object.values(S.characters)]) {
      for (const v of Object.values(c.poses || {})) {
        const src = poseLook(v).image;
        if (src) new Image().src = src;
      }
    }
    if (DEBUG) setupDebug();
    render();
  }

  init();
})();