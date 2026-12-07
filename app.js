/* Kick Tracker: app de entrenamiento de pateo (karate jodan + kickboxing) */
'use strict';

// ---------- Almacenamiento ----------
const STORE_KEY = 'kicktracker.v1';
const memStore = {};
const storage = {
  get() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || null; }
    catch (e) { return memStore.v ? JSON.parse(memStore.v) : null; }
  },
  set(v) {
    const s = JSON.stringify(v);
    try { localStorage.setItem(STORE_KEY, s); } catch (e) { memStore.v = s; }
  },
};

const defaultState = () => ({
  profile: null,          // {name, goal, experience, days, flexDays, dojoDays, dojoMinutes, heightCm, startDate}
  levels: {},             // exId -> {level, recent:['up'|'hold'|'fail'], maxed, variant}
  assessments: [],        // [{date, values:{metricId:number}}]; [0] = baseline
  history: [],            // [{id, date, key, name, results:[{id,level,done,rate,count}], rpe, minutes, changes}]
  external: [],           // [{id, date, type, minutes, rpe}] dojo, clase, torneo…
  technique: [],          // [{id, date, kick, scores:{criterio:1-5}, note}]
  videos: {},             // clave de VIDEO_LABELS -> URL (solo en los datos del usuario)
  custom: [],             // [{id, name, exercises:[ids]}]
  lastReaction: null,     // {ms, date, errors, type:'choice'}
  lightWeek: null,        // inicio de la semana marcada como ligera a mano
});

const CORE_KEYS = ['profile', 'levels', 'assessments', 'custom', 'lastReaction', 'external', 'technique', 'videos', 'lightWeek', 'updatedAt'];

function normalizeState(s) {
  const st = Object.assign(defaultState(), s || {});
  ['history', 'external', 'technique', 'assessments', 'custom'].forEach((k) => { if (!Array.isArray(st[k])) st[k] = []; });
  if (!st.videos || typeof st.videos !== 'object') st.videos = {};
  if (!st.levels || typeof st.levels !== 'object') st.levels = {};
  // Cada sesión necesita un id estable para fusionar historiales entre dispositivos
  st.history.forEach((h, i) => { if (!h.id) h.id = 's' + (Date.parse(h.date) + i); });
  if (st.profile) {
    const p = st.profile;
    if (p.flexDays === undefined) p.flexDays = 3;
    if (!p.dojoMinutes) p.dojoMinutes = 60;
    if (!Array.isArray(p.trainDays) || p.trainDays.length < MIN_TRAIN_DAYS) p.trainDays = (DEFAULT_TRAIN_DAYS[p.days] || DEFAULT_TRAIN_DAYS[3]).slice();
    if (!Array.isArray(p.dojoWeekdays)) p.dojoWeekdays = [];
    p.days = p.trainDays.length;
  }
  return st;
}

let state = normalizeState(storage.get());
const save = () => { state.updatedAt = Date.now(); storage.set(state); Sync.schedule(); };

// ---------- Sincronización con la cuenta de Claude ----------
// Si la app corre dentro de claude.ai, los datos se guardan también en la nube privada del usuario
// (data/users/<id>/), y así se ven igual en el celular y en la PC. Fuera de claude.ai, solo localStorage.
const Sync = {
  db: null, uid: null, status: 'local', written: {}, timer: null, busy: false, again: false,
  label() {
    return {
      local: 'Guardado solo en este dispositivo',
      loading: 'Cargando tus datos de la nube…',
      saving: 'Guardando en la nube…',
      synced: '✓ Sincronizado con tu cuenta de Claude',
      error: '⚠ Sin conexión con la nube; guardado en este dispositivo',
    }[this.status];
  },
  setStatus(st) {
    this.status = st;
    document.querySelectorAll('.sync-status').forEach((el) => { el.textContent = this.label(); el.dataset.st = st; });
  },
  async init() {
    if (!window.claude || typeof window.claude.use !== 'function') return;
    try {
      const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
      if (!db || !user) return;
      const uid = await user.id();
      if (!uid) return;
      this.db = db; this.uid = uid; this.setStatus('loading');
      const snap = await Promise.race([
        db.collection('data/users/' + uid).get(),
        new Promise((_, rej) => setTimeout(() => rej({ code: 'timeout' }), 10000)),
      ]);
      let remoteCore = null; const remoteHist = [];
      snap.docs.forEach((d) => {
        const v = d.data();
        if (!v) return;
        this.written[d.id] = JSON.stringify(v);
        if (d.id === 'core') remoteCore = v;
        else if (d.id.startsWith('h-') && Array.isArray(v.sessions)) remoteHist.push(...v.sessions);
      });
      const localEmpty = !state.history.length && !state.assessments.length;
      if (remoteCore && ((remoteCore.updatedAt || 0) > (state.updatedAt || 0) || (localEmpty && remoteCore.profile))) {
        CORE_KEYS.forEach((k) => { if (remoteCore[k] !== undefined) state[k] = JSON.parse(JSON.stringify(remoteCore[k])); });
      }
      const ids = new Set(state.history.map((h) => h.id));
      remoteHist.forEach((h) => { if (h && h.id && !ids.has(h.id)) { state.history.push(JSON.parse(JSON.stringify(h))); ids.add(h.id); } });
      state.history.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : String(a.id).localeCompare(String(b.id))));
      state = normalizeState(state);
      storage.set(state);
      this.setStatus('synced');
      if (!session && !rtTest && !reactionRun && !testRun) render();
      this.flush();
    } catch (e) {
      this.setStatus(this.db ? 'error' : 'local');
      if (this.db) setTimeout(() => { this.written = {}; this.init(); }, 15000);
    }
  },
  docs() {
    const core = {};
    CORE_KEYS.forEach((k) => { core[k] = state[k] === undefined ? null : state[k]; });
    core.updatedAt = state.updatedAt || 0;
    const out = { core };
    state.history.forEach((h) => { const k = 'h-' + h.date.slice(0, 7); (out[k] = out[k] || { sessions: [] }).sessions.push(h); });
    return out;
  },
  schedule() {
    if (!this.db || this.status === 'loading') return;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.flush(), 1200);
  },
  async flush() {
    if (!this.db) return;
    if (this.busy) { this.again = true; return; }
    this.busy = true;
    try {
      const docs = this.docs();
      for (const [k, v] of Object.entries(docs)) {
        const str = JSON.stringify(v);
        if (this.written[k] === str) continue;
        this.setStatus('saving');
        await this.db.doc(`data/users/${this.uid}/${k}`).set(JSON.parse(str));
        this.written[k] = str;
      }
      for (const k of Object.keys(this.written)) {
        if (!docs[k]) { await this.db.doc(`data/users/${this.uid}/${k}`).delete(); delete this.written[k]; }
      }
      this.setStatus('synced');
    } catch (e) {
      this.setStatus('error');
      if (!e || e.code === 'unavailable' || e.code === 'resource_exhausted') setTimeout(() => this.flush(), 5000 + Math.random() * 3000);
    }
    this.busy = false;
    if (this.again) { this.again = false; this.flush(); }
  },
};

// ---------- Utilidades ----------
const $ = (sel, el = document) => el.querySelector(sel);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
// Fecha local del teléfono (no UTC: en México, de noche UTC ya es el día siguiente)
const ymd = (x) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
const today = () => ymd(new Date());
const daysBetween = (a, b) => Math.floor((new Date(b) - new Date(a)) / 86400000);
const fmtDate = (d) => new Date(d + 'T12:00:00').toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' });
const fmtShort = (d) => new Date(d + 'T12:00:00').toLocaleDateString('es', { day: 'numeric', month: 'short' });
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const round1 = (x) => Math.round(x * 10) / 10;
const median = (arr) => { const a = arr.slice().sort((x, y) => x - y); const m = Math.floor(a.length / 2); return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };
const safeUrl = (u) => (typeof u === 'string' && /^https:\/\/[^\s"'<>]+$/.test(u.trim()) ? u.trim() : null);

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2800);
}

// Diálogo de confirmación propio (los diálogos nativos están bloqueados en algunos visores)
function ask(msg, okLabel = 'Aceptar') {
  return new Promise((resolve) => {
    const d = $('#dialog');
    d.innerHTML = `<div class="dlg"><p>${esc(msg)}</p><div class="btns"><button class="btn" data-dlg="0">Cancelar</button><button class="btn primary" data-dlg="1">${esc(okLabel)}</button></div></div>`;
    d.className = 'dialog show';
    d.onclick = (e) => {
      const b = e.target.closest('[data-dlg]');
      if (!b && e.target !== d) return;
      d.className = 'dialog'; d.innerHTML = ''; d.onclick = null;
      resolve(!!b && b.dataset.dlg === '1');
    };
  });
}

// Audio y voz
let audioCtx;
function beep(freq = 880, ms = 150) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.frequency.value = freq; o.connect(g); g.connect(audioCtx.destination);
    g.gain.setValueAtTime(0.25, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + ms / 1000);
    o.start(); o.stop(audioCtx.currentTime + ms / 1000);
  } catch (e) { /* sin audio */ }
}
function say(text) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'es-ES'; u.rate = 1.15;
  speechSynthesis.speak(u);
}
let wakeLock = null;
async function keepAwake(on) {
  try {
    if (on && 'wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen');
    else if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch (e) { /* no soportado */ }
}

// ---------- Programa ----------
function addDays(d, n) { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return ymd(x); }
// Lunes de la semana de una fecha
function mondayOf(d) { const x = new Date(d + 'T12:00:00'); return addDays(d, -((x.getDay() + 6) % 7)); }
const weekdayOf = (d) => new Date(d + 'T12:00:00').getDay();
// Las semanas del programa van de lunes a domingo. Si empiezas de lunes a miércoles, la semana 1 es esa;
// si empiezas de jueves a domingo, esos días son de arranque y la semana 1 completa empieza el lunes siguiente.
function programWeek() {
  if (!state.profile) return { week: 1, cycle: 1, weekStart: mondayOf(today()) };
  const base = mondayOf(addDays(state.profile.startDate, 4));
  // Días de arranque antes del primer lunes: cuentan como semana 1, con su propia semana de calendario
  if (daysBetween(base, today()) < 0) return { week: 1, cycle: 1, weekStart: mondayOf(today()), weeksDone: 0 };
  const d = daysBetween(base, today());
  const w = Math.floor(d / 7);
  return { week: (w % 12) + 1, cycle: Math.floor(w / 12) + 1, weekStart: addDays(base, w * 7), weeksDone: w };
}
function currentPhase() {
  const { week } = programWeek();
  return PHASES.find((p) => p.weeks.includes(week));
}
function isLightWeek() {
  const { week, weekStart } = programWeek();
  return LIGHT_WEEKS.includes(week) || state.lightWeek === weekStart;
}
function sessionKeys() {
  const p = state.profile;
  const keys = (WEEK_SPLITS[p.trainDays.length] || WEEK_SPLITS[3]).slice();
  const swap = GOAL_SWAP[p.goal] || {};
  return keys.map((k) => swap[k] || k);
}

// Reparte las sesiones en los días elegidos. Prueba todas las combinaciones y se queda con la que
// menos reglas rompe: ≥48 h entre sesiones B, nada de D el día antes de B, B lejos del dojo.
let scheduleCache = { sig: '', val: null };
function weekSchedule() {
  const p = state.profile;
  const sig = JSON.stringify([p.trainDays, p.dojoWeekdays, p.flexDays, p.goal]);
  if (scheduleCache.sig === sig) return scheduleCache.val;
  const days = WEEK_ORDER.filter((d) => p.trainDays.includes(d));   // en orden lunes → domingo
  const keys = sessionKeys();
  const pos = (wd) => WEEK_ORDER.indexOf(wd);
  const dojo = new Set(p.dojoWeekdays || []);
  const gap = (a, b) => { const g = Math.abs(pos(a) - pos(b)); return Math.min(g, 7 - g); };
  const prevDay = (wd) => (wd + 6) % 7;
  const score = (assign) => {   // assign[i] = sesión del día days[i]
    let s = 0; const issues = [];
    const bDays = days.filter((_, i) => assign[i] === 'B');
    for (let i = 0; i < bDays.length; i++) for (let j = i + 1; j < bDays.length; j++) {
      if (gap(bDays[i], bDays[j]) < 2) { s += 10; issues.push('Dos sesiones de potencia quedan en días seguidos.'); }
    }
    days.forEach((d, i) => {
      if (assign[i] !== 'B') return;
      const before = days.indexOf(prevDay(d));
      if (before >= 0 && assign[before] === 'D') { s += 5; issues.push(`El kickboxing del ${WEEKDAYS_LONG[prevDay(d)]} queda justo antes de la potencia.`); }
      if (dojo.has(d)) { s += 3; issues.push(`La potencia del ${WEEKDAYS_LONG[d]} coincide con el dojo: hazla antes de la clase o con energía.`); }
      if (dojo.has(prevDay(d))) s += 1;
    });
    // Repartir: evita la misma sesión en días seguidos
    days.forEach((d, i) => days.forEach((e, j) => { if (i < j && assign[i] === assign[j] && gap(d, e) < 2) s += 2; }));
    return { s, issues: [...new Set(issues)] };
  };
  let best = null;
  const perm = (arr, cur) => {
    if (!arr.length) {
      const r = score(cur);
      if (!best || r.s < best.s) best = { s: r.s, issues: r.issues, assign: cur.slice() };
      return;
    }
    const seen = new Set();
    arr.forEach((k, i) => { if (seen.has(k)) return; seen.add(k); perm([...arr.slice(0, i), ...arr.slice(i + 1)], [...cur, k]); });
  };
  perm(keys, []);
  const sessions = days.map((d, i) => ({ day: d, key: best.assign[i] }));
  // Sesiones F: primero después del dojo, luego después de una sesión que no sea de potencia, luego días libres
  const byDay = Object.fromEntries(sessions.map((x) => [x.day, x.key]));
  // Dentro de cada grupo, se elige el día más alejado de las F ya puestas, para repartirlas en la semana
  const tiers = [
    WEEK_ORDER.filter((d) => dojo.has(d)),
    WEEK_ORDER.filter((d) => byDay[d] && byDay[d] !== 'B' && !dojo.has(d)),
    WEEK_ORDER.filter((d) => !byDay[d] && !dojo.has(d)),
    WEEK_ORDER.filter((d) => byDay[d] === 'B' && !dojo.has(d)),
  ];
  const flexDaysList = [];
  const nF = Number(p.flexDays) || 0;
  tiers.forEach((tier) => {
    const pool = tier.slice();
    while (flexDaysList.length < nF && pool.length) {
      pool.sort((a, b) => {
        const da = flexDaysList.length ? Math.min(...flexDaysList.map((x) => gap(a, x))) : 0;
        const db = flexDaysList.length ? Math.min(...flexDaysList.map((x) => gap(b, x))) : 0;
        const sa = flexDaysList.reduce((t, x) => t + gap(a, x), 0), sb = flexDaysList.reduce((t, x) => t + gap(b, x), 0);
        return db - da || sb - sa || pos(a) - pos(b);
      });
      flexDaysList.push(pool.shift());
    }
  });
  const val = { sessions, flex: new Set(flexDaysList), dojo, issues: best.issues };
  scheduleCache = { sig, val };
  return val;
}
// Sesiones A-D de la semana, en el orden de los días
function weekPlan() { return weekSchedule().sessions.map((x) => x.key); }
function expandIds(ids) {
  const { week } = programWeek();
  return ids.flatMap((id) => (id === 'PLYO' ? (PLYO_BY_WEEK[week] || ['p1']) : [id]));
}
function sessionFor(key) {
  const t = TEMPLATES[currentPhase().id][key];
  return { key, name: t.name, exercises: [...WARMUP, ...expandIds(t.main), ...t.cool] };
}
function nextFlex() {
  const n = state.history.filter((h) => h.key && h.key[0] === 'F').length;
  const fs = FLEX_SESSIONS[n % FLEX_SESSIONS.length];
  return { key: fs.key, name: fs.name, exercises: [...FLEX_WARMUP, ...fs.main] };
}
function weekProgress() {
  const { weekStart } = programWeek();
  const done = state.history.filter((h) => h.date >= weekStart && h.key && h.key.length === 1);
  const plan = weekPlan();
  const marks = plan.map(() => false);
  done.forEach((h) => {
    const i = plan.findIndex((k, idx) => k === h.key && !marks[idx]);
    if (i >= 0) marks[i] = true;
  });
  const flexDone = state.history.filter((h) => h.date >= weekStart && h.key && h.key[0] === 'F').length;
  return { plan, marks, flexDone };
}

// ---------- Carga y cumplimiento ----------
const sessionLoad = (h) => (Number(h.rpe) || 0) * (Number(h.minutes) || 0);
function weekRange(offset) {
  const { weekStart } = programWeek();
  const a = addDays(weekStart, -7 * offset);
  return [a, addDays(a, 7)];
}
function weekLoad(offset) {
  const [a, b] = weekRange(offset);
  const app = state.history.filter((h) => h.date >= a && h.date < b).reduce((s, h) => s + sessionLoad(h), 0);
  const ext = state.external.filter((x) => x.date >= a && x.date < b).reduce((s, x) => s + sessionLoad(x), 0);
  return { start: a, app, ext, total: app + ext };
}
function adherence() {
  // % de sesiones planeadas (A-D + F) completadas en las últimas 4 semanas completas
  const { weeksDone } = programWeek();
  const n = Math.min(4, weeksDone || 0);
  if (!n) return null;
  const perWeek = weekPlan().length + (Number(state.profile.flexDays) || 0);
  let done = 0;
  for (let o = 1; o <= n; o++) {
    const [a, b] = weekRange(o);
    done += Math.min(perWeek, state.history.filter((h) => h.date >= a && h.date < b && h.key && h.key !== 'custom' && h.key !== 'Y').length);
  }
  return Math.round((done / (perWeek * n)) * 100);
}
function lightSuggested() {
  if (isLightWeek()) return false;
  const last = state.history.slice(-3);
  const highRpe = last.length === 3 && last.reduce((s, h) => s + (h.rpe || 0), 0) / 3 >= 8.5;
  const since = addDays(today(), -7);
  const downs = state.history.filter((h) => h.date >= since).reduce((s, h) => s + (h.changes || []).filter((c) => c.dir === 'down').length, 0);
  return highRpe || downs >= 3;
}

// ---------- Niveles y evaluación ----------
function metricScore(m, value) {
  if (value === undefined || value === null || value === '' || isNaN(value)) return null;
  let v = Number(value);
  if (m.ratio) {
    const h = state.profile?.heightCm;
    if (!h) return null;
    v = v / h;
  }
  let s = 1;
  m.th.forEach((t) => { if (m.dir === 'up' ? v >= t : v <= t) s++; });
  return s;
}
function pillarScores(values) {
  const out = {};
  Object.keys(PILLARS).forEach((p) => {
    const ms = METRICS.filter((m) => m.pillar === p).map((m) => metricScore(m, values[m.id])).filter((x) => x !== null);
    out[p] = ms.length ? ms.reduce((a, b) => a + b, 0) / ms.length : null;
  });
  Object.entries(PILLAR_FALLBACK).forEach(([p, src]) => { if (out[p] === null) out[p] = out[src]; });
  if (out.end === null) out.end = out.spd;
  return out;
}
const EXP_LEVEL = { principiante: 1, intermedio: 2, avanzado: 3 };
function initLevels(values) {
  const base = EXP_LEVEL[state.profile.experience] || 1;
  const scores = values ? pillarScores(values) : {};
  Object.entries(EXERCISES).forEach(([id, ex]) => {
    const sc = scores[ex.pillar];
    // Puntuación del pilar → nivel de inicio (máx. 4: el 5 se gana entrenando)
    const level = sc != null ? clamp(Math.floor(sc), 1, 4) : base;
    state.levels[id] = { level, recent: [], maxed: false, variant: state.levels[id]?.variant || 0 };
  });
}
function lvl(id) {
  let L = state.levels[id];
  if (!L) L = state.levels[id] = { level: EXP_LEVEL[state.profile?.experience] || 1, recent: [] };
  if (!Array.isArray(L.recent)) { L.recent = []; delete L.ok; delete L.fail; }
  return L;
}
function dose(id, level) {
  const ex = EXERCISES[id];
  const L = level || lvl(id).level;
  const [sets, amt] = ex.levels[L - 1];
  const s = isLightWeek() ? Math.max(1, Math.round(sets * 0.6)) : sets;
  return { sets: s, amt, unit: ex.unit, perSide: ex.perSide, rest: ex.rest };
}
function doseText(id, level) {
  const d = dose(id, level);
  const amt = d.unit === 'pyr' ? `pirámide 1→${d.amt}→1` : `${d.amt}${d.unit === 's' ? ' s' : ''}`;
  return `${d.sets} × ${amt}${d.perSide ? ' por lado' : ''}`;
}
const NO_RATING = ['warm', 'mob', 'cool', 'pflex', 'seiza'];
const needsRating = (id) => !NO_RATING.includes(EXERCISES[id].pillar);
const PERF_PILLARS = ['pow', 'spd', 'kb', 'end'];

// Progresión por ejercicio:
// - sube si 2 de las últimas 3 veces fueron "fácil" (o, sin valoración, completado con RPE de sesión ≤ 7);
// - baja tras 2 veces seguidas sin completarlo, o "al límite" con RPE de sesión ≥ 9;
// - un ejercicio saltado no cuenta; en semanas ligeras no hay cambios.
function applyProgression(results, rpe) {
  if (isLightWeek()) return [];
  const changes = [];
  results.forEach((r) => {
    if (!EXERCISES[r.id]) return;
    const L = lvl(r.id);
    let o;
    if (!r.done) o = 'fail';
    else if (r.rate === 'easy') o = 'up';
    else if (r.rate === 'ok') o = 'hold';
    else if (r.rate === 'hard') o = rpe >= 9 ? 'fail' : 'hold';
    else o = rpe <= 7 ? 'up' : 'hold';
    L.recent = [...L.recent, o].slice(-3);
    const ups = L.recent.filter((x) => x === 'up').length;
    const last2fail = L.recent.length >= 2 && L.recent.slice(-2).every((x) => x === 'fail');
    if (ups >= 2) {
      L.recent = [];
      if (L.level < 5) { L.level++; changes.push({ id: r.id, dir: 'up', level: L.level }); }
      else if (!L.maxed) { L.maxed = true; changes.push({ id: r.id, dir: 'maxed', level: 5 }); }
    } else if (last2fail && L.level > 1) {
      L.level--; L.recent = []; L.maxed = false;
      changes.push({ id: r.id, dir: 'down', level: L.level });
    }
  });
  return changes;
}
function retestDue() {
  if (!state.assessments.length) return true;
  const last = state.assessments[state.assessments.length - 1].date;
  const { weekStart } = programWeek();
  if (isLightWeek() && last < weekStart) return true;
  return daysBetween(last, today()) >= 35;
}

// ---------- Navegación ----------
let view = 'today';
let session = null;     // reproductor activo
let reactionRun = null;
let rtTest = null;
let testRun = null;

function go(v) {
  if (session && v !== 'session') {
    ask('¿Salir de la sesión? Se perderá el progreso.', 'Salir').then((ok) => { if (ok) { endSession(); go(v); } });
    return;
  }
  view = v; render();
  window.scrollTo(0, 0);
}

function render() {
  const app = $('#app');
  document.querySelectorAll('nav button').forEach((b) => b.classList.toggle('active', b.dataset.go === view));
  $('nav').style.display = (!state.profile || view === 'session' || view === 'assess') ? 'none' : '';
  if (!state.profile) { app.innerHTML = viewOnboarding(); return; }
  const views = { today: viewToday, progress: viewProgress, reaction: viewReaction, library: viewLibrary, profile: viewProfile, session: viewSession, assess: viewAssess, builder: viewBuilder, technique: viewTechnique };
  app.innerHTML = (views[view] || viewToday)();
  if (view === 'session') sessionMount();
}

// ---------- Vistas ----------
const GOAL_LABEL = { jodan_kb: 'Jodan + Kickboxing', kumite: 'Kumite', kata: 'Kata', general: 'General' };

function viewOnboarding() {
  return `
  <section class="hero">
    <div class="logo">蹴</div>
    <h1>Kick Tracker</h1>
    <p class="muted">Entrenamiento de pateo: patada a la cara como parte del arte marcial y patadas funcionales de kickboxing. Plan de 12 semanas que se adapta a ti.</p>
  </section>
  <form class="card" id="profileForm">
    <h2>Tu perfil</h2>
    ${profileFields({ name: '', goal: 'jodan_kb', experience: 'intermedio', trainDays: [2, 4, 6], dojoWeekdays: [], flexDays: 3, dojoMinutes: 60, heightCm: '' })}
    <button class="btn primary block" type="submit">Continuar → evaluación inicial</button>
  </form>
  <p class="sync-status small center-text" data-st="${Sync.status}">${esc(Sync.label())}</p>`;
}
function profileFields(p) {
  const opt = (v, cur, label) => `<option value="${v}" ${String(v) === String(cur) ? 'selected' : ''}>${label}</option>`;
  return `
    <label>Nombre<input name="name" value="${esc(p.name)}" placeholder="Opcional"></label>
    <label>Objetivo
      <select name="goal">${opt('jodan_kb', p.goal, 'Jodan + Kickboxing')}${opt('kumite', p.goal, 'Kumite deportivo')}${opt('kata', p.goal, 'Kata')}${opt('general', p.goal, 'General')}</select>
    </label>
    <label>Experiencia
      <select name="experience">${opt('principiante', p.experience, 'Principiante (< 2 años)')}${opt('intermedio', p.experience, 'Intermedio (2-5 años)')}${opt('avanzado', p.experience, 'Avanzado / competidor')}</select>
    </label>
    <fieldset class="days-pick">
      <legend>¿Qué días quieres entrenar con la app? <small class="muted">— mínimo ${MIN_TRAIN_DAYS}, máximo ${MAX_TRAIN_DAYS}</small></legend>
      <div class="day-chips">${WEEK_ORDER.map((d) => `<label class="day-chip"><input type="checkbox" name="trainDays" value="${d}" ${(p.trainDays || []).includes(d) ? 'checked' : ''}><span>${WEEKDAYS[d]}</span></label>`).join('')}</div>
      <small class="muted">La app reparte las sesiones en esos días: deja 48 h entre las de potencia, evita el kickboxing justo antes de potencia y aleja la potencia del dojo.</small>
    </fieldset>
    <fieldset class="days-pick">
      <legend>¿Qué días vas al dojo o a clase? <small class="muted">— opcional</small></legend>
      <div class="day-chips">${WEEK_ORDER.map((d) => `<label class="day-chip dojo"><input type="checkbox" name="dojoWeekdays" value="${d}" ${(p.dojoWeekdays || []).includes(d) ? 'checked' : ''}><span>${WEEKDAYS[d]}</span></label>`).join('')}</div>
    </fieldset>
    <div class="grid2">
      <label>Sesiones de flexibilidad F por semana<select name="flexDays">${[0,1,2,3,4].map((d) => opt(d, p.flexDays, d)).join('')}</select></label>
      <label>Minutos por clase de dojo<input name="dojoMinutes" type="number" inputmode="numeric" min="15" max="240" value="${esc(p.dojoMinutes || 60)}"></label>
    </div>
    <label>Estatura (cm) <small class="muted">— para la altura de patada relativa y tu meta jodan</small>
      <input name="heightCm" type="number" inputmode="numeric" min="100" max="230" value="${esc(p.heightCm)}" required>
    </label>`;
}

function viewToday() {
  const p = state.profile;
  const { week, cycle, weekStart } = programWeek();
  const phase = currentPhase();
  const light = isLightWeek();
  const { plan, marks, flexDone } = weekProgress();
  const nextIdx = marks.indexOf(false);
  const due = retestDue();
  const lastSessions = state.history.slice(-3).reverse();
  const flex = nextFlex();
  const flexDays = Number(p.flexDays) || 0;
  const extWeek = state.external.filter((x) => x.date >= weekStart);
  const sched = weekSchedule();
  const todayWd = weekdayOf(today());
  return `
  <header class="top">
    <div>
      <div class="muted small">Ciclo ${cycle} · Semana ${week}/12</div>
      <h1>${p.name ? 'Hola, ' + esc(p.name) : 'Hoy'}</h1>
    </div>
    <span class="chip">${esc(GOAL_LABEL[p.goal] || p.goal)}</span>
  </header>
  ${todayCard(sched, marks, flexDone, flex)}

  <div class="card phase">
    <div class="phase-bar">${PHASES.map((ph) => ph.weeks.map((w) => `<i class="${w === week ? 'now' : w < week ? 'past' : ''} ${LIGHT_WEEKS.includes(w) ? 'light' : ''}" title="Semana ${w}"></i>`).join('')).join('')}</div>
    <h2>Fase: ${esc(phase.name)}${light ? ' · semana ligera' : ''}</h2>
    <p class="muted">${esc(phase.desc)}</p>
    ${light ? '<p class="small"><b>Semana ligera:</b> volumen −40 % y sin subir niveles. Es la semana de tests y de autoevaluación técnica, con el cuerpo fresco.</p>' : ''}
  </div>

  ${lightSuggested() ? `
  <div class="card alert">
    <h3>🔋 Tu cuerpo pide una semana ligera</h3>
    <p class="muted small">Tus últimas sesiones fueron muy duras o bajaste varios niveles esta semana. Una semana con menos volumen suele recuperar el rendimiento.</p>
    <button class="btn" data-action="forceLight">Hacer esta semana ligera</button>
  </div>` : ''}

  ${due ? `
  <div class="card alert">
    <h3>${state.assessments.length ? '📏 Toca re-evaluarte' : '📏 Haz tu evaluación inicial'}</h3>
    <p class="muted">${state.assessments.length ? 'Repite los tests en el mismo orden y con el mismo calentamiento. Aprovecha para grabar tu autoevaluación técnica.' : 'Mide tu estado actual para fijar tu nivel de partida en cada pilar.'}</p>
    <button class="btn primary" data-action="assess">Empezar evaluación</button>
    ${state.assessments.length ? '<button class="btn" data-go="technique">Autoevaluación técnica</button>' : ''}
  </div>` : ''}

  <h3 class="section">Esta semana</h3>
  ${weekStrip(marks, flexDone)}
  <div class="list">
    ${plan.map((k, i) => {
      const s = sessionFor(k);
      const day = sched.sessions[i].day;
      const isToday = day === todayWd;
      return `
      <div class="card session-card ${marks[i] ? 'done' : ''} ${isToday && !marks[i] ? 'next' : ''}">
        <div class="sc-left"><span class="badge">${k}</span></div>
        <div class="sc-mid">
          <div class="muted small">${isToday ? '<b class="today-tag">Hoy</b>' : esc(WEEKDAYS_LONG[day])}</div>
          <strong>${esc(s.name)}</strong>
          <div class="muted small">${s.exercises.length} ejercicios · ~${estimateMinutes(s.exercises)} min</div>
        </div>
        <div class="sc-right">${marks[i] ? '<span class="ok">✓</span>' : `<button class="btn ${isToday || (i === nextIdx && !plan.some((_, j) => sched.sessions[j].day === todayWd && !marks[j])) ? 'primary' : ''}" data-action="start" data-key="${k}">Empezar</button>`}</div>
      </div>`;
    }).join('')}
  </div>
  <p class="small muted">¿No pudiste un día? Haz la sesión pendiente cuando puedas: no hace falta seguir el calendario al pie de la letra. Cambia tus días en Perfil.</p>
  ${sched.issues.length ? `<p class="small warn-text">⚠ ${sched.issues.map(esc).join(' ')}</p>` : ''}

  ${flexDays ? `
  <h3 class="section">Flexibilidad F · ${Math.min(flexDone, flexDays)}/${flexDays} esta semana</h3>
  <div class="card session-card ${flexDone >= flexDays ? 'done' : ''}">
    <div class="sc-left"><span class="badge">F</span></div>
    <div class="sc-mid">
      <strong>${esc(flex.name)}</strong>
      <div class="muted small">${flex.exercises.length} ejercicios · ~${estimateMinutes(flex.exercises)} min · ${esc(WEEK_ORDER.filter((d) => sched.flex.has(d)).map((d) => WEEKDAYS[d].toLowerCase()).join(', '))} · después del dojo o de la sesión, nunca antes de potencia</div>
    </div>
    <div class="sc-right"><button class="btn ${flexDone < flexDays ? 'primary' : ''}" data-action="startFlex">Empezar</button></div>
  </div>` : ''}

  ${(() => {
    const ids = SEIZA_SESSION.main;
    const n = state.history.filter((h) => h.date >= weekStart && h.key === 'Y').length;
    return `<h3 class="section">Opcional · Seiza y loto · ${n}/2-3 esta semana</h3>
  <div class="card session-card ${n >= 2 ? 'done' : ''}">
    <div class="sc-left"><span class="badge y">Y</span></div>
    <div class="sc-mid">
      <strong>${esc(SEIZA_SESSION.name)}</strong>
      <div class="muted small">${ids.length} ejercicios · ~${estimateMinutes(ids)} min · después del dojo o de una sesión. Si duele la rodilla, para.</div>
    </div>
    <div class="sc-right"><button class="btn" data-action="startSeiza">Empezar</button></div>
  </div>`;
  })()}

  <h3 class="section">Dojo y entrenamiento externo</h3>
  <form class="card" id="externalForm">
    <p class="small muted">Registra las clases para que la carga total de la semana sea real. Esta semana: ${extWeek.length} registro(s).</p>
    <div class="grid3">
      <label>Tipo<select name="type"><option>Dojo</option><option>Kickboxing</option><option>Torneo</option><option>Libre</option></select></label>
      <label>Minutos<input name="minutes" type="number" inputmode="numeric" min="5" max="300" value="${esc(p.dojoMinutes || 60)}"></label>
      <label>Esfuerzo (1-10)<input name="rpe" type="number" inputmode="numeric" min="1" max="10" value="6"></label>
    </div>
    <button class="btn block" type="submit">Registrar hoy</button>
    ${extWeek.length ? `<div class="list mt">${extWeek.map((x) => `<div class="row"><span class="small">${esc(x.type)} · ${x.minutes} min · esfuerzo ${x.rpe}</span><span class="small muted">${fmtShort(x.date)} <button type="button" class="btn small" data-action="delExternal" data-id="${x.id}">✕</button></span></div>`).join('')}</div>` : ''}
  </form>

  ${state.custom.length ? `
  <h3 class="section">Mis entrenamientos</h3>
  <div class="list">
    ${state.custom.map((c) => `
      <div class="card session-card">
        <div class="sc-mid"><strong>${esc(c.name)}</strong><div class="muted small">${c.exercises.length} ejercicios · ~${estimateMinutes(c.exercises)} min</div></div>
        <div class="sc-right"><button class="btn" data-action="startCustom" data-id="${c.id}">Empezar</button></div>
      </div>`).join('')}
  </div>` : ''}

  ${lastSessions.length ? `
  <h3 class="section">Últimas sesiones</h3>
  <div class="list">
    ${lastSessions.map((h) => `<div class="row"><span>${esc(h.name)}</span><span class="muted small">${fmtDate(h.date)} · RPE ${h.rpe}</span></div>`).join('')}
  </div>` : ''}`;
}
// Lo que toca hoy según el calendario del teléfono
function todayCard(sched, marks, flexDone, flex) {
  const t = today(), wd = weekdayOf(t), tpos = WEEK_ORDER.indexOf(wd);
  const si = sched.sessions.findIndex((x) => x.day === wd);
  const dojo = sched.dojo.has(wd), fToday = sched.flex.has(wd);
  const doneToday = state.history.filter((h) => h.date === t);
  const fDoneToday = doneToday.some((h) => h.key && h.key[0] === 'F');
  // F que ya deberían ir hechas hasta hoy (incluido)
  const fDueByToday = WEEK_ORDER.filter((d, i) => i <= tpos && sched.flex.has(d)).length;
  const fPending = flexDone < fDueByToday && !fDoneToday;
  const day = WEEKDAYS_LONG[wd].charAt(0).toUpperCase() + WEEKDAYS_LONG[wd].slice(1);
  const rows = [];
  if (dojo) rows.push(`<div class="td-row"><span class="td-ico">🥋</span><div><b>Dojo</b><div class="muted small">Registra la clase abajo para contar la carga de la semana.</div></div></div>`);
  if (si >= 0) {
    const k = sched.sessions[si].key, s = sessionFor(k);
    rows.push(marks[si]
      ? `<div class="td-row done"><span class="badge">${k}</span><div><b>${esc(s.name)}</b><div class="ok small">✓ ${doneToday.some((h) => h.key === k) ? 'Hecha hoy' : 'Ya la hiciste esta semana'}</div></div></div>`
      : `<div class="td-row"><span class="badge">${k}</span><div><b>${esc(s.name)}</b><div class="muted small">${s.exercises.length} ejercicios · ~${estimateMinutes(s.exercises)} min${dojo && k === 'B' ? ' · hazla antes de la clase, con energía' : ''}</div></div><button class="btn primary" data-action="start" data-key="${k}">Empezar</button></div>`);
  }
  if (fToday || fDoneToday) {
    rows.push(fDoneToday
      ? `<div class="td-row done"><span class="badge f">F</span><div><b>Flexibilidad</b><div class="ok small">✓ Hecha hoy</div></div></div>`
      : `<div class="td-row"><span class="badge f">F</span><div><b>${esc(flex.name)}</b><div class="muted small">~${estimateMinutes(flex.exercises)} min · ${dojo ? 'después del dojo' : si >= 0 ? 'después de la sesión' : 'cuando quieras'}</div></div><button class="btn ${si >= 0 && !marks[si] ? '' : 'primary'}" data-action="startFlex">Empezar</button></div>`);
  }
  // Día sin sesión: ofrece recuperar una pendiente de días anteriores
  if (si < 0) {
    const late = sched.sessions.map((x, i) => ({ ...x, i })).filter((x) => WEEK_ORDER.indexOf(x.day) < tpos && !marks[x.i]);
    if (late.length) {
      const x = late[0], s = sessionFor(x.key);
      rows.push(`<div class="td-row"><span class="badge">${x.key}</span><div><b>Pendiente del ${esc(WEEKDAYS_LONG[x.day])}</b><div class="muted small">${esc(s.name)} · ~${estimateMinutes(s.exercises)} min. Si te sientes bien, puedes recuperarla hoy.</div></div><button class="btn" data-action="start" data-key="${x.key}">Hacerla</button></div>`);
    } else if (!dojo && !fToday && !fPending) {
      rows.push(`<div class="td-row"><span class="td-ico">😌</span><div><b>Descanso</b><div class="muted small">Hoy toca recuperar. Si quieres moverte: la rutina articular o una caminata.</div></div></div>`);
    }
  }
  if (!fToday && fPending && si < 0) rows.push(`<div class="td-row"><span class="badge f">F</span><div><b>F pendiente</b><div class="muted small">${esc(flex.name)} · ~${estimateMinutes(flex.exercises)} min</div></div><button class="btn" data-action="startFlex">Empezar</button></div>`);
  return `<div class="card today-card"><div class="muted small">Hoy · ${esc(day)} ${esc(fmtDate(t))}</div>${rows.join('')}</div>`;
}
// Si la app queda abierta y cambia el día (o vuelves a ella al día siguiente), se actualiza sola
let shownDay = today();
function refreshIfNewDay() {
  if (today() === shownDay) return;
  shownDay = today();
  if (state.profile && view === 'today' && !session) render();
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refreshIfNewDay(); });
setInterval(refreshIfNewDay, 60000);

// Calendario de la semana (lunes → domingo) con lo que toca cada día
function weekStrip(marks, flexDone) {
  const sched = weekSchedule();
  const { weekStart } = programWeek();
  const todayStr = today();
  let fLeft = flexDone;
  return `<div class="week-strip">${WEEK_ORDER.map((wd, i) => {
    const date = addDays(weekStart, i);
    const si = sched.sessions.findIndex((x) => x.day === wd);
    const items = [];
    if (sched.dojo.has(wd)) items.push('<span class="ws-item dojo" title="Dojo">🥋</span>');
    if (si >= 0) items.push(`<span class="ws-item s ${marks[si] ? 'done' : ''}">${sched.sessions[si].key}${marks[si] ? '✓' : ''}</span>`);
    if (sched.flex.has(wd)) { const d = fLeft > 0; if (d) fLeft--; items.push(`<span class="ws-item f ${d ? 'done' : ''}">F${d ? '✓' : ''}</span>`); }
    return `<div class="ws-day ${date === todayStr ? 'today' : ''} ${date < todayStr ? 'past' : ''}">
      <span class="ws-name">${WEEKDAYS[wd]}</span><span class="ws-date">${Number(date.slice(8))}</span>
      <div class="ws-items">${items.join('') || '<span class="ws-rest">—</span>'}</div></div>`;
  }).join('')}</div>`;
}

function estimateMinutes(ids) {
  let sec = 0;
  ids.forEach((id) => {
    if (!EXERCISES[id]) return;
    const d = dose(id);
    const work = d.unit === 's' ? d.amt : d.unit === 'pyr' ? d.amt * d.amt * 1.5 : d.amt * 3;
    sec += d.sets * ((work * (d.perSide ? 2 : 1)) + d.rest);
  });
  return Math.round(sec / 60);
}

// ----- Progreso / evaluaciones -----
const visibleMetrics = () => METRICS.filter((m) => !m.legacy || state.assessments.some((a) => a.values[m.id] !== undefined && a.values[m.id] !== ''));

function viewProgress() {
  const A = state.assessments;
  const total = state.history.length;
  const streakWeeks = (() => {
    let n = 0;
    for (let w = 0; w < 52; w++) {
      const [a, b] = weekRange(w);
      if (state.history.some((h) => h.date >= a && h.date < b)) n++; else if (w > 0) break;
    }
    return n;
  })();
  const adh = adherence();
  const pillarsShown = ['tech', 'flex', 'str', 'pow', 'spd', 'end', 'prev'];

  let profileHtml = '<p class="muted">Aún no tienes evaluaciones.</p>';
  let tableHtml = '';
  if (A.length) {
    const base = A[0], last = A[A.length - 1];
    const sb = pillarScores(base.values), sl = pillarScores(currentValues());
    profileHtml = `
      <div class="legend small"><span><i class="sw base"></i>Baseline ${fmtDate(base.date)}</span>${A.length > 1 ? `<span><i class="sw last"></i>Actual ${fmtDate(last.date)}</span>` : ''}</div>
      ${pillarsShown.map((p) => {
        const b = sb[p], l = sl[p];
        return `<div class="pbar">
          <span class="plabel">${esc(PILLARS[p].name)}</span>
          <div class="ptrack">
            ${b != null ? `<div class="pfill base" style="width:${(b / 5) * 100}%"></div>` : ''}
            ${A.length > 1 && l != null ? `<div class="pfill last" style="width:${(l / 5) * 100}%;background:${PILLARS[p].color}"></div>` : ''}
          </div>
          <span class="pval">${l != null ? l.toFixed(1) : '–'}</span>
        </div>`;
      }).join('')}`;
    tableHtml = `
      <h3 class="section">Métricas</h3>
      <div class="card table">
        <div class="trow thead"><span>Métrica</span><span>Baseline</span><span>Actual</span><span>Cambio</span></div>
        ${visibleMetrics().map((m) => {
          const b = base.values[m.id], l = lastValue(m.id);
          let delta = '';
          if (b != null && l != null && A.length > 1 && b !== '' && l !== '') {
            const d = l - b;
            const good = m.dir === 'up' ? d > 0 : d < 0;
            const pct = b ? Math.round((d / Math.abs(b)) * 100) : 0;
            if (d === 0) delta = '<span class="muted">=</span>';
            else if (m.noise && Math.abs(d) < m.noise) delta = `<span class="muted" title="Dentro del margen de error del test">≈ ${d > 0 ? '+' : ''}${round1(d)}</span>`;
            else delta = `<span class="${good ? 'up' : 'down'}">${d > 0 ? '+' : ''}${round1(d)} (${pct > 0 ? '+' : ''}${pct}%)</span>`;
          }
          return `<div class="trow"><span>${esc(m.name)}<small class="muted"> ${esc(m.unit)}${m.legacy ? ' · antigua' : ''}</small></span><span>${fmtVal(m, b)}</span><span>${fmtVal(m, l)}</span><span>${delta}</span></div>`;
        }).join('')}
      </div>
      <p class="small muted">"≈" = el cambio está dentro del margen de error estimado del test; todavía no es una mejora segura.</p>`;
  }

  const loads = [5, 4, 3, 2, 1, 0].map((o) => weekLoad(o));
  const maxLoad = Math.max(1, ...loads.map((l) => l.total));
  const loadHtml = `
    <div class="card">
      <h2>Carga semanal</h2>
      <p class="muted small">Esfuerzo × minutos de cada sesión (app + dojo). Sube la carga poco a poco; los saltos bruscos de una semana a otra son los que más castigan.</p>
      ${loads.map((l, i) => `<div class="lbar"><span class="small muted">${i === 5 ? 'Esta' : fmtShort(l.start)}</span>
        <div class="ltrack"><i class="lapp" style="width:${(l.app / maxLoad) * 100}%"></i><i class="lext" style="width:${(l.ext / maxLoad) * 100}%"></i></div>
        <span class="small">${Math.round(l.total)}</span></div>`).join('')}
      <div class="legend small"><span><i class="sw lapp"></i>App</span><span><i class="sw lext"></i>Dojo / externo</span></div>
    </div>`;

  const refs = REFERENCES.map((r) => {
    const m = METRICS.find((x) => x.id === r.metric);
    const v = lastValue(r.metric);
    let mine = '';
    if (v != null) mine = r.metric === 'kickSide' && state.profile.heightCm
      ? `Tu mejor marca: ${v} cm (${Math.round((v / state.profile.heightCm) * 100)} %). Meta: ~${Math.round(state.profile.heightCm * 0.88)} cm.`
      : `Tu último resultado: ${v} ${m ? m.unit : ''}.`;
    else if (r.metric === 'kickSide' && state.profile.heightCm) mine = `Tu meta: ~${Math.round(state.profile.heightCm * 0.88)} cm.`;
    return `<div class="ref"><b>${esc(m ? m.name : r.metric)}</b><p class="small">${esc(r.text)} ${r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">Fuente</a>` : ''}</p>${mine ? `<p class="small muted">${esc(mine)}</p>` : ''}</div>`;
  }).join('');

  const tLast = state.technique.length ? state.technique[state.technique.length - 1] : null;

  return `
  <header class="top"><h1>Progreso</h1></header>
  <div class="stats">
    <div class="stat"><b>${total}</b><span>sesiones</span></div>
    <div class="stat"><b>${streakWeeks}</b><span>semanas seguidas</span></div>
    <div class="stat"><b>${adh == null ? '–' : adh + '%'}</b><span>cumplimiento (4 sem.)</span></div>
  </div>
  <div class="card">
    <div class="row"><h2>Perfil por pilar</h2><button class="btn primary" data-action="assess">${A.length ? 'Re-evaluar' : 'Evaluación inicial'}</button></div>
    <p class="muted small">Puntuación de 1 a 5 según tus métricas. Los rangos son orientativos, no normas científicas.</p>
    ${profileHtml}
  </div>
  ${tableHtml}
  <div class="card">
    <div class="row"><h2>Técnica (video)</h2><button class="btn" data-go="technique">Abrir</button></div>
    <p class="muted small">${tLast ? `Última autoevaluación: ${fmtDate(tLast.date)} · ${state.technique.length} registro(s).` : 'Graba tus patadas cada 4 semanas y califícalas con la lista. Es lo que juzga un examinador, no los números.'}</p>
  </div>
  ${loadHtml}
  <h3 class="section">Referencias publicadas</h3>
  <div class="card">${refs}<p class="small muted">Solo se muestran datos con fuente. Casi toda la evidencia viene de taekwondo y de grupos pequeños.</p></div>
  ${A.length > 1 ? `
  <h3 class="section">Historial de evaluaciones</h3>
  <div class="list">${A.map((a, i) => `<div class="row"><span>${i === 0 ? 'Baseline' : 'Evaluación ' + (i + 1)}</span><span class="muted small">${fmtDate(a.date)} · ${Object.keys(a.values).length} métricas</span></div>`).join('')}</div>` : ''}
  `;
}
// Valores actuales: el último dato medido de cada métrica (las re-evaluaciones parciales arrastran el resto)
function currentValues() {
  const v = {};
  METRICS.forEach((m) => { const x = lastValue(m.id); if (x !== null) v[m.id] = x; });
  return v;
}
function lastValue(id) {
  for (let i = state.assessments.length - 1; i >= 0; i--) {
    const v = state.assessments[i].values[id];
    if (v !== undefined && v !== '') return v;
  }
  return null;
}
function fmtVal(m, v) {
  if (v === undefined || v === null || v === '') return '<span class="muted">–</span>';
  if (m.ratio && state.profile.heightCm) return `${v}<small class="muted"> (${Math.round((v / state.profile.heightCm) * 100)}%)</small>`;
  return esc(v);
}

function viewAssess() {
  const first = !state.assessments.length;
  const groups = {};
  METRICS.filter((m) => !m.legacy && !m.computed).forEach((m) => { (groups[m.pillar] = groups[m.pillar] || []).push(m); });
  const prevR = state.lastReaction && state.lastReaction.type === 'choice' ? state.lastReaction : null;
  const input = (m) => {
    if (m.choice) return `<select name="${m.id}"><option value="">— Sin medir —</option>${m.options.map((o, i) => `<option value="${i + 1}">${esc(o)}</option>`).join('')}</select>`;
    if (m.parts) return `<div class="parts">${Array.from({ length: m.parts }, (_, i) => `<input name="${m.id}_${i + 1}" type="number" inputmode="numeric" placeholder="${i + 1}ª">`).join('')}</div>`;
    return `<input name="${m.id}" id="in_${m.id}" type="number" step="any" inputmode="decimal" placeholder="—" value="${m.id === 'reactionChoice' && prevR ? prevR.ms : ''}">`;
  };
  const extra = (m) => {
    if (m.id === 'cmj') return `<label class="small">Tiempo de vuelo (ms) <input id="cmjFlight" type="number" inputmode="numeric" placeholder="ej. 500"></label><p class="small muted">Altura = 122,6 × t² (t en segundos). Con 240 fps, cada cuadro son ~4,2 ms.</p>`;
    if (m.id === 'kicks10') return `<button type="button" class="btn small" data-action="testTimer" data-blocks="1">⏱ Cronómetro 10 s</button>`;
    if (m.id === 'fsktMult') return `<button type="button" class="btn small" data-action="testTimer" data-blocks="5">⏱ Cronómetro 5 × 10 s</button>`;
    if (m.id === 'reactionChoice') return `<button type="button" class="btn small" data-action="goReactionTest">Hacer test de reacción</button>`;
    if (m.id === 'kickSide' && state.profile.heightCm) return `<p class="small">Tu meta jodan: ~${Math.round(state.profile.heightCm * 0.88)} cm.</p>`;
    return '';
  };
  return `
  <header class="top"><button class="btn ghost" data-action="cancelAssess">←</button><h1>${first ? 'Evaluación inicial' : 'Re-evaluación'}</h1><span></span></header>
  <div class="card">
    <p>${first ? 'Mide tu estado actual. Esto será tu <b>baseline</b>: fija tu nivel de partida en cada pilar y es la referencia para medir tu progreso.' : 'Repite las mismas pruebas en las mismas condiciones (mismo calentamiento, hora y lugar) para comparar con tu baseline.'}</p>
    <p class="small"><b>Orden fijo:</b> calentamiento completo → flexibilidad → altura de patada → fuerza y prevención → saltos → velocidad → reacción → FSKT-mult al final (es el que más cansa).</p>
    <p class="muted small">Puedes dejar pruebas en blanco: esos pilares usarán tu nivel de experiencia. En la primera evaluación, si puedes, repite cada prueba dos veces otro día: así conoces tu margen de error.</p>
  </div>
  ${first ? `<div class="card">
    <p class="small"><b>¿Ahora no puedes?</b> Puedes evaluarte después. Mientras tanto, la app usa niveles de partida según tu experiencia y puedes navegar y entrenar normalmente. Lo encuentras en <b>Hoy</b> y en <b>Progreso</b>.</p>
    <button type="button" class="btn block" data-action="assessLater">Evaluar después</button>
  </div>` : ''}
  <form id="assessForm">
    ${Object.entries(groups).map(([p, ms]) => `
      <h3 class="section" style="color:${PILLARS[p].color}">${esc(PILLARS[p].name)}</h3>
      ${ms.map((m) => `
        <div class="card metric">
          <label><b>${esc(m.name)}</b> <small class="muted">(${esc(m.unit)})</small>${input(m)}</label>
          ${extra(m)}
          <details><summary class="small">Cómo medirlo</summary><p class="small muted">${esc(m.how)}</p></details>
        </div>`).join('')}
    `).join('')}
    ${!first ? `<label class="card check"><input type="checkbox" name="relevel"> Recalcular mis niveles con esta evaluación <small class="muted">(si no, los niveles siguen como van)</small></label>` : ''}
    <button class="btn primary block" type="submit">Guardar evaluación</button>
  </form>`;
}

// ----- Autoevaluación técnica -----
let techKick = TECH_KICKS[0].id;
function viewTechnique() {
  const k = TECH_KICKS.find((x) => x.id === techKick) || TECH_KICKS[0];
  const byKick = {};
  state.technique.forEach((t) => { (byKick[t.kick] = byKick[t.kick] || []).push(t); });
  const avg = (t) => { const v = Object.values(t.scores).filter((x) => x); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
  return `
  <header class="top"><button class="btn ghost" data-go="progress">←</button><h1>Técnica</h1><span></span></header>
  <div class="card">
    <h2>Cómo grabarte</h2>
    <p class="small">Cada 4 semanas (en la semana ligera). Teléfono fijo a la altura de tu cadera, a 3-4 m. Graba cada patada <b>de lado y de frente</b>, 3 repeticiones por pierna, a velocidad real y en cámara lenta. Califica viendo el video, no de memoria. Los videos se quedan en tu teléfono.</p>
    <p class="small muted">Esto no sustituye a un examinador. Es la forma más honesta de seguir tu técnica entrenando solo, y de llevar algo concreto a un seminario o a un instructor.</p>
  </div>
  <form class="card" id="techForm">
    <label>Patada
      <select name="kick" id="techKickSel">${['Karate', 'Kickboxing'].map((g) => `<optgroup label="${g}">${TECH_KICKS.filter((x) => x.group === g).map((x) => `<option value="${x.id}" ${x.id === k.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</optgroup>`).join('')}</select>
    </label>
    <p class="small"><b>Clave de esta patada:</b> ${esc(k.tip)}</p>
    ${TECH_CRITERIA.map((c) => `
      <div class="crit"><span class="small">${esc(c.name)}</span>
        <div class="seg">${[1,2,3,4,5].map((n) => `<label><input type="radio" name="c_${c.id}" value="${n}" ${n === 3 ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div>
      </div>`).join('')}
    <p class="small muted">1 = no lo hago · 3 = a veces / regular · 5 = siempre y bien</p>
    <label>Nota (qué corregir)<textarea name="note" rows="2" placeholder="Ej: el pie de apoyo no gira en la izquierda"></textarea></label>
    <button class="btn primary block" type="submit">Guardar calificación</button>
  </form>
  ${state.technique.length ? `
  <h3 class="section">Tu evolución</h3>
  <div class="card table">
    <div class="trow thead"><span>Patada</span><span>Primera</span><span>Última</span><span>Veces</span></div>
    ${TECH_KICKS.filter((x) => byKick[x.id]).map((x) => {
      const arr = byKick[x.id], f = avg(arr[0]), l = avg(arr[arr.length - 1]);
      return `<div class="trow"><span>${esc(x.name)}</span><span>${f != null ? f.toFixed(1) : '–'}</span><span class="${l > f ? 'up' : ''}">${l != null ? l.toFixed(1) : '–'}</span><span>${arr.length}</span></div>`;
    }).join('')}
  </div>
  <div class="list">${state.technique.slice(-5).reverse().filter((t) => t.note).map((t) => `<div class="row small"><span>${esc((TECH_KICKS.find((x) => x.id === t.kick) || {}).name || t.kick)}: ${esc(t.note)}</span><span class="muted">${fmtShort(t.date)}</span></div>`).join('')}</div>` : ''}
  <h3 class="section">Comparar dos videos</h3>
  <div class="card">
    <p class="small muted">Elige un video antiguo y uno reciente de la misma patada. Se reproducen juntos y no se suben a ningún lado.</p>
    <div class="grid2">
      <label class="btn small">Video A<input type="file" accept="video/*" id="vidA" hidden></label>
      <label class="btn small">Video B<input type="file" accept="video/*" id="vidB" hidden></label>
    </div>
    <div class="vids"><video id="vA" playsinline muted></video><video id="vB" playsinline muted></video></div>
    <div class="btns">
      <select id="vSpeed"><option value="1">Velocidad 1×</option><option value="0.5">0,5×</option><option value="0.25" selected>0,25×</option></select>
      <button class="btn" data-action="vidPlay">▶ Reproducir juntos</button>
    </div>
  </div>`;
}

// ----- Biblioteca -----
let libFilter = 'all';
// Guía paso a paso (guides.js)
function guideHtml(id) {
  const g = typeof GUIDES !== 'undefined' && GUIDES[id];
  if (!g) return '';
  return `<div class="guide">
    <b class="small">Paso a paso</b>
    <ol class="g-steps">${g.steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
    ${g.errors && g.errors.length ? `<b class="small">Errores comunes</b><ul class="g-err">${g.errors.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    ${g.feel ? `<p class="small"><b>Dónde lo debes sentir:</b> ${esc(g.feel)}</p>` : ''}
    ${g.easier ? `<p class="small"><b>Si es muy difícil:</b> ${esc(g.easier)}</p>` : ''}
  </div>`;
}
function glossaryHtml() {
  if (typeof GLOSSARY === 'undefined') return '';
  return `<details class="card glossary"><summary><b>📖 Glosario</b> <span class="muted small">— términos de karate, kickboxing y gimnasio</span></summary>
    <dl>${GLOSSARY.map(([t, d]) => `<dt>${esc(t)}</dt><dd>${esc(d)}</dd>`).join('')}</dl></details>`;
}
// Vuelve a dibujar y deja abierto el ejercicio donde se editó el video
function keepOpen(id) {
  render();
  const inp = document.getElementById('exv_' + id);
  if (!inp) return;
  for (let d = inp.closest('details'); d; d = d.parentElement && d.parentElement.closest('details')) d.open = true;
  const box = inp.closest('details.vid-edit'); if (box) box.open = false;
  (inp.closest('details.ex') || inp).scrollIntoView({ block: 'nearest' });
}
// Videos: los del programa de flexibilidad (Perfil → Videos), tu propio enlace por ejercicio y búsqueda en YouTube
const ytQuery = (ex) => ex.yt || ex.name.replace(/[()"“”→]/g, ' ').replace(/\s+/g, ' ').trim();
function videoButtons(ex, id) {
  const prog = (ex.videos || []).filter((k) => safeUrl(state.videos[k]));
  const own = id ? safeUrl(state.videos['ex:' + id]) : null;
  const btns = [
    ...prog.map((k) => `<a class="btn small" href="${esc(safeUrl(state.videos[k]))}" target="_blank" rel="noopener">▶ ${esc(VIDEO_LABELS[k] || 'Video')}</a>`),
    own ? `<a class="btn small" href="${esc(own)}" target="_blank" rel="noopener">▶ Mi video</a>` : '',
    `<a class="btn small ghost-yt" href="https://www.youtube.com/results?search_query=${encodeURIComponent(ytQuery(ex))}" target="_blank" rel="noopener">🔎 Buscar en YouTube</a>`,
  ].filter(Boolean);
  const hint = ex.videos && ex.videos.length && !prog.length ? '<p class="small muted">Tiene video del programa de flexibilidad: desbloquéalos con tu clave en Perfil → Videos.</p>' : '';
  const edit = id ? `<details class="vid-edit"><summary class="small">${own ? 'Cambiar mi video' : '＋ Agregar mi video'}</summary>
    <p class="small muted">Pega un enlace (YouTube, Drive, Instagram…) del video que te sirva para este ejercicio.</p>
    <input type="url" id="exv_${id}" inputmode="url" placeholder="https://…" value="${esc(own || '')}">
    <div class="btns"><button class="btn small primary" data-action="exVidSave" data-id="${id}">Guardar</button>${own ? `<button class="btn small danger" data-action="exVidDel" data-id="${id}">Quitar</button>` : ''}</div></details>` : '';
  return `${hint}<div class="btns">${btns.join('')}</div>${edit}`;
}
function maxedNote(id) {
  const L = lvl(id), ex = EXERCISES[id];
  if (!L.maxed) return '';
  return `<div class="card alert"><p class="small">🏆 Dominas el nivel 5. Siguiente paso: <b>${esc(ex.next || NEXT_DEFAULT)}</b></p>
    <button class="btn small" data-action="applyVariant" data-id="${id}">Ya subí la dificultad → volver al nivel 3</button></div>`;
}
function viewLibrary() {
  const ids = Object.keys(EXERCISES).filter((id) => libFilter === 'all' || EXERCISES[id].pillar === libFilter);
  return `
  <header class="top"><h1>Ejercicios</h1><button class="btn" data-action="builder">+ Crear entrenamiento</button></header>
  <div class="filters">
    <button class="chip ${libFilter === 'all' ? 'on' : ''}" data-action="filter" data-p="all">Todos</button>
    ${Object.entries(PILLARS).map(([k, p]) => `<button class="chip ${libFilter === k ? 'on' : ''}" data-action="filter" data-p="${k}" style="--c:${p.color}">${esc(p.name)}</button>`).join('')}
  </div>
  ${glossaryHtml()}
  <div class="list">
    ${ids.map((id) => {
      const ex = EXERCISES[id], L = lvl(id);
      return `
      <details class="card ex">
        <summary>
          <span class="dot" style="background:${PILLARS[ex.pillar].color}"></span>
          <span class="ex-name">${esc(ex.name)}${(ex.videos || []).some((k) => safeUrl(state.videos[k])) || safeUrl(state.videos['ex:' + id]) ? ' <small class="muted">▶</small>' : ''}</span>
          <span class="lvl">Nv ${L.level}${L.variant ? ' · V' + (L.variant + 1) : ''}</span>
        </summary>
        <p>${esc(ex.how)}</p>
        ${guideHtml(id)}
        <p class="small"><b>Músculos:</b> ${esc(ex.muscles)}</p>
        <p class="small"><b>Dosis actual:</b> ${doseText(id)} · descanso ${ex.rest} s${ex.load ? ' · con carga' : ''}</p>
        ${videoButtons(ex, id)}
        ${maxedNote(id)}
        <div class="levels">${ex.levels.map((l, i) => `<span class="${i + 1 === L.level ? 'cur' : ''}">${i + 1}: ${l[0]}×${ex.unit === 'pyr' ? '1→' + l[1] : l[1]}${ex.unit === 's' ? 's' : ''}</span>`).join('')}</div>
        <div class="row"><span class="small muted">Ajuste manual</span>
          <span><button class="btn small" data-action="lvl" data-id="${id}" data-d="-1">−</button>
          <button class="btn small" data-action="lvl" data-id="${id}" data-d="1">+</button></span></div>
      </details>`;
    }).join('')}
  </div>`;
}

let builderSel = [];
function viewBuilder() {
  return `
  <header class="top"><button class="btn ghost" data-go="library">←</button><h1>Crear entrenamiento</h1><span></span></header>
  <form id="builderForm" class="card">
    <label>Nombre<input name="name" required placeholder="Ej: Patadas rápidas 20 min"></label>
    <label class="check"><input type="checkbox" name="warm" checked> Incluir calentamiento (movilidad + dinámico)</label>
    <p class="small muted">Elige los ejercicios en orden (seleccionados: <b id="selCount">${builderSel.length}</b>)</p>
    ${Object.entries(PILLARS).filter(([k]) => k !== 'warm' && k !== 'mob').map(([k, p]) => `
      <h4 style="color:${p.color}">${esc(p.name)}</h4>
      ${Object.entries(EXERCISES).filter(([, e]) => e.pillar === k).map(([id, e]) => `
        <label class="check"><input type="checkbox" data-action="pick" value="${id}" ${builderSel.includes(id) ? 'checked' : ''}> ${esc(e.name)} <small class="muted">${doseText(id)}</small></label>`).join('')}
    `).join('')}
    <button class="btn primary block" type="submit">Guardar</button>
  </form>
  ${state.custom.length ? `<h3 class="section">Guardados</h3><div class="list">${state.custom.map((c) => `<div class="row card"><span>${esc(c.name)}</span><button class="btn small" data-action="delCustom" data-id="${c.id}">Borrar</button></div>`).join('')}</div>` : ''}`;
}

// ----- Perfil -----
function viewProfile() {
  const keys = Object.keys(VIDEO_LABELS);
  const loaded = keys.filter((k) => safeUrl(state.videos[k])).length;
  return `
  <header class="top"><h1>Perfil</h1></header>
  <form class="card" id="profileEdit">
    ${profileFields(state.profile)}
    <button class="btn primary block" type="submit">Guardar perfil</button>
  </form>
  <div class="card">
    <h3>Programa</h3>
    <p class="muted small">Inicio: ${fmtDate(state.profile.startDate)} · Semana ${programWeek().week}/12</p>
    <button class="btn" data-action="restart">Reiniciar ciclo desde hoy</button>
  </div>
  <div class="card">
    <h3>Videos de ejercicios</h3>
    <p class="muted small">${loaded} de ${keys.length} enlaces cargados.</p>
    ${loaded < keys.length && typeof VIDEO_VAULT !== 'undefined' ? `<div class="vault">
      <p class="small"><b>Videos del programa de flexibilidad:</b> escribe tu clave una sola vez para desbloquearlos.</p>
      <input type="password" id="vaultPass" autocomplete="current-password" placeholder="Clave">
      <button class="btn primary block" data-action="vaultUnlock">🔓 Desbloquear videos</button>
    </div>` : ''}
    ${safeUrl(state.videos.intro) ? `<p><a href="${esc(safeUrl(state.videos.intro))}" target="_blank" rel="noopener">▶ Introducción al programa</a></p>` : ''}
    <div class="btns">
      <label class="btn">Importar archivo de videos<input type="file" accept="application/json,.json" id="videoFile" hidden></label>
      ${loaded ? '<button class="btn danger" data-action="videoClear">Quitar enlaces</button>' : ''}
    </div>
    <details><summary class="small">Pegar enlaces</summary>
      <textarea id="videoPaste" rows="3" placeholder='Pega el contenido del archivo de videos ({"videos": {...}})'></textarea>
      <button class="btn small" data-action="videoPaste">Importar texto</button>
    </details>
    ${loaded ? `<details><summary class="small">Ver lista</summary>${keys.map((k) => `<div class="row small"><span>${esc(VIDEO_LABELS[k])}</span>${safeUrl(state.videos[k]) ? `<a href="${esc(safeUrl(state.videos[k]))}" target="_blank" rel="noopener">abrir</a>` : '<span class="muted">—</span>'}</div>`).join('')}</details>` : ''}
  </div>
  <div class="card">
    <h3>Datos</h3>
    <p class="sync-status small" data-st="${Sync.status}">${esc(Sync.label())}</p>
    <p class="muted small">Abre la app con tu cuenta de Claude en el celular o en la PC y verás los mismos datos. Copia de seguridad: "Copiar datos".</p>
    <div class="btns">
      <button class="btn" data-action="export">Exportar</button>
      <label class="btn">Importar<input type="file" accept="application/json" id="importFile" hidden></label>
      <button class="btn" data-action="copyData">Copiar datos</button>
      <button class="btn danger" data-action="reset">Borrar todo</button>
    </div>
    <details><summary class="small">Pegar datos copiados</summary>
      <textarea id="pasteArea" rows="3" placeholder="Pega aquí el texto copiado desde otro dispositivo"></textarea>
      <button class="btn small" data-action="pasteData">Importar texto</button>
    </details>
  </div>
  <div class="card">
    <h3>Sobre el plan</h3>
    <p class="small muted">Periodización de 12 semanas (Base → Potencia → Específica → Descarga) con semanas ligeras en la 4, la 8 y la 12. Es un plan informado por la evidencia (pliometría, fuerza, flexibilidad, prevención), no un programa validado: no existe ninguno para patadas. Si tienes una lesión, consulta a un profesional. Si sientes dolor articular agudo, o un pinchazo en la ingle al final del rango de la cadera, para.</p>
  </div>`;
}
// Desbloquea los enlaces cifrados (videos.vault.js) con la clave del usuario
async function unlockVideos(pass) {
  const V = VIDEO_VAULT, b = (s) => Uint8Array.from(atob(s), (ch) => ch.charCodeAt(0));
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b(V.salt), iterations: V.iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b(V.iv) }, key, b(V.ct));   // clave incorrecta → error
  const ids = JSON.parse(new TextDecoder().decode(plain));
  let n = 0;
  Object.keys(VIDEO_LABELS).forEach((k) => { if (/^[\w-]{20,60}$/.test(ids[k] || '')) { state.videos[k] = `https://drive.google.com/file/d/${ids[k]}/view?usp=sharing`; n++; } });
  if (n) save();
  return n;
}
function importVideos(text) {
  let obj;
  try { obj = JSON.parse(text); } catch (e) { return -1; }
  const src = obj && typeof obj === 'object' ? (obj.videos && typeof obj.videos === 'object' ? obj.videos : obj) : null;
  if (!src) return -1;
  let n = 0;
  Object.keys(VIDEO_LABELS).forEach((k) => { const u = safeUrl(src[k]); if (u) { state.videos[k] = u; n++; } });
  if (n) save();
  return n;
}

// ----- Reacción -----
let reactionCfg = { kicks: ['Mawashi jodan', 'Low kick', 'Teep', 'Jab-cross-patada alta'], duration: 60, min: 1.5, max: 4, voice: true, visual: true, nogo: false };
function viewReaction() {
  return `
  <header class="top"><h1>Reacción</h1></header>
  <div class="card">
    <h2>Entrenador de señales</h2>
    <p class="muted small">La app da una técnica al azar y tú la ejecutas al instante desde la guardia. Con señal visual, el lado se ilumina (izquierda azul ←, derecha naranja →): pon el teléfono frente a ti a la altura de los ojos.</p>
    <div class="kick-picks">
      ${Object.keys(REACTION_CUES).map((k) => `<label class="chip ${reactionCfg.kicks.includes(k) ? 'on' : ''}"><input type="checkbox" hidden data-action="cue" value="${esc(k)}" ${reactionCfg.kicks.includes(k) ? 'checked' : ''}>${esc(k)}</label>`).join('')}
    </div>
    <div class="grid3">
      <label>Duración (s)<input type="number" id="rDur" value="${reactionCfg.duration}" min="10" max="600"></label>
      <label>Intervalo mín (s)<input type="number" id="rMin" value="${reactionCfg.min}" step="0.5" min="0.5"></label>
      <label>Intervalo máx (s)<input type="number" id="rMax" value="${reactionCfg.max}" step="0.5" min="1"></label>
    </div>
    <label class="check"><input type="checkbox" id="rVoice" ${reactionCfg.voice ? 'checked' : ''}> Voz</label>
    <label class="check"><input type="checkbox" id="rVisual" ${reactionCfg.visual ? 'checked' : ''}> Señal visual (color y flecha)</label>
    <label class="check"><input type="checkbox" id="rNogo" ${reactionCfg.nogo ? 'checked' : ''}> Modo "no patees": a veces aparece ✋ y no debes moverte</label>
    <button class="btn primary block" data-action="cueStart">▶ Empezar</button>
  </div>
  <div class="card">
    <h2>Test de reacción de elección</h2>
    <p class="muted small">Se ilumina la mitad izquierda o la derecha: toca ese lado lo antes posible. 10 intentos; se guarda la mediana. Es un dato secundario: en combate pesa más anticipar al rival que reaccionar rápido.</p>
    ${state.lastReaction ? `<p>Último: <b>${state.lastReaction.ms} ms</b> <span class="muted small">(${state.lastReaction.type === 'choice' ? 'elección' : 'simple'} · ${fmtDate(state.lastReaction.date)}${state.lastReaction.errors ? ' · ' + state.lastReaction.errors + ' errores' : ''})</span></p>` : ''}
    <button class="btn primary block" data-action="rtStart">Empezar test</button>
  </div>`;
}

// Pantalla completa para señales (reutilizada en el reproductor)
function startCueRun(seconds, onEnd) {
  const cfgKicks = reactionCfg.kicks.length ? reactionCfg.kicks : Object.keys(REACTION_CUES);
  const pool = cfgKicks.flatMap((k) => REACTION_CUES[k] || []);
  const ov = $('#overlay');
  ov.innerHTML = `<div class="cue-time" id="cueTime"></div><div class="cue" id="cueText">Guardia…</div><button class="btn ghost" id="cueStop">Detener</button>`;
  ov.className = 'overlay show';
  ov.dataset.side = '';
  keepAwake(true);
  let left = seconds, timer, tick, last = '';
  const end = (completed) => {
    clearTimeout(timer); clearInterval(tick);
    ov.className = 'overlay'; ov.innerHTML = ''; ov.dataset.side = '';
    keepAwake(false); reactionRun = null;
    if (completed) { beep(440, 400); say('Tiempo'); }
    onEnd && onEnd(completed);
  };
  const next = () => {
    const nogo = reactionCfg.nogo && Math.random() < 0.2;
    let c = 'NO';
    if (!nogo) { do { c = pool[Math.floor(Math.random() * pool.length)]; } while (pool.length > 1 && c === last); last = c; }
    const el = $('#cueText');
    if (!el) return;
    const side = nogo ? 'nogo' : /izquierda/i.test(c) ? 'left' : /derecha/i.test(c) ? 'right' : 'center';
    const label = nogo ? '✋ NO PATEES' : (side === 'left' ? '← ' : '') + c.toUpperCase() + (side === 'right' ? ' →' : '');
    el.textContent = label; el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
    ov.dataset.side = reactionCfg.visual ? side : '';
    if (reactionCfg.voice) say(nogo ? 'Alto' : c); else beep(nogo ? 300 : 1000, 120);
    setTimeout(() => { if (ov.dataset.side === side) ov.dataset.side = ''; }, 700);
    const gap = (reactionCfg.min + Math.random() * Math.max(0, reactionCfg.max - reactionCfg.min)) * 1000;
    timer = setTimeout(next, gap);
  };
  const upd = () => { const t = $('#cueTime'); if (t) t.textContent = `${left}s`; };
  upd();
  tick = setInterval(() => { left--; upd(); if (left <= 0) end(true); }, 1000);
  timer = setTimeout(next, 1500);
  $('#cueStop').onclick = () => end(false);
  reactionRun = { end };
}

function startRtTest() {
  const ov = $('#overlay');
  rtTest = { trials: [], errors: 0, state: 'wait', t0: 0, to: null, target: null };
  ov.className = 'overlay show rt';
  const msg = (t) => { const m = ov.querySelector('.rt-msg'); if (m) m.innerHTML = t; };
  const prompt = () => {
    rtTest.state = 'wait'; rtTest.target = null;
    ov.innerHTML = `<div class="rt-split"><div class="rt-half" data-h="L"></div><div class="rt-half" data-h="R"></div></div>
      <div class="cue small rt-msg">Espera… (${rtTest.trials.length + 1}/10)<br><small class="muted">Toca el lado que se encienda</small></div>
      <button class="btn ghost rt-cancel" id="rtCancel">Cancelar</button>`;
    $('#rtCancel').onclick = (e) => { e.stopPropagation(); closeRt(); };
    rtTest.to = setTimeout(() => {
      rtTest.target = Math.random() < 0.5 ? 'L' : 'R';
      const h = ov.querySelector(`[data-h="${rtTest.target}"]`);
      if (h) h.classList.add('go');
      msg('');
      rtTest.state = 'go'; rtTest.t0 = performance.now();
    }, 1200 + Math.random() * 2800);
  };
  const closeRt = () => { clearTimeout(rtTest.to); ov.onpointerdown = null; ov.className = 'overlay'; ov.innerHTML = ''; rtTest = null; };
  const retry = (t) => { rtTest.state = 'pause'; msg(t); setTimeout(prompt, 1200); };
  ov.onpointerdown = (e) => {
    if (!rtTest || e.target.id === 'rtCancel') return;
    if (rtTest.state === 'wait') { clearTimeout(rtTest.to); retry('Demasiado pronto. Repite…'); return; }
    if (rtTest.state !== 'go') return;
    const ms = Math.round(performance.now() - rtTest.t0);
    const half = e.clientX < window.innerWidth / 2 ? 'L' : 'R';
    if (half !== rtTest.target) { rtTest.errors++; retry('Lado equivocado. Repite…'); return; }
    if (ms < 150) { retry('Anticipación. Repite…'); return; }
    rtTest.trials.push(ms); rtTest.state = 'pause';
    msg(`${ms} ms`);
    if (rtTest.trials.length >= 10) {
      const med = Math.round(median(rtTest.trials));
      state.lastReaction = { ms: med, date: today(), errors: rtTest.errors, type: 'choice' }; save();
      setTimeout(() => { const errs = rtTest.errors; closeRt(); toast(`Mediana: ${med} ms · ${errs} errores`); render(); }, 900);
    } else setTimeout(prompt, 900);
  };
  prompt();
}

// Cronómetro de tests (FSKT-10 y FSKT-mult)
function startTestTimer(blocks) {
  const ov = $('#overlay');
  ov.className = 'overlay show';
  ov.innerHTML = `<div class="cue-time" id="ttInfo"></div><div class="big-timer" id="ttNum">3</div><button class="btn ghost" id="ttStop">Detener</button>`;
  keepAwake(true);
  let block = 0, phase = 'count', left = 3, iv;
  const info = (t) => { const el = $('#ttInfo'); if (el) el.textContent = t; };
  const num = (t) => { const el = $('#ttNum'); if (el) el.textContent = t; };
  const end = (msg) => { clearInterval(iv); ov.className = 'overlay'; ov.innerHTML = ''; keepAwake(false); testRun = null; if (msg) toast(msg); };
  info(blocks > 1 ? `Serie 1 de ${blocks}` : 'Prepárate');
  beep(600, 100);
  iv = setInterval(() => {
    left--;
    if (left > 0) { num(left); if (phase !== 'work' && left <= 3) beep(600, 80); return; }
    if (phase === 'count' || phase === 'rest') {
      phase = 'work'; left = 10; num(10); info(`¡Patea! Serie ${block + 1}${blocks > 1 ? ' de ' + blocks : ''}`); beep(1000, 300);
    } else {
      block++; beep(440, 500);
      if (block >= blocks) { num('✓'); info('Anota tus patadas'); setTimeout(() => end('Anota cuántas patadas limpias hiciste'), 1500); clearInterval(iv); return; }
      phase = 'rest'; left = 10; num(10); info(`Descanso · luego serie ${block + 1} de ${blocks}`);
    }
  }, 1000);
  $('#ttStop').onclick = () => end();
  testRun = { end };
}

// ---------- Reproductor de sesión ----------
function buildSession(key, name, ids) {
  session = {
    key, name, startedAt: Date.now(),
    items: ids.filter((id) => EXERCISES[id]).map((id) => ({ id, level: lvl(id).level, setsDone: 0, done: null, rate: null, count: '' })),
    idx: 0, phase: 'work', side: 0, timer: null, left: 0, running: false,
  };
  keepAwake(true);
  go('session');
}
function endSession() {
  if (session) clearInterval(session.timer);
  if (reactionRun) reactionRun.end(false);
  session = null; keepAwake(false);
}
function viewSession() {
  const s = session;
  if (!s) return '';
  if (s.idx >= s.items.length) return viewSessionEnd();
  const it = s.items[s.idx], ex = EXERCISES[it.id], d = dose(it.id, it.level);
  const pct = Math.round((s.idx / s.items.length) * 100);
  const sideLabel = d.perSide ? (s.side === 0 ? 'Lado izquierdo' : 'Lado derecho') : '';
  let center;
  if (s.phase === 'rate') {
    const perf = PERF_PILLARS.includes(ex.pillar);
    center = `<div class="muted">¿Cómo te quedó?</div>
      <div class="rate">
        <button class="btn" data-action="rate" data-r="easy"><b>Fácil</b><small>${perf ? 'mantuve velocidad y técnica' : 'me sobraban 3 o más'}</small></button>
        <button class="btn" data-action="rate" data-r="ok"><b>Bien</b><small>${perf ? 'bajó un poco al final' : '1-2 de reserva'}</small></button>
        <button class="btn" data-action="rate" data-r="hard"><b>Al límite</b><small>${perf ? 'la calidad cayó' : 'no me sobraba nada'}</small></button>
      </div>`;
  } else if (s.phase === 'rest') {
    center = `<div class="big-timer rest" id="bigTimer">${s.left}</div><div class="muted">Descanso</div>
      <button class="btn block" data-action="skipRest">Saltar descanso</button>`;
  } else if (ex.reaction) {
    center = `<div class="big-dose">${d.amt} s</div><div class="muted">Señales al azar · serie ${it.setsDone + 1}/${d.sets}</div>
      <button class="btn primary block xl" data-action="setReaction">▶ Empezar señales</button>`;
  } else if (d.unit === 's') {
    center = `<div class="big-timer ${s.running ? 'run' : ''}" id="bigTimer">${s.running ? s.left : d.amt}</div>
      <div class="muted">${sideLabel ? sideLabel + ' · ' : ''}serie ${it.setsDone + 1}/${d.sets}</div>
      ${s.running ? '' : `<button class="btn primary block xl" data-action="setTimer">▶ Iniciar</button>`}`;
  } else {
    center = `<div class="big-dose">${d.unit === 'pyr' ? `1→${d.amt}→1<small> pirámide</small>` : `${d.amt}<small> reps</small>`}</div>
      <div class="muted">${sideLabel ? sideLabel + ' · ' : ''}serie ${it.setsDone + 1}/${d.sets}</div>
      <button class="btn primary block xl" data-action="setDone">✓ Serie hecha</button>`;
  }
  return `
  <div class="player">
    <header class="top">
      <button class="btn ghost" data-action="quitSession">✕</button>
      <div class="muted small">${s.idx + 1}/${s.items.length} · ${esc(s.name)}</div>
      <span></span>
    </header>
    <div class="progress"><i style="width:${pct}%"></i></div>
    <span class="chip" style="--c:${PILLARS[ex.pillar].color}">${esc(PILLARS[ex.pillar].name)}</span>
    <h1 class="ex-title">${esc(ex.name)}</h1>
    <div class="muted">Nivel ${it.level} · ${doseText(it.id, it.level)}${ex.load ? ' · con carga' : ''}</div>
    <div class="sets">${Array.from({ length: d.sets }, (_, i) => `<i class="${i < it.setsDone ? 'on' : ''}"></i>`).join('')}</div>
    <div class="center">${center}</div>
    ${ex.countable ? `<label class="small">Patadas contadas (mejor serie)<input type="number" id="countIn" value="${esc(it.count)}" inputmode="numeric"></label>` : ''}
    ${lvl(it.id).maxed ? `<p class="small">🏆 Dominas el nivel 5 de este ejercicio. Siguiente paso: ${esc(ex.next || NEXT_DEFAULT)}</p>` : ''}
    <details class="card"><summary>Cómo se hace · video</summary><p>${esc(ex.how)}</p>${guideHtml(it.id)}<p class="small muted">${esc(ex.muscles)}</p>${videoButtons(ex, it.id)}</details>
    ${s.phase === 'rate' ? '' : `<div class="btns">
      <button class="btn" data-action="prevEx" ${s.idx === 0 ? 'disabled' : ''}>← Anterior</button>
      <button class="btn warn" data-action="failEx">No pude completarlo</button>
      <button class="btn" data-action="skipEx">Saltar →</button>
    </div>`}
  </div>`;
}
function viewSessionEnd() {
  const s = session;
  const done = s.items.filter((i) => i.done === true).length;
  const mins = Math.max(1, Math.round((Date.now() - s.startedAt) / 60000));
  return `
  <div class="player">
    <h1>¡Sesión terminada! 🥋</h1>
    <p class="muted">${done}/${s.items.length} ejercicios completados · ${mins} min</p>
    <div class="card">
      <label>¿Qué tan dura fue la sesión completa? (RPE 1-10): <b id="rpeVal">7</b>
        <input type="range" min="1" max="10" value="7" id="rpe">
      </label>
      <p class="small muted">1-4 fácil · 5-7 exigente pero controlado · 8-10 al límite. Los niveles suben ejercicio por ejercicio según tus respuestas de "Fácil / Bien / Al límite"; el RPE de la sesión sirve para medir tu carga semanal. ${isLightWeek() ? 'Semana ligera: esta vez no cambian los niveles.' : ''}</p>
    </div>
    <button class="btn primary block xl" data-action="finishSession">Guardar sesión</button>
  </div>`;
}
function sessionMount() {
  const r = $('#rpe');
  if (r) r.oninput = () => { $('#rpeVal').textContent = r.value; };
  const c = $('#countIn');
  if (c) c.oninput = () => { session.items[session.idx].count = c.value; };
}
function sessionSetComplete() {
  const s = session, it = s.items[s.idx], d = dose(it.id, it.level);
  if (d.perSide && s.side === 0 && !EXERCISES[it.id].reaction) { s.side = 1; beep(660); render(); return; }
  s.side = 0; it.setsDone++;
  if (it.setsDone >= d.sets) {
    it.done = true; beep(990, 250);
    if (needsRating(it.id)) { clearInterval(s.timer); s.running = false; s.phase = 'rate'; render(); }
    else nextExercise();
    return;
  }
  startRest(d.rest);
}
function startRest(sec) {
  const s = session;
  if (!sec) { s.phase = 'work'; render(); return; }
  s.phase = 'rest'; s.left = sec; render();
  clearInterval(s.timer);
  s.timer = setInterval(() => {
    s.left--;
    const el = $('#bigTimer'); if (el) el.textContent = s.left;
    if (s.left <= 3 && s.left > 0) beep(600, 80);
    if (s.left <= 0) { clearInterval(s.timer); beep(990, 300); s.phase = 'work'; render(); }
  }, 1000);
}
function startSetTimer() {
  const s = session, it = s.items[s.idx], d = dose(it.id, it.level);
  s.running = true; s.left = d.amt; render();
  beep(990, 200);
  clearInterval(s.timer);
  s.timer = setInterval(() => {
    s.left--;
    const el = $('#bigTimer'); if (el) el.textContent = s.left;
    if (s.left <= 3 && s.left > 0) beep(600, 80);
    if (s.left <= 0) {
      clearInterval(s.timer); s.running = false; beep(440, 400);
      sessionSetComplete();
    }
  }, 1000);
}
function nextExercise() {
  const s = session;
  clearInterval(s.timer); s.running = false; s.phase = 'work'; s.side = 0;
  s.idx++; render();
}

// ---------- Eventos ----------
document.addEventListener('click', (e) => {
  const goBtn = e.target.closest('[data-go]');
  if (goBtn) { go(goBtn.dataset.go); return; }
  const a = e.target.closest('[data-action]');
  if (!a) return;
  const act = a.dataset.action;
  const s = session;
  switch (act) {
    case 'assess': go('assess'); break;
    case 'cancelAssess': go(state.assessments.length ? 'progress' : 'today'); break;
    case 'assessLater': toast('Puedes hacer la evaluación cuando quieras desde Hoy'); go('today'); break;
    case 'goReactionTest': go('reaction'); break;
    case 'start': { const ss = sessionFor(a.dataset.key); buildSession(a.dataset.key, ss.name, ss.exercises); break; }
    case 'startFlex': { const f = nextFlex(); buildSession(f.key, f.name, f.exercises); break; }
    case 'startSeiza': buildSession(SEIZA_SESSION.key, SEIZA_SESSION.name, SEIZA_SESSION.main.slice()); break;
    case 'startCustom': { const c = state.custom.find((x) => x.id === a.dataset.id); if (c) buildSession('custom', c.name, c.exercises); break; }
    case 'forceLight': state.lightWeek = programWeek().weekStart; save(); toast('Semana ligera activada'); render(); break;
    case 'delExternal': state.external = state.external.filter((x) => x.id !== a.dataset.id); save(); render(); break;
    case 'filter': libFilter = a.dataset.p; render(); break;
    case 'lvl': { const L = lvl(a.dataset.id); L.level = clamp(L.level + Number(a.dataset.d), 1, 5); L.recent = []; if (L.level < 5) L.maxed = false; save(); render(); break; }
    case 'applyVariant': { const L = lvl(a.dataset.id); L.level = 3; L.maxed = false; L.recent = []; L.variant = (L.variant || 0) + 1; save(); toast('Variante más difícil: vuelves al nivel 3'); render(); break; }
    case 'builder': builderSel = []; go('builder'); break;
    case 'pick': {
      const id = a.value;
      builderSel = a.checked ? [...builderSel, id] : builderSel.filter((x) => x !== id);
      $('#selCount').textContent = builderSel.length; break;
    }
    case 'delCustom': state.custom = state.custom.filter((c) => c.id !== a.dataset.id); save(); render(); break;
    case 'cue': {
      const k = a.value;
      reactionCfg.kicks = a.checked ? [...reactionCfg.kicks, k] : reactionCfg.kicks.filter((x) => x !== k);
      a.parentElement.classList.toggle('on', a.checked); break;
    }
    case 'cueStart':
      reactionCfg.duration = Number($('#rDur').value) || 60;
      reactionCfg.min = Number($('#rMin').value) || 1.5;
      reactionCfg.max = Math.max(reactionCfg.min, Number($('#rMax').value) || 4);
      reactionCfg.voice = $('#rVoice').checked;
      reactionCfg.visual = $('#rVisual').checked;
      reactionCfg.nogo = $('#rNogo').checked;
      startCueRun(reactionCfg.duration);
      break;
    case 'rtStart': startRtTest(); break;
    case 'testTimer': startTestTimer(Number(a.dataset.blocks) || 1); break;
    case 'vidPlay': {
      const sp = Number($('#vSpeed').value) || 1;
      ['#vA', '#vB'].forEach((sel) => { const v = $(sel); if (v && v.src) { v.currentTime = 0; v.playbackRate = sp; v.play().catch(() => {}); } });
      break;
    }
    case 'videoPaste': {
      const n = importVideos($('#videoPaste').value.trim());
      toast(n > 0 ? `${n} enlaces de video cargados` : 'Texto no válido');
      if (n > 0) render();
      break;
    }
    case 'videoClear':
      ask('¿Quitar los enlaces del programa de flexibilidad? Tus videos propios por ejercicio se mantienen.', 'Quitar').then((ok) => { if (ok) { Object.keys(state.videos).forEach((k) => { if (!k.startsWith('ex:')) delete state.videos[k]; }); save(); render(); } });
      break;
    case 'vaultUnlock': {
      const inp = document.getElementById('vaultPass'), pass = inp ? inp.value : '';
      if (!pass) { toast('Escribe la clave'); break; }
      if (!window.crypto || !crypto.subtle) { toast('Este navegador no permite desbloquearlos'); break; }
      a.disabled = true; a.textContent = 'Desbloqueando…';
      unlockVideos(pass).then((n) => { toast(`✅ ${n} videos desbloqueados`); render(); })
        .catch(() => { toast('Clave incorrecta'); a.disabled = false; a.textContent = '🔓 Desbloquear videos'; });
      break;
    }
    case 'exVidSave': {
      const id = a.dataset.id, inp = document.getElementById('exv_' + id);
      const u = safeUrl(inp && inp.value.trim());
      if (!u) { toast('Pega un enlace que empiece con https://'); break; }
      state.videos['ex:' + id] = u; save(); toast('Video guardado'); keepOpen(id); break;
    }
    case 'exVidDel': delete state.videos['ex:' + a.dataset.id]; save(); toast('Video quitado'); keepOpen(a.dataset.id); break;
    case 'restart':
      ask('¿Reiniciar el ciclo de 12 semanas desde hoy? Tus niveles y tu historial se mantienen.', 'Reiniciar').then((ok) => { if (ok) { state.profile.startDate = today(); state.lightWeek = null; save(); toast('Ciclo reiniciado'); render(); } });
      break;
    case 'export': {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const l = document.createElement('a'); l.href = url; l.download = `kick-tracker-${today()}.json`; l.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      break;
    }
    case 'copyData':
      navigator.clipboard.writeText(JSON.stringify(state)).then(() => toast('Datos copiados al portapapeles'), () => toast('No se pudo copiar'));
      break;
    case 'pasteData': {
      const t = $('#pasteArea').value.trim();
      try { const data = JSON.parse(t); if (!data.profile) throw new Error(); state = normalizeState(data); save(); toast('Datos importados'); render(); }
      catch (err) { toast('Texto no válido'); }
      break;
    }
    case 'reset':
      ask('¿Borrar TODOS tus datos? No se puede deshacer.', 'Borrar todo').then((ok) => { if (ok) { state = defaultState(); save(); view = 'today'; render(); } });
      break;
    // Reproductor
    case 'quitSession': ask('¿Salir de la sesión? No se guardará.', 'Salir').then((ok) => { if (ok) { endSession(); view = 'today'; render(); } }); break;
    case 'setDone': sessionSetComplete(); break;
    case 'setTimer': startSetTimer(); break;
    case 'skipRest': clearInterval(s.timer); s.phase = 'work'; render(); break;
    case 'rate': s.items[s.idx].rate = a.dataset.r; nextExercise(); break;
    case 'setReaction': {
      const d = dose(s.items[s.idx].id, s.items[s.idx].level);
      startCueRun(d.amt, (completed) => { if (completed && session) sessionSetComplete(); });
      break;
    }
    case 'failEx': s.items[s.idx].done = false; nextExercise(); break;
    case 'skipEx': if (s.items[s.idx].done === null) s.items[s.idx].done = 'skip'; nextExercise(); break;
    case 'prevEx': clearInterval(s.timer); s.running = false; s.phase = 'work'; s.side = 0; s.idx = Math.max(0, s.idx - 1); render(); break;
    case 'finishSession': {
      const rpe = Number($('#rpe').value);
      const results = s.items.filter((i) => i.done !== 'skip' && i.done !== null)
        .map((i) => ({ id: i.id, level: i.level, done: i.done === true, rate: i.rate || undefined, count: i.count ? Number(i.count) : undefined }));
      const changes = applyProgression(results, rpe);
      state.history.push({ id: 's' + Date.now(), date: today(), key: s.key, name: s.name, results, rpe,
        minutes: Math.max(1, Math.round((Date.now() - s.startedAt) / 60000)), changes: changes.map((c) => ({ id: c.id, dir: c.dir })) });
      save(); endSession(); view = 'today'; render();
      const up = changes.filter((c) => c.dir === 'up').length, down = changes.filter((c) => c.dir === 'down').length, mx = changes.filter((c) => c.dir === 'maxed').length;
      toast(up || down || mx ? `Sesión guardada · ${up} suben de nivel${down ? `, ${down} bajan` : ''}${mx ? `, ${mx} listos para variante` : ''}` : 'Sesión guardada 💪');
      break;
    }
  }
});

document.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  const fd = Object.fromEntries(new FormData(f));
  if (f.id === 'profileForm' || f.id === 'profileEdit') {
    const form = new FormData(f);
    const trainDays = form.getAll('trainDays').map(Number);
    const dojoWeekdays = form.getAll('dojoWeekdays').map(Number);
    if (trainDays.length < MIN_TRAIN_DAYS) { toast(`Elige al menos ${MIN_TRAIN_DAYS} días de entrenamiento`); return; }
    if (trainDays.length > MAX_TRAIN_DAYS) { toast(`Máximo ${MAX_TRAIN_DAYS} días: deja al menos uno de descanso`); return; }
    const prof = {
      name: fd.name.trim(), goal: fd.goal, experience: fd.experience,
      trainDays, days: trainDays.length, dojoWeekdays, dojoDays: dojoWeekdays.length,
      flexDays: Number(fd.flexDays), dojoMinutes: Number(fd.dojoMinutes) || 60,
      heightCm: Number(fd.heightCm),
      startDate: state.profile?.startDate || today(),
    };
    const isNew = !state.profile;
    state.profile = prof;
    if (isNew) { initLevels(null); save(); view = 'assess'; render(); }
    else { save(); toast('Perfil guardado'); render(); }
  } else if (f.id === 'assessForm') {
    const values = {};
    METRICS.filter((m) => !m.legacy && !m.computed && !m.parts).forEach((m) => { if (fd[m.id] !== undefined && fd[m.id] !== '') values[m.id] = Number(fd[m.id]); });
    // FSKT-mult: total e índice de fatiga = (1 − total / (mejor serie × series)) × 100
    METRICS.filter((m) => m.parts).forEach((m) => {
      const parts = Array.from({ length: m.parts }, (_, i) => fd[`${m.id}_${i + 1}`]).filter((v) => v !== undefined && v !== '').map(Number);
      if (parts.length === m.parts) {
        const tot = parts.reduce((a, b) => a + b, 0), best = Math.max(...parts);
        values[m.id] = tot;
        if (m.id === 'fsktMult' && best > 0) values.fsktDI = round1((1 - tot / (best * m.parts)) * 100);
      }
    });
    if (!Object.keys(values).length) { toast('Introduce al menos una métrica'); return; }
    const first = !state.assessments.length;
    state.assessments.push({ date: today(), values });
    if (first || fd.relevel) initLevels(currentValues());
    save();
    toast(first ? 'Baseline guardado · niveles ajustados a tu estado actual' : 'Evaluación guardada');
    view = 'progress'; render();
  } else if (f.id === 'builderForm') {
    if (!builderSel.length) { toast('Elige al menos un ejercicio'); return; }
    const ex = (fd.warm ? WARMUP : []).concat(builderSel);
    state.custom.push({ id: 'c' + Date.now(), name: fd.name.trim(), exercises: ex });
    builderSel = []; save(); toast('Entrenamiento guardado'); go('today');
  } else if (f.id === 'externalForm') {
    const minutes = clamp(Number(fd.minutes) || 0, 0, 300), rpe = clamp(Number(fd.rpe) || 0, 1, 10);
    if (!minutes) { toast('Indica los minutos'); return; }
    state.external.push({ id: 'x' + Date.now(), date: today(), type: fd.type || 'Dojo', minutes, rpe });
    save(); toast('Entrenamiento registrado'); render();
  } else if (f.id === 'techForm') {
    const scores = {};
    TECH_CRITERIA.forEach((c) => { if (fd['c_' + c.id]) scores[c.id] = Number(fd['c_' + c.id]); });
    state.technique.push({ id: 't' + Date.now(), date: today(), kick: fd.kick, scores, note: (fd.note || '').trim() });
    save(); toast('Calificación guardada'); render();
  }
});

document.addEventListener('input', (e) => {
  if (e.target.id === 'cmjFlight') {
    const t = Number(e.target.value) / 1000;
    const out = $('#in_cmj');
    if (out && t > 0) out.value = round1(122.6 * t * t);
  }
});

document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.id === 'importFile' && t.files[0]) {
    const r = new FileReader();
    r.onload = () => {
      try {
        const data = JSON.parse(r.result);
        if (!data.profile) throw new Error();
        state = normalizeState(data); save(); toast('Datos importados'); render();
      } catch (err) { toast('Archivo no válido'); }
    };
    r.readAsText(t.files[0]);
  } else if (t.id === 'videoFile' && t.files[0]) {
    const r = new FileReader();
    r.onload = () => { const n = importVideos(String(r.result)); toast(n > 0 ? `${n} enlaces de video cargados` : 'Archivo no válido'); if (n > 0) render(); };
    r.readAsText(t.files[0]);
  } else if ((t.id === 'vidA' || t.id === 'vidB') && t.files[0]) {
    const v = $(t.id === 'vidA' ? '#vA' : '#vB');
    if (v.src) URL.revokeObjectURL(v.src);
    v.src = URL.createObjectURL(t.files[0]);
  } else if (t.id === 'techKickSel') {
    techKick = t.value;
    const k = TECH_KICKS.find((x) => x.id === techKick);
    const tip = t.closest('form').querySelector('p.small b');
    if (k && tip) tip.parentElement.innerHTML = `<b>Clave de esta patada:</b> ${esc(k.tip)}`;
  }
});

// PWA
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

// Zoom fijo (como Peras App): sin pellizcar ni doble toque, y si el sistema aun así acerca la vista, regresa a tamaño normal
(() => {
  const block = (e) => e.preventDefault();
  document.addEventListener('gesturestart', block, { passive: false });   // pellizco en Safari
  document.addEventListener('gesturechange', block, { passive: false });
  document.addEventListener('touchmove', (e) => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
  const meta = document.querySelector('meta[name=viewport]');
  const base = meta ? meta.getAttribute('content') : '';
  const zoomed = () => window.visualViewport && window.visualViewport.scale > 1.01;
  const reset = () => {
    if (!meta || !zoomed()) return;
    // Cambiar la etiqueta viewport y restaurarla obliga al navegador a volver a escala 1
    meta.setAttribute('content', base.replace('initial-scale=1', 'initial-scale=1.0001'));
    requestAnimationFrame(() => meta.setAttribute('content', base));
  };
  let t;
  const later = () => { clearTimeout(t); t = setTimeout(reset, 250); };
  document.addEventListener('touchend', later, { passive: true });
  if (window.visualViewport) window.visualViewport.addEventListener('resize', later);
  // Al salir de un campo de texto (iPhone a veces acerca la vista al escribir)
  document.addEventListener('focusout', later);
})();

// Pide al navegador que no borre los datos locales (importante en iPhone)
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { /* no soportado */ }

render();
Sync.init();
