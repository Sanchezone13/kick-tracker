/* Kick Tracker: app de entrenamiento de pateo para karate */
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
  profile: null,          // {name, goal, experience, days, heightCm, startDate}
  levels: {},             // exId -> {level, ok, fail}
  assessments: [],        // [{date, values:{metricId:number}}]; [0] = baseline
  history: [],            // [{date, key, name, results:[{id,level,done,count}], rpe, minutes}]
  custom: [],             // [{id, name, exercises:[ids]}]
  lastReaction: null,
});

let state = Object.assign(defaultState(), storage.get() || {});
// Cada sesión necesita un id estable para fusionar historiales entre dispositivos
state.history.forEach((h, i) => { if (!h.id) h.id = 's' + (Date.parse(h.date) + i); });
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
        ['profile', 'levels', 'assessments', 'custom', 'lastReaction', 'updatedAt'].forEach((k) => {
          if (remoteCore[k] !== undefined) state[k] = JSON.parse(JSON.stringify(remoteCore[k]));
        });
      }
      const ids = new Set(state.history.map((h) => h.id));
      remoteHist.forEach((h) => { if (h && h.id && !ids.has(h.id)) { state.history.push(JSON.parse(JSON.stringify(h))); ids.add(h.id); } });
      state.history.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : String(a.id).localeCompare(String(b.id))));
      storage.set(state);
      this.setStatus('synced');
      if (!session && !rtTest && !reactionRun) render();
      this.flush();
    } catch (e) {
      this.setStatus(this.db ? 'error' : 'local');
      if (this.db) setTimeout(() => { this.written = {}; this.init(); }, 15000);
    }
  },
  docs() {
    const out = { core: { profile: state.profile, levels: state.levels, assessments: state.assessments, custom: state.custom, lastReaction: state.lastReaction, updatedAt: state.updatedAt || 0 } };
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
const today = () => new Date().toISOString().slice(0, 10);
const daysBetween = (a, b) => Math.floor((new Date(b) - new Date(a)) / 86400000);
const fmtDate = (d) => new Date(d + 'T12:00:00').toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' });
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2500);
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
function programWeek() {
  if (!state.profile) return { week: 1, cycle: 1 };
  const d = Math.max(0, daysBetween(state.profile.startDate, today()));
  const w = Math.floor(d / 7);
  return { week: (w % 12) + 1, cycle: Math.floor(w / 12) + 1, weekStart: addDays(state.profile.startDate, w * 7) };
}
function addDays(d, n) { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); }
function currentPhase() {
  const { week } = programWeek();
  return PHASES.find((p) => p.weeks.includes(week));
}
function weekPlan() {
  const p = state.profile;
  const keys = (WEEK_SPLITS[p.days] || WEEK_SPLITS[3]).slice();
  const swap = GOAL_SWAP[p.goal] || {};
  return keys.map((k) => swap[k] || k);
}
function sessionFor(key) {
  const phase = currentPhase();
  const t = TEMPLATES[phase.id][key];
  return { key, name: t.name, exercises: [...WARMUP, ...t.main, ...t.cool] };
}
function weekProgress() {
  const { weekStart } = programWeek();
  const done = state.history.filter((h) => h.date >= weekStart && h.key && h.key.length === 1);
  const plan = weekPlan();
  const pending = plan.slice();
  const marks = plan.map(() => false);
  done.forEach((h) => {
    const i = pending.findIndex((k, idx) => k === h.key && !marks[idx]);
    if (i >= 0) marks[i] = true;
  });
  return { plan, marks };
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
  // Resistencia sin dato: usa velocidad. Calentamiento y vuelta a la calma: heredan.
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
    const lvl = sc != null ? clamp(Math.floor(sc), 1, 4) : base;
    state.levels[id] = { level: lvl, ok: 0, fail: 0 };
  });
}
function lvl(id) {
  if (!state.levels[id]) state.levels[id] = { level: EXP_LEVEL[state.profile?.experience] || 1, ok: 0, fail: 0 };
  return state.levels[id];
}
function dose(id, level) {
  const ex = EXERCISES[id];
  const L = level || lvl(id).level;
  const [sets, amt] = ex.levels[L - 1];
  const deload = currentPhase().id === 'deload';
  const s = deload ? Math.max(1, Math.round(sets * 0.6)) : sets;
  return { sets: s, amt, unit: ex.unit, perSide: ex.perSide, rest: ex.rest };
}
function doseText(id, level) {
  const d = dose(id, level);
  return `${d.sets} × ${d.amt}${d.unit === 's' ? ' s' : ''}${d.perSide ? ' por lado' : ''}`;
}
function applyProgression(results, rpe) {
  if (currentPhase().id === 'deload') return [];
  const changes = [];
  results.forEach((r) => {
    const L = lvl(r.id);
    if (r.done && rpe <= 7) { L.ok++; L.fail = 0; }
    else if (!r.done) { L.fail++; L.ok = 0; }
    else { L.ok = 0; L.fail = 0; } // completado pero muy duro: se mantiene
    if (L.ok >= 2 && L.level < 5) { L.level++; L.ok = 0; changes.push({ id: r.id, dir: 'up', level: L.level }); }
    if (L.fail >= 2 && L.level > 1) { L.level--; L.fail = 0; changes.push({ id: r.id, dir: 'down', level: L.level }); }
  });
  return changes;
}
function retestDue() {
  if (!state.assessments.length) return true;
  const last = state.assessments[state.assessments.length - 1].date;
  return daysBetween(last, today()) >= 26;
}

// ---------- Navegación ----------
let view = 'today';
let session = null; // reproductor activo
let reactionRun = null;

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
  const views = { today: viewToday, progress: viewProgress, reaction: viewReaction, library: viewLibrary, profile: viewProfile, session: viewSession, assess: viewAssess, builder: viewBuilder };
  app.innerHTML = (views[view] || viewToday)();
  if (view === 'session') sessionMount();
}

// ---------- Vistas ----------
function viewOnboarding() {
  return `
  <section class="hero">
    <div class="logo">蹴</div>
    <h1>Kick Tracker</h1>
    <p class="muted">Entrenamiento especializado de pateo para karate. Plan de 12 semanas que se adapta a ti.</p>
  </section>
  <form class="card" id="profileForm">
    <h2>Tu perfil</h2>
    ${profileFields({ name: '', goal: 'kumite', experience: 'intermedio', days: 3, heightCm: '' })}
    <button class="btn primary block" type="submit">Continuar → evaluación inicial</button>
  </form>
  <p class="sync-status small center-text" data-st="${Sync.status}">${esc(Sync.label())}</p>`;
}
function profileFields(p) {
  const opt = (v, cur, label) => `<option value="${v}" ${String(v) === String(cur) ? 'selected' : ''}>${label}</option>`;
  return `
    <label>Nombre<input name="name" value="${esc(p.name)}" placeholder="Opcional"></label>
    <label>Objetivo
      <select name="goal">${opt('kumite', p.goal, 'Kumite (combate)')}${opt('kata', p.goal, 'Kata')}${opt('general', p.goal, 'General')}</select>
    </label>
    <label>Experiencia
      <select name="experience">${opt('principiante', p.experience, 'Principiante (< 2 años)')}${opt('intermedio', p.experience, 'Intermedio (2-5 años)')}${opt('avanzado', p.experience, 'Avanzado / competidor')}</select>
    </label>
    <label>Días por semana
      <select name="days">${[2,3,4,5].map((d) => opt(d, p.days, d + ' días')).join('')}</select>
    </label>
    <label>Estatura (cm) <small class="muted">— para calcular la altura de patada relativa</small>
      <input name="heightCm" type="number" inputmode="numeric" min="100" max="230" value="${esc(p.heightCm)}" required>
    </label>`;
}

function viewToday() {
  const p = state.profile;
  const { week, cycle } = programWeek();
  const phase = currentPhase();
  const { plan, marks } = weekProgress();
  const nextIdx = marks.indexOf(false);
  const due = retestDue();
  const lastSessions = state.history.slice(-3).reverse();
  return `
  <header class="top">
    <div>
      <div class="muted small">Ciclo ${cycle} · Semana ${week}/12</div>
      <h1>${p.name ? 'Hola, ' + esc(p.name) : 'Hoy'}</h1>
    </div>
    <span class="chip">${esc(GOAL_LABEL[p.goal])}</span>
  </header>

  ${iosInstallHint() ? `
  <div class="card alert">
    <h3>📲 Instálala en tu iPhone</h3>
    <p class="small">Toca <b>Compartir</b> (cuadrado con flecha ↑) → <b>Agregar a pantalla de inicio</b>. Se abrirá a pantalla completa y funcionará sin internet.</p>
  </div>` : ''}

  <div class="card phase">
    <div class="phase-bar">${PHASES.map((ph) => ph.weeks.map((w) => `<i class="${w === week ? 'now' : w < week ? 'past' : ''}" title="Semana ${w}"></i>`).join('')).join('')}</div>
    <h2>Fase: ${esc(phase.name)}</h2>
    <p class="muted">${esc(phase.desc)}</p>
  </div>

  ${due ? `
  <div class="card alert">
    <h3>${state.assessments.length ? '📏 Toca re-evaluarte' : '📏 Haz tu evaluación inicial'}</h3>
    <p class="muted">${state.assessments.length ? 'Han pasado ~4 semanas. Mide de nuevo para ver tu progreso frente al baseline.' : 'Mide tu estado actual para fijar tu nivel de partida en cada pilar.'}</p>
    <button class="btn primary" data-action="assess">Empezar evaluación</button>
  </div>` : ''}

  <h3 class="section">Esta semana</h3>
  <div class="list">
    ${plan.map((k, i) => {
      const s = sessionFor(k);
      const mins = estimateMinutes(s.exercises);
      return `
      <div class="card session-card ${marks[i] ? 'done' : ''} ${i === nextIdx ? 'next' : ''}">
        <div class="sc-left"><span class="badge">${k}</span></div>
        <div class="sc-mid">
          <strong>${esc(s.name)}</strong>
          <div class="muted small">${s.exercises.length} ejercicios · ~${mins} min</div>
        </div>
        <div class="sc-right">${marks[i] ? '<span class="ok">✓</span>' : `<button class="btn ${i === nextIdx ? 'primary' : ''}" data-action="start" data-key="${k}">Empezar</button>`}</div>
      </div>`;
    }).join('')}
  </div>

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
const GOAL_LABEL = { kumite: 'Kumite', kata: 'Kata', general: 'General' };
// Aviso de instalación: solo en iPhone/iPad, en el navegador (no instalada) y fuera de claude.ai
function iosInstallHint() {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let top = true; try { top = window.top === window.self; } catch (e) { top = false; }
  return ios && top && !navigator.standalone && !matchMedia('(display-mode: standalone)').matches;
}

function estimateMinutes(ids) {
  let sec = 0;
  ids.forEach((id) => {
    const d = dose(id);
    const work = d.unit === 's' ? d.amt : d.amt * 3;
    sec += d.sets * ((work * (d.perSide ? 2 : 1)) + d.rest);
  });
  return Math.round(sec / 60);
}

// ----- Progreso / evaluaciones -----
function viewProgress() {
  const A = state.assessments;
  const total = state.history.length;
  const streakWeeks = (() => {
    let n = 0; const { weekStart } = programWeek();
    for (let w = 0; w < 52; w++) {
      const ws = addDays(weekStart, -7 * w), we = addDays(ws, 7);
      if (state.history.some((h) => h.date >= ws && h.date < we)) n++; else if (w > 0) break;
    }
    return n;
  })();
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
        ${METRICS.map((m) => {
          const b = base.values[m.id], l = lastValue(m.id);
          let delta = '';
          if (b != null && l != null && A.length > 1 && b !== '' && l !== '') {
            const d = l - b;
            const good = m.dir === 'up' ? d > 0 : d < 0;
            const pct = b ? Math.round((d / Math.abs(b)) * 100) : 0;
            delta = d === 0 ? '<span class="muted">=</span>' : `<span class="${good ? 'up' : 'down'}">${d > 0 ? '+' : ''}${round1(d)} (${pct > 0 ? '+' : ''}${pct}%)</span>`;
          }
          return `<div class="trow"><span>${esc(m.name)}<small class="muted"> ${esc(m.unit)}</small></span><span>${fmtVal(m, b)}</span><span>${fmtVal(m, l)}</span><span>${delta}</span></div>`;
        }).join('')}
      </div>`;
  }

  return `
  <header class="top"><h1>Progreso</h1></header>
  <div class="stats">
    <div class="stat"><b>${total}</b><span>sesiones</span></div>
    <div class="stat"><b>${streakWeeks}</b><span>semanas seguidas</span></div>
    <div class="stat"><b>${A.length}</b><span>evaluaciones</span></div>
  </div>
  <div class="card">
    <div class="row"><h2>Perfil por pilar</h2><button class="btn primary" data-action="assess">${A.length ? 'Re-evaluar' : 'Evaluación inicial'}</button></div>
    <p class="muted small">Puntuación de 1 a 5 según tus métricas. Los rangos son orientativos para un adulto con práctica de karate.</p>
    ${profileHtml}
  </div>
  ${tableHtml}
  ${A.length > 1 ? `
  <h3 class="section">Historial de evaluaciones</h3>
  <div class="list">${A.map((a, i) => `<div class="row"><span>${i === 0 ? 'Baseline' : 'Evaluación ' + (i + 1)}</span><span class="muted small">${fmtDate(a.date)} · ${Object.keys(a.values).length} métricas</span></div>`).join('')}</div>` : ''}
  `;
}
const round1 = (x) => Math.round(x * 10) / 10;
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
  METRICS.forEach((m) => { (groups[m.pillar] = groups[m.pillar] || []).push(m); });
  const prevReaction = state.lastReaction;
  return `
  <header class="top"><button class="btn ghost" data-action="cancelAssess">←</button><h1>${first ? 'Evaluación inicial' : 'Re-evaluación'}</h1><span></span></header>
  <div class="card">
    <p>${first ? 'Mide tu estado actual. Esto será tu <b>baseline</b>: fija tu nivel de partida en cada pilar y es la referencia para medir tu progreso.' : 'Repite las mismas pruebas en condiciones parecidas (mismo calentamiento y hora) para comparar con tu baseline.'}</p>
    <p class="muted small">Calienta 10 min antes. Puedes dejar pruebas en blanco: esos pilares usarán tu nivel de experiencia.</p>
  </div>
  <form id="assessForm">
    ${Object.entries(groups).map(([p, ms]) => `
      <h3 class="section" style="color:${PILLARS[p].color}">${esc(PILLARS[p].name)}</h3>
      ${ms.map((m) => `
        <div class="card metric">
          <label><b>${esc(m.name)}</b> <small class="muted">(${esc(m.unit)})</small>
            ${m.choice
              ? `<select name="${m.id}"><option value="">— Sin medir —</option>${m.options.map((o, i) => `<option value="${i + 1}">${esc(o)}</option>`).join('')}</select>`
              : `<input name="${m.id}" type="number" step="any" inputmode="decimal" placeholder="—" value="${m.id === 'reaction' && prevReaction ? prevReaction.ms : ''}">`}
          </label>
          <details><summary class="small">Cómo medirlo</summary><p class="small muted">${esc(m.how)}</p>
          ${m.id === 'reaction' ? `<button type="button" class="btn small" data-action="goReactionTest">Hacer test de reacción</button>` : ''}</details>
        </div>`).join('')}
    `).join('')}
    ${!first ? `<label class="card check"><input type="checkbox" name="relevel"> Recalcular mis niveles con esta evaluación <small class="muted">(si no, los niveles siguen como van)</small></label>` : ''}
    <button class="btn primary block" type="submit">Guardar evaluación</button>
  </form>`;
}

// ----- Biblioteca -----
let libFilter = 'all';
function viewLibrary() {
  const ids = Object.keys(EXERCISES).filter((id) => libFilter === 'all' || EXERCISES[id].pillar === libFilter);
  return `
  <header class="top"><h1>Ejercicios</h1><button class="btn" data-action="builder">+ Crear entrenamiento</button></header>
  <div class="filters">
    <button class="chip ${libFilter === 'all' ? 'on' : ''}" data-action="filter" data-p="all">Todos</button>
    ${Object.entries(PILLARS).map(([k, p]) => `<button class="chip ${libFilter === k ? 'on' : ''}" data-action="filter" data-p="${k}" style="--c:${p.color}">${esc(p.name)}</button>`).join('')}
  </div>
  <div class="list">
    ${ids.map((id) => {
      const ex = EXERCISES[id], L = lvl(id);
      return `
      <details class="card ex">
        <summary>
          <span class="dot" style="background:${PILLARS[ex.pillar].color}"></span>
          <span class="ex-name">${esc(ex.name)}</span>
          <span class="lvl">Nv ${L.level}</span>
        </summary>
        <p>${esc(ex.how)}</p>
        <p class="small"><b>Músculos:</b> ${esc(ex.muscles)}</p>
        <p class="small"><b>Dosis actual:</b> ${doseText(id)} · descanso ${ex.rest} s</p>
        <div class="levels">${ex.levels.map((l, i) => `<span class="${i + 1 === L.level ? 'cur' : ''}">${i + 1}: ${l[0]}×${l[1]}${ex.unit === 's' ? 's' : ''}</span>`).join('')}</div>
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
    <label class="check"><input type="checkbox" name="warm" checked> Incluir calentamiento dinámico</label>
    <p class="small muted">Elige los ejercicios en orden (seleccionados: <b id="selCount">${builderSel.length}</b>)</p>
    ${Object.entries(PILLARS).filter(([k]) => k !== 'warm').map(([k, p]) => `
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
    <p class="small muted">Periodización de 12 semanas (Base → Potencia → Específica → Descarga) basada en estudios de biomecánica de patada, pliometría y prevención de lesiones. Es una guía general: si tienes una lesión, consulta a un profesional. Si sientes dolor articular agudo, para.</p>
  </div>`;
}

// ----- Reacción -----
let reactionCfg = { kicks: ['Mae geri', 'Mawashi chudan', 'Mawashi jodan', 'Ura mawashi'], duration: 60, min: 1.5, max: 4, voice: true };
let rtTest = null;
function viewReaction() {
  return `
  <header class="top"><h1>Reacción</h1></header>
  <div class="card">
    <h2>Entrenador de señales</h2>
    <p class="muted small">La app anuncia una técnica al azar (con voz y en pantalla) y tú la ejecutas al instante desde la guardia.</p>
    <div class="kick-picks">
      ${Object.keys(REACTION_CUES).map((k) => `<label class="chip ${reactionCfg.kicks.includes(k) ? 'on' : ''}"><input type="checkbox" hidden data-action="cue" value="${esc(k)}" ${reactionCfg.kicks.includes(k) ? 'checked' : ''}>${esc(k)}</label>`).join('')}
    </div>
    <div class="grid3">
      <label>Duración (s)<input type="number" id="rDur" value="${reactionCfg.duration}" min="10" max="600"></label>
      <label>Intervalo mín (s)<input type="number" id="rMin" value="${reactionCfg.min}" step="0.5" min="0.5"></label>
      <label>Intervalo máx (s)<input type="number" id="rMax" value="${reactionCfg.max}" step="0.5" min="1"></label>
    </div>
    <label class="check"><input type="checkbox" id="rVoice" ${reactionCfg.voice ? 'checked' : ''}> Voz</label>
    <button class="btn primary block" data-action="cueStart">▶ Empezar</button>
  </div>
  <div class="card">
    <h2>Test de tiempo de reacción</h2>
    <p class="muted small">Toca la pantalla en cuanto se ponga verde. 5 intentos; se guarda la media para tu evaluación.</p>
    ${state.lastReaction ? `<p>Último: <b>${state.lastReaction.ms} ms</b> <span class="muted small">(${fmtDate(state.lastReaction.date)})</span></p>` : ''}
    <button class="btn primary block" data-action="rtStart">Empezar test</button>
  </div>`;
}

// Pantalla completa para señales (reutilizada en el reproductor)
function startCueRun(seconds, onEnd) {
  const cfgKicks = reactionCfg.kicks.length ? reactionCfg.kicks : Object.keys(REACTION_CUES);
  const pool = cfgKicks.flatMap((k) => REACTION_CUES[k]);
  const ov = $('#overlay');
  ov.innerHTML = `<div class="cue-time" id="cueTime"></div><div class="cue" id="cueText">Guardia…</div><button class="btn ghost" id="cueStop">Detener</button>`;
  ov.className = 'overlay show';
  keepAwake(true);
  let left = seconds, timer, tick, last = '';
  const end = (completed) => {
    clearTimeout(timer); clearInterval(tick);
    ov.className = 'overlay'; ov.innerHTML = '';
    keepAwake(false); reactionRun = null;
    if (completed) { beep(440, 400); say('Tiempo'); }
    onEnd && onEnd(completed);
  };
  const next = () => {
    let c; do { c = pool[Math.floor(Math.random() * pool.length)]; } while (pool.length > 1 && c === last);
    last = c;
    const el = $('#cueText');
    if (!el) return;
    el.textContent = c.toUpperCase(); el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
    if (reactionCfg.voice) say(c); else beep(1000, 120);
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
  rtTest = { trials: [], state: 'wait', t0: 0, to: null };
  ov.className = 'overlay show rt';
  const prompt = () => {
    rtTest.state = 'wait';
    ov.style.background = '#7f1d1d';
    ov.innerHTML = `<div class="cue small">Espera el verde… (${rtTest.trials.length + 1}/5)</div><button class="btn ghost" id="rtCancel">Cancelar</button>`;
    $('#rtCancel').onclick = (e) => { e.stopPropagation(); closeRt(); };
    rtTest.to = setTimeout(() => {
      rtTest.state = 'go'; rtTest.t0 = performance.now();
      ov.style.background = '#15803d';
      ov.querySelector('.cue').textContent = '¡YA!';
    }, 1200 + Math.random() * 2800);
  };
  const closeRt = () => { clearTimeout(rtTest.to); ov.onpointerdown = null; ov.className = 'overlay'; ov.style.background = ''; ov.innerHTML = ''; rtTest = null; };
  ov.onpointerdown = (e) => {
    if (e.target.id === 'rtCancel') return;
    if (rtTest.state === 'wait') {
      clearTimeout(rtTest.to);
      ov.querySelector('.cue').textContent = 'Demasiado pronto. Repite…';
      rtTest.state = 'pause'; setTimeout(prompt, 1200);
    } else if (rtTest.state === 'go') {
      const ms = Math.round(performance.now() - rtTest.t0);
      if (ms < 100) { // anticipación: humanamente imposible
        rtTest.state = 'pause'; ov.querySelector('.cue').textContent = 'Anticipación. Repite…'; setTimeout(prompt, 1200); return;
      }
      rtTest.trials.push(ms); rtTest.state = 'pause';
      ov.style.background = '#1e293b';
      ov.querySelector('.cue').textContent = `${ms} ms`;
      if (rtTest.trials.length >= 5) {
        const avg = Math.round(rtTest.trials.reduce((a, b) => a + b, 0) / 5);
        state.lastReaction = { ms: avg, date: today() }; save();
        setTimeout(() => { closeRt(); toast(`Media: ${avg} ms`); render(); }, 900);
      } else setTimeout(prompt, 1000);
    }
  };
  prompt();
}

// ---------- Reproductor de sesión ----------
function buildSession(key, name, ids) {
  session = {
    key, name, startedAt: Date.now(),
    items: ids.map((id) => ({ id, level: lvl(id).level, setsDone: 0, done: null, count: '' })),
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
  if (s.phase === 'rest') {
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
    center = `<div class="big-dose">${d.amt}<small> reps</small></div>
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
    <div class="muted">Nivel ${it.level} · ${doseText(it.id, it.level)}</div>
    <div class="sets">${Array.from({ length: d.sets }, (_, i) => `<i class="${i < it.setsDone ? 'on' : ''}"></i>`).join('')}</div>
    <div class="center">${center}</div>
    ${ex.countable ? `<label class="small">Patadas contadas (mejor serie)<input type="number" id="countIn" value="${esc(it.count)}" inputmode="numeric"></label>` : ''}
    <details class="card"><summary>Cómo se hace</summary><p>${esc(ex.how)}</p><p class="small muted">${esc(ex.muscles)}</p></details>
    <div class="btns">
      <button class="btn" data-action="prevEx" ${s.idx === 0 ? 'disabled' : ''}>← Anterior</button>
      <button class="btn warn" data-action="failEx">No pude completarlo</button>
      <button class="btn" data-action="skipEx">Saltar →</button>
    </div>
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
      <label>¿Qué tan dura fue? (RPE 1-10): <b id="rpeVal">7</b>
        <input type="range" min="1" max="10" value="7" id="rpe">
      </label>
      <p class="small muted">1-4 fácil · 5-7 exigente pero controlado · 8-10 al límite. Con RPE ≤ 7 los ejercicios completados avanzan hacia el siguiente nivel.</p>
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
  if (it.setsDone >= d.sets) { it.done = true; beep(990, 250); nextExercise(); return; }
  startRest(d.rest);
}
function startRest(sec) {
  const s = session;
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
    case 'goReactionTest': go('reaction'); break;
    case 'start': { const ss = sessionFor(a.dataset.key); buildSession(a.dataset.key, ss.name, ss.exercises); break; }
    case 'startCustom': { const c = state.custom.find((x) => x.id === a.dataset.id); if (c) buildSession('custom', c.name, c.exercises); break; }
    case 'filter': libFilter = a.dataset.p; render(); break;
    case 'lvl': { const L = lvl(a.dataset.id); L.level = clamp(L.level + Number(a.dataset.d), 1, 5); L.ok = L.fail = 0; save(); render(); break; }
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
      startCueRun(reactionCfg.duration);
      break;
    case 'rtStart': startRtTest(); break;
    case 'restart':
      ask('¿Reiniciar el ciclo de 12 semanas desde hoy? Tus niveles y tu historial se mantienen.', 'Reiniciar').then((ok) => { if (ok) { state.profile.startDate = today(); save(); toast('Ciclo reiniciado'); render(); } });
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
      try { const data = JSON.parse(t); if (!data.profile) throw new Error(); state = Object.assign(defaultState(), data); save(); toast('Datos importados'); render(); }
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
      const results = s.items.filter((i) => i.done !== 'skip' && i.done !== null).map((i) => ({ id: i.id, level: i.level, done: i.done === true, count: i.count ? Number(i.count) : undefined }));
      const changes = applyProgression(results, rpe);
      state.history.push({ id: 's' + Date.now(), date: today(), key: s.key, name: s.name, results, rpe, minutes: Math.max(1, Math.round((Date.now() - s.startedAt) / 60000)) });
      save(); endSession(); view = 'today'; render();
      const up = changes.filter((c) => c.dir === 'up').length, down = changes.filter((c) => c.dir === 'down').length;
      toast(up || down ? `Sesión guardada · ${up} ejercicio(s) suben de nivel${down ? `, ${down} bajan` : ''}` : 'Sesión guardada 💪');
      break;
    }
  }
});

document.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  const fd = Object.fromEntries(new FormData(f));
  if (f.id === 'profileForm' || f.id === 'profileEdit') {
    const prof = {
      name: fd.name.trim(), goal: fd.goal, experience: fd.experience,
      days: Number(fd.days), heightCm: Number(fd.heightCm),
      startDate: state.profile?.startDate || today(),
    };
    const isNew = !state.profile;
    state.profile = prof;
    if (isNew) { initLevels(null); save(); view = 'assess'; render(); }
    else { save(); toast('Perfil guardado'); render(); }
  } else if (f.id === 'assessForm') {
    const values = {};
    METRICS.forEach((m) => { if (fd[m.id] !== undefined && fd[m.id] !== '') values[m.id] = Number(fd[m.id]); });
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
  }
});

document.addEventListener('change', (e) => {
  if (e.target.id === 'importFile' && e.target.files[0]) {
    const r = new FileReader();
    r.onload = () => {
      try {
        const data = JSON.parse(r.result);
        if (!data.profile) throw new Error();
        state = Object.assign(defaultState(), data); save(); toast('Datos importados'); render();
      } catch (err) { toast('Archivo no válido'); }
    };
    r.readAsText(e.target.files[0]);
  }
});

// PWA
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

// Pide al navegador que no borre los datos locales (importante en iPhone)
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { /* no soportado */ }

render();
Sync.init();
