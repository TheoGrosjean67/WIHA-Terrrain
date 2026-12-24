/* WIHA Terrain – application de saisie terrain (tableau 5.2) */
(() => {
'use strict';

// ---------------------------------------------------------------- constantes
const LEVELS = [
  { key: 'facile', label: 'Facile', color: '#2E9E6B', ink: '#fff' },
  { key: 'moderee', label: 'Modérée', color: '#F5C842', ink: '#3B2F00' },
  { key: 'compliquee', label: 'Compliquée', color: '#F28C38', ink: '#2B1600' },
  { key: 'tres', label: 'Très compliquée', color: '#D64545', ink: '#fff' },
];
const LV = Object.fromEntries(LEVELS.map((l) => [l.key, l]));
const LANGS = { FR: 'Français', EN: 'English', DE: 'Deutsch' };
const KINDS = {
  eolien: { label: 'Éolien', text: 'Parc éolien : pales, nacelles, sections de mât' },
  general: { label: 'Général', text: 'Tout autre convoi exceptionnel' },
};
const DEFAULT_TITLES = {
  FR: ['Itinéraire détaillé', 'Itinéraire détaillé des pales et des autres éléments', 'Itinéraire détaillé des nacelles et sections de mât', 'Accès au chantier'],
  EN: ['Detailed route', 'Detailed route for blades and other components', 'Detailed route for nacelles and tower sections', 'Site access'],
  DE: ['Detaillierte Route', 'Detaillierte Route für Rotorblätter und übrige Komponenten', 'Detaillierte Route für Gondeln und Turmsegmente', 'Baustellenzufahrt'],
};
const SIM_LABEL = 'Simulation de giration 2D';
const MAX_PHOTOS = 3;
const PHOTO_W = 1600, PHOTO_H = 1200;

const I = {
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  cam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  gps: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
  doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 17h6"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  sim: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20c0-8 4-14 16-16"/><path d="M8 20c0-6 3-10 12-12" stroke-dasharray="2 2.5"/><rect x="14" y="2.5" width="6" height="4" rx="1" transform="rotate(-20 17 4.5)"/></svg>',
  turbine: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M24 20v24M20 44h8"/><circle cx="24" cy="18" r="2.5"/><path d="M24 15.5V3M26.2 19.3l11 6.3M21.8 19.3l-11 6.3"/></svg>',
  truck: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"><path d="M3 14h26v18H3zM29 20h8l6 6v6H29z"/><circle cx="11" cy="35" r="3.5"/><circle cx="35" cy="35" r="3.5"/></svg>',
};

// ---------------------------------------------------------------- utilitaires
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const lines = (s) => String(s || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
const fmt = (v) => (Math.round(v * 1e5) / 1e5).toFixed(5);
const hasCoord = (s) => s && s.lat != null && s.lng != null && isFinite(s.lat) && isFinite(s.lng);
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const slug = (s) => String(s || 'projet').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'projet';
const numOf = (s, i) => (s.num == null || String(s.num).trim() === '' ? String(i + 1) : String(s.num).trim());
const nextNum = (steps) => {
  const ns = steps.map((s) => parseInt(s.num, 10)).filter((n) => isFinite(n));
  return String(ns.length ? Math.max(...ns) + 1 : steps.length + 1);
};
const kindLabel = (p) => KINDS[p.kind].label;
const tLabel = (i) => '5.' + (i + 2);
const allSteps = (p) => p.tables.flatMap((t) => t.steps);
const curTable = (p) => { const i = Math.min(S.tab[p.id] || 0, p.tables.length - 1); return [p.tables[i], i]; };
const plural = (n, w) => n + ' ' + (n > 1 ? (w === 'tableau' ? 'tableaux' : w + 's') : w);

// ---------------------------------------------------------------- stockage (IndexedDB)
const DB = (() => {
  // Safari (iPhone) coupe parfois la connexion IndexedDB quand l'application passe en arrière-plan :
  // on rouvre la connexion au retour, et on réessaie une fois toute opération qui échoue.
  let dbp = null;
  const open = () => dbp || (dbp = new Promise((res, rej) => {
    const r = indexedDB.open('wiha-terrain', 1);
    r.onupgradeneeded = () => {
      const d = r.result;
      if (!d.objectStoreNames.contains('projects')) d.createObjectStore('projects', { keyPath: 'id' });
      if (!d.objectStoreNames.contains('photos')) d.createObjectStore('photos', { keyPath: 'id' });
      if (!d.objectStoreNames.contains('meta')) d.createObjectStore('meta');
    };
    r.onsuccess = () => {
      const d = r.result;
      d.onclose = () => { dbp = null; };
      d.onversionchange = () => { d.close(); dbp = null; };
      res(d);
    };
    r.onerror = () => { dbp = null; rej(r.error); };
    r.onblocked = () => { dbp = null; rej(new Error('base de données bloquée, fermez les autres onglets de l\'application')); };
  }));
  const reset = async () => { const old = dbp; dbp = null; try { (await old).close(); } catch (e) { /* déjà fermée */ } };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reset(); });
  addEventListener('pageshow', (e) => { if (e.persisted) reset(); });
  const once = async (store, mode, fn) => {
    const d = await open();
    return new Promise((res, rej) => {
      let t;
      try { t = d.transaction(store, mode); } catch (e) { rej(e); return; }
      const s = t.objectStore(store);
      let out;
      try { Promise.resolve(fn(s)).then((v) => { out = v; }, rej); } catch (e) { rej(e); return; }
      t.oncomplete = () => res(out);
      t.onerror = () => rej(t.error || new Error('erreur de base de données'));
      t.onabort = () => rej(t.error || new Error('opération annulée'));
    });
  };
  const tx = async (store, mode, fn) => {
    try { return await once(store, mode, fn); } catch (e) {
      await reset();
      return once(store, mode, fn);
    }
  };
  const req = (r) => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  return {
    all: (store) => tx(store, 'readonly', (s) => req(s.getAll())),
    get: (store, key) => tx(store, 'readonly', (s) => req(s.get(key))),
    put: (store, val, key) => tx(store, 'readwrite', (s) => { key === undefined ? s.put(val) : s.put(val, key); }),
    del: (store, key) => tx(store, 'readwrite', (s) => { s.delete(key); }),
  };
})();

// aucune erreur silencieuse : tout échec non prévu s'affiche à l'écran
addEventListener('unhandledrejection', (e) => { const r = e.reason; toast('Erreur : ' + ((r && (r.message || r.name)) || r), 6000); });
addEventListener('error', (e) => { if (e.message) toast('Erreur : ' + e.message, 6000); });

// anciens projets (modèle « FR_general ») -> type + langues ; numéros explicites
function migrate(p) {
  if (!p) return p;
  if (!p.kind) {
    const [l, k] = String(p.template || 'FR_general').split('_');
    p.kind = k === 'eolien' ? 'eolien' : 'general';
    p.exportLang = LANGS[l] ? l : 'FR';
    p.inputLang = p.exportLang;
  }
  if (!p.tables) {
    const d = DEFAULT_TITLES[p.inputLang] || DEFAULT_TITLES.FR;
    p.tables = [{ id: uid(), title: p.kind === 'eolien' ? d[1] : d[0], steps: p.steps || [] }];
    delete p.steps;
  }
  p.tables.forEach((t) => (t.steps || (t.steps = [])).forEach((s, i) => { if (s.num == null) s.num = String(i + 1); }));
  return p;
}
const getProject = async (id) => migrate(await DB.get('projects', id));

// ---------------------------------------------------------------- état
const S = { view: 'home', projects: [], project: null, edit: null, urls: new Map(), settings: {}, tab: {} };

async function loadProjects() {
  S.projects = (await DB.all('projects')).map(migrate).sort((a, b) => (b.updated || 0) - (a.updated || 0));
}
async function saveProject(p) { p.updated = Date.now(); delete p.template; await DB.put('projects', p); }

async function photoUrl(id) {
  if (S.urls.has(id)) return S.urls.get(id);
  const ph = await DB.get('photos', id);
  if (!ph) return '';
  const u = URL.createObjectURL(ph.blob);
  S.urls.set(id, u);
  return u;
}
async function delPhotos(ids) { for (const id of ids || []) { await DB.del('photos', id); const u = S.urls.get(id); if (u) { URL.revokeObjectURL(u); S.urls.delete(id); } } }
async function clonePhoto(id) {
  const ph = await DB.get('photos', id);
  if (!ph) return null;
  const nid = uid();
  await DB.put('photos', { ...ph, id: nid });
  return nid;
}

// Photo : rotation EXIF appliquée, recadrage centré au format 4:3, puis exactement 1600 × 1200
async function processImage(file) {
  let src, w, h;
  try {
    src = await createImageBitmap(file, { imageOrientation: 'from-image' });
    w = src.width; h = src.height;
  } catch (e) {
    src = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = URL.createObjectURL(file); });
    w = src.naturalWidth; h = src.naturalHeight;
  }
  let sw = w, sh = Math.round(w * 3 / 4);
  if (sh > h) { sh = h; sw = Math.round(h * 4 / 3); }
  const sx = Math.round((w - sw) / 2), sy = Math.round((h - sh) / 2);
  const c = document.createElement('canvas');
  c.width = PHOTO_W; c.height = PHOTO_H;
  const g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(src, sx, sy, sw, sh, 0, 0, PHOTO_W, PHOTO_H);
  if (src.close) src.close();
  const blob = await new Promise((res) => c.toBlob(res, 'image/jpeg', 0.85));
  return { blob, w: PHOTO_W, h: PHOTO_H, portrait: h > w };
}

// ---------------------------------------------------------------- petits composants
function toast(msg, ms = 2600) {
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), ms);
}
function busy(msg) {
  const b = document.createElement('div');
  b.className = 'busy';
  b.innerHTML = '<div><div class="spin"></div><span></span></div>';
  b.querySelector('span').textContent = msg;
  document.body.appendChild(b);
  return { set: (m) => { b.querySelector('span').textContent = m; }, close: () => b.remove() };
}
function dialog({ title, text, ok = 'OK', cancel = 'Annuler', danger = false, extra }) {
  return new Promise((res) => {
    const d = document.createElement('div');
    d.className = 'dlg';
    d.innerHTML = '<div class="box" role="dialog" aria-modal="true"><h2></h2><p></p>' + (extra || '') +
      '<div class="row">' + (cancel ? '<button class="btn ghost" data-r="0"></button>' : '') + '<button class="btn ' + (danger ? 'dark' : 'pri') + '" data-r="1"></button></div></div>';
    d.querySelector('h2').textContent = title;
    d.querySelector('p').textContent = text || '';
    if (!text) d.querySelector('p').remove();
    if (cancel) d.querySelector('[data-r="0"]').textContent = cancel;
    const okb = d.querySelector('[data-r="1"]');
    okb.textContent = ok;
    if (danger) okb.style.background = 'var(--l3)';
    d.addEventListener('click', (e) => {
      const b = e.target.closest('[data-r]');
      if (b) { const v = b.dataset.r === '1' ? (d.querySelector('input') ? d.querySelector('input').value : true) : false; d.remove(); res(v); }
      else if (e.target === d) { d.remove(); res(false); }
    });
    document.body.appendChild(d);
    const inp = d.querySelector('input');
    if (inp) setTimeout(() => inp.focus(), 50);
  });
}
function actionSheet(title, items, sub) {
  return new Promise((res) => {
    const d = document.createElement('div');
    d.className = 'dlg';
    d.innerHTML = '<div class="box"><h2></h2>' + (sub ? '<p></p>' : '') + items.map((it, i) =>
      '<button class="btn ' + (it.danger ? 'ghost' : it.pri ? 'pri' : 'sec') + '" style="width:100%;margin-bottom:8px;' + (it.danger ? 'color:var(--l3)' : '') + '" data-i="' + i + '">' + esc(it.label) + '</button>').join('') +
      '<button class="btn ghost" style="width:100%" data-i="-1">Annuler</button></div>';
    d.querySelector('h2').textContent = title;
    if (sub) d.querySelector('p').textContent = sub;
    d.addEventListener('click', (e) => {
      const b = e.target.closest('[data-i]');
      if (b || e.target === d) { d.remove(); res(b ? +b.dataset.i : -1); }
    });
    document.body.appendChild(d);
  });
}

function render(html, keepScroll) { $('#app').innerHTML = html; if (!keepScroll) window.scrollTo(0, 0); }
const pressGroup = (attr, onPick) => $$('[' + attr + ']').forEach((b) => b.onclick = () => {
  $$('[' + attr + ']').forEach((x) => x.setAttribute('aria-pressed', x === b));
  onPick(b.getAttribute(attr));
});

// ---------------------------------------------------------------- écran : projets
async function showHome() {
  S.view = 'home'; S.project = null;
  await loadProjects();
  const list = S.projects.map((p) =>
    '<div class="card prow"><button class="proj" data-open="' + esc(p.id) + '"><b>' + esc(p.name || 'Sans nom') + '</b>' +
    '<span>' + kindLabel(p) + ' · rapport ' + esc(LANGS[p.exportLang]) + ' · ' + plural(p.tables.length, 'tableau') + ', ' + plural(allSteps(p).length, 'étape') +
    (p.client ? ' · ' + esc(p.client) : '') + '</span></button>' +
    '<button class="pdel" data-delp="' + esc(p.id) + '" aria-label="Supprimer le projet ' + esc(p.name || '') + '">' + I.trash + '</button></div>').join('');
  render(
    '<header class="top"><h1>WIHA Terrain<span class="sub">Études d\'accès · itinéraire détaillé</span></h1>' +
    '<button class="ib" id="hmenu" aria-label="Plus d\'options">' + I.more + '</button></header>' +
    '<main>' + (list || '<div class="empty"><b>Aucun projet</b>Créez un projet pour commencer la reconnaissance.</div>') +
    '<p class="foot">Les données restent sur ce téléphone. Pensez à générer le Word ou une sauvegarde en fin de journée.</p></main>' +
    '<div class="bar"><button class="btn pri" id="newp">' + I.plus + 'Nouveau projet</button></div>');
  $('#newp').onclick = () => newProject();
  $('#hmenu').onclick = async () => {
    const i = await actionSheet('Options', [{ label: 'Importer une sauvegarde (.zip)' }, { label: 'Réglages de traduction' }]);
    if (i === 0) $('#imp').click();
    if (i === 1) showSettings();
  };
  $$('[data-open]').forEach((b) => { b.onclick = () => showProject(b.dataset.open); });
  $$('[data-delp]').forEach((b) => { b.onclick = async () => {
    const p = S.projects.find((x) => x.id === b.dataset.delp);
    if (p && await deleteProject(p)) showHome();
  }; });
}

// suppression d'un projet (accueil ou menu du projet), après confirmation
async function deleteProject(p) {
  const total = allSteps(p).length;
  const ok = await dialog({ title: 'Supprimer le projet ?', text: '« ' + p.name + ' » (' + plural(p.tables.length, 'tableau') + ', ' + plural(total, 'étape') +
    ', photos comprises) sera effacé de ce téléphone. Cette action est définitive : exportez une sauvegarde avant si besoin.', ok: 'Supprimer', danger: true });
  if (!ok) return false;
  const b = busy('Suppression…');
  try {
    for (const s of allSteps(p)) await delPhotos(s.photos);
    await DB.del('projects', p.id);
    const d = await DB.get('meta', 'draft');
    if (d && d.projectId === p.id) await DB.del('meta', 'draft');
  } finally { b.close(); }
  toast('Projet supprimé');
  return true;
}

// ---------------------------------------------------------------- nouveau projet : 1) type  2) langues  3) nom
function newProject() {
  const p = { id: uid(), name: '', client: '', kind: null, exportLang: 'FR', inputLang: 'FR', tables: [], created: Date.now() };
  wizType(p);
}
function wizHeader(title, n, back) {
  return '<header class="top"><button class="ib" id="back" aria-label="' + back + '">' + I.back + '</button><h1>' + title +
    '<span class="sub">Nouveau projet · étape ' + n + ' sur 3</span></h1></header>';
}
function wizType(p) {
  render(wizHeader('Type de rapport', 1, 'Annuler') +
    '<main><div class="big">' + Object.entries(KINDS).map(([k, v]) =>
      '<button class="bigopt" data-k="' + k + '" aria-pressed="' + (p.kind === k) + '">' + (k === 'eolien' ? I.turbine : I.truck) +
      '<span><b>' + v.label + '</b>' + v.text + '</span>' + I.next + '</button>').join('') + '</div></main>');
  $('#back').onclick = showHome;
  $$('[data-k]').forEach((b) => b.onclick = () => { p.kind = b.dataset.k; wizLang(p); });
}
function wizLang(p) {
  render(wizHeader('Langue du rapport', 2, 'Retour') +
    '<main><div class="f"><span class="lab">Le rapport Word sera rédigé en</span><div class="big">' + Object.entries(LANGS).map(([k, v]) =>
      '<button class="bigopt" data-el="' + k + '" aria-pressed="' + (p.exportLang === k) + '"><span><b>' + v + '</b></span>' + I.check + '</button>').join('') + '</div></div>' +
    '<div class="f"><span class="lab">Je saisis mes textes en</span><div class="tpl">' + Object.entries(LANGS).map(([k, v]) =>
      '<button data-il="' + k + '" aria-pressed="' + (p.inputLang === k) + '">' + v + '</button>').join('') + '</div></div>' +
    '<div class="info" id="trinfo"></div></main>' +
    '<div class="bar"><button class="btn pri" id="nx">Continuer' + I.next + '</button></div>');
  const info = () => {
    $('#trinfo').textContent = p.inputLang === p.exportLang
      ? 'Pas de traduction : vos textes vont tels quels dans le Word.'
      : 'Vos textes (' + LANGS[p.inputLang] + ') seront traduits en ' + LANGS[p.exportLang] + ' au moment de créer le Word, avec une relecture avant export. La langue du rapport se choisit aussi à chaque export.';
  };
  pressGroup('data-el', (v) => { p.exportLang = v; info(); });
  pressGroup('data-il', (v) => { p.inputLang = v; info(); });
  info();
  $('#back').onclick = () => wizType(p);
  $('#nx').onclick = () => wizName(p);
}
function wizName(p) {
  render(wizHeader('Nom du projet', 3, 'Retour') +
    '<main><div class="f"><label for="pname">Nom du projet</label><input type="text" id="pname" placeholder="Ex. : parc éolien des Trois Chênes" value="' + esc(p.name) + '"></div>' +
    '<div class="f"><label for="pclient">Client <span class="hint">(facultatif)</span></label><input type="text" id="pclient" value="' + esc(p.client) + '"></div>' +
    titleField('Titre du tableau 5.2', p, '') +
    '<div class="info">' + kindLabel(p) + ' · rapport en ' + esc(LANGS[p.exportLang]) + ' · saisie en ' + esc(LANGS[p.inputLang]) +
    '. Le nom du projet et le client remplacent « [Nom du projet] » et « [Client] » dans le Word. D\'autres tableaux (5.3, 5.4…) pourront être ajoutés ensuite.</div></main>' +
    '<div class="bar"><button class="btn pri" id="savep">' + I.check + 'Créer le projet</button></div>');
  bindTitleField();
  $('#back').onclick = () => wizLang(p);
  $('#savep').onclick = async () => {
    const name = $('#pname').value.trim();
    if (!name) { toast('Indiquez le nom du projet'); $('#pname').focus(); return; }
    const title = $('#ttitle').value.trim();
    if (!title) { toast('Indiquez le titre du tableau 5.2'); $('#ttitle').focus(); return; }
    p.name = name; p.client = $('#pclient').value.trim();
    p.tables = [{ id: uid(), title, steps: [] }];
    const btn = $('#savep'); btn.disabled = true;
    try { await saveProject(p); }
    catch (e) { btn.disabled = false; dialog({ title: 'Le projet n\'a pas pu être enregistré', text: (e.message || e.name || String(e)) + '. Fermez puis rouvrez l\'application et réessayez.', cancel: null }); return; }
    showProject(p.id);
  };
  setTimeout(() => { const el = $('#pname'); if (el) el.focus(); }, 100);
}

// champ « titre du tableau » avec suggestions en un appui
function titleField(label, p, value) {
  const sug = DEFAULT_TITLES[p.inputLang] || DEFAULT_TITLES.FR;
  return '<div class="f"><label for="ttitle">' + esc(label) + '</label><input type="text" id="ttitle" placeholder="Ex. : ' + esc(sug[0]) + '" value="' + esc(value) + '">' +
    '<div class="sugs">' + sug.map((t) => '<button type="button" data-sug="' + esc(t) + '">' + esc(t) + '</button>').join('') + '</div></div>';
}
function bindTitleField() {
  $$('[data-sug]').forEach((b) => b.onclick = () => { $('#ttitle').value = b.dataset.sug; $('#ttitle').focus(); });
}
function projectForm(p) {
  const d = { kind: p.kind, exportLang: p.exportLang, inputLang: p.inputLang };
  render(
    '<header class="top"><button class="ib" id="back" aria-label="Retour">' + I.back + '</button><h1>Infos du projet</h1></header>' +
    '<main><div class="f"><label for="pname">Nom du projet</label><input type="text" id="pname" value="' + esc(p.name) + '"></div>' +
    '<div class="f"><label for="pclient">Client <span class="hint">(facultatif)</span></label><input type="text" id="pclient" value="' + esc(p.client) + '"></div>' +
    '<div class="f"><span class="lab">Type de rapport</span><div class="kind">' + Object.entries(KINDS).map(([k, v]) =>
      '<button data-k="' + k + '" aria-pressed="' + (k === d.kind) + '">' + v.label + '</button>').join('') + '</div></div>' +
    '<div class="f"><span class="lab">Langue du rapport (par défaut)</span><div class="tpl">' + Object.entries(LANGS).map(([k, v]) =>
      '<button data-el="' + k + '" aria-pressed="' + (k === d.exportLang) + '">' + v + '</button>').join('') + '</div></div>' +
    '<div class="f"><span class="lab">Langue de saisie</span><div class="tpl">' + Object.entries(LANGS).map(([k, v]) =>
      '<button data-il="' + k + '" aria-pressed="' + (k === d.inputLang) + '">' + v + '</button>').join('') + '</div></div></main>' +
    '<div class="bar"><button class="btn pri" id="savep">' + I.check + 'Enregistrer</button></div>');
  pressGroup('data-k', (v) => { d.kind = v; });
  pressGroup('data-el', (v) => { d.exportLang = v; });
  pressGroup('data-il', (v) => { d.inputLang = v; });
  $('#back').onclick = () => showProject(p.id);
  $('#savep').onclick = async () => {
    const name = $('#pname').value.trim();
    if (!name) { toast('Indiquez le nom du projet'); return; }
    if (d.inputLang !== p.inputLang) p.tables.forEach((t) => { delete t.tr; t.steps.forEach((s) => { delete s.tr; }); });
    Object.assign(p, d, { name, client: $('#pclient').value.trim() });
    await saveProject(p);
    showProject(p.id);
  };
}

// ---------------------------------------------------------------- écran : liste des étapes
async function showProject(id, opt = {}) {
  const p = await getProject(id);
  if (!p) return showHome();
  S.view = 'project'; S.project = p;
  const [T, ti] = curTable(p);
  const n = T.steps.length, total = allSteps(p).length;
  const nums = T.steps.map(numOf);
  const dups = new Set(nums.filter((x, i) => nums.indexOf(x) !== i));
  const cards = T.steps.map((s, i) => {
    const lv = LV[s.level] || LV.facile;
    if (s.type === 'sim') {
      const num = numOf(s, i);
      return '<div class="card" data-sid="' + esc(s.id) + '"><div class="step"><div class="num" style="background:' + lv.color + ';color:' + lv.ink + ';font-size:' + (num.length > 2 ? 16 : 22) + 'px">' + esc(num) + '</div>' +
        '<button class="body" data-edit="' + i + '"><p class="ttl simttl">' + I.sim + SIM_LABEL + '</p>' +
        (dups.has(num) ? '<div class="warn">Numéro ' + esc(num) + ' utilisé plusieurs fois</div>' : '') +
        '<div class="meta">' + esc(lv.label) + ' · cadre vide dans le Word, image à coller ensuite</div></button></div>' +
        '<div class="acts"><button data-up="' + i + '" aria-label="Monter"' + (i === 0 ? ' disabled' : '') + '>' + I.up + '</button>' +
        '<button data-down="' + i + '" aria-label="Descendre"' + (i === n - 1 ? ' disabled' : '') + '>' + I.down + '</button>' +
        '<button data-dup="' + i + '">' + I.copy + 'Dupliquer</button>' +
        '<button data-del="' + i + '" class="del">' + I.trash + 'Supprimer</button></div></div>';
    }
    const rm = lines(s.remove), ins = lines(s.install);
    const meta = [];
    if (rm.length) meta.push('Enlever : ' + rm.join(' / '));
    if (ins.length) meta.push('Poser : ' + ins.join(' / '));
    const num = numOf(s, i);
    return '<div class="card" data-sid="' + esc(s.id) + '"><div class="step"><div class="num" style="background:' + lv.color + ';color:' + lv.ink + ';font-size:' + (num.length > 2 ? 16 : 22) + 'px">' + esc(num) + '</div>' +
      '<button class="body" data-edit="' + i + '"><p class="ttl">' + esc(lines(s.comment)[0] || 'Sans commentaire') + '</p>' +
      (dups.has(num) ? '<div class="warn">Numéro ' + esc(num) + ' utilisé plusieurs fois</div>' : '') +
      '<div class="meta">' + esc(lv.label) + (meta.length ? ' · ' + esc(meta.join(' · ')) : '') + '</div>' +
      '<div class="meta">' + (hasCoord(s) ? esc(fmt(s.lat) + ', ' + fmt(s.lng)) : 'Pas de coordonnées') + ' · ' + plural((s.photos || []).length, 'photo') + '</div>' +
      '<div class="thumbs">' + (s.photos || []).map((ph) => '<img data-ph="' + esc(ph) + '" alt="">').join('') + '</div></button></div>' +
      '<div class="acts"><button data-up="' + i + '" aria-label="Monter"' + (i === 0 ? ' disabled' : '') + '>' + I.up + '</button>' +
      '<button data-down="' + i + '" aria-label="Descendre"' + (i === n - 1 ? ' disabled' : '') + '>' + I.down + '</button>' +
      '<button data-dup="' + i + '">' + I.copy + 'Dupliquer</button>' +
      '<button data-del="' + i + '" class="del">' + I.trash + 'Supprimer</button></div></div>';
  }).join('');
  render(
    '<header class="top"><button class="ib" id="back" aria-label="Projets">' + I.back + '</button>' +
    '<h1>' + esc(p.name) + '<span class="sub">' + kindLabel(p) + ' · rapport ' + esc(LANGS[p.exportLang]) + ' · ' + plural(total, 'étape') + '</span></h1>' +
    '<button class="ib" id="pmenu" aria-label="Plus d\'options">' + I.more + '</button></header>' +
    '<nav class="tabs">' + p.tables.map((t, i) => '<button data-tab="' + i + '" aria-pressed="' + (i === ti) + '"><b>' + tLabel(i) + '</b>' + esc(t.title) + '</button>').join('') +
    '<button id="addt" class="addt">' + I.plus + 'Tableau</button></nav>' +
    '<main class="withtabs"><div class="thead"><div><span class="tnum">' + tLabel(ti) + '</span><h2>' + esc(T.title) + '</h2><span class="meta">' + plural(n, 'étape') + '</span></div>' +
    '<button class="ib dk" id="tmenu" aria-label="Options du tableau">' + I.more + '</button></div>' +
    (cards || '<div class="empty"><b>Aucune étape</b>Ajoutez la première étape de ce tableau.</div>') + '</main>' +
    '<div class="bar"><button class="btn sec" id="gen"' + (total ? '' : ' disabled') + '>' + I.doc + 'Rapport Word</button>' +
    '<button class="btn pri" id="adds">' + I.plus + 'Étape</button></div>', true);
  // onglet actif centré horizontalement, sans faire défiler la page
  const nav = $('.tabs'), act = $('.tabs [aria-pressed=true]');
  if (nav && act) nav.scrollLeft = act.offsetLeft - (nav.clientWidth - act.clientWidth) / 2;
  if (opt.anchor) {
    // la carte déplacée reste au même endroit de l'écran
    const el = document.querySelector('[data-sid="' + CSS.escape(opt.anchor.id) + '"]');
    if (el) {
      window.scrollBy(0, el.getBoundingClientRect().top - opt.anchor.top);
      el.classList.add('flash');
    }
  } else if (opt.scrollY != null) window.scrollTo(0, opt.scrollY);
  else if (!opt.keep) window.scrollTo(0, 0);
  $$('img[data-ph]').forEach(async (im) => { im.src = await photoUrl(im.dataset.ph); });
  $('#back').onclick = showHome;
  $('#adds').onclick = () => openStep(p, ti, -1);
  $('#gen').onclick = () => exportFlow(p);
  $('#addt').onclick = () => tableForm(p, -1);
  $$('[data-tab]').forEach((b) => b.onclick = () => { S.tab[p.id] = +b.dataset.tab; showProject(p.id); });
  $('#tmenu').onclick = async () => {
    const items = [{ label: 'Renommer le tableau' }, { label: 'Trier les étapes par numéro' }];
    if (ti > 0) items.push({ label: 'Déplacer avant (devient ' + tLabel(ti - 1) + ')', act: 'left' });
    if (ti < p.tables.length - 1) items.push({ label: 'Déplacer après (devient ' + tLabel(ti + 1) + ')', act: 'right' });
    if (p.tables.length > 1) items.push({ label: 'Supprimer le tableau', danger: true, act: 'del' });
    const i = await actionSheet(tLabel(ti) + ' · ' + T.title, items);
    if (i < 0) return;
    const it = items[i];
    if (i === 0) return tableForm(p, ti);
    if (i === 1) {
      const key = (s) => { const m = String(s.num).match(/^(\d+)(.*)$/); return m ? [+m[1], m[2]] : [Infinity, String(s.num)]; };
      T.steps.sort((a, b) => { const x = key(a), y = key(b); return x[0] - y[0] || x[1].localeCompare(y[1], 'fr'); });
    }
    if (it.act === 'left' || it.act === 'right') {
      const j = ti + (it.act === 'left' ? -1 : 1);
      [p.tables[ti], p.tables[j]] = [p.tables[j], p.tables[ti]];
      S.tab[p.id] = j;
    }
    if (it.act === 'del') {
      const ok = await dialog({ title: 'Supprimer le tableau ' + tLabel(ti) + ' ?', text: '« ' + T.title + ' » et ses ' + plural(n, 'étape') + ' (photos comprises) seront effacés. Les tableaux suivants seront renumérotés.', ok: 'Supprimer', danger: true });
      if (!ok) return;
      for (const s of T.steps) await delPhotos(s.photos);
      p.tables.splice(ti, 1);
      S.tab[p.id] = Math.max(0, ti - 1);
    }
    await saveProject(p); showProject(p.id, { keep: true });
  };
  $('#pmenu').onclick = async () => {
    const i = await actionSheet(p.name, [{ label: 'Modifier les infos du projet' }, { label: 'Exporter une sauvegarde (.zip)' }, { label: 'Supprimer le projet', danger: true }]);
    if (i === 0) projectForm(p);
    if (i === 1) exportBackup(p);
    if (i === 2 && await deleteProject(p)) showHome();
  };
  $$('[data-edit]').forEach((b) => b.onclick = () => openStep(p, ti, +b.dataset.edit));
  $$('[data-up]').forEach((b) => b.onclick = () => move(p, T, +b.dataset.up, -1));
  $$('[data-down]').forEach((b) => b.onclick = () => move(p, T, +b.dataset.down, 1));
  $$('[data-dup]').forEach((b) => b.onclick = () => duplicate(p, T, +b.dataset.dup));
  $$('[data-del]').forEach((b) => b.onclick = () => removeStep(p, T, +b.dataset.del));
}

// création (index -1) ou renommage d'un tableau : le titre est toujours demandé
function tableForm(p, ti) {
  const isNew = ti < 0;
  const idx = isNew ? p.tables.length : ti;
  render(
    '<header class="top"><button class="ib" id="back" aria-label="Retour">' + I.back + '</button><h1>' + (isNew ? 'Nouveau tableau ' : 'Tableau ') + tLabel(idx) + '<span class="sub">' + esc(p.name) + '</span></h1></header>' +
    '<main>' + titleField('Titre du tableau ' + tLabel(idx), p, isNew ? '' : p.tables[ti].title) +
    '<div class="info">Ce titre devient le sous-titre ' + tLabel(idx) + ' du rapport, au-dessus du tableau. Il apparaît aussi dans le sommaire et dans le tableau récapitulatif 6.1.</div></main>' +
    '<div class="bar"><button class="btn pri" id="savet">' + I.check + (isNew ? 'Créer le tableau' : 'Enregistrer') + '</button></div>');
  bindTitleField();
  $('#back').onclick = () => showProject(p.id);
  $('#savet').onclick = async () => {
    const title = $('#ttitle').value.trim();
    if (!title) { toast('Indiquez le titre du tableau'); $('#ttitle').focus(); return; }
    if (isNew) { p.tables.push({ id: uid(), title, steps: [] }); S.tab[p.id] = p.tables.length - 1; }
    else p.tables[ti].title = title;
    await saveProject(p);
    showProject(p.id);
  };
  setTimeout(() => { const el = $('#ttitle'); if (el) el.focus(); }, 100);
}

const anchorOf = (id) => {
  const el = document.querySelector('[data-sid="' + CSS.escape(id) + '"]');
  return el ? { id, top: el.getBoundingClientRect().top } : null;
};
async function move(p, T, i, d) {
  const j = i + d;
  if (j < 0 || j >= T.steps.length) return;
  const anchor = anchorOf(T.steps[i].id);
  [T.steps[i], T.steps[j]] = [T.steps[j], T.steps[i]];
  await saveProject(p);
  showProject(p.id, anchor ? { anchor } : { keep: true });
}
async function duplicate(p, T, i) {
  const s = T.steps[i];
  const photos = [];
  for (const id of s.photos || []) { const n = await clonePhoto(id); if (n) photos.push(n); }
  const num = nextNum(T.steps);
  const copy = { ...JSON.parse(JSON.stringify(s)), id: uid(), num, photos };
  T.steps.splice(i + 1, 0, copy);
  await saveProject(p);
  toast('Copie créée avec le n° ' + num + ' (modifiable)');
  const a = anchorOf(s.id);
  await showProject(p.id, a ? { anchor: a } : { keep: true });
  const c = document.querySelector('[data-sid="' + CSS.escape(copy.id) + '"]');
  if (c) c.classList.add('flash');
}
async function removeStep(p, T, i) {
  const ok = await dialog({ title: 'Supprimer l\'étape ' + numOf(T.steps[i], i) + ' ?', text: 'L\'étape et ses photos seront effacées. Les numéros des autres étapes ne changent pas.', ok: 'Supprimer', danger: true });
  if (!ok) return;
  const [s] = T.steps.splice(i, 1);
  await delPhotos(s.photos);
  await saveProject(p);
  showProject(p.id, { keep: true });
}
// ---------------------------------------------------------------- écran : saisie d'une étape
// Le brouillon est enregistré à chaque modification : si l'iPhone recharge la page
// pendant la prise de photo, la saisie est retrouvée telle quelle.
async function openStep(p, ti, index, draft, type) {
  if (S.view === 'project') S.listY = window.scrollY;
  const T = p.tables[ti] || p.tables[0];
  const orig = index >= 0 ? T.steps[index] : null;
  const last = T.steps[T.steps.length - 1] || allSteps(p).slice(-1)[0];
  S.view = 'step'; S.project = p;
  S.edit = draft || {
    projectId: p.id, tableId: T.id, targetId: T.id, index,
    step: orig ? JSON.parse(JSON.stringify(orig))
      : type === 'sim'
        // la simulation reprend la criticité de l'étape précédente (celle qu'elle illustre)
        ? { id: uid(), type: 'sim', num: nextNum(T.steps), level: (T.steps[T.steps.length - 1] || {}).level || 'compliquee', photos: [] }
        : { id: uid(), num: nextNum(T.steps), level: 'facile', comment: '', remove: '', install: '', lat: null, lng: null, photos: [] },
    added: [], removed: [],
    hint: hasCoord(last) ? [last.lat, last.lng] : null,
  };
  S.edit.original = S.edit.original || JSON.stringify(S.edit.step);
  S.edit.tableId = S.edit.tableId || T.id;
  S.edit.targetId = S.edit.targetId || S.edit.tableId;
  await saveDraft();
  renderStep(p);
}
const saveDraft = () => DB.put('meta', S.edit, 'draft').catch(() => {});

function renderStep(p) {
  const E = S.edit, s = E.step;
  const lv = LV[s.level] || LV.facile;
  const lang = p.inputLang !== 'FR' ? ' <span class="hint">· saisie en ' + esc(LANGS[p.inputLang]) + '</span>' : '';
  const ti = Math.max(0, p.tables.findIndex((t) => t.id === E.targetId));
  const sim = s.type === 'sim';
  render(
    '<header class="top"><button class="ib" id="cancel" aria-label="Annuler">' + I.x + '</button><h1>' + (sim ? SIM_LABEL : E.index >= 0 ? 'Modifier l\'étape' : 'Nouvelle étape') + '<span class="sub">' + tLabel(ti) + ' · ' + esc(p.tables[ti].title) + '</span></h1></header>' +
    '<main>' +
    (p.tables.length > 1 ? '<div class="f"><span class="lab">Tableau</span><div class="seg2">' + p.tables.map((t, i) =>
      '<button data-tt="' + esc(t.id) + '" aria-pressed="' + (t.id === E.targetId) + '"><b>' + tLabel(i) + '</b> ' + esc(t.title) + '</button>').join('') + '</div></div>' : '') +
    '<div class="f"><label for="num">Numéro <span class="hint">(libre : 7, 7bis, 12…)</span></label><div class="numbox">' +
    '<div class="numbadge" id="nb" style="background:' + lv.color + ';color:' + lv.ink + '"></div>' +
    '<input type="text" id="num" inputmode="text" autocomplete="off" value="' + esc(s.num) + '" style="max-width:110px;font-weight:700;font-size:18px">' +
    '<label class="sw"><input type="checkbox" id="simsw"' + (sim ? ' checked' : '') + '><span class="track" aria-hidden="true"></span><span class="swl">Simulation de giration 2D</span></label></div></div>' +
    '<div class="f"><span class="lab">Criticité</span><div class="levels">' + LEVELS.map((l) =>
      '<button data-lv="' + l.key + '" aria-pressed="' + (l.key === s.level) + '" style="background:' + l.color + ';color:' + l.ink + '">' + l.label + '</button>').join('') + '</div></div>' +
    (sim ? '<div class="siminfo">' + I.sim + '<div><b>' + SIM_LABEL + '</b>Le commentaire est fixe (traduit automatiquement selon la langue du rapport). ' +
      'Dans le Word, l\'étape contient un grand cadre en pointillés sur toute la largeur : vous y collez l\'image de la simulation en modifiant le rapport, comme pour les cartes. ' +
      'Elle n\'apparaît pas dans le tableau récapitulatif 6.1. Désactivez l\'interrupteur pour revenir à une étape normale.</div></div>' : (
    '<div class="f"><label for="com">Commentaire <span class="hint">(titre de l\'étape, remplace « XX »)</span>' + lang + '</label><textarea id="com" rows="2" placeholder="Ex. : giratoire D2 / A34">' + esc(s.comment) + '</textarea></div>' +
    '<div class="f"><label for="rm">À aménager / enlever <span class="hint">(une ligne = une puce)</span></label><textarea id="rm" placeholder="Ex. : 1 × AB3a">' + esc(s.remove) + '</textarea></div>' +
    '<div class="f"><label for="ins">À aménager / poser <span class="hint">(une ligne = une puce)</span></label><textarea id="ins" placeholder="Ex. : plaques de répartition">' + esc(s.install) + '</textarea></div>' +
    '<div class="f"><span class="lab">Coordonnées</span><div class="coord">' +
    '<div class="val" id="cval">' + (hasCoord(s) ? esc(fmt(s.lat) + ', ' + fmt(s.lng)) + '<small>latitude, longitude</small>' : '<span style="color:var(--muted)">Aucune position</span>') + '</div>' +
    '<button class="btn sec" id="omap">' + I.pin + 'Carte</button></div>' +
    '<div class="coordtools"><button class="link" id="here">Ma position actuelle</button><button class="link" id="typec">Saisir / coller</button>' +
    (hasCoord(s) ? '<button class="link red" id="clrc">Effacer</button>' : '') + '</div></div>' +
    '<div class="f"><span class="lab">Photos <span class="hint">(' + s.photos.length + '/' + MAX_PHOTOS + ', paysage 1600 × 1200, l\'une sous l\'autre dans le Word)</span></span><div class="photos">' +
    Array.from({ length: MAX_PHOTOS }, (_, i) => s.photos[i]
      ? '<div class="slot filled"><img data-ph="' + esc(s.photos[i]) + '" alt="Photo ' + (i + 1) + '"><span class="ord">' + (i + 1) + '</span><button class="x" data-rmph="' + i + '" aria-label="Retirer la photo ' + (i + 1) + '">' + I.x + '</button></div>'
      : (i === s.photos.length ? '<button class="slot" id="shoot">' + I.cam + 'Photo</button>' : '<div class="slot" style="opacity:.35"></div>')).join('') +
    '</div>' + (s.photos.length < MAX_PHOTOS ? '<div class="coordtools"><button class="link" id="pick">Choisir dans la photothèque</button></div>' : '') + '</div>')) +
    '</main>' +
    '<div class="bar"><button class="btn pri" id="ok">' + I.check + 'Valider l\'étape</button></div>');

  const nb = $('#nb');
  const showNum = () => { nb.textContent = s.num || '?'; nb.style.fontSize = (String(s.num).length > 2 ? 16 : 24) + 'px'; };
  showNum();
  $('#num').addEventListener('input', (e) => { s.num = e.target.value; showNum(); saveDraft(); });
  $$('img[data-ph]').forEach(async (im) => { im.src = await photoUrl(im.dataset.ph); });
  const bindText = (id, key) => { const el = $('#' + id); if (el) el.addEventListener('input', () => { s[key] = el.value; saveDraft(); }); };
  bindText('com', 'comment'); bindText('rm', 'remove'); bindText('ins', 'install');
  $$('[data-tt]').forEach((b) => b.onclick = () => { E.targetId = b.dataset.tt; saveDraft(); renderStep(p); });
  pressGroup('data-lv', (v) => { s.level = v; E.lvTouched = true; const l = LV[v]; nb.style.background = l.color; nb.style.color = l.ink; saveDraft(); });
  $('#simsw').addEventListener('change', (e) => {
    if (e.target.checked) {
      s.type = 'sim';
      if (E.index < 0 && !E.lvTouched) {
        const T = p.tables.find((t) => t.id === E.targetId) || p.tables[0];
        const prev = T.steps[T.steps.length - 1];
        if (prev && prev.level) s.level = prev.level;
      }
    }
    else { delete s.type; ['comment', 'remove', 'install'].forEach((k) => { if (s[k] == null) s[k] = ''; }); if (s.lat === undefined) { s.lat = null; s.lng = null; } }
    saveDraft(); renderStep(p);
  });
  if (sim) { $('#cancel').onclick = () => cancelStep(p); $('#ok').onclick = () => commitStep(p); return; }
  $('#omap').onclick = () => openMap(p);
  $('#here').onclick = () => locate().then((c) => { s.lat = c[0]; s.lng = c[1]; saveDraft(); renderStep(p); toast('Position enregistrée (±' + Math.round(c[2]) + ' m)'); }).catch((e) => toast(e.message, 4000));
  $('#typec').onclick = async () => {
    const v = await dialog({ title: 'Coordonnées', text: 'Latitude, longitude en degrés décimaux, ou un lien Google Maps.', ok: 'Valider',
      extra: '<input type="text" style="margin-bottom:16px" placeholder="48.57341, 7.81235" value="' + (hasCoord(s) ? fmt(s.lat) + ', ' + fmt(s.lng) : '') + '">' });
    if (v === false) return;
    const c = parseCoords(v);
    if (!c) { toast('Format non reconnu. Exemple : 48.57341, 7.81235', 4000); return; }
    s.lat = c[0]; s.lng = c[1]; saveDraft(); renderStep(p);
  };
  if ($('#clrc')) $('#clrc').onclick = () => { s.lat = null; s.lng = null; saveDraft(); renderStep(p); };
  if ($('#shoot')) $('#shoot').onclick = () => { $('#cam').value = ''; $('#cam').click(); };
  if ($('#pick')) $('#pick').onclick = () => { $('#lib').value = ''; $('#lib').click(); };
  $$('[data-rmph]').forEach((b) => b.onclick = () => {
    const [id] = s.photos.splice(+b.dataset.rmph, 1);
    if (E.added.includes(id)) { E.added = E.added.filter((x) => x !== id); delPhotos([id]); } else E.removed.push(id);
    saveDraft(); renderStep(p);
  });
  $('#cancel').onclick = () => cancelStep(p);
  $('#ok').onclick = () => commitStep(p);
}

async function addPhotos(files) {
  if (S.view !== 'step' || !files.length) return;
  const E = S.edit, s = E.step;
  const room = MAX_PHOTOS - s.photos.length;
  if (room <= 0) { toast('3 photos maximum par étape'); return; }
  const list = [...files].slice(0, room);
  const b = busy('Traitement de la photo…');
  let portrait = false;
  try {
    for (const f of list) {
      const { portrait: pt, ...ph } = await processImage(f);
      portrait = portrait || pt;
      const id = uid();
      await DB.put('photos', { id, ...ph });
      s.photos.push(id); E.added.push(id);
    }
    await saveDraft();
  } catch (e) { toast('Photo illisible : ' + (e.message || e), 4000); }
  b.close();
  renderStep(S.project);
  if (portrait) toast('Photo prise en portrait : recadrée au centre en paysage 1600 × 1200', 4000);
  else if (files.length > room) toast('Seules ' + room + ' photo(s) ajoutée(s) : 3 maximum par étape', 3500);
}

async function commitStep(p) {
  const E = S.edit;
  E.step.num = String(E.step.num || '').trim();
  if (!E.step.num) { toast('Indiquez un numéro d\'étape'); $('#num').focus(); return; }
  if (E.step.type === 'sim') {
    const st = E.step;
    const had = lines(st.comment).length || lines(st.remove).length || lines(st.install).length || hasCoord(st) || (st.photos || []).length;
    if (had && !(await dialog({ title: 'Créer une simulation ?', text: 'Les textes, coordonnées et photos saisis pour cette étape seront supprimés : une simulation de giration 2D n\'en contient pas.', ok: 'Continuer', cancel: 'Revenir' }))) return;
    for (const id of st.photos || []) { if (E.added.includes(id)) await delPhotos([id]); else E.removed.push(id); }
    E.added = [];
    st.photos = []; delete st.comment; delete st.remove; delete st.install; delete st.lat; delete st.lng; delete st.tr;
  }
  p = await getProject(E.projectId);
  const src = p.tables.find((t) => t.id === E.tableId) || p.tables[0];
  const dst = p.tables.find((t) => t.id === E.targetId) || src;
  const same = src === dst;
  const clash = dst.steps.some((x, i) => !(same && i === E.index) && String(x.num).trim() === E.step.num);
  if (clash && !(await dialog({ title: 'Numéro déjà utilisé', text: 'Une autre étape de ce tableau porte déjà le n° ' + E.step.num + '. Valider quand même ?', ok: 'Valider', cancel: 'Modifier' }))) return;
  if (same && E.index >= 0 && src.steps[E.index]) src.steps[E.index] = E.step;
  else {
    if (E.index >= 0 && src.steps[E.index]) src.steps.splice(E.index, 1);
    dst.steps.push(E.step);
  }
  await saveProject(p);
  await delPhotos(E.removed);
  await DB.del('meta', 'draft');
  S.edit = null;
  S.tab[p.id] = p.tables.indexOf(dst);
  if (!same) toast('Étape déplacée dans le tableau ' + tLabel(p.tables.indexOf(dst)));
  // retour à la même hauteur dans la liste (en bas pour une nouvelle étape)
  await showProject(p.id, same && E.index >= 0 && S.listY != null ? { scrollY: S.listY } : { scrollY: document.documentElement.scrollHeight });
  const c = document.querySelector('[data-sid="' + CSS.escape(E.step.id) + '"]');
  if (c) c.classList.add('flash');
}
async function cancelStep(p) {
  const E = S.edit;
  if (JSON.stringify(E.step) !== E.original) {
    const ok = await dialog({ title: 'Abandonner la saisie ?', text: 'Les modifications de cette étape ne seront pas enregistrées.', ok: 'Abandonner', cancel: 'Continuer', danger: true });
    if (!ok) return;
  }
  await delPhotos(E.added);
  await DB.del('meta', 'draft');
  S.edit = null;
  showProject(p.id, S.listY != null ? { scrollY: S.listY } : {});
}

// ---------------------------------------------------------------- coordonnées
function parseCoords(v) {
  v = String(v || '').trim();
  const m = v.match(/@(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/) || v.match(/[?&](?:q|ll|query)=(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/) ||
    v.match(/^\s*(-?\d+(?:[.,]\d+)?)\s*[,;\s]\s*(-?\d+(?:[.,]\d+)?)\s*$/);
  if (!m) return null;
  const a = parseFloat(m[1].replace(',', '.')), b = parseFloat(m[2].replace(',', '.'));
  if (!isFinite(a) || !isFinite(b) || Math.abs(a) > 90 || Math.abs(b) > 180) return null;
  return [a, b];
}
function locate() {
  return new Promise((res, rej) => {
    if (!navigator.geolocation) return rej(new Error('Localisation indisponible sur cet appareil'));
    navigator.geolocation.getCurrentPosition(
      (pos) => res([pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy]),
      (e) => rej(new Error(e.code === 1 ? 'Localisation refusée : autorisez-la dans Réglages > Confidentialité > Service de localisation' : 'Position introuvable, réessayez à découvert')),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 5000 });
  });
}

let map, marker;
function openMap(p) {
  const s = S.edit.step;
  const wrap = document.createElement('div');
  wrap.id = 'map-wrap';
  wrap.innerHTML = '<div id="map"></div>' +
    '<div class="maptop"><button class="ib" id="mclose" aria-label="Fermer">' + I.x + '</button><div class="chip" id="mval">Touchez la carte pour placer le marqueur</div></div>' +
    '<div class="layers"><button data-ly="sat" aria-pressed="true">Satellite</button><button data-ly="plan" aria-pressed="false">Plan</button></div>' +
    '<div class="mapbot"><button class="btn ghost" id="mgps">' + I.gps + 'Ma position</button><button class="btn pri" id="mok" disabled>' + I.check + 'Valider</button></div>';
  document.body.appendChild(wrap);
  let cur = hasCoord(s) ? [s.lat, s.lng] : null;
  const start = cur || S.edit.hint || [46.6, 2.4];
  map = L.map('map', { zoomControl: false }).setView(start, cur || S.edit.hint ? 17 : 6);
  const sat = L.layerGroup([
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 20, maxNativeZoom: 19, attribution: 'Imagerie © Esri' }),
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}', { maxZoom: 20, maxNativeZoom: 19, opacity: 0.8 }),
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', { maxZoom: 20, maxNativeZoom: 19 }),
  ]);
  const plan = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 20, maxNativeZoom: 19, attribution: '© OpenStreetMap' });
  const layers = { sat, plan };
  sat.addTo(map);
  const icon = L.divIcon({ className: '', html: '<div class="pin"><svg viewBox="0 0 34 46"><path d="M17 45S2 28 2 17a15 15 0 0130 0c0 11-15 28-15 28z" fill="#D64545" stroke="#fff" stroke-width="2.5"/><circle cx="17" cy="17" r="5.5" fill="#fff"/></svg></div>', iconSize: [0, 0] });
  const place = (ll) => {
    cur = [ll.lat, ll.lng];
    if (!marker) {
      marker = L.marker(ll, { icon, draggable: true }).addTo(map);
      marker.on('dragend', () => place(marker.getLatLng()));
    } else marker.setLatLng(ll);
    $('#mval').textContent = fmt(cur[0]) + ', ' + fmt(cur[1]);
    $('#mok').disabled = false;
  };
  if (cur) place(L.latLng(cur[0], cur[1]));
  map.on('click', (e) => place(e.latlng));
  const close = () => { map.remove(); map = null; marker = null; wrap.remove(); };
  $('#mclose').onclick = close;
  wrap.querySelectorAll('[data-ly]').forEach((b) => b.onclick = () => {
    Object.entries(layers).forEach(([k, l]) => { if (k === b.dataset.ly) l.addTo(map); else map.removeLayer(l); });
    wrap.querySelectorAll('[data-ly]').forEach((x) => x.setAttribute('aria-pressed', x === b));
  });
  $('#mgps').onclick = () => {
    $('#mval').textContent = 'Recherche de la position…';
    locate().then((c) => { const ll = L.latLng(c[0], c[1]); map.setView(ll, 18); place(ll); })
      .catch((e) => { $('#mval').textContent = e.message; });
  };
  $('#mok').onclick = () => {
    if (!cur) return;
    s.lat = cur[0]; s.lng = cur[1];
    saveDraft(); close(); renderStep(p);
  };
  if (!cur && !S.edit.hint) $('#mgps').click();
}

// ---------------------------------------------------------------- traduction
// Service par défaut : MyMemory (gratuit, sans compte : 5 000 caractères/jour,
// 50 000 avec une adresse e-mail dans les réglages). Option : clé Google Cloud Translation.
const FIELDS = ['comment', 'remove', 'install'];
const decodeHtml = (t) => { const d = document.createElement('textarea'); d.innerHTML = t; return d.value; };

async function translateBatch(texts, from, to, progress) {
  const st = S.settings;
  const f = from.toLowerCase(), t = to.toLowerCase();
  if (st.googleKey) {
    const out = [];
    for (let i = 0; i < texts.length; i += 100) {
      const r = await fetch('https://translation.googleapis.com/language/translate/v2?key=' + encodeURIComponent(st.googleKey), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ q: texts.slice(i, i + 100), source: f, target: t, format: 'text' }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error('Google Translate : ' + ((j.error && j.error.message) || r.status));
      j.data.translations.forEach((x) => out.push(x.translatedText));
      progress(out.length);
    }
    return out;
  }
  const out = new Array(texts.length);
  let done = 0, next = 0, fatal = null;
  const one = async (i) => {
    const u = 'https://api.mymemory.translated.net/get?q=' + encodeURIComponent(texts[i].slice(0, 480)) + '&langpair=' + f + '|' + t +
      (st.email ? '&de=' + encodeURIComponent(st.email) : '');
    const r = await fetch(u);
    const j = await r.json().catch(() => null);
    const txt = j && j.responseData && j.responseData.translatedText;
    if (!r.ok || !j || String(j.responseStatus) !== '200' || !txt || /MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(txt)) {
      throw new Error(/USED ALL AVAILABLE FREE/i.test(String(txt) + String(j && j.responseDetails))
        ? 'quota gratuit du jour atteint (ajoutez votre e-mail dans les réglages pour 50 000 caractères/jour)'
        : 'service de traduction indisponible (' + ((j && j.responseDetails) || r.status) + ')');
    }
    out[i] = decodeHtml(txt);
    progress(++done);
  };
  const worker = async () => { while (!fatal && next < texts.length) { const i = next++; try { await one(i); } catch (e) { fatal = e; } } };
  await Promise.all([worker(), worker(), worker()]);
  if (fatal) throw fatal;
  return out;
}

// prépare les traductions manquantes ou périmées d'un projet vers « to »
async function ensureTranslations(p, to, b) {
  const from = p.inputLang;
  const jobs = [];
  const prep = (obj, fields) => {
    obj.tr = obj.tr || {};
    const key = JSON.stringify([from].concat(fields.map((k) => obj[k] || '')));
    const cur = obj.tr[to];
    if (cur && cur.src === key && !cur.failed) return;
    const entry = { src: key, auto: true };
    obj.tr[to] = entry;
    fields.forEach((k) => { const ls = lines(obj[k]); entry[k] = ls.slice(); ls.forEach((l, i) => jobs.push({ entry, k, i, text: l })); });
  };
  p.tables.forEach((t) => { prep(t, ['title']); t.steps.forEach((s) => { if (s.type !== 'sim') prep(s, FIELDS); }); });
  let error = null;
  if (jobs.length) {
    b.set('Traduction… 0 / ' + jobs.length);
    try {
      const res = await translateBatch(jobs.map((j) => j.text), from, to, (n) => b.set('Traduction… ' + n + ' / ' + jobs.length));
      jobs.forEach((j, i) => { j.entry[j.k][j.i] = res[i]; });
    } catch (e) { error = e; }
  }
  const flat = (o) => { const e = o.tr[to]; Object.keys(e).forEach((k) => { if (Array.isArray(e[k])) e[k] = e[k].join('\n'); }); };
  p.tables.forEach((t) => { flat(t); t.steps.forEach((s) => { if (s.type !== 'sim') flat(s); }); });
  // en cas d'échec, les champs non traduits restent à compléter à la main dans l'écran de relecture
  if (error) jobs.forEach((j) => { j.entry.failed = true; });
  await saveProject(p);
  return { count: jobs.length, error };
}
async function exportFlow(p) {
  const items = Object.entries(LANGS).map(([k, v]) => ({ label: v + (k === p.exportLang ? ' (par défaut)' : ''), pri: k === p.exportLang }));
  const i = await actionSheet('Langue du rapport Word', items, 'Textes saisis en ' + LANGS[p.inputLang] + '.');
  if (i < 0) return;
  const to = Object.keys(LANGS)[i];
  if (to === p.inputLang) return generateWord(p, to);
  const b = busy('Préparation de la traduction…');
  const { error } = await ensureTranslations(p, to, b);
  b.close();
  showReview(p.id, to, error);
}

// écran de relecture des traductions (modifiables, mémorisées pour les exports suivants)
async function showReview(id, to, error) {
  const p = await getProject(id);
  S.view = 'review'; S.project = p;
  const label = { comment: 'Commentaire', remove: 'À aménager / enlever', install: 'À aménager / poser' };
  const tag = (e) => e.failed ? '<span class="warn">À traduire à la main</span>' : e.auto ? '<span class="tag">Traduction automatique</span>' : '<span class="tag ok">Relue</span>';
  const html = p.tables.map((t, ti) => {
    const te = t.tr[to];
    const head = '<div class="card rv tt"><div class="rvh"><span class="tnum">' + tLabel(ti) + '</span>' + tag(te) + '</div>' +
      '<div class="f"><label for="tt-' + ti + '">Titre du tableau</label><div class="orig">' + esc(t.title) + '</div>' +
      '<input type="text" id="tt-' + ti + '" data-t="' + ti + '" value="' + esc(te.title) + '"></div></div>';
    const cards = t.steps.map((s, i) => {
      if (s.type === 'sim') return '';
      const e = s.tr[to];
      const parts = FIELDS.filter((k) => lines(s[k]).length).map((k) =>
        '<div class="f"><label for="tr-' + ti + '-' + i + '-' + k + '">' + label[k] + '</label><div class="orig">' + esc(s[k]) + '</div>' +
        '<textarea id="tr-' + ti + '-' + i + '-' + k + '" data-t="' + ti + '" data-i="' + i + '" data-k="' + k + '" rows="' + Math.max(2, lines(s[k]).length) + '">' + esc(e[k]) + '</textarea></div>').join('');
      const lv = LV[s.level] || LV.facile;
      return '<div class="card rv"><div class="rvh"><span class="numbadge sm" style="background:' + lv.color + ';color:' + lv.ink + '">' + esc(numOf(s, i)) + '</span>' + tag(e) + '</div>' +
        (parts || '<p class="meta">Pas de texte pour cette étape.</p>') + '</div>';
    }).join('');
    return head + cards;
  }).join('');
  render(
    '<header class="top"><button class="ib" id="back" aria-label="Retour">' + I.back + '</button><h1>Relecture ' + esc(LANGS[to]) + '<span class="sub">' + esc(p.name) + ' · ' + esc(LANGS[p.inputLang]) + ' → ' + esc(LANGS[to]) + '</span></h1></header>' +
    '<main>' + (error ? '<div class="info err">Traduction automatique impossible : ' + esc(error.message) + '. Les champs concernés contiennent le texte d\'origine : corrigez-les ici, ou réessayez avec du réseau.</div>'
      : '<div class="info">Vérifiez les titres et les termes techniques (signalisation, mobilier urbain). Vos corrections sont gardées pour les prochains exports, tant que le texte d\'origine ne change pas.</div>') +
    html + '</main>' +
    '<div class="bar">' + (error ? '<button class="btn sec" id="retry">Réessayer</button>' : '') + '<button class="btn pri" id="mk">' + I.doc + 'Créer le Word</button></div>');
  let timer;
  $$('[data-t]').forEach((el) => el.addEventListener('input', () => {
    const t = p.tables[+el.dataset.t];
    const e = el.dataset.k ? t.steps[+el.dataset.i].tr[to] : t.tr[to];
    e[el.dataset.k || 'title'] = el.value; e.auto = false; e.failed = false;
    clearTimeout(timer); timer = setTimeout(() => saveProject(p), 400);
  }));
  $('#back').onclick = () => showProject(p.id);
  if ($('#retry')) $('#retry').onclick = async () => {
    const b = busy('Traduction…');
    const r = await ensureTranslations(p, to, b);
    b.close();
    showReview(p.id, to, r.error);
  };
  $('#mk').onclick = async () => { clearTimeout(timer); await saveProject(p); generateWord(p, to); };
}
// ---------------------------------------------------------------- réglages
async function showSettings() {
  const st = S.settings;
  render(
    '<header class="top"><button class="ib" id="back" aria-label="Retour">' + I.back + '</button><h1>Réglages de traduction</h1></header>' +
    '<main><div class="info">Par défaut, la traduction utilise MyMemory, gratuit et sans compte, limité à 5 000 caractères par jour (environ 30 à 50 étapes). ' +
    'Avec votre e-mail, la limite passe à 50 000 caractères par jour.</div>' +
    '<div class="f"><label for="em">E-mail pour MyMemory <span class="hint">(facultatif)</span></label><input type="text" id="em" inputmode="email" autocomplete="email" value="' + esc(st.email || '') + '"></div>' +
    '<div class="f"><label for="gk">Clé API Google Cloud Translation <span class="hint">(facultatif, meilleure qualité)</span></label><input type="text" id="gk" autocomplete="off" value="' + esc(st.googleKey || '') + '">' +
    '<p class="meta" style="margin-top:6px">Si une clé est renseignée, elle remplace MyMemory. Elle se crée dans la console Google Cloud (API « Cloud Translation ») ; restreignez-la à l\'adresse de cette application.</p></div></main>' +
    '<div class="bar"><button class="btn pri" id="sv">' + I.check + 'Enregistrer</button></div>');
  $('#back').onclick = showHome;
  $('#sv').onclick = async () => {
    S.settings = { email: $('#em').value.trim(), googleKey: $('#gk').value.trim() };
    await DB.put('meta', S.settings, 'settings');
    toast('Réglages enregistrés');
    showHome();
  };
}

// ---------------------------------------------------------------- génération du Word
async function generateWord(p, to) {
  const b = busy('Préparation du rapport…');
  try {
    const translate = to !== p.inputLang;
    const tables = [];
    for (const [ti, T] of p.tables.entries()) {
      const steps = [];
      for (const [i, s] of T.steps.entries()) {
        const photos = [];
        for (const id of s.photos || []) {
          const ph = await DB.get('photos', id);
          if (ph) photos.push({ bytes: await ph.blob.arrayBuffer(), w: ph.w, h: ph.h });
        }
        const t = translate && s.tr && s.tr[to] ? s.tr[to] : null;
        steps.push({ ...s, num: numOf(s, i), comment: t ? t.comment : s.comment, remove: t ? t.remove : s.remove, install: t ? t.install : s.install, photos });
      }
      const tt = translate && T.tr && T.tr[to] ? T.tr[to].title : T.title;
      tables.push({ label: tLabel(ti), title: tt, steps });
    }
    const total = allSteps(p).length;
    const template = to + '_' + p.kind;
    b.set('Chargement du modèle…');
    const r = await fetch('templates/' + template + '.docx');
    if (!r.ok) throw new Error('modèle introuvable (' + template + ')');
    const templateBytes = await r.arrayBuffer();
    b.set('Création du Word…');
    const blob = await WihaDocGen.generate({ project: { name: p.name, client: p.client, template }, tables, templateBytes, JSZip });
    const name = 'Etude_acces_' + slug(p.name) + '_' + to + '_' + today() + '.docx';
    b.close();
    deliver(blob, name, 'Rapport Word prêt', LANGS[to] + ' · ' + kindLabel(p).toLowerCase() + ' · ' + plural(total, 'étape') + ' dans ' + (tables.length > 1 ? 'les tableaux 5.2 à ' + tLabel(tables.length - 1) : 'le tableau 5.2') + ', tableau 6.1 rempli.', () => { if (S.view === 'review') showProject(p.id); });
  } catch (e) {
    b.close();
    dialog({ title: 'Le rapport n\'a pas pu être créé', text: String(e.message || e), cancel: null });
  }
}

// propose « Partager / Enregistrer » (menu iOS : Fichiers, Mail, OneDrive…) et un lien de téléchargement
function deliver(blob, name, title, text, onClose) {
  const file = new File([blob], name, { type: blob.type || 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  const canShare = navigator.canShare && navigator.canShare({ files: [file] });
  const d = document.createElement('div');
  d.className = 'dlg';
  d.innerHTML = '<div class="box"><h2></h2><p></p>' +
    (canShare ? '<button class="btn pri" id="dshare" style="width:100%;margin-bottom:8px">Partager / Enregistrer dans Fichiers</button>' : '') +
    '<a class="btn ' + (canShare ? 'sec' : 'pri') + '" id="ddl" style="width:100%;margin-bottom:8px;text-decoration:none" download></a>' +
    '<button class="btn ghost" id="dclose" style="width:100%">Fermer</button></div>';
  d.querySelector('h2').textContent = title;
  d.querySelector('p').textContent = text + ' Fichier : ' + name;
  const a = d.querySelector('#ddl');
  a.href = url; a.download = name; a.textContent = 'Télécharger';
  document.body.appendChild(d);
  if (canShare) d.querySelector('#dshare').onclick = async () => {
    try { await navigator.share({ files: [file], title: name }); } catch (e) { if (e.name !== 'AbortError') toast('Partage impossible : ' + e.message, 4000); }
  };
  d.querySelector('#dclose').onclick = () => { d.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); if (onClose) onClose(); };
}

// ---------------------------------------------------------------- sauvegarde / import
async function exportBackup(p) {
  const b = busy('Création de la sauvegarde…');
  try {
    const z = new JSZip();
    z.file('projet.json', JSON.stringify({ app: 'wiha-terrain', version: 3, project: p }, null, 1));
    for (const s of allSteps(p)) for (const id of s.photos || []) {
      const ph = await DB.get('photos', id);
      if (ph) { z.file('photos/' + id + '.jpg', ph.blob); z.file('photos/' + id + '.json', JSON.stringify({ w: ph.w, h: ph.h })); }
    }
    const blob = await z.generateAsync({ type: 'blob', mimeType: 'application/zip' });
    b.close();
    deliver(blob, 'Sauvegarde_' + slug(p.name) + '_' + today() + '.zip', 'Sauvegarde prête', 'Projet complet avec photos et traductions, réimportable dans l\'application.');
  } catch (e) { b.close(); toast('Sauvegarde impossible : ' + e.message, 4000); }
}
async function importBackup(file) {
  const b = busy('Import de la sauvegarde…');
  try {
    const z = await JSZip.loadAsync(file);
    const j = JSON.parse(await z.file('projet.json').async('string'));
    if (j.app !== 'wiha-terrain') throw new Error('fichier non reconnu');
    const p = migrate(j.project);
    p.tables.forEach((t) => { t.id = uid(); });
    for (const s of allSteps(p)) {
      s.id = uid();
      const ids = [];
      for (const old of s.photos || []) {
        const f = z.file('photos/' + old + '.jpg');
        if (!f) continue;
        const meta = JSON.parse(await z.file('photos/' + old + '.json').async('string'));
        const id = uid();
        await DB.put('photos', { id, blob: new Blob([await f.async('arraybuffer')], { type: 'image/jpeg' }), w: meta.w, h: meta.h });
        ids.push(id);
      }
      s.photos = ids;
    }
    p.id = uid();
    await loadProjects();
    if (S.projects.some((x) => x.name === p.name)) p.name += ' (importé)';
    await saveProject(p);
    b.close();
    toast('Projet importé');
    showProject(p.id);
  } catch (e) { b.close(); toast('Import impossible : ' + e.message, 4000); }
}

// ---------------------------------------------------------------- démarrage
$('#cam').addEventListener('change', (e) => addPhotos(e.target.files));
$('#lib').addEventListener('change', (e) => addPhotos(e.target.files));
$('#imp').addEventListener('change', (e) => { if (e.target.files[0]) importBackup(e.target.files[0]); });

async function boot() {
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* facultatif */ }
  try { S.settings = (await DB.get('meta', 'settings')) || {}; } catch (e) { S.settings = {}; }
  try {
    const draft = await DB.get('meta', 'draft');
    if (draft) {
      const p = await getProject(draft.projectId);
      if (p) { const ti = Math.max(0, p.tables.findIndex((t) => t.id === draft.tableId)); return openStep(p, ti, draft.index, draft); }
      await DB.del('meta', 'draft');
    }
  } catch (e) { /* pas de brouillon */ }
  showHome();
}
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
boot().catch((e) => render('<header class="top"><h1>WIHA Terrain</h1></header><main><div class="empty"><b>Stockage indisponible</b>' + esc(e.message || e) + '</div></main>'));
})();
