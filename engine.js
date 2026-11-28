/*
 * Tiny point-and-click engine (Cube Escape style). The game itself lives in story.js.
 *
 * Developer helpers (add to the URL):
 *   ?resetEndings        forget the endings collected in this browser
 */
(() => {
  'use strict';

  const S = window.STORY;
  const params = new URLSearchParams(location.search);
  const TEXT = {
    cantUse: "That doesn't work here.",
    cantCombine: "Those don't go together.",
    pickedUp: 'Picked up: ',
  };

  const state = {
    room: params.get('room') || S.startRoom,
    inventory: [],
    selected: null,
    flags: new Set(),
    poses: {}, // characterId -> current pose name
    busy: false,
    ended: false,
  };
  let checkpoint = null; // snapshot saved by { checkpoint: true }

  const $ = (id) => document.getElementById(id);
  const list = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // Small wrapper so localStorage problems (private mode, file://) never break the game
  const store = {
    get(key, fallback) {
      try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
    },
  };

  // Endings collected so far (kept in the browser between plays)
  const ENDINGS = S.endings || [];
  const ENDINGS_KEY = 'endings:' + S.title;
  if (params.has('resetEndings')) store.set(ENDINGS_KEY, []);
  const collected = new Set(store.get(ENDINGS_KEY, []));

  // Background music (loops forever; starts when the player clicks Begin)
  const music = S.music ? new Audio(S.music) : null;
  if (music) {
    music.loop = true;
    music.volume = S.musicVolume ?? 0.5;
    music.onerror = () => warn(`Missing sound: ${S.music}`);
  }

  function warn(msg) {
    console.warn(msg);
  }

  // ---------- conditions ----------
  // { has, flag, notFlag } — each can be a string or an array. All must be true.
  function check(c) {
    if (!c) return true;
    return (
      list(c.has).every((i) => state.inventory.includes(i)) &&
      list(c.flag).every((f) => state.flags.has(f)) &&
      !list(c.notFlag).some((f) => state.flags.has(f))
    );
  }

  // ---------- characters ----------
  // What a character looks like right now (their current pose)
  function look(id) {
    const c = id === 'player' ? S.player : S.characters[id];
    if (!c) return null;
    const v = c.poses?.[state.poses[id] || c.pose];
    const pose = v == null ? {} : /[./]/.test(v) ? { image: v } : { icon: v };
    return { name: c.name, image: pose.image ?? c.image, icon: pose.icon ?? c.icon };
  }

  // Put an image or emoji icon into an element
  function picture(container, thing) {
    if (thing?.image) {
      const img = document.createElement('img');
      img.className = 'pic';
      img.src = thing.image;
      img.alt = thing.name || '';
      container.append(img);
    } else if (thing?.icon) {
      const span = document.createElement('span');
      span.className = 'pic';
      span.textContent = thing.icon;
      container.append(span);
    }
  }

  // ---------- rendering ----------
  function render() {
    renderRoom();
    renderInventory();
  }

  function renderRoom() {
    const room = S.rooms[state.room];
    $('scene').style.backgroundImage = `url("${room.image}")`;
    $('room-name').textContent = room.name;

    const box = $('hotspots');
    box.innerHTML = '';
    for (const h of room.hotspots || []) {
      if (!check(h.showIf)) continue;
      const el = document.createElement('button');
      el.className = 'hotspot';
      Object.assign(el.style, { left: h.x + '%', top: h.y + '%', width: h.w + '%', height: h.h + '%' });
      // `character: 'YZ'` shows that character's current pose
      picture(el, h.character ? look(h.character) : h);

      el.addEventListener('click', (e) => {
        e.stopPropagation();
        interact(h);
      });
      box.append(el);
    }

    const exits = $('exits');
    exits.innerHTML = '';
    for (const ex of room.exits || []) {
      const b = document.createElement('button');
      b.className = 'exit ' + ex.dir;
      b.textContent = ex.dir === 'left' ? '◀' : '▶';
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        if (state.busy || state.ended) return;
        select(null);
        runBusy([{ go: ex.to }]);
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
        const item = S.items[id];
        slot.classList.add('filled');
        picture(slot, item);
        slot.title = item.name;
        if (state.selected === id) slot.classList.add('selected');
        slot.addEventListener('click', () => clickItem(id));
      }
      inv.append(slot);
    }
  }

  function say(t) {
    $('message').textContent = t;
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
      // Combining two inventory items
      const combo = (S.combos || []).find((c) => (c.a === sel && c.b === id) || (c.a === id && c.b === sel));
      select(null);
      if (combo) return runBusy(combo.do);
      return say(TEXT.cantCombine);
    }

    const item = S.items[id];
    // Items with `interactions` (the phone, the contacts) do something when clicked
    const action = (item.interactions || []).find((i) => check(i.when));
    if (action) return runBusy(action.do);

    select(id);
    say(`${item.name} — ${item.desc}`);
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
      if (a.popup) await popup(a.popup);
      for (const [id, p] of Object.entries(a.pose || {})) state.poses[id] = p;
      if (a.lines) await dialogue(a.lines, a.talk);
      for (const id of list(a.give)) {
        if (!state.inventory.includes(id)) state.inventory.push(id);
        say(TEXT.pickedUp + S.items[id].name);
      }
      for (const id of list(a.remove)) state.inventory = state.inventory.filter((x) => x !== id);
      for (const f of list(a.set)) state.flags.add(f);
      for (const f of list(a.unset)) state.flags.delete(f);
      if (a.scare) await scare(a.scare);
      if (a.code) await code(a.code);
      if (a.checkpoint) checkpoint = snapshot();
      if (a.go) await goTo(a.go);
      if (a.end) return showEnding(a.end);
      render();
    }
  }

  async function goTo(id) {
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
      const { who = defaultWho, text } = typeof line === 'string' ? { text: line } : line;
      const sp = who ? look(who) : null; // null = narrator
      const portrait = $('dlg-portrait');
      portrait.innerHTML = '';
      picture(portrait, sp);
      $('dlg-name').textContent = sp ? sp.name : '';
      const t = $('dlg-text');
      t.classList.toggle('narration', !sp);
      await typeAndWait(t, text);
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

  // ---------- keypad ----------
  // { prompt, answer, success, fail } or { prompt, options: [{ answer, when, do }], fail }
  async function code(cfg) {
    const typed = await codepad(cfg.prompt);
    if (typed === null) return; // player backed out
    // Ignore case, spaces and dashes: "HEY-10-TEA" = "hey10tea"
    const norm = (v) => String(v).toLowerCase().replace(/[^a-z0-9]/g, '');
    const options = [
      ...(cfg.options || []),
      ...(cfg.answer != null ? [{ answer: cfg.answer, do: cfg.success }] : []),
    ];
    const hit = options.find((o) => check(o.when) && list(o.answer).map(norm).includes(norm(typed)));
    await run(hit ? hit.do : cfg.fail);
  }

  // Resolves with what the player typed, or null if they backed out
  function codepad(prompt) {
    return new Promise((resolve) => {
      const pad = $('codepad');
      const input = $('code-input');
      $('code-prompt').textContent = prompt;
      input.value = '';
      pad.classList.add('show');
      setTimeout(() => input.focus(), 0);
      const close = (result) => {
        pad.classList.remove('show');
        $('code-ok').onclick = $('code-cancel').onclick = input.onkeydown = null;
        resolve(result);
      };
      $('code-ok').onclick = () => close(input.value);
      $('code-cancel').onclick = () => close(null);
      input.onkeydown = (e) => {
        if (e.key === 'Enter') close(input.value);
        if (e.key === 'Escape') close(null);
      };
    });
  }

  // ---------- jump scare ----------
  async function scare(cfg) {
    const c = typeof cfg === 'string' ? { text: cfg } : cfg;
    const f = $('flash');
    const stage = $('stage');
    f.textContent = c.text || '';
    f.style.backgroundImage = c.image ? `url("${c.image}")` : 'none';
    f.classList.remove('on');
    stage.classList.remove('shake');
    void f.offsetWidth; // restart the CSS animations
    f.classList.add('on');
    stage.classList.add('shake');
    if (c.sound) new Audio(c.sound).play().catch(() => warn(`Missing sound: ${c.sound}`));
    await sleep(2000);
  }

  // ---------- popup window ----------
  // { title, text, link: { text, url } }
  function popup(cfg) {
    return new Promise((resolve) => {
      const el = document.createElement('div');
      el.className = 'overlay panel-center show';
      const h = document.createElement('h1');
      h.textContent = cfg.title || '';
      const p = document.createElement('p');
      p.textContent = cfg.text || '';
      el.append(h, p);
      if (cfg.link) {
        const a = document.createElement('a');
        a.className = 'popup-link';
        a.href = cfg.link.url;
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = cfg.link.text || cfg.link.url;
        el.append(a);
      }
      const b = document.createElement('button');
      b.className = 'btn';
      b.textContent = 'Close';
      b.onclick = () => {
        el.remove();
        resolve();
      };
      el.append(b);
      $('stage').append(el);
    });
  }

  // ---------- checkpoint ----------
  function snapshot() {
    return {
      room: state.room,
      inventory: [...state.inventory],
      flags: [...state.flags],
      poses: { ...state.poses },
    };
  }

  function restore(snap) {
    Object.assign(state, {
      room: snap.room,
      inventory: [...snap.inventory],
      flags: new Set(snap.flags),
      poses: { ...snap.poses },
      selected: null,
      busy: false,
      ended: false,
    });
    $('ending').classList.remove('show');
    say(S.checkpointText || '');
    render();
  }

  // ---------- endings tracker ----------
  function endingsWidget(justEarned) {
    const box = document.createElement('div');
    box.className = 'endings-widget';
    const label = document.createElement('div');
    label.textContent = `Endings found: ${collected.size} / ${ENDINGS.length}`;
    const chips = document.createElement('div');
    chips.className = 'endings-list';
    ENDINGS.forEach((e, i) => {
      const chip = document.createElement('span');
      const got = collected.has(e.id);
      chip.textContent = `${i + 1}. ${got ? e.title : '???'}`;
      if (got) chip.classList.add('got');
      if (e.id === justEarned) chip.classList.add('new');
      chips.append(chip);
    });
    box.append(label, chips);
    return box;
  }

  // Put the tracker into a screen, just before `beforeEl`
  function placeWidget(screen, beforeEl, justEarned) {
    if (!ENDINGS.length) return;
    screen.querySelector('.endings-widget')?.remove();
    screen.insertBefore(endingsWidget(justEarned), beforeEl);
  }

  function updateHud() {
    if (ENDINGS.length) $('endings-hud').textContent = `ENDINGS ${collected.size}/${ENDINGS.length}`;
  }

  // ---------- ending ----------
  // { end: { id, title, text } } — id matches one of S.endings
  function showEnding(end) {
    state.ended = true;
    collected.add(end.id);
    store.set(ENDINGS_KEY, [...collected]);
    $('end-title').textContent = end.title;
    $('end-text').textContent = end.text || '';

    const back = $('checkpoint-btn');
    back.textContent = S.checkpointButton || '↺ Go back';
    back.style.display = checkpoint ? '' : 'none';
    back.onclick = () => restore(checkpoint);

    placeWidget($('ending'), back, end.id);
    updateHud();
    $('ending').classList.add('show');
  }

  // ---------- music on/off button ----------
  function setupMusic() {
    const btn = $('mute-btn');
    if (!music) return btn.remove();
    let muted = store.get('muted', false);
    const apply = () => {
      music.muted = muted;
      btn.textContent = muted ? '🔇' : '🔊';
      btn.title = muted ? 'Turn music on' : 'Turn music off';
    };
    apply();
    btn.onclick = () => {
      muted = !muted;
      store.set('muted', muted);
      apply();
      if (!muted) music.play().catch(() => {});
    };
  }

  // ---------- start ----------
  function preloadImages() {
    // Every image named anywhere in story.js, so nothing pops in late
    const images = new Set();
    (function walk(v) {
      if (typeof v === 'string') {
        if (/\.(png|jpe?g|gif|webp|svg)$/i.test(v)) images.add(v);
      } else if (v && typeof v === 'object') {
        Object.values(v).forEach(walk);
      }
    })(S);
    for (const src of images) {
      const img = new Image();
      img.onerror = () => warn(`Missing image: ${src}`);
      img.src = src;
    }
  }

  function init() {
    document.title = S.title;
    $('title-name').textContent = S.title;
    $('again-btn').onclick = () => location.reload();
    $('start-btn').onclick = () => {
      $('title-screen').classList.remove('show');
      music?.play().catch(() => {});
      runBusy([...list(S.intro), { go: state.room }]);
    };
    preloadImages();
    setupMusic();
    placeWidget($('title-screen'), $('start-btn'));
    updateHud();
    render();
  }

  init();
})();