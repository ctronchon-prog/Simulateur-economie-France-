/* Interface du site Maquette France 2027-2037.
   Chargé après js/moteur.js (le modèle) et js/programmes.js (les programmes par défaut).
   Une seule interface pour toutes les pages : <body data-page="…"> dit laquelle afficher. */
(function () {
'use strict';
const E = ENGINE, YEARS = E.YEARS, N = E.N;
const HORIZONS = [2027, 2028, 2029, 2030, 2031, 2032, 2037];
const $ = (s, r) => (r || document).querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = d => new Intl.NumberFormat('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
const NF = [nf(0), nf(1), nf(2), nf(3)];
const fmt = (v, d) => (v == null || !isFinite(v)) ? '–' : NF[d == null ? 1 : d].format(Math.abs(v) < 0.5 * Math.pow(10, -(d == null ? 1 : d)) ? 0 : v).replace('-', '−');
const sgn = (v, d) => { const s = fmt(v, d); return (v > 0 && s !== fmt(0, d)) ? '+' + s : s; };
const ti = y => y - 2026;
const uid = () => 'p' + Math.random().toString(36).slice(2, 9);

/* ---------- Variables affichables ---------- */
const VARS = [
  { id: 'gdpR', nom: 'PIB, en milliards d\'euros de 2026', court: 'PIB', unit: 'Md€ de 2026', dec: 0, f: (R, t) => RES.B.Yr[t] * (1 + R.y[t] / 100) },
  { id: 'gdpN', nom: 'PIB, en milliards d\'euros courants (inflation comprise)', unit: 'Md€', dec: 0 },
  { id: 'gdpG', nom: 'Croissance du PIB', unit: '%', dec: 1, kpi: 1 },
  { id: 'gdpIdx', nom: 'PIB en volume (2026 = 100)', unit: '', dec: 1, f: (R, t) => R._idx[t] },
  { id: 'u', nom: 'Taux de chômage', unit: '%', dec: 1, kpi: 1 },
  { id: 'empK', nom: 'Emploi total (millions)', unit: 'M', dec: 2, f: (R, t) => R.empK[t] / 1000 },
  { id: 'solde', nom: 'Solde public', unit: '% PIB', dec: 1, kpi: 1 },
  { id: 'debt', nom: 'Dette publique', unit: '% PIB', dec: 1, kpi: 1 },
  { id: 'infl', nom: 'Inflation', unit: '%', dec: 1, kpi: 1 },
  { id: 'pa', nom: 'Pouvoir d\'achat des ménages', unit: '%/an', dec: 1, kpi: 1 },
  { id: 'bal', nom: 'Balance commerciale', unit: '% PIB', dec: 1, kpi: 1 },
  { id: 's80', nom: 'Inégalités (revenus des 20 % les plus aisés / 20 % les plus modestes)', court: 'Inégalités (rapport 20 % / 20 %)', unit: '', dec: 2, kpi: 1 },
  { id: 'prim', nom: 'Solde primaire (hors intérêts)', unit: '% PIB', dec: 1 },
  { id: 'intPct', nom: 'Charge d\'intérêts', unit: '% PIB', dec: 1, kpi: 1 },
  { id: 'int', nom: 'Charge d\'intérêts (Md€)', unit: 'Md€', dec: 0 },
  { id: 'debtMd', nom: 'Dette publique (Md€)', unit: 'Md€', dec: 0 },
  { id: 'depPct', nom: 'Dépenses publiques', unit: '% PIB', dec: 1 },
  { id: 'po', nom: 'Prélèvements obligatoires', unit: '% PIB', dec: 1 },
  { id: 'oat', nom: 'Taux d\'emprunt de l\'État à 10 ans', unit: '%', dec: 2, kpi: 1 },
  { id: 'spread', nom: 'Écart de taux France-Allemagne', unit: 'pts', dec: 2 },
  { id: 'ecb', nom: 'Taux de dépôt de la BCE', unit: '%', dec: 2 },
  { id: 'cac', nom: 'CAC 40 (indice simulé)', unit: 'pts', dec: 0 },
  { id: 'wageG', nom: 'Salaire moyen, croissance nominale', unit: '%', dec: 1 },
  { id: 'margin', nom: 'Taux de marge des entreprises', unit: '% VA', dec: 1 },
  { id: 'cG', nom: 'Consommation des ménages, croissance', unit: '%', dec: 1 },
  { id: 'ieG', nom: 'Investissement des entreprises, croissance', unit: '%', dec: 1 },
  { id: 'xG', nom: 'Exportations, croissance', unit: '%', dec: 1 },
  { id: 'mG', nom: 'Importations, croissance', unit: '%', dec: 1 },
  { id: 'potG', nom: 'Croissance potentielle', unit: '%', dec: 2 },
  { id: 'pen', nom: 'Prix de l\'énergie importée (2026 = 100)', unit: '', dec: 0 },
  { id: 'gapV', nom: 'Écart de production', unit: '% pot.', dec: 1 },
  { id: 'paB10', nom: "Pouvoir d'achat des 10 % les moins riches", unit: '% vs réf.', dec: 1, grp: [0, 1], f: (R, t) => grpPa(R, t, [0, 1]) },
  { id: 'paB50', nom: "Pouvoir d'achat des 50 % les moins riches", unit: '% vs réf.', dec: 1, grp: [0, 5], f: (R, t) => grpPa(R, t, [0, 5]) },
  { id: 'paB90', nom: "Pouvoir d'achat des 90 % les moins riches", unit: '% vs réf.', dec: 1, grp: [0, 9], f: (R, t) => grpPa(R, t, [0, 9]) },
  { id: 'paT10', nom: "Pouvoir d'achat des 10 % les plus riches", unit: '% vs réf.', dec: 1, grp: [9, 10], f: (R, t) => grpPa(R, t, [9, 10]) },
  { id: 'wsh', nom: 'Part des salaires dans la valeur ajoutée des entreprises', court: 'Part des salaires dans la valeur ajoutée', unit: '%', dec: 1 },
  { id: 'dPriv', nom: 'Dette privée (ménages et entreprises)', unit: '% PIB', dec: 1 },
  { id: 'dHh', nom: 'Dette des ménages', unit: '% PIB', dec: 1 },
  { id: 'dFirm', nom: 'Dette des entreprises', unit: '% PIB', dec: 1 },
  { id: 'credFlow', nom: 'Crédit nouveau, écart à la référence', unit: '% PIB', dec: 2 },
  { id: 'ca', nom: 'Solde courant avec le reste du monde', court: 'Solde courant', unit: '% PIB', dec: 1 },
  { id: 'intExt', nom: 'Intérêts de la dette publique versés à l\'étranger', unit: 'Md€', dec: 0 },
  { id: 'sfHh', nom: 'Solde financier des ménages', unit: '% PIB', dec: 1 },
  { id: 'sfFirm', nom: 'Solde financier des entreprises', unit: '% PIB', dec: 1 },
  { id: 'sfRow', nom: 'Solde financier du reste du monde', unit: '% PIB', dec: 1 }
];
// groupes de dixièmes de niveau de vie : écart de revenu réel du groupe, en % et en euros par ménage et par an
const RDB_SH = E.D.dec.rdb, MEN = RDB_SH.map(sh => E.D.RDB * 1e9 * sh / 3.1e6);
const grpPa = (R, t, g) => { let n = 0, w = 0; for (let d = g[0]; d < g[1]; d++) { n += RDB_SH[d] * R.dec[d][t]; w += RDB_SH[d]; } return n / w; };
const grpEur = (R, t, g) => { let n = 0; for (let d = g[0]; d < g[1]; d++) n += MEN[d] * R.dec[d][t] / 100; return n / (g[1] - g[0]); };
const VAR = {}; VARS.forEach(v => VAR[v.id] = v);
const val = (R, id, t) => VAR[id].f ? VAR[id].f(R, t) : R[id][t];
const PG = PROGRAMMES, copyBar = PG.copyBar;
const PAGE = document.body.dataset.page || 'accueil';
const PAGES = { accueil: 'index.html', programmes: 'programmes.html', synthese: 'comparer.html', detail: 'detail.html', chocs: 'chocs.html', reglages: 'reglages.html', scenarios: 'scenarios.html', methode: 'methode.html' };
const KEY = 'maquette-france-site-etat';

/* ---------- État ---------- */
const ORIGIN = { lfi: PG.lfiProg, rn: PG.rnProg, philippe: PG.philippeProg, lisnard: PG.lisnardProg, villepin: PG.villepinProg, avantgarde: PG.avantgardeProg, exA: () => PG.exampleProgs()[0], exB: () => PG.exampleProgs()[1] };
const COVER_NAME = { lfi: 'La France insoumise', rn: 'Rassemblement national', philippe: 'Horizons, Édouard Philippe', lisnard: 'Nouvelle Énergie, David Lisnard', villepin: 'La France humaniste, Dominique de Villepin', avantgarde: 'Institut Avant-garde, « L\'ajustement sans les larmes »' };
// repères : programmes qui ne sont pas ceux d'un candidat (étiquette sur la page de garde, sources des chiffrages)
const REPERE = { avantgarde: 'repère, pas un candidat' };
const ADDED = ['philippe', 'lisnard', 'villepin', 'avantgarde']; // programmes ajoutés après la première version : insérés dans un état enregistré plus ancien
const isCand = p => !!COVER_NAME[p.id];
const defaultProgs = () => { const ex = PG.exampleProgs(); return [ex[2], ex[3], ex[4], ex[5], ex[6], ex[7], ex[0], ex[1]]; };
const defaultPilot = P => { const p = { from: {} }; E.PILOT.forEach(k => { p[k.id] = k.abs ? P[k.abs] : k.def; p.from[k.id] = 2028; }); return p; };
const defaultState = () => {
  const P = E.defaultParams();
  return { v: 6, progV: 9, tab: PAGE, horizon: 2030, shown: ['lfi', 'rn'], chartVar: 'gdpR', chartMode: 'niveau', band: true, tableView: false,
    detailTab: 'finances', detailScen: 'lfi', secMode: 'va', programmes: defaultProgs(), openProg: 'lfi', asideVar: 'gdpR',
    shocks: E.SHOCKS.map(s => s.custom ? { id: s.id, on: false, level: 0, year: 2028, sec: ['auto', 'aero', 'tour'][+s.id.slice(3) - 1], amp: -15, dur: 'temp', nat: 'deb' } : Object.assign({ id: s.id, on: false, level: 1, year: 2028 }, s.opts ? { opt: 0 } : {})), pilot: defaultPilot(P), sanctions: false, params: P, mode: 'simple' };
};
let state = defaultState();
try { const raw = localStorage.getItem(KEY); if (raw) { const s = JSON.parse(raw); if (s && s.v === 6) { state = merge(defaultState(), s);
    if (!s.progV) { let at = state.programmes.findIndex(p => p.id === 'exA' || p.id === 'exB'); if (at < 0) at = state.programmes.length;
      ADDED.forEach(id => { if (!state.programmes.some(p => p.id === id)) state.programmes.splice(at++, 0, ORIGIN[id]()); }); state.progV = 2; }
    if ((state.progV || 1) < 3) { state.chartVar = 'gdpR'; state.asideVar = 'gdpR'; state.progV = 3; }
    if (state.progV < 4) { if (Math.abs(state.params.smicEmp - 0.05) < 1e-9) state.params.smicEmp = 0.35; // réglage recalé le 17 novembre
      state.programmes.forEach(p => p.measures.forEach(m => { if (m.nom === 'SMIC à 1 700 € nets (+15 %)') m.nom = 'SMIC à 1 700 € nets (+15 % par rapport aux 1 478 € de juin 2026)'; })); state.progV = 4; }
    if (state.progV < 5) { /* multiplicateur commun aux dixièmes, 17 novembre */ if (Math.abs(state.params.kappaS - 0.5) < 1e-9) state.params.kappaS = 0.8; state.progV = 5; }
    if (state.progV < 6) { /* calendriers vérifiés, 18 novembre : une mesure d'origine (même nom, même montant) prend sa nouvelle forme ; une mesure modifiée par l'utilisateur reste telle quelle */
      state.programmes.forEach(p => { if (!COVER_NAME[p.id] || !ORIGIN[p.id]) return; const def = ORIGIN[p.id](), val = m => m.value !== undefined ? m.value : m.montant;
        if ((p.desc || '').indexOf('Extrapolation, pas un chiffrage officiel') === 0) p.desc = def.desc;
        const out = []; p.measures.forEach(m => { const news = def.measures.filter(nd => (nd.was || nd.nom) === m.nom && (nd.wasV !== undefined ? nd.wasV : val(nd)) === val(m));
          if (news.length) news.forEach(nd => { const c = JSON.parse(JSON.stringify(nd)); if (m.off) c.off = m.off; out.push(c); }); else out.push(m); });
        p.measures = out; });
      state.progV = 6; }
    if (state.progV < 7) { /* barème LFI de 2026, 20 novembre : un barème d'origine (celui de 2021, non modifié) est remplacé */
      const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
      state.programmes.forEach(p => p.measures.forEach(m => { if (m.bar && same(m.bar.ir, E.MICRO.IR_LFI21)) { m.bar.ir = copyBar(E.MICRO.IR_LFI); if (same(m.bar.csg, E.MICRO.CSG_LFI21)) m.bar.csg = copyBar(E.MICRO.CSG_LFI); } }));
      state.progV = 7; }
    if (state.progV < 8) { /* programme Villepin, 21 novembre : inséré avant les exemples s'il manque */
      if (!state.programmes.some(p => p.id === 'villepin')) { let at = state.programmes.findIndex(p => p.id === 'exA' || p.id === 'exB'); if (at < 0) at = state.programmes.length; state.programmes.splice(at, 0, ORIGIN.villepin()); }
      state.progV = 8; }
    if (state.progV < 9) { /* repère Institut Avant-garde, 26 novembre : inséré avant les exemples s'il manque */
      if (!state.programmes.some(p => p.id === 'avantgarde')) { let at = state.programmes.findIndex(p => p.id === 'exA' || p.id === 'exB'); if (at < 0) at = state.programmes.length; state.programmes.splice(at, 0, ORIGIN.avantgarde()); }
      state.progV = 9; } } } } catch (e) { }
state.tab = PAGE;
function merge(def, s) {
  const o = Object.assign({}, def, s);
  o.params = Object.assign({}, def.params, s.params || {});
  o.pilot = Object.assign({}, def.pilot, s.pilot || {}); o.pilot.from = Object.assign({}, def.pilot.from, (s.pilot || {}).from || {});
  o.shocks = def.shocks.map(d => Object.assign({}, d, (s.shocks || []).find(x => x.id === d.id) || {}));
  o.programmes = Array.isArray(s.programmes) ? s.programmes : def.programmes;
  return o;
}
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { } };
const snapshot = () => ({ programmes: state.programmes, shown: state.shown, shocks: state.shocks, pilot: state.pilot, sanctions: state.sanctions, params: state.params });
function loadSnapshot(s) {
  state = merge(defaultState(), Object.assign({}, state, s, { tab: 'synthese' }));
  state.shown = (state.shown || []).filter(id => id === 'env' || state.programmes.some(p => p.id === id));
  if (!state.programmes.some(p => p.id === state.detailScen)) state.detailScen = state.programmes[0] ? state.programmes[0].id : 'ref';
  recompute(); go('synthese');
}


/* ---------- Calcul ---------- */
let RES = { ref: null, env: null, progs: {} };
const envActive = () => state.shocks.some(s => s.on) || E.PILOT.some(k => { const v = state.pilot[k.id]; return k.abs ? Math.abs(v - state.params[k.abs]) > 1e-9 : !!v; }) || state.sanctions;
function addIdx(R) { R._idx = [100]; for (let t = 1; t < N; t++) R._idx[t] = R._idx[t - 1] * (1 + R.gdpG[t] / 100); return R; }
// cinq calculs par programme : le résultat central, deux rendements des mesures (pessimiste, optimiste), deux lectures du long terme (offre, demande)
const SC = ['central', 'pess', 'opt', 'offre', 'dem'];
function simProg(p, P, B, opt) { const o = {}; ['central', 'pess', 'opt'].forEach(s => o[s] = addIdx(E.simulate(P, B, E.buildImpulses(P, B, p, state.shocks, state.pilot, s), opt)));
  [['offre', 0], ['dem', 1]].forEach(x => { const Q = Object.assign({}, P, { demLed: x[1] }); o[x[0]] = addIdx(E.simulate(Q, B, E.buildImpulses(Q, B, p, state.shocks, state.pilot, 'central'), opt)); }); return o; }
const envl = (R, g) => { const v = SC.map(k => g(R[k] || R.central)); return [Math.min.apply(null, v), Math.max.apply(null, v)]; };
function recompute() {
  const P = state.params, B = E.baseline(P), opt = { sanctions: state.sanctions };
  RES.B = B; RES.ref = addIdx(E.simulate(P, B, E.newImp(), {}));
  RES.env = envActive() ? addIdx(E.simulate(P, B, E.buildImpulses(P, B, null, state.shocks, state.pilot, 'central'), opt)) : null;
  RES.progs = {};
  state.programmes.forEach(p => { RES.progs[p.id] = simProg(p, P, B, opt); });
  persist();
}
// une case cochée ou décochée ne touche qu'un programme : on ne recalcule que lui
function recomputeProg(id) {
  const p = prog(id); if (!p || !RES.ref) return recompute();
  RES.progs[id] = simProg(p, state.params, E.baseline(state.params), { sanctions: state.sanctions }); persist();
}
const scenList = () => { const l = [{ id: 'ref', name: 'Référence', short: 'Réf.', color: 'var(--s0)', dash: true }]; if (RES.env) l.push({ id: 'env', name: 'Référence avec chocs', short: 'Réf. + chocs', color: 'var(--ink)', dash: true }); state.programmes.forEach((p, i) => l.push({ id: p.id, name: p.name || 'Programme', color: 'var(--s' + (i % 6 + 1) + ')' })); return l; };
const getR = id => id === 'ref' ? { central: RES.ref } : id === 'env' ? { central: RES.env } : RES.progs[id];
const shownList = () => scenList().filter(s => s.id === 'ref' || state.shown.includes(s.id));
const swatch = s => '<i class="sw' + (s.dash ? ' dash' : '') + '" style="--c:' + s.color + ';background:' + s.color + '"></i>';

/* ---------- Graphiques ---------- */
function niceTicks(lo, hi, n) {
  if (hi - lo < 1e-9) { hi = lo + 1; lo = lo - 1; }
  const raw = (hi - lo) / n, mag = Math.pow(10, Math.floor(Math.log10(raw))), r = raw / mag, step = (r < 1.5 ? 1 : r < 3 ? 2 : r < 7 ? 5 : 10) * mag;
  const a = Math.floor(lo / step) * step, out = []; for (let v = a; v <= hi + step * 0.5; v += step) out.push(+v.toFixed(10)); return out;
}
function lineChart(el, cfg) {
  const W = Math.max(300, Math.floor(el.clientWidth || 600)), small = W < 560, H = small ? 240 : 310, m = { l: 46, r: 12, t: 10, b: 26 };
  const pw = W - m.l - m.r, ph = H - m.t - m.b, n = YEARS.length;
  let lo = Infinity, hi = -Infinity;
  cfg.series.forEach(s => { s.vals.forEach(v => { lo = Math.min(lo, v); hi = Math.max(hi, v); }); if (s.lo) { s.lo.forEach(v => lo = Math.min(lo, v)); s.hi.forEach(v => hi = Math.max(hi, v)); } });
  if (cfg.zero) { lo = Math.min(lo, 0); hi = Math.max(hi, 0); }
  const pad = (hi - lo) * 0.08 || 0.5; const ticks = niceTicks(lo - pad, hi + pad, small ? 4 : 5); lo = ticks[0]; hi = ticks[ticks.length - 1];
  const X = i => m.l + pw * i / (n - 1), Y = v => m.t + ph * (1 - (v - lo) / (hi - lo));
  const step = ticks.length > 1 ? Math.abs(ticks[1] - ticks[0]) : 1, td = step >= 1 ? 0 : step >= 0.1 ? 1 : 2;
  let g = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(cfg.title) + '">';
  ticks.forEach(v => { g += '<line x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="var(--line)" stroke-width="' + (Math.abs(v) < 1e-9 ? 1.6 : 1) + '"' + (Math.abs(v) < 1e-9 ? ' stroke="var(--muted)"' : '') + '/><text x="' + (m.l - 6) + '" y="' + (Y(v) + 4) + '" text-anchor="end" font-size="11.5" fill="var(--muted)">' + fmt(v, td) + '</text>'; });
  YEARS.forEach((y, i) => { if (small && i % 2 === 1 && y !== 2037) return; if (small && y === 2036) return; g += '<text x="' + X(i) + '" y="' + (H - 7) + '" text-anchor="middle" font-size="11.5" fill="var(--muted)">' + (small ? "'" + String(y).slice(2) : y) + '</text>'; });
  const mi = ti(cfg.mark);
  g += '<line x1="' + X(mi) + '" x2="' + X(mi) + '" y1="' + m.t + '" y2="' + (m.t + ph) + '" stroke="var(--muted)" stroke-dasharray="2 4"/>';
  g += '<rect x="' + X(1) + '" y="' + m.t + '" width="' + (X(1.5) - X(1)) + '" height="' + ph + '" fill="var(--muted)" opacity=".07"/>';
  cfg.series.forEach(s => { if (!s.lo) return; let d = ''; s.hi.forEach((v, i) => d += (i ? 'L' : 'M') + X(i) + ' ' + Y(v)); for (let i = n - 1; i >= 0; i--) d += 'L' + X(i) + ' ' + Y(s.lo[i]); g += '<path d="' + d + 'Z" fill="' + s.color + '" opacity=".14"/>'; });
  cfg.series.forEach(s => { let d = ''; s.vals.forEach((v, i) => d += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)); g += '<path d="' + d + '" fill="none" stroke="' + s.color + '" stroke-width="2"' + (s.dash ? ' stroke-dasharray="6 4"' : '') + ' stroke-linejoin="round" stroke-linecap="round"/>'; });
  cfg.series.forEach(s => { g += '<circle cx="' + X(mi) + '" cy="' + Y(s.vals[mi]) + '" r="4.5" fill="' + s.color + '" stroke="var(--surface)" stroke-width="2"/>'; });
  g += '<line class="cx" x1="0" x2="0" y1="' + m.t + '" y2="' + (m.t + ph) + '" stroke="var(--ink2)" stroke-width="1" visibility="hidden"/>';
  g += '<rect class="hit" x="' + m.l + '" y="' + m.t + '" width="' + pw + '" height="' + ph + '" fill="transparent"/></svg><div class="tip" hidden></div>';
  el.innerHTML = g;
  const svg = $('svg', el), tip = $('.tip', el), cx = $('.cx', el);
  const move = ev => {
    const r = svg.getBoundingClientRect(), sx = W / r.width, x = (ev.clientX - r.left) * sx;
    const i = Math.max(0, Math.min(n - 1, Math.round((x - m.l) / pw * (n - 1))));
    cx.setAttribute('x1', X(i)); cx.setAttribute('x2', X(i)); cx.setAttribute('visibility', 'visible');
    tip.innerHTML = '<div class="t">' + YEARS[i] + '</div>' + cfg.series.map(s => '<div class="r"><span>' + swatch(s) + esc(s.short || s.name) + '</span><b>' + (cfg.signed ? sgn(s.vals[i], cfg.dec) : fmt(s.vals[i], cfg.dec)) + '</b></div>').join('');
    tip.hidden = false; const tw = tip.offsetWidth, px = X(i) / sx; tip.style.left = Math.max(0, Math.min(r.width - tw, px + (px > r.width / 2 ? -tw - 12 : 12))) + 'px'; tip.style.top = '8px';
  };
  svg.addEventListener('pointermove', move); svg.addEventListener('pointerdown', move);
  svg.addEventListener('pointerleave', () => { tip.hidden = true; cx.setAttribute('visibility', 'hidden'); });
}
function bars(items, dec, unit) {
  const mx = Math.max(1e-9, ...items.map(i => Math.abs(i.v)));
  return '<div class="bars">' + items.map(i => '<div class="bar" title="' + esc(i.label) + '"><span>' + esc(i.label) + (i.sub ? ' <span class="note">' + esc(i.sub) + '</span>' : '') + '</span><span class="track"><span class="fill' + (i.v < 0 ? ' n' : '') + '" style="width:' + (Math.abs(i.v) / mx * 50).toFixed(1) + '%"></span></span><span class="val">' + sgn(i.v, dec) + (unit ? ' ' + unit : '') + '</span></div>').join('') + '</div>';
}

/* ---------- Synthèse ---------- */
function horizonChips() { return '<div class="chips" role="group" aria-label="Année lue">' + HORIZONS.map(y => '<button class="chip" data-act="horizon" data-y="' + y + '" aria-pressed="' + (state.horizon === y) + '">' + y + '</button>').join('') + '</div>'; }
function renderSynthese() {
  const all = scenList(), shown = shownList(), t = ti(state.horizon), v = VAR[state.chartVar];
  let h = '<section class="card"><div class="row between"><span class="lbl">Courbes affichées</span><span class="note">Quatre programmes au plus</span></div><div class="chips">' +
    all.map(s => s.id === 'ref' ? '<span class="chip scen" aria-pressed="true">' + swatch(s) + 'Référence</span>' : '<button class="chip scen" data-act="show" data-id="' + s.id + '" aria-pressed="' + state.shown.includes(s.id) + '">' + swatch(s) + esc(s.name) + '</button>').join('') +
    '</div>' + envLine() + '</section>';
  // tableau comparatif, par rubrique
  const thead = '<thead><tr><th></th>' + shown.map(s => '<th><span class="hd" title="' + esc(s.name) + '">' + swatch(s) + '<span class="nm">' + esc(s.short || s.name) + '</span></span></th>').join('') + '</tr></thead>';
  const sect = x => '<tr class="sect"><th colspan="' + (shown.length + 1) + '">' + x + '</th></tr>';
  const rowK = (id, lab, signed) => { const k = VAR[id], F = signed || k.grp ? sgn : fmt; let r = '<tr><td>' + esc(lab || k.court || k.nom) + ' <span class="note">' + esc(k.unit) + '</span></td>';
    shown.forEach(s => { const R = getR(s.id), c = val(R.central, id, t), ref = val(RES.ref, id, t), a = val(R.offre || R.central, id, t), b = val(R.dem || R.central, id, t);
      const fork = Math.abs(a - b) > 0.5 * Math.pow(10, -k.dec) ? '<span class="d">offre ' + F(a, k.dec) + ' · demande ' + F(b, k.dec) + '</span>' : '';
      if (k.grp) r += '<td>' + (s.id === 'ref' ? '<span class="v">–</span>' : '<span class="v">' + sgn(c, k.dec) + '</span><span class="d">' + sgn(grpEur(R.central, t, k.grp), 0) + ' €<span class="vs"> par ménage</span></span>' + fork) + '</td>';
      else r += '<td><span class="v">' + F(c, k.dec) + '</span>' + (s.id !== 'ref' ? '<span class="d">' + sgn(c - ref, k.dec) + '<span class="vs"> vs réf.</span></span>' : '') + fork + '</td>'; });
    return r + '</tr>'; };
  const rowEmp = '<tr><td>Emploi <span class="note">milliers, écart à la référence</span></td>' + shown.map(s => { const R = getR(s.id); return '<td><span class="v">' + (s.id === 'ref' ? fmt(RES.ref.empK[t], 0) : sgn(R.central.empK[t] - RES.ref.empK[t], 0)) + '</span>' + (s.id === 'ref' ? '<span class="d">niveau</span>' : '') + '</td>'; }).join('') + '</tr>';
  h += '<section class="card"><h2>Tableau de bord ' + state.horizon + '</h2><div class="scroll"><table>' + thead + '<tbody>' +
    sect('Activité et finances publiques') + rowK('gdpR') + rowK('gdpG') + rowK('u') + rowEmp + ['solde', 'debt', 'intPct', 'oat', 'infl', 'bal'].map(x => rowK(x)).join('') +
    sect('Pouvoir d\'achat et inégalités') + rowK('pa', 'Pouvoir d\'achat moyen') + ['paB10', 'paB50', 'paB90', 'paT10', 's80'].map(x => rowK(x)).join('') +
    sect('Partage de la valeur, dette privée, extérieur') + ['wsh', 'dPriv', 'ca'].map(x => rowK(x)).join('') +
    '</tbody></table></div><p class="note">Sous chaque valeur : l\'écart à la référence, puis le résultat dans les deux lectures du long terme. « Offre » : la dépense publique a un effet modéré et l\'activité revient vers un potentiel fixé par le nombre d\'actifs et la productivité. « Demande » : la dépense publique a un effet fort et le potentiel suit l\'activité. La valeur principale est à mi-chemin. Pouvoir d\'achat par groupe : écart de revenu réel à la référence, cumulé depuis 2027, puis en euros de 2026 par ménage et par an.</p></section>';
  h += '<section class="card"><h2>Qui prête, qui emprunte : soldes par secteur, ' + state.horizon + '</h2><div class="scroll"><table>' + thead + '<tbody>' +
    rowK('solde', 'Administrations publiques', 1) + rowK('sfHh', 'Ménages', 1) + rowK('sfFirm', 'Entreprises', 1) + rowK('sfRow', 'Reste du monde', 1) +
    '<tr><td><b>Total</b></td>' + shown.map(() => '<td><span class="v">0,0</span></td>').join('') + '</tr></tbody></table></div>' +
    '<p class="note">Ce que chaque secteur prête (+) ou emprunte (−) dans l\'année, en % du PIB. Les quatre lignes s\'annulent toujours : ce qu\'un secteur emprunte, un autre le prête. Le reste du monde est en excédent quand la France lui emprunte. La ligne des entreprises, banques comprises, est obtenue par différence.</p></section>';
  // graphique
  h += '<section class="card"><div class="row between"><h2>Trajectoires 2026-2037</h2><div class="seg" role="group" aria-label="Mode"><button data-act="mode" data-m="niveau" aria-pressed="' + (state.chartMode === 'niveau') + '">Niveaux</button><button data-act="mode" data-m="ecart" aria-pressed="' + (state.chartMode === 'ecart') + '">Écarts à la référence</button></div></div>' +
    '<div class="row"><label class="lbl" for="chartVar">Variable</label><select id="chartVar" data-act="var">' + VARS.map(x => '<option value="' + x.id + '"' + (x.id === state.chartVar ? ' selected' : '') + '>' + esc(x.nom) + '</option>').join('') + '</select>' +
    '<label class="sw-t" style="font-weight:400"><input type="checkbox" id="band" data-act="band"' + (state.band ? ' checked' : '') + '>Fourchettes</label><label class="sw-t" style="font-weight:400"><input type="checkbox" id="tview" data-act="tview"' + (state.tableView ? ' checked' : '') + '>Tableau</label></div>' +
    '<div class="legend">' + shown.filter(s => state.chartMode === 'niveau' || s.id !== 'ref').map(s => '<span>' + swatch(s) + esc(s.name) + '</span>').join('') + '</div><div class="chart" id="chart"></div><p class="note" id="chartnote"></p>';
  if (state.tableView) {
    h += '<div class="scroll"><table><thead><tr><th>' + esc(v.nom) + '</th>' + HORIZONS.map(y => '<th>' + y + '</th>').join('') + '</tr></thead><tbody>' + shown.map(s => { const R = getR(s.id).central; return '<tr><td><span class="hd">' + swatch(s) + esc(s.name) + '</span></td>' + HORIZONS.map(y => '<td>' + (state.chartMode === 'ecart' ? sgn(val(R, v.id, ti(y)) - val(RES.ref, v.id, ti(y)), Math.max(v.dec, 1)) : fmt(val(R, v.id, ti(y)), v.dec)) + '</td>').join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }
  h += '<p class="note">La zone grisée marque le second semestre 2027 : les mesures d\'un programme s\'appliquent à partir de juillet 2027. Le trait vertical marque l\'année lue.</p></section>';
  // alertes
  h += '<section class="card"><h2>Règles européennes et signaux de marché, ' + state.horizon + '</h2>' + shown.map(s => { const al = getR(s.id).central.alerts[t]; return '<div class="alerts"><span class="hd" style="justify-content:flex-start;font-weight:600">' + swatch(s) + esc(s.name) + '</span>' + (al.length ? al.map(a => '<span class="pill ' + a.lvl + '"><b>' + (a.lvl === 'crit' ? 'Alerte' : 'Vigilance') + '</b>' + esc(a.txt.replace(/(\d)\.(\d)/g, '$1,$2')) + '</span>').join('') : '<span class="pill ok"><b>RAS</b>Aucun seuil franchi</span>') + '</div>'; }).join('') +
    '<p class="note">Les sanctions ne sont appliquées dans le calcul que si la case est cochée dans la page Chocs et pilotage' + (state.sanctions ? ' (cochée actuellement)' : '') + '.</p></section>';
  $('#view').innerHTML = h; drawChart();
}
function envLine() {
  const on = state.shocks.filter(s => s.on).map(s => { const d = E.SHOCKS.find(x => x.id === s.id); if (d.custom) return secName(s.sec) + ' ' + sgn(s.amp, 0) + ' % (' + s.year + ')'; return d.nom + ' (' + d.lv[s.level] + (d.opts ? ', ' + d.opts[s.opt || 0].toLowerCase() : '') + ', ' + s.year + ')'; });
  E.PILOT.forEach(k => { const v = state.pilot[k.id], dv = k.abs ? v - state.params[k.abs] : v; if (dv) on.push(k.nom + ' : ' + (k.abs ? fmt(v, 2) : sgn(v, k.step < 1 ? 1 : 0)) + ' ' + k.unit + ' dès ' + state.pilot.from[k.id]); });
  if (state.sanctions) on.push('sanctions européennes activées');
  if (state.params.credOn) on.push('crédit actif sur la demande');
  if (!state.params.irIdx) on.push('barèmes de l\'impôt sur le revenu et de la CSG gelés');
  return on.length ? '<p class="note"><b>Environnement modifié :</b> ' + esc(on.join(' · ')) + '. Il s\'applique à tous les programmes.</p>' : '';
}
function drawChart() {
  const el = $('#chart'); if (!el) return; const v = VAR[state.chartVar], ec = state.chartMode === 'ecart';
  const series = shownList().filter(s => !ec || s.id !== 'ref').map(s => {
    const R = getR(s.id), g = (X, t) => val(X, v.id, t) - (ec ? val(RES.ref, v.id, t) : 0);
    const o = { name: s.name, color: s.color, dash: s.dash, vals: YEARS.map((y, t) => g(R.central, t)) };
    if (state.band && s.id !== 'ref' && s.id !== 'env') { const e = YEARS.map((y, t) => envl(R, X => g(X, t))); o.lo = e.map(x => x[0]); o.hi = e.map(x => x[1]); }
    return o;
  });
  const nt = $('#chartnote'); if (nt) nt.textContent = state.band ? 'Bande : éventail entre les deux lectures du long terme (offre, demande) et entre rendements pessimiste et optimiste des mesures. Elle s\'élargit avec le temps : après 2032, lire un ordre de grandeur, pas une prévision.' : '';
  if (!series.length) { el.innerHTML = '<p class="note">Affichez au moins un programme, ou activez un choc, pour voir un écart à la référence.</p>'; return; }
  lineChart(el, { series, dec: Math.max(v.dec, ec ? 2 : v.dec), mark: state.horizon, zero: ec, signed: ec, title: v.nom });
}

/* ---------- Détail ---------- */
function renderDetail() {
  const all = scenList(); if (!all.some(s => s.id === state.detailScen)) state.detailScen = all[all.length - 1].id;
  const s = all.find(x => x.id === state.detailScen), R = getR(s.id).central, ref = RES.ref, t = ti(state.horizon), isRef = s.id === 'ref';
  const tabs = [['finances', 'Finances publiques'], ['secu', 'Sécurité sociale'], ['entreprises', 'Entreprises'], ['secteurs', 'Secteurs'], ['menages', 'Ménages']];
  let h = '<section class="card"><div class="row"><label class="lbl" for="dscen">Scénario examiné</label><select id="dscen" data-act="dscen">' + all.map(x => '<option value="' + x.id + '"' + (x.id === s.id ? ' selected' : '') + '>' + esc(x.name) + '</option>').join('') + '</select></div>' +
    '<div class="chips">' + tabs.map(x => '<button class="chip" data-act="dtab" data-d="' + x[0] + '" aria-pressed="' + (state.detailTab === x[0]) + '">' + x[1] + '</button>').join('') + '</div></section>';
  const Yn = R.gdpN[t], d = (a, b, dec) => isRef ? '' : '<span class="d">' + sgn(a - b, dec) + '</span>';
  const cell = (a, b, dec) => '<td><span class="v">' + fmt(a, dec) + '</span>' + d(a, b, dec) + '</td>';
  if (state.detailTab === 'finances') {
    const subs = [['etat', 'État et organismes centraux'], ['ct', 'Collectivités locales'], ['secu', 'Administrations de sécurité sociale']];
    h += '<section class="card"><h2>Comptes par administration, ' + state.horizon + '</h2><div class="scroll"><table><thead><tr><th></th><th>Dépenses, Md€</th><th>Recettes, Md€</th><th>Solde, Md€</th><th>Solde, % PIB</th></tr></thead><tbody>' +
      subs.map(x => '<tr><td>' + x[1] + '</td>' + cell(R.sub[x[0]].dep[t], ref.sub[x[0]].dep[t], 0) + cell(R.sub[x[0]].rec[t], ref.sub[x[0]].rec[t], 0) + cell(R.sub[x[0]].solde[t], ref.sub[x[0]].solde[t], 0) + cell(R.sub[x[0]].solde[t] / Yn * 100, ref.sub[x[0]].solde[t] / ref.gdpN[t] * 100, 1) + '</tr>').join('') +
      '<tr><td><b>Ensemble des administrations</b></td>' + cell(R.depMd[t], ref.depMd[t], 0) + cell(R.recMd[t], ref.recMd[t], 0) + cell(-R.def[t] / 100 * Yn, -ref.def[t] / 100 * ref.gdpN[t], 0) + cell(R.solde[t], ref.solde[t], 1) + '</tr></tbody></table></div>' +
      '<p class="note">' + (isRef ? '' : 'En petit : écart à la référence. ') + 'La répartition entre administrations est estimée ; le total est calé sur le budget.</p></section>';
    const tbl = (title, obj, lab, src) => '<section class="card"><h2>' + title + '</h2><div class="scroll"><table><thead><tr><th></th><th>Md€</th><th>% PIB</th></tr></thead><tbody>' + Object.keys(lab).map(k => '<tr><td>' + lab[k] + '</td>' + cell(obj[k][t], src[k][t], 0) + '<td>' + fmt(obj[k][t] / Yn * 100, 1) + '</td></tr>').join('') + '</tbody></table></div></section>';
    h += '<div class="grid2">' + tbl('Recettes ' + state.horizon, R.recI, E.REC_LABELS, ref.recI) + tbl('Dépenses ' + state.horizon, R.depN, E.DEP_LABELS, ref.depN) + '</div>';
    if (!isRef) h += '<section class="card"><h2>Chiffrage avant effets économiques, ' + state.horizon + '</h2><div class="kv"><span>Recettes nouvelles</span><span>' + sgn(R.xRev[t], 1) + ' Md€</span><span>Dépenses nouvelles</span><span>' + sgn(R.xSp[t], 1) + ' Md€</span><span>Effet direct sur le solde</span><span>' + sgn(R.xRev[t] - R.xSp[t], 1) + ' Md€</span><span>Effet final sur le solde, après bouclage économique</span><span>' + sgn(-R.def[t] / 100 * Yn + ref.def[t] / 100 * ref.gdpN[t], 1) + ' Md€</span></div></section>';
  } else if (state.detailTab === 'secu') {
    const base = ['mal', 'vie', 'fam', 'atmp', 'aut'], sb = (X, f) => base.reduce((a, k) => a + X.br[k][f][t], 0);
    h += '<section class="card"><h2>Branches, ' + state.horizon + '</h2><div class="scroll"><table><thead><tr><th></th><th>Dépenses, Md€</th><th>Solde, Md€</th></tr></thead><tbody>' +
      E.BRANCHES.slice(0, 5).map(b => '<tr><td>' + b.nom + '</td>' + cell(R.br[b.id].dep[t], ref.br[b.id].dep[t], 1) + cell(R.br[b.id].solde[t], ref.br[b.id].solde[t], 1) + '</tr>').join('') +
      '<tr><td><b>Régimes de base, ensemble</b></td>' + cell(sb(R, 'dep'), sb(ref, 'dep'), 1) + cell(sb(R, 'solde'), sb(ref, 'solde'), 1) + '</tr>' +
      E.BRANCHES.slice(5).map(b => '<tr><td>' + b.nom + '</td>' + cell(R.br[b.id].dep[t], ref.br[b.id].dep[t], 1) + cell(R.br[b.id].solde[t], ref.br[b.id].solde[t], 1) + '</tr>').join('') +
      '<tr><td><b>Administrations de sécurité sociale, agrégé</b></td>' + cell(R.sub.secu.dep[t], ref.sub.secu.dep[t], 0) + cell(R.sub.secu.solde[t], ref.sub.secu.solde[t], 1) + '</tr></tbody></table></div>' +
      '<p class="note">L\'agrégat ajoute aux branches les hôpitaux et la caisse d\'amortissement de la dette sociale, d\'où un solde plus favorable que la somme des branches.</p></section>';
    const bid = ['mal', 'vie', 'fam', 'une'], cols = ['var(--s1)', 'var(--s2)', 'var(--s3)', 'var(--s4)'];
    h += '<section class="card"><h2>Soldes des principales branches, Md€</h2><div class="legend">' + bid.map((k, i) => '<span><i class="sw" style="background:' + cols[i] + '"></i>' + E.BRANCHES.find(b => b.id === k).nom + '</span>').join('') + '</div><div class="chart" id="chart2"></div></section>';
  } else if (state.detailTab === 'entreprises') {
    const row = (nom, o, m) => '<tr><td>' + nom + '</td><td><span class="v">' + sgn(o.va[t], 1) + ' %</span></td><td><span class="v">' + sgn(o.emp[t], 0) + '</span></td><td><span class="v">' + sgn(o.inv[t], 1) + ' %</span></td>' + (m ? '<td><span class="v">' + fmt(o.margin[t], 1) + ' %</span></td>' : '<td>–</td>') + '</tr>';
    h += '<section class="card"><h2>Par taille d\'entreprise, ' + state.horizon + '</h2><div class="scroll"><table><thead><tr><th></th><th>Valeur ajoutée</th><th>Emplois, milliers</th><th>Investissement</th><th>Taux de marge</th></tr></thead><tbody>' + E.SIZES.map(z => row(z.nom, R.size[z.id], 1)).join('') + '</tbody></table></div><h2>Catégories transversales</h2><div class="scroll"><table><thead><tr><th></th><th>Valeur ajoutée</th><th>Emplois, milliers</th><th>Investissement</th><th>Taux de marge</th></tr></thead><tbody>' + E.TRANSV.map(z => row(z.nom, R.trv[z.id], 0)).join('') + '</tbody></table></div>' +
      '<p class="note">Valeur ajoutée, emplois et investissement sont des écarts à la référence. Les catégories transversales recoupent les tailles : elles ne s\'additionnent pas.' + (isRef ? ' La référence sert de point zéro : choisissez un programme ou activez un choc.' : '') + '</p></section>';
    h += '<section class="card"><h2>Valeur ajoutée par taille, écart à la référence</h2>' + bars(E.SIZES.map(z => ({ label: z.nom, v: R.size[z.id].va[t] })).concat(E.TRANSV.map(z => ({ label: z.id === 'expo' ? 'Exposées à la concurrence' : 'Multinationales étrangères', v: R.trv[z.id].va[t] }))), 1, '%') + '</section>';
  } else if (state.detailTab === 'secteurs') {
    const emp = state.secMode === 'emp';
    const items = E.SECTORS.map(x => ({ label: x.nom, v: emp ? R.sec[x.id].emp[t] : R.sec[x.id].va[t] })).concat([{ label: E.TOURISM.nom, v: emp ? R.tourEmp[t] : R.tourVa[t] }]);
    h += '<section class="card"><div class="row between"><h2>Secteurs, écart à la référence en ' + state.horizon + '</h2><div class="seg"><button data-act="secmode" data-m="va" aria-pressed="' + !emp + '">Valeur ajoutée</button><button data-act="secmode" data-m="emp" aria-pressed="' + emp + '">Emplois</button></div></div>' + bars(items, emp ? 0 : 1, emp ? 'k' : '%') +
      '<p class="note">' + (emp ? 'Emplois en milliers.' : 'Valeur ajoutée en volume.') + ' Le tourisme recoupe l\'hébergement-restauration, les transports et les loisirs : il est présenté à part et ne s\'ajoute pas aux autres secteurs.' + (isRef ? ' La référence sert de point zéro : choisissez un programme ou activez un choc.' : '') + '</p></section>';
    h += '<section class="card"><h2>Poids et niveau des secteurs</h2><div class="scroll"><table><thead><tr><th></th><th>Valeur ajoutée ' + state.horizon + ', Md€ 2026</th><th>Part de l\'emploi</th></tr></thead><tbody>' + E.SECTORS.map(x => '<tr><td>' + x.nom + '</td>' + cell(R.sec[x.id].lvl[t], ref.sec[x.id].lvl[t], 0) + '<td>' + fmt(x.emp, 1) + ' %</td></tr>').join('') + '</tbody></table></div></section>';
  } else {
    const men = E.D.dec.rdb.map((sh, i) => 1900e9 * sh / 100 / 3.1e6);
    h += '<section class="card"><h2>Pouvoir d\'achat par dixième de niveau de vie, ' + state.horizon + '</h2>' + bars(R.dec.map((x, i) => ({ label: 'D' + (i + 1) + (i === 0 ? ' · les plus modestes' : i === 9 ? ' · les plus aisés' : ''), v: x[t] })), 2, '%') +
      '<p class="note">Écart de revenu disponible réel par rapport à la référence, en niveau cumulé.' + (isRef ? ' La référence sert de point zéro : choisissez un programme ou activez un choc.' : '') + '</p></section>';
    h += '<section class="card"><h2>Pouvoir d\'achat par groupe, ' + state.horizon + '</h2>' + bars([['paB10', '10 % les moins riches'], ['paB50', '50 % les moins riches'], ['paB90', '90 % les moins riches'], ['paT10', '10 % les plus riches']].map(x => ({ label: x[1], sub: sgn(grpEur(R, t, VAR[x[0]].grp), 0) + ' € par ménage', v: val(R, x[0], t) })), 2, '%') + '<p class="note">Chaque groupe réunit plusieurs dixièmes ; l\'écart est celui du revenu total du groupe.</p></section>';
    h += '<div class="grid2"><section class="card"><h2>Actifs et retraités</h2>' + bars([{ label: 'Ménages d\'actifs', v: R.rdbA[t] }, { label: 'Ménages de retraités', v: R.rdbR[t] }], 2, '%') + '<div class="kv"><span>Rapport entre les 20 % les plus aisés et les 20 % les plus modestes</span><span>' + fmt(R.s80[t], 2) + (isRef ? '' : ' (' + sgn(R.s80[t] - ref.s80[t], 2) + ')') + '</span><span>Pouvoir d\'achat moyen, croissance ' + state.horizon + '</span><span>' + sgn(R.pa[t], 1) + ' %</span></div></section>' +
      '<section class="card"><h2>En euros par ménage et par an</h2><div class="scroll"><table><thead><tr><th>Dixième</th><th>Revenu disponible moyen</th><th>Écart, € de 2026</th></tr></thead><tbody>' + R.dec.map((x, i) => '<tr><td>D' + (i + 1) + '</td><td>' + fmt(men[i], 0) + ' €</td><td><span class="v">' + sgn(men[i] * x[t] / 100, 0) + ' €</span></td></tr>').join('') + '</tbody></table></div><p class="note">Ordres de grandeur : le revenu de chaque dixième est réparti sur 3,1 millions de ménages.</p></section></div>';
  }
  $('#view').innerHTML = h;
  if (state.detailTab === 'secu') { const bid = ['mal', 'vie', 'fam', 'une'], cols = ['var(--s1)', 'var(--s2)', 'var(--s3)', 'var(--s4)']; lineChart($('#chart2'), { series: bid.map((k, i) => ({ name: E.BRANCHES.find(b => b.id === k).nom, color: cols[i], vals: R.br[k].solde.slice() })), dec: 1, mark: state.horizon, zero: true, signed: true, title: 'Soldes des branches' }); }
}


/* ---------- Programmes ---------- */
const SEC_LIST = E.SECTORS.filter(x => x.id !== 'nonmar').map(x => [x.id, x.nom]).concat([['tour', 'Tourisme']]);
const secName = id => (SEC_LIST.find(x => x[0] === id) || ['', id])[1];
const SEC_DUR_L = [['an', 'Un an'], ['temp', 'Temporaire (s\'efface en trois ans)'], ['perm', 'Permanent']];
function secCard(list) {
  const nOn = list.filter(s => s.on).length;
  let h = '<p class="note">Choisissez un secteur dans le menu, l\'ampleur du choc (en % de sa valeur ajoutée), sa durée et sa nature. Jusqu\'à trois secteurs à la fois. Le choc se propage aux fournisseurs français (coefficient réglable en mode expert) puis au reste de l\'économie. Les services non marchands n\'y figurent pas : ils dépendent de la dépense publique (voir les leviers des programmes).</p>';
  h += '<div class="row presets"><span class="note">Exemples :</span>' + E.SEC_PRESETS.map((p, i) => '<button class="btn sm" data-act="secpre" data-i="' + i + '">' + esc(p.nom) + '</button>').join('') + '</div><div class="grid2">';
  list.forEach((s, n) => {
    h += '<div class="shock' + (s.on ? ' on' : '') + '"><label class="sw-t"><input type="checkbox" id="so-' + s.id + '" data-act="shon" data-id="' + s.id + '"' + (s.on ? ' checked' : '') + '>Secteur ' + (n + 1) + '</label>' +
      '<label class="note">Secteur <select data-act="secset" data-id="' + s.id + '" data-k="sec" style="min-height:34px;max-width:100%">' + SEC_LIST.map(x => '<option value="' + x[0] + '"' + (x[0] === s.sec ? ' selected' : '') + '>' + esc(x[1]) + '</option>').join('') + '</select></label>' +
      '<label class="note sec-amp"><span>Ampleur : <b id="sa-' + s.id + '">' + sgn(s.amp, 0) + ' %</b> de la valeur ajoutée du secteur</span><input type="range" min="-40" max="40" step="1" value="' + s.amp + '" data-act="secamp" data-id="' + s.id + '"></label>' +
      '<div class="row"><div class="seg" role="group" aria-label="Nature">' + [['deb', 'Débouchés'], ['cap', 'Capacité de production']].map(x => '<button data-act="secnat" data-id="' + s.id + '" data-v="' + x[0] + '" aria-pressed="' + (s.nat === x[0]) + '">' + x[1] + '</button>').join('') + '</div></div>' +
      '<p class="note">' + (s.nat === 'cap' ? 'Production qui manque (usines arrêtées, pénurie) : remplacée par des importations sur le marché intérieur, perdue à l\'exportation, un peu d\'inflation.' : 'Commandes perdues (ou gagnées) : le choc passe par la consommation, l\'investissement ou les exportations, selon les clients du secteur.') + '</p>' +
      '<div class="row"><label class="note">Durée <select data-act="secset" data-id="' + s.id + '" data-k="dur" style="min-height:34px">' + SEC_DUR_L.map(x => '<option value="' + x[0] + '"' + (x[0] === s.dur ? ' selected' : '') + '>' + x[1] + '</option>').join('') + '</select></label>' +
      '<label class="note">en <select data-act="shyr" data-id="' + s.id + '" style="min-height:34px">' + yearOpts(s.year) + '</select></label></div></div>';
  });
  return h + '</div>' + (nOn ? '' : '');
}
const yearOpts = (sel, from) => { let o = ''; for (let y = from || 2027; y <= 2037; y++) o += '<option' + (y === sel ? ' selected' : '') + '>' + y + '</option>'; return o; };
const rampOpts = sel => [1, 2, 3, 4, 5].map(n => '<option value="' + n + '"' + (n === (sel || 1) ? ' selected' : '') + '>' + (n === 1 ? 'immédiate' : n + ' ans') + '</option>').join('');
const SRC = { c: 'chiffré par le candidat', m: 'mesure du candidat, effet calculé par la maquette', e: 'ordre de grandeur de la maquette' };
const SRC_REP = { c: 'chiffré par le rapport', m: 'mesure du rapport, ventilée par la maquette', e: 'ordre de grandeur de la maquette' };
const srcOf = p => p && REPERE[p.id] ? SRC_REP : SRC;
const openM = {};
const hasCh = m => m.chiffre !== '' && m.chiffre != null;
function fmtPop(n, who) { // n en millions
  if (!n) return ''; const u = n * 1e6;
  return (u < 10000 ? fmt(Math.round(u / (u < 1000 ? 10 : 100)) * (u < 1000 ? 10 : 100), 0) : u < 1e6 ? fmt(Math.round(u / 1000), 0) + ' 000' : fmt(n, 1) + ' millions de') + ' ' + who;
}
function measTitle(m) {
  if (m.nom) return m.nom;
  if (m.bar) return "Barème de l'impôt sur le revenu et de la CSG";
  if (m.ass) return (E.ASS[m.ass] || {}).nom || 'Mesure par assiette';
  if (m.custom) return 'Mesure libre';
  return (E.LEV[m.lever] || {}).nom || 'Mesure';
}
// effet direct sur le solde public, en Md€ par an à plein régime (null si la mesure n'a pas de chiffrage budgétaire direct)
function measSolde(m) {
  if (m.bar) { const r = E.MICRO.bareme(m.bar, state.params.eti); return r.dIR + r.dCSG; }
  if (m.ass) { const r = E.assInfo(m); if (!r) return null; return hasCh(m) ? Math.sign(r.md) * Math.abs(+m.chiffre) : r.md; }
  if (m.custom) { const ch = E.CUSTOM_CH.find(c => c.id === m.canal); return ch && !ch.struct ? ch.sens * (+m.montant || 0) * ((m.eff || [50, 100, 100])[1] / 100) : null; }
  const l = E.LEV[m.lever], v = +m.value || 0; if (!l || !l.sens || !l.y) return null;
  return l.sens * (hasCh(m) && l.unit !== 'Md€' ? Math.sign(v) * Math.abs(+m.chiffre) : v * l.y);
}
function measShort(m) {
  const s = measSolde(m); let t;
  if (s != null) t = 'solde ' + sgn(s, 1) + ' Md€';
  else if (m.custom) { const ch = E.CUSTOM_CH.find(c => c.id === m.canal); t = sgn(+m.montant || 0, 1) + ' ' + ((ch && ch.unit) || ''); }
  else { const l = E.LEV[m.lever]; t = sgn(+m.value || 0, 1) + ' ' + (l ? l.unit : ''); }
  const st = m.start || 2027;
  return t + ' · ' + (m.end ? (m.end <= st ? st + ' seulement' : st + ' à ' + m.end) : st);
}
function measHint(m) {
  const P = state.params;
  if (m.bar) {
    const r = E.MICRO.bareme(m.bar, P.eti);
    return '<div class="kv"><span>Impôt sur le revenu</span><span>' + sgn(r.dIR, 1) + ' Md€</span><span>CSG</span><span>' + sgn(r.dCSG, 1) + ' Md€</span><span>Total avant effets économiques</span><span>' + sgn(r.dIR + r.dCSG, 1) + ' Md€</span><span>Personnes qui paient moins / plus</span><span>' + fmt(r.win, 0) + ' % / ' + fmt(r.lose, 0) + ' %</span><span>Bascule pour un salarié seul</span><span>' + (r.cross ? fmt(Math.round(r.cross / 10) * 10, 0) + ' € nets par mois' : 'aucune') + '</span></div>' +
      '<div class="scroll"><table><thead><tr><th>Salaire net par mois</th>' + r.cas.map(c => '<th>' + fmt(c.net, 0) + ' €</th>').join('') + '</tr></thead><tbody><tr><td>Impôt et CSG, écart par an</td>' + r.cas.map(c => '<td>' + sgn(-c.gain, 0) + ' €</td>').join('') + '</tr></tbody></table></div>' +
      '<p class="note">Calcul sur une distribution reconstituée des salaires et des pensions, personne par personne, sans enfant à charge. Calcul statique par défaut : le réglage « Réaction des hauts revenus », en mode expert, fait baisser les revenus déclarés au-delà de 100 000 € par an quand le taux marginal monte. Les revenus du capital ne passent pas par ce barème. La décote actuelle est conservée tant que la première tranche reste à 0 %.</p>';
  }
  if (m.ass) {
    const r = E.assInfo(m); if (!r) return ''; const a = r.a, parts = [];
    if (r.n) parts.push(fmtPop(r.n, a.who) + ' concerné' + (a.who === 'personnes' ? 'es' : 's'));
    if (r.base != null) parts.push('assiette de ' + fmt(r.base, r.base < 20 ? 1 : 0) + ' Md€');
    if (!r.md) return esc(parts.join(' · ')) + (parts.length ? ' · ' : '') + 'taux nul : sans effet.';
    parts.push((r.md > 0 ? 'rendement mécanique de ' : 'coût de ') + fmt(Math.abs(r.md), 1) + ' Md€ par an');
    const c = hasCh(m) ? Math.abs(+m.chiffre) : Math.abs(r.md), up = r.md > 0;
    if (hasCh(m)) parts.push('montant retenu : ' + fmt(c, 1) + ' Md€ (chiffrage du candidat)');
    parts.push('fourchette de ' + fmt(c * (up ? P.pessYield : P.optCost), 1) + ' à ' + fmt(c * (up ? P.optYield : P.pessCost), 1) + ' Md€');
    return esc(parts.join(' · ')) + '.';
  }
  if (m.custom) { const ch = E.CUSTOM_CH.find(c => c.id === m.canal); if (!ch) return ''; const u = ch.unit || 'Md€', e = m.eff || [50, 100, 100]; return esc('Effet retenu : ' + fmt(m.montant * e[0] / 100, 1) + ' ' + u + ' (pessimiste), ' + fmt(m.montant * e[1] / 100, 1) + ' ' + u + ' (central), ' + fmt(m.montant * e[2] / 100, 1) + ' ' + u + ' (optimiste).'); }
  const l = E.LEV[m.lever], v = +m.value || 0; if (!l) return '';
  const special = { tariff: 'Renchérit les importations ; rétorsions sur les exportations incluses.', migr: "Écart annuel par rapport à la tendance actuelle ; l'effet se cumule.", hours: "Une baisse crée des embauches à production donnée, renchérit l'heure de travail et réduit la production potentielle. Réglages dans la page Réglages, mode expert.", idxsal: "100 % : les salaires suivent les prix dans l'année. Sans effet tant que l'inflation ne s'écarte pas de la référence ; amplifie ensuite les hausses de prix et protège le pouvoir d'achat des salariés.", ppb: 'Prêts, garanties et participations hors budget. Part réellement additionnelle : ' + fmt(P.ppbAdd * 100, 0) + ' % en central (' + fmt(P.ppbAdd * P.pessSupply * 100, 0) + ' % à ' + fmt(P.ppbAdd * P.optSupply * 100, 0) + ' %), soit ' + fmt(P.ppbAdd * v, 0) + " Md€ d'investissement en plus par an. Aucun effet direct sur le déficit : les garanties et un éventuel reclassement en dette publique ne sont pas comptés.", prixbloc: "Montant que le blocage retire aux marges des entreprises et rend aux ménages. Pas de coût budgétaire direct, sauf la TVA perdue. Le risque de pénurie n'est pas modélisé." };
  if (special[l.id]) return esc(special[l.id]);
  if (!l.sens || !l.y) return "Agit sur l'offre de travail.";
  const md = (hasCh(m) && l.unit !== 'Md€') ? Math.abs(+m.chiffre) : Math.abs(v * l.y), good = l.sens * v > 0;
  const sg = l.unit === 'Md€' ? (l.sens > 0 ? ' <span class="note">(valeur positive : hausse du prélèvement)</span>' : ' <span class="note">(valeur positive : hausse de la dépense)</span>') : '';
  return esc(v ? (good ? 'Améliore' : 'Dégrade') + ' le solde public de ' + fmt(md, 1) + ' Md€ par an avant effets économiques' + (l.slow ? ', à terme' : '') + '.' : 'Valeur nulle : sans effet.') + sg;
}
function edWhen(m, at) { return '<label>À partir de<select data-act="mf" data-f="start" ' + at + ' aria-label="Année de départ">' + yearOpts(m.start) + '</select></label><label>Montée en charge<select data-act="mf" data-f="ramp" ' + at + ' aria-label="Montée en charge">' + rampOpts(m.ramp) + '</select></label><label>Jusqu\'en<select data-act="mf" data-f="end" ' + at + ' aria-label="Dernière année"><option value=""' + (m.end ? '' : ' selected') + '>durable</option>' + yearOpts(m.end || 0) + '</select></label>'; }
function edName(m, at) { return '<label style="flex:1;min-width:200px">Intitulé<input type="text" data-act="mf" data-f="nom" ' + at + ' value="' + esc(m.nom || '') + '"></label>'; }
function edBarTable(m, k, at) {
  const rows = m.bar[k], lab = k === 'ir' ? 'Impôt sur le revenu' : 'CSG sur les revenus d\'activité', unit = k === 'ir' ? 'revenu imposable par part, € par an' : 'revenu brut, € par an';
  let h = '<div class="bt"><label class="sw-t"><input type="checkbox" data-act="baron" data-k="' + k + '" ' + at + (rows ? ' checked' : '') + '>' + lab + ' : barème modifié</label>';
  if (!rows) return h + '<p class="note">Barème en vigueur conservé.</p></div>';
  h += '<table><thead><tr><th>À partir de <span class="note">' + unit + '</span></th><th>Taux, %</th><th></th></tr></thead><tbody>' + rows.map((r, j) => '<tr><td><input type="number" data-act="bf" data-k="' + k + '" data-r="' + j + '" data-c="0" ' + at + ' value="' + r[0] + '" step="100" min="0" aria-label="Seuil de la tranche ' + (j + 1) + '"></td><td><input type="number" data-act="bf" data-k="' + k + '" data-r="' + j + '" data-c="1" ' + at + ' value="' + r[1] + '" step="0.1" min="0" max="100" aria-label="Taux de la tranche ' + (j + 1) + '"></td><td><button class="x" data-act="bardel" data-k="' + k + '" data-r="' + j + '" ' + at + ' aria-label="Supprimer la tranche">×</button></td></tr>').join('') + '</tbody></table>';
  return h + '<button class="btn" data-act="baradd" data-k="' + k + '" ' + at + '>Ajouter une tranche</button></div>';
}
function measEditor(m, p, i) {
  const at = 'data-p="' + p.id + '" data-i="' + i + '"', idp = p.id + '-' + i; let h = '';
  if (m.bar) {
    h += '<div class="row">' + edName(m, at) + '</div><div class="row"><button class="btn" data-act="barpreset" data-v="lfi" ' + at + '>Barème LFI à 14 tranches (2026)</button><button class="btn" data-act="barpreset" data-v="lfi21" ' + at + '>Barème LFI de 2021</button><button class="btn" data-act="barpreset" data-v="now" ' + at + '>Barème en vigueur</button></div>' +
      '<div class="grid2">' + edBarTable(m, 'ir', at) + edBarTable(m, 'csg', at) + '</div>' +
      '<div class="row"><label>Aucun perdant sous, € nets par mois<input type="number" data-act="mf" data-f="garde" ' + at + ' value="' + (m.bar.garde || '') + '" step="100" min="0" placeholder="sans garantie"></label>' + edWhen(m, at) + '</div>';
  } else if (m.ass) {
    const a = E.ASS[m.ass] || E.ASSIETTES[0], groups = {}; E.ASSIETTES.forEach(x => (groups[x.g] = groups[x.g] || []).push(x));
    h += '<div class="row">' + edName(m, at) + '<label>Qui est concerné<select data-act="mf" data-f="ass" ' + at + '>' + Object.keys(groups).map(g => '<optgroup label="' + esc(g) + '">' + groups[g].map(x => '<option value="' + x.id + '"' + (x.id === a.id ? ' selected' : '') + '>' + esc(x.nom) + '</option>').join('') + '</optgroup>').join('') + '</select></label></div><div class="row">';
    if (a.seuil) h += '<label>À partir de, ' + a.seuil + '<input type="number" data-act="mf" data-f="lo" ' + at + ' value="' + (m.lo == null ? '' : m.lo) + '" min="0" placeholder="0"></label><label>Jusqu\'à<input type="number" data-act="mf" data-f="hi" ' + at + ' value="' + (m.hi == null ? '' : m.hi) + '" min="0" placeholder="sans plafond"></label>';
    if (a.grp) h += '<label>Champ<select data-act="mf" data-f="grp" ' + at + '>' + a.grp.map(g => '<option value="' + g[0] + '"' + (g[0] === (m.grp || a.grp[0][0]) ? ' selected' : '') + '>' + esc(g[1]) + '</option>').join('') + '</select></label>';
    if (a.kind === 'tax') { h += '<label>Taux, ' + (a.id === 'a_benef' || a.id === 'a_ms' ? 'points' : '%') + '<input type="number" data-act="mf" data-f="taux" ' + at + ' value="' + (m.taux || 0) + '" step="0.1"></label>'; if (a.seuil) h += '<label>Appliqué<select data-act="mf" data-f="marg" ' + at + '><option value="1"' + (m.marg ? ' selected' : '') + '>à la fraction au-dessus du seuil</option><option value="0"' + (m.marg ? '' : ' selected') + '>à la totalité</option></select></label>'; }
    else h += '<label>Montant, € par mois et par personne<input type="number" data-act="mf" data-f="taux" ' + at + ' value="' + (m.taux || 0) + '" step="10"></label>';
    h += '</div><div class="row">' + edWhen(m, at) + '<label>Chiffrage du ' + (REPERE[p.id] ? 'rapport' : 'candidat') + ', Md€<input type="number" data-act="mf" data-f="chiffre" ' + at + ' value="' + (m.chiffre == null ? '' : m.chiffre) + '" step="0.5" placeholder="calcul"></label></div>';
  } else if (m.custom) {
    const ch = E.CUSTOM_CH.find(c => c.id === m.canal) || E.CUSTOM_CH[0], e = m.eff || [50, 100, 100];
    h += '<div class="row">' + edName(m, at) + '<label>Nature de la mesure<select data-act="mf" data-f="canal" ' + at + '>' + E.CUSTOM_CH.map(c => '<option value="' + c.id + '"' + (c.id === m.canal ? ' selected' : '') + '>' + esc(c.nom) + '</option>').join('') + '</select></label></div>' +
      '<div class="row"><label>Effet annoncé, ' + (ch.unit || 'Md€ par an') + '<input type="number" data-act="mf" data-f="montant" ' + at + ' value="' + (m.montant || 0) + '" step="0.5"></label>' +
      ['basse', 'centrale', 'haute'].map((n, k) => '<label>Efficacité ' + n + ', %<input type="number" data-act="mf" data-f="eff' + k + '" ' + at + ' value="' + e[k] + '" step="5" min="0" max="300"></label>').join('') + edWhen(m, at) + '</div>';
  } else {
    const l = E.LEV[m.lever]; if (!l) return '';
    h += (m.nom != null ? '<div class="row">' + edName(m, at) + '</div><p class="note">Levier : ' + esc(l.nom) + '</p>' : '') +
      '<div class="row"><label>Valeur<span class="step"><button data-act="stepm" data-s="-1" ' + at + ' aria-label="Diminuer">−</button><input type="number" id="mv-' + idp + '" data-act="mf" data-f="value" ' + at + ' value="' + (m.value || 0) + '" step="' + l.step + '"><button data-act="stepm" data-s="1" ' + at + ' aria-label="Augmenter">+</button><span class="unit">' + esc(l.unit) + '</span></span></label>' + edWhen(m, at) +
      (l.unit !== 'Md€' && l.y ? '<label>Chiffrage du ' + (REPERE[p.id] ? 'rapport' : 'candidat') + ', Md€<input type="number" data-act="mf" data-f="chiffre" ' + at + ' value="' + (m.chiffre == null ? '' : m.chiffre) + '" step="0.5" placeholder="modèle"></label>' : '') + '</div>';
  }
  return h + '<div class="hint" id="mh-' + idp + '">' + measHint(m) + '</div><div class="row between">' + (m.src && srcOf(p)[m.src] ? '<span class="tag src-' + m.src + '">' + srcOf(p)[m.src] + '</span>' : '<span></span>') + '<button class="btn danger" data-act="delmeas" ' + at + '>Supprimer la mesure</button></div>';
}

/* ---------- Programmes : mesures cochables, résultat en direct ---------- */
const progColor = id => 'var(--s' + (Math.max(0, state.programmes.findIndex(p => p.id === id)) % 6 + 1) + ')';
// découpe la liste des mesures en rubriques, d'après le champ « sec » de la première mesure de chaque rubrique
function sections(p) {
  const out = []; let cur = null;
  p.measures.forEach((m, i) => { if (m.sec || !cur) { cur = { nom: m.sec || 'Mesures', items: [] }; out.push(cur); } cur.items.push(i); });
  return out;
}
function secHead(p, s, k) {
  const on = s.items.filter(i => !p.measures[i].off), tot = on.reduce((a, i) => a + (measSolde(p.measures[i]) || 0), 0);
  return '<h2>' + esc(s.nom) + '</h2><span class="sm">' + on.length + ' sur ' + s.items.length + ' · effet direct sur le solde ' + sgn(tot, 1) + ' Md€</span><button class="lnk" data-act="sectog" data-p="' + p.id + '" data-k="' + k + '">' + (on.length ? 'Tout décocher' : 'Tout cocher') + '</button>';
}
function refreshSecHeads(p) { sections(p).forEach((s, k) => { const el = document.getElementById('sh-' + p.id + '-' + k); if (el) el.innerHTML = secHead(p, s, k); }); }
function measRow(m, p, i) {
  const key = p.id + '-' + i, t = measTitle(m);
  return '<div class="mrow' + (m.off ? ' off' : '') + '"><input type="checkbox" class="ck" data-act="mtog" data-p="' + p.id + '" data-i="' + i + '"' + (m.off ? '' : ' checked') + ' aria-label="Appliquer la mesure : ' + esc(t) + '">' +
    '<details class="meas" data-m="' + key + '"' + (openM[key] ? ' open' : '') + '><summary><span class="mt">' + esc(t) + (m.src ? '<i class="dot src-' + m.src + '" title="' + srcOf(p)[m.src] + '"></i>' : '') + '</span><span class="ms" id="msh-' + key + '">' + esc(measShort(m)) + '</span></summary><div class="mb">' + measEditor(m, p, i) + '</div></details></div>';
}
const KPI = [['gdpG', 'Croissance', '%'], ['u', 'Chômage', '%'], ['solde', 'Solde public', '% du PIB'], ['debt', 'Dette publique', '% du PIB'], ['infl', 'Inflation', '%'], ['pa', 'Pouvoir d\'achat', '% par an']];
function asideHTML(p) {
  const R = RES.progs[p.id], t = ti(state.horizon), c = R.central, ref = RES.env || RES.ref, n = p.measures.length, on = p.measures.filter(m => !m.off).length;
  let h = '<div class="row between"><h2>Résultat en ' + state.horizon + '</h2><span class="note">' + on + ' mesure' + (on > 1 ? 's' : '') + ' cochée' + (on > 1 ? 's' : '') + ' sur ' + n + '</span></div><div class="kpis">' +
    KPI.map(k => { const v = val(c, k[0], t), r = val(ref, k[0], t), ab = envl(R, X => val(X, k[0], t)), a = ab[0], b = ab[1];
      return '<div class="kpi"><span class="kl">' + k[1] + '</span><span class="kn">' + fmt(v, 1) + '<small> ' + k[2] + '</small></span><span class="kd">' + sgn(v - r, 1) + ' vs réf.</span>' + (Math.abs(a - b) >= 0.05 ? '<span class="kd">de ' + fmt(Math.min(a, b), 1) + ' à ' + fmt(Math.max(a, b), 1) + '</span>' : '') + '</div>'; }).join('') + '</div>' +
    '<div class="kv"><span>Emploi, écart à la référence</span><span>' + sgn(c.empK[t] - ref.empK[t], 0) + ' milliers</span><span>PIB, écart à la référence</span><span>' + sgn((c._idx[t] / ref._idx[t] - 1) * 100, 2) + ' %</span><span>Effet direct sur le solde, avant effets économiques</span><span>' + sgn(c.xRev[t] - c.xSp[t], 1) + ' Md€</span></div>' +
    '<div class="row"><label class="lbl" for="avar">Courbe</label><select id="avar" data-act="avar">' + VARS.map(x => '<option value="' + x.id + '"' + (x.id === state.asideVar ? ' selected' : '') + '>' + esc(x.court || x.nom) + '</option>').join('') + '</select></div><div class="chart" id="achart"></div>' +
    '<p class="note">Trait plein : le programme. Bande : l\'éventail entre les deux lectures du long terme (offre, demande) et entre rendements pessimiste et optimiste des mesures. Elle s\'élargit avec le temps : après 2032, lire un ordre de grandeur. Tirets : la référence' + (RES.env ? ' avec chocs' : '') + '. Sous chaque chiffre : l\'écart à la référence, puis la fourchette.</p>' +
    '<div class="row"><a class="btn" href="' + PAGES.synthese + '">Comparer les programmes</a><a class="btn" href="' + PAGES.detail + '">Voir le détail</a></div>';
  return h;
}
function drawAside() {
  const el = $('#achart'), p = prog(state.openProg); if (!el || !p || !RES.progs[p.id]) return;
  const v = VAR[state.asideVar] || VAR.gdpR, R = RES.progs[p.id], ref = RES.env || RES.ref, vals = X => YEARS.map((y, t) => val(X, v.id, t)), c = vals(R.central), a = YEARS.map((y, t) => envl(R, X => val(X, v.id, t))[0]), b = YEARS.map((y, t) => envl(R, X => val(X, v.id, t))[1]);
  lineChart(el, { series: [{ name: 'Référence', short: 'Réf.', color: 'var(--s0)', dash: true, vals: vals(ref) }, { name: p.name, short: 'Programme', color: progColor(p.id), vals: c, lo: a.map((x, i) => Math.min(x, b[i], c[i])), hi: a.map((x, i) => Math.max(x, b[i], c[i])) }], dec: v.dec, mark: state.horizon, title: v.nom });
}
// rafraîchit le panneau de résultat et les sous-totaux du programme affiché
function progSummary(id) {
  if (PAGE !== 'programmes' || id !== state.openProg) return; const el = $('#aside'), p = prog(id); if (!el || !p || !RES.progs[id]) return;
  el.innerHTML = asideHTML(p); drawAside(); refreshSecHeads(p);
}
function renderProgrammes() {
  if (!prog(state.openProg)) state.openProg = state.programmes[0] ? state.programmes[0].id : null;
  const p = prog(state.openProg);
  let h = '<section class="pick"><span class="lbl">Programme affiché</span><div class="chips" role="group" aria-label="Programme affiché">' +
    state.programmes.map((x, i) => '<button class="chip" data-act="selprog" data-p="' + x.id + '" aria-pressed="' + (!!p && x.id === p.id) + '"><i class="sw" style="background:var(--s' + (i % 6 + 1) + ')"></i><span>' + esc(x.name || 'Programme') + '</span></button>').join('') +
    '<button class="chip add" data-act="addprog">+ Nouveau programme</button></div></section>';
  if (!p) { $('#view').innerHTML = h + '<section class="card"><p class="note">Aucun programme. Créez-en un pour le comparer à la référence.</p></section>'; return; }
  state.detailScen = p.id;
  h += '<div class="pgrid"><section class="card aside" id="aside" aria-live="polite"></section><div class="pmain">' +
    '<section class="card"><h1 class="ptitle">' + esc(p.name || 'Programme') + '</h1>' + (p.desc ? '<p class="note">' + esc(p.desc) + '</p>' : '') +
    '<p class="note">Cochez ou décochez une mesure : le résultat se recalcule aussitôt. Touchez son intitulé pour voir et modifier son chiffrage. Tout s\'applique au plus tôt en juillet 2027.</p>' +
    (p.measures.some(m => m.src) ? '<p class="note"><i class="dot src-c"></i>' + srcOf(p).c + ' <i class="dot src-m"></i>' + srcOf(p).m + ' <i class="dot src-e"></i>' + srcOf(p).e + '</p>' : '') + '</section>';
  sections(p).forEach((s, k) => { h += '<section class="card secbox"><div class="sech" id="sh-' + p.id + '-' + k + '">' + secHead(p, s, k) + '</div>' + s.items.map(i => measRow(p.measures[i], p, i)).join('') + '</section>'; });
  const groups = {}; E.LEVERS.forEach(l => (groups[l.g] = groups[l.g] || []).push(l));
  h += '<details class="card manage"' + (p.measures.length ? '' : ' open') + '><summary>Modifier le programme : nom, nouvelles mesures, copie</summary><div class="progbody">' +
    '<div class="row"><label class="lbl" for="pn-' + p.id + '">Nom</label><input type="text" id="pn-' + p.id + '" data-act="pname" data-p="' + p.id + '" value="' + esc(p.name) + '" style="flex:1;min-width:180px"></div>' +
    '<p class="note">Une mesure nouvelle peut être un levier du catalogue, une mesure définie par son assiette (qui est concerné, à quel taux), un barème d\'impôt sur le revenu et de CSG, ou une mesure libre évaluée par une fourchette d\'efficacité.</p>' +
    '<div class="row"><select id="add-' + p.id + '" aria-label="Levier à ajouter"><option value="">Ajouter un levier…</option>' + Object.keys(groups).map(g => '<optgroup label="' + esc(g) + '">' + groups[g].map(l => '<option value="' + l.id + '">' + esc(l.nom) + ' (' + esc(l.unit) + ')</option>').join('') + '</optgroup>').join('') + '</select><button class="btn" data-act="addmeas" data-p="' + p.id + '">Ajouter</button></div>' +
    '<div class="row"><button class="btn" data-act="addass" data-p="' + p.id + '">Mesure par assiette</button><button class="btn" data-act="addbar" data-p="' + p.id + '">Barème impôt sur le revenu et CSG</button><button class="btn" data-act="addcustom" data-p="' + p.id + '">Mesure libre</button></div>' +
    '<div class="row"><button class="btn" data-act="dupprog" data-p="' + p.id + '">Dupliquer le programme</button>' + (ORIGIN[p.id] ? '<button class="btn" data-act="resetprog" data-p="' + p.id + '">Rétablir la version d\'origine</button>' : '') + '<button class="btn danger" data-act="delprog" data-p="' + p.id + '">Supprimer le programme</button></div></div></details>';
  h += '</div></div>';
  $('#view').innerHTML = h; progSummary(p.id);
}

/* ---------- Chocs et pilotage ---------- */
function renderChocs() {
  let h = '<section class="card"><h2>Pilotage direct</h2><p class="note">Ces réglages modifient l\'environnement de tous les programmes. Le taux de la BCE choisi ici est un point de départ : le modèle y ajoute sa réaction à l\'inflation française.</p>';
  const pilotRow = k => { const v = state.pilot[k.id], base = k.abs ? state.params[k.abs] : 0, mod = Math.abs(v - base) > 1e-9;
    h += '<div class="param' + (mod ? ' mod' : '') + '" id="pp-' + k.id + '"><span class="name">' + esc(k.nom) + '</span><span class="num" id="pv-' + k.id + '">' + (k.abs ? fmt(v, 2) : sgn(v, k.step < 1 ? (k.step < 0.1 ? 2 : 1) : 0)) + ' ' + k.unit + '</span><input type="range" id="pr-' + k.id + '" data-act="pilot" data-k="' + k.id + '" min="' + k.min + '" max="' + k.max + '" step="' + k.step + '" value="' + v + '" aria-label="' + esc(k.nom) + '"><span class="help"><label>à partir de <select id="pf-' + k.id + '" data-act="pfrom" data-k="' + k.id + '" style="min-height:30px;padding:2px 6px">' + yearOpts(state.pilot.from[k.id]) + '</select></label> · <button class="btn ghost" style="min-height:28px;padding:2px 8px" data-act="preset" data-k="' + k.id + '">remettre à ' + (k.abs ? fmt(base, 2) + ' %' : 'zéro') + '</button></span></div>'; };
  E.PILOT.filter(k => !k.part).forEach(pilotRow);
  h += '</section><section class="card"><h2>Coût du travail chez les partenaires</h2><p class="note">Chaque curseur part de la hausse moyenne des cinq dernières années, que la trajectoire de référence suppose prolongée : à cette valeur, rien ne change. Montez-le et le partenaire devient plus cher, année après année : la France exporte plus et importe plus cher. Baissez-le et c\'est l\'inverse. Repère : en France, le coût horaire dans l\'industrie a augmenté de 2,6 % par an de 2020 à 2025. Pour les États-Unis et la Chine, la hausse est en monnaie locale ; le taux de change se règle au-dessus.</p>';
  E.PILOT.filter(k => k.part).forEach(pilotRow);
  h += '</section><section class="card"><h2>Chocs exogènes</h2><p class="note">Activez un choc, choisissez son année et son intensité. Plusieurs chocs peuvent se cumuler. Les montants et les repères sont détaillés dans la page Méthode.</p>';
  E.SHOCK_GROUPS.forEach(g => { const list = state.shocks.filter(s => (E.SHOCKS.find(x => x.id === s.id) || {}).g === g); if (!list.length) return;
  const nOn = list.filter(s => s.on).length;
  h += '<h3 class="shock-g">' + esc(g) + (nOn ? ' <span class="note">· ' + nOn + ' actif' + (nOn > 1 ? 's' : '') + '</span>' : '') + '</h3><div class="grid2">';
  if (g === 'Secteurs') { h += '</div>' + secCard(list) + '<div>'; return; }
  list.forEach(s => { const d = E.SHOCKS.find(x => x.id === s.id);
    const optH = d.opts ? '<div class="row"><span class="note">Lecture</span><div class="seg" role="group" aria-label="Lecture">' + d.opts.map((n, i) => '<button data-act="shopt" data-id="' + s.id + '" data-o="' + i + '" aria-pressed="' + ((s.opt || 0) === i) + '">' + esc(n) + (i === 0 ? ' (par défaut)' : '') + '</button>').join('') + '</div></div><p class="note opt-note">' + esc(d.optNote[s.opt || 0]) + '</p>' : '';
    h += '<div class="shock' + (s.on ? ' on' : '') + '"><label class="sw-t"><input type="checkbox" id="so-' + s.id + '" data-act="shon" data-id="' + s.id + '"' + (s.on ? ' checked' : '') + '>' + esc(d.nom) + '</label><span class="note">' + esc(d.desc) + '</span><div class="row"><div class="seg" role="group" aria-label="Intensité">' + d.lv.map((n, i) => '<button data-act="shlv" data-id="' + s.id + '" data-l="' + i + '" aria-pressed="' + (s.level === i) + '">' + esc(n) + '</button>').join('') + '</div><label class="note">en <select id="sy-' + s.id + '" data-act="shyr" data-id="' + s.id + '" style="min-height:34px">' + yearOpts(s.year) + '</select></label></div>' + optH + '</div>'; });
  h += '</div>'; });
  h += '</section><section class="card"><h2>Règles européennes</h2><label class="sw-t"><input type="checkbox" id="sanc" data-act="sanc"' + (state.sanctions ? ' checked' : '') + '>Déclencher les sanctions dans le modèle</label><p class="note">Les alertes s\'affichent toujours dans la page Comparer. Case cochée, un déficit supérieur à 3 % du PIB sans effort budgétaire d\'au moins 0,5 point de PIB dans l\'année entraîne, l\'année suivante, une amende et une hausse de l\'écart de taux. Les deux montants se règlent dans la page Réglages, en mode expert.</p></section>';
  $('#view').innerHTML = h;
}

/* ---------- Réglages ---------- */
const pdec = p => p.step >= 1 ? 0 : p.step >= 0.1 ? 1 : p.step >= 0.01 ? 2 : 3;
function renderReglages() {
  const simple = state.mode === 'simple', all = E.PARAMS.filter(p => !p.sw), list = all.filter(p => !simple || p.simple), groups = {};
  list.forEach(p => (groups[p.group] = groups[p.group] || []).push(p));
  let h = '<section class="card"><div class="row between"><h2>Réglages du modèle</h2><div class="seg"><button data-act="pmode" data-m="simple" aria-pressed="' + simple + '">Simple</button><button data-act="pmode" data-m="expert" aria-pressed="' + !simple + '">Expert</button></div></div><p class="note">' + (simple ? 'Les ' + list.length + ' réglages qui pèsent le plus. Le mode expert ouvre les ' + all.length + ' paramètres.' : 'Tous les paramètres : élasticités, délais, indexations, fourchettes.') + '</p><div class="row"><button class="btn" data-act="resetp">Rétablir les valeurs par défaut</button></div></section>';
  h += '<section class="card"><h2>Impôt sur le revenu et inflation</h2><label class="sw-t"><input type="checkbox" id="iridx" data-act="iridx"' + (state.params.irIdx ? ' checked' : '') + '>Revaloriser les barèmes sur l\'inflation</label>' +
    '<p class="note">Case cochée (par défaut) : les seuils du barème suivent les prix, comme le vote en général chaque loi de finances. Un revenu qui ne monte que par l\'inflation reste au même endroit dans le barème : son impôt monte comme lui. Seule une hausse réelle fait passer une partie du revenu dans les tranches supérieures (élasticité de 1,5, réglable en mode expert). La règle vaut aussi pour les barèmes d\'impôt sur le revenu et de CSG des programmes.</p>' +
    '<p class="note">Case décochée : barème gelé. L\'inflation fait alors monter l\'impôt plus vite que les revenus (fiscalité à froid), ce qui améliore les comptes publics dans les scénarios inflationnistes. L\'impôt est calculé pour chaque dixième de niveau de vie, et séparément pour les actifs et les retraités, selon la hausse de leurs revenus.</p></section>';
  h += '<section class="card"><h2>Dette privée et crédit</h2><label class="sw-t"><input type="checkbox" id="credon" data-act="credon"' + (state.params.credOn ? ' checked' : '') + '>Faire agir le crédit sur la demande</label>' +
    '<p class="note">Approche de Steve Keen. Case décochée, le modèle se contente de suivre la dette des ménages et des entreprises. Case cochée, trois mécanismes s\'ajoutent : une hausse des taux réduit le crédit nouveau, une partie de ce crédit en moins devient de la dépense en moins, et les intérêts payés par les ménages et les entreprises pèsent sur leur dépense.</p>' +
    '<p class="note">Ces mécanismes s\'ajoutent aux effets de taux déjà présents et ne sont pas calés sur des estimations. Avec eux, un point de taux BCE en plus coûte environ 1 % de PIB la deuxième année, contre 0,7 % sans. Leurs cinq réglages sont en mode expert.</p></section>';
  h += '<section class="card"><h2>Multiplicateurs obtenus avec ces réglages</h2><div class="scroll"><table><thead><tr><th>Effet sur le PIB, en %</th><th>1re année</th><th>2e année</th><th>5e année</th></tr></thead><tbody id="mult"></tbody></table></div><p class="note">Chaque ligne est un test : la mesure est appliquée seule en 2028 et son effet sur le niveau du PIB est lu un, deux et cinq ans plus tard.</p></section><div class="grid2">';
  Object.keys(groups).forEach(g => { h += '<section class="card"><h3>' + esc(g) + '</h3><div>' + groups[g].map(p => { const v = state.params[p.id]; return '<div class="param' + (Math.abs(v - p.def) > 1e-9 ? ' mod' : '') + '" id="q-' + p.id + '"><span class="name">' + esc(p.label) + '</span><span class="num" id="qv-' + p.id + '">' + fmt(v, pdec(p)) + '</span><input type="range" id="qr-' + p.id + '" data-act="param" data-k="' + p.id + '" min="' + p.min + '" max="' + p.max + '" step="' + p.step + '" value="' + v + '" aria-label="' + esc(p.label) + '">' + (p.help ? '<span class="help">' + esc(p.help) + '</span>' : '') + '</div>'; }).join('') + '</div></section>'; });
  h += '</div>'; $('#view').innerHTML = h; drawMult();
}
function drawMult() { const el = $('#mult'); if (!el) return; el.innerHTML = E.multipliers(state.params).map(m => '<tr><td>' + esc(m.nom) + '</td>' + m.v.map(x => '<td>' + sgn(x, 2) + '</td>').join('') + '</tr>').join(''); }

/* ---------- Scénarios : enregistrés dans ce navigateur, transmis par copier-coller ---------- */
const localList = () => { try { return JSON.parse(localStorage.getItem('maquette-fr-scenarios') || '[]'); } catch (e) { return []; } };
const saveLocal = l => { try { localStorage.setItem('maquette-fr-scenarios', JSON.stringify(l)); return true; } catch (e) { return false; } };
const db = null, share = { mode: 'local', list: localList(), can: null, names: {} };
function renderScenarios() {
  const shared = share.mode === 'partage';
  let h = '<section class="card"><h2>Enregistrer le scénario en cours</h2><p class="note">Un scénario contient les programmes, les chocs, le pilotage et les réglages. ' + (shared ? 'Il est enregistré avec cette page : les personnes à qui vous la partagez voient la même liste, et peuvent y ajouter les leurs si elles ont le droit de contribuer.' : share.mode === 'attente' ? 'Connexion à l\'espace partagé en cours…' : 'Il est enregistré sur cet appareil, dans ce navigateur. Pour le transmettre à quelqu\'un, utilisez Copier, plus bas.') + '</p>' +
    (share.slow ? '<p class="note">La liste partagée met du temps à répondre ; elle peut être incomplète.</p>' : '') + (share.can === false ? '<p class="note">Vous consultez cette page en lecture seule : vous pouvez charger les scénarios, pas en enregistrer.</p>' : '') +
    '<div class="row"><input type="text" id="scname" placeholder="Nom du scénario" style="flex:1;min-width:180px" aria-label="Nom du scénario"><button class="btn primary" data-act="scsave"' + (share.can === false || share.mode === 'attente' ? ' disabled' : '') + '>Enregistrer</button></div><p class="note" id="scmsg" role="status"></p></section>';
  h += '<section class="card"><h2>Scénarios enregistrés</h2>' + (share.list.length ? share.list.map(s => '<div class="sc"><div><b>' + esc(s.name) + '</b><div class="m">' + esc(new Date(s.at).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })) + (s.by && share.names[s.by] ? ' · ' + esc(share.names[s.by]) : '') + '</div></div><div class="row"><button class="btn" data-act="scload" data-id="' + esc(s.id) + '">Charger</button><button class="btn danger" data-act="scdel" data-id="' + esc(s.id) + '"' + (share.can === false ? ' disabled' : '') + '>Supprimer</button></div></div>').join('') : '<p class="note">Aucun scénario enregistré pour l\'instant.</p>') + '</section>';
  h += '<section class="card"><h2>Copier ou importer</h2><p class="note">Pour transmettre un scénario par message, copiez-le, puis collez-le dans la zone ci-dessous sur l\'autre appareil.</p><div class="row"><button class="btn" data-act="sccopy">Copier le scénario en cours</button><button class="btn" data-act="scimport">Charger le texte collé</button><button class="btn danger" data-act="scfresh">Repartir de zéro</button></div><textarea id="scjson" rows="4" style="width:100%" aria-label="Scénario au format texte" placeholder="Collez ici un scénario copié"></textarea></section>';
  $('#view').innerHTML = h;
}
async function scSave() {
  const name = ($('#scname').value || '').trim() || 'Scénario du ' + new Date().toLocaleDateString('fr-FR'), msg = $('#scmsg');
  const doc = { name, at: new Date().toISOString(), by: share.uid || '', data: JSON.stringify(snapshot()) };
  if (share.mode === 'partage') { try { await db.collection('scenarios').doc().set(doc); msg.textContent = 'Scénario enregistré et partagé.'; } catch (e) { if (e && e.code === 'invalid_argument') { share.can = false; } msg.textContent = 'Enregistrement refusé : ' + (e && e.code === 'invalid_argument' ? 'vous n\'avez pas le droit d\'écrire sur cette page.' : 'l\'espace partagé ne répond pas, réessayez.'); } }
  else { const l = localList(); l.unshift(Object.assign({ id: uid() }, doc)); if (saveLocal(l)) { share.list = l; renderScenarios(); $('#scmsg').textContent = 'Scénario enregistré sur cet appareil.'; } else msg.textContent = 'Enregistrement impossible sur cet appareil : utilisez Copier.'; }
}

const METH_EXTRA = `<section class="card"><h2>Consommation par dixième de niveau de vie</h2><p class="note">Chaque dixième des ménages dépense une part différente d'un euro de revenu supplémentaire : 98 % pour le premier, puis 95, 91, 87, 82, 76, 69, 60, 48 et 28 % pour le dernier. Ces parts valent pour le premier tour : le revenu que la mesure verse ou prélève. Les tours suivants (l\'argent redépensé devient le revenu de quelqu\'un d\'autre, qui en redépense une partie) sont calculés par le modèle année par année ; le coefficient multiplicateur règle la part redépensée à chacun de ces tours, de la même façon pour tous les dixièmes, sans jamais dépasser 100 %. Ainsi, monter le coefficient grossit dans la même proportion l\'effet d\'une dépense publique, d\'un transfert aux plus modestes et d\'un impôt sur les plus aisés : l\'écart entre dixièmes, au cœur de l\'argument keynésien pour la redistribution, est préservé. Les trois premiers dixièmes dépensent dans l'année ; les suivants étalent, le dernier sur deux ans environ. Ces valeurs sont des ordres de grandeur tirés des enquêtes de budget, pas une mesure officielle.</p></section>
<section class="card"><h2>Mesures par assiette et barèmes</h2><p class="note">Une mesure par assiette part de la population visée et d'un taux : le modèle en déduit le nombre de personnes, l'assiette et le rendement, puis répartit l'effet entre dixièmes. Il s'appuie sur des distributions reconstituées, calées sur les masses du modèle : 30,7 millions d'actifs (salaire net médian autour de 2 300 € par mois, 4 600 € au neuvième décile, 11 000 € au dernier centième), 17,2 millions de retraités, 31 millions de ménages pour le patrimoine (dont 1 800 au-dessus de 100 M€, qui détiendraient 1 450 Md€) et 1,5 million d'héritiers par an. Le sommet de la distribution des patrimoines et celle des héritages sont les parties les plus fragiles.</p><p class="note">Le rendement affiché est mécanique : il ne tient pas compte des réactions des contribuables. Le scénario pessimiste n'en retient que la part réglée dans les fourchettes ; le chiffrage du candidat, quand il est saisi, remplace le calcul.</p></section>
<section class="card"><h2>Programme LFI : ce qui vient d'où</h2><ul class="src"><li><b>Chiffré par le candidat</b> : les lignes du contre-budget 2027, soit 81,7 Md€ de dépenses et 106,4 Md€ de recettes. La répartition des 22 Md€ de niches entre ménages et entreprises est de la maquette.</li><li><b>Impôt sur le revenu</b> : barème à 14 tranches de l'amendement LFI n° 1433 au budget 2026 (9 janvier 2026), pour les revenus de 2025 : rien jusqu'à 10 434 € par part, puis de 5 % à 70 % au-delà de 400 000 €. Il remplace depuis le 20 novembre 2026 celui de l'amendement de 2021 (1 % dès le premier euro, 90 % au-delà de 411 683 €), qui reste disponible dans l'éditeur de la mesure. Le barème de CSG à 14 tranches n'a jamais été publié : celui de la maquette est construit pour que tout salarié seul paie moins sous 4 000 € nets par mois et que l'ensemble rapporte environ 5,5 Md€, chiffre avancé en 2024. Avec le barème d'impôt de 2026, qui rapporte moins que celui de 2021, il a fallu relever ses taux de 7,1 points au-delà de 61 000 € bruts par an : de 19,3 % à 21,6 %, au lieu de 12,2 % à 14,5 %. Une garantie neutralise les pertes sous 4 000 €.</li><li><b>SMIC à 1 700 €</b> : +15 % par rapport aux 1 477,93 € nets de novembre 2026. L'effet sur l'emploi est calé sur l'estimation d'Éric Heyer (OFCE) pour un SMIC à 1 600 € en 2024 : destructions liées au coût, compensées presque entièrement par la demande et par le gonflement des allègements de cotisations.</li><li><b>Pôle public bancaire</b> : 100 Md€ de financements en plus par an, hors budget selon le projet. La maquette n'en retient que 40 % comme investissement réellement additionnel.</li><li><b>Ordres de grandeur de la maquette</b> : blocage des prix (15 Md€ pris sur les marges ; au prix actuel du carburant, l'écart avec 1,70 € représente plutôt 20 Md€ par an), fin des exonérations au-dessus de 2 SMIC (6 Md€), seconde étape vers la retraite à 60 ans et 40 annuités (27 Md€ à terme), durée du travail (−3 %), garantie d'emploi (300 000 postes), recrutements publics (200 000), garantie d'autonomie étendue (15 Md€), 100 % Sécu (12 Md€), fraude (8 Md€ de plus).</li><li><b>Non modélisé</b> : annulation ou gel de la dette détenue par la BCE, circuit du Trésor, renationalisations, contrôle des capitaux, écart de salaires de 1 à 20, transfert des cotisations des complémentaires santé vers la Sécurité sociale, réforme de la caisse d'amortissement de la dette sociale.</li></ul></section>`;
const METH_RN = `<section class="card"><h2>Programme RN : ce qui vient d'où</h2><ul class="src"><li><b>Chiffré par le parti</b> : les postes de la trajectoire 2027-2032 du 6 octobre 2026, dans leur montant de 2031 : 49,1 Md€ de baisses d'impôts, 136,7 Md€ d'amélioration nette du solde hors mesures du budget 2027 conservées. Le document n'étant pas en ligne, les montants viennent de la retranscription de l'Institut de l'Entreprise.</li><li><b>Ventilation de la maquette</b> : les lignes « solde du poste ». Le plan donne le total de chaque poste et quelques mesures ; le reste est réparti ici entre fonctionnement, prestations et aides. Les économies sur les prestations pèsent sur le revenu des ménages concernés, celles sur le fonctionnement sur la demande publique.</li><li><b>Budget 2027</b> : la référence contient déjà les mesures du gouvernement. Le RN n'en conserve que 3,6 Md€ ; les 24,4 Md€ restants sont donc annulés dans le programme, pour moitié en impôts, pour moitié en prestations (hypothèse).</li><li><b>Retraites</b> : en 2024, abrogation de la réforme et départ à 60 ans après 40 annuités pour les carrières commencées avant 20 ans ; en 2026, âge légal de 62 ans, 60 ans pour les carrières longues, 42 annuités, 9,5 Md€. La seconde version est retenue.</li><li><b>Ordres de grandeur de la maquette</b> : solde migratoire réduit de 100 000 par an, hausses de salaires exonérées (0,8 Md€, chiffrage de l'Institut Montaigne en 2024).</li><li><b>Non modélisé</b> : règle d'or constitutionnelle, pilier de retraite par capitalisation, fonds souverain, renationalisation des autoroutes, préférence nationale dans les marchés publics, protectionnisme ciblé, réaction des partenaires européens à une baisse unilatérale de la contribution.</li><li><b>Évaluations extérieures</b> : l'Institut de l'Entreprise ne retient qu'environ 7,5 Md€ d'amélioration nette en 2031, contre 141,7 Md€ affichés. Le scénario pessimiste de la maquette, lui, retient 75 % des économies, comme pour les autres programmes.</li></ul></section>`;
const METH_DROITE = `<section class="card"><h2>Programme Philippe : ce qui vient d'où</h2><ul class="src"><li><b>Annoncé par le candidat</b> (pages du programme mises à jour le 12 novembre 2026) : déficit ramené de plus de 5 % à 2 % du PIB en fin de mandat ; effort réparti pour moitié sur les dépenses sociales, un quart sur l'État et les collectivités, un quart par la croissance ; 50 Md€ d'impôts de production en moins contre 50 Md€ d'aides aux entreprises ; un départ à la retraite sur trois non remplacé, soit 250 000 postes ; retraite à 65 ans et 45 annuités en moins de dix ans ; chômage limité à 12 mois avant 50 ans ; trois jours de carence ; heures au-delà de 35 heures exonérées ; impôt sur le revenu suspendu trois ans après une naissance pour les classes moyennes ; aucun nouvel impôt.</li><li><b>Calculé par la maquette</b> : les enveloppes. 3 points de PIB font environ 94 Md€ de 2027 : 47 Md€ pour le social, 23,5 Md€ pour l'État et les collectivités. Les mesures annoncées y sont placées avec un ordre de grandeur, et des lignes « solde de l'enveloppe » complètent jusqu'au total. Leur répartition entre santé, aides et collectivités est un choix de la maquette.</li><li><b>Ordres de grandeur de la maquette</b> : chômage 3,5 Md€, carence 1 Md€, RSA 2 Md€, exonération des heures 4,5 Md€, impôt sur le revenu des jeunes parents 4 Md€, hausse de 20 % de la paie des enseignants 6 Md€ (citée par la presse, non vérifiée sur le site du candidat), deux heures de travail en plus pour un quart des salariés, 45 annuités comptées comme six mois d'âge légal, solde migratoire réduit de 60 000 par an.</li><li><b>Non modélisé</b> : capitalisation collective et versement de 500 € au premier emploi, allocation familiale unique de 350 € (supposée à coût constant), prêt à taux zéro à la naissance, donations facilitées, règle d'or, huit réacteurs nucléaires de plus, moratoire sur les normes. Le quart de l'effort attendu de la croissance n'est pas saisi.</li></ul></section><section class="card"><h2>Programme Lisnard : ce qui vient d'où</h2><ul class="src"><li><b>Annoncé par le candidat</b> : 200 Md€ d'économies par an en fin de mandat, 80 Md€ dès la première année ; 120 Md€ rendus aux actifs par une baisse de cotisations (environ 400 € nets de plus par mois) ; 40 Md€ d'impôts de production en moins, en commençant par la C3S et la CVAE ; 40 Md€ pour réduire le déficit ; départs de fonctionnaires non remplacés ; agences et opérateurs réduits ; allocation sociale unique plafonnée ; pensions au-dessus de 2 000 € désindexées pour amorcer une retraite par capitalisation ; réforme de 2023 conservée.</li><li><b>Hypothèses de la maquette</b> : toute la ventilation des 200 Md€ (400 000 postes, 40 Md€ sur l'État, 15 Md€ sur les collectivités, 40 Md€ d'aides aux entreprises, 30 Md€ sur le social, 30 Md€ sur la santé, 6 Md€ sur le chômage, 17 Md€ sur les pensions) ; le partage des 120 Md€ entre 90 Md€ de cotisations salariales et 30 Md€ de cotisations patronales ; la montée en charge en trois ans ; le solde migratoire réduit de 150 000 par an. Le candidat n'a publié aucun de ces détails : un autre partage change le résultat, surtout par dixième de revenu.</li><li><b>Non repris</b> : l'impôt sur les sociétés à 20 %, la suppression des droits de succession en ligne directe et de l'impôt sur la fortune immobilière. Ces mesures figurent dans des documents du parti mais pas dans l'enveloppe 120 / 40 / 40 ; les ajouter creuserait le déficit d'autant. La cotisation à la capitalisation et le fonds lui-même ne sont pas modélisés. Le site du parti n'a pas pu être consulté directement : les chiffres viennent de sites qui le citent.</li></ul></section>`;
const METH_VILLEPIN = `<section class="card"><h2>Programme Villepin : ce qui vient d'où</h2><ul class="src"><li><b>Annoncé par le candidat</b> (« Réussir à nouveau », 258 propositions, lafrancehumaniste.fr, lu le 21 novembre 2026) : déficit à 2,9 % du PIB en 2031 avec 0,8 % de croissance les premières années ; niches fiscales et sociales éteintes en cinq ans par paliers d'environ 35 Md€, à parts égales entre compensation, nouvelles politiques et déficit ; bascule de plus de 200 Md€ de cotisations non contributives vers la CSG en dix ans (+200 € nets par mois au salaire moyen, +100 € au SMIC, −3 % de coût salarial) ; budget de décarbonation et d'adaptation en hausse de 4,5 Md€ chaque année ; recherche +5 Md€ ; violences faites aux femmes et aux enfants 3 Md€ par an ; capitalisation publique de 15 Md€ par an ; agriculture +1,5 Md€ ; Fonds France (100 Md€ investis) ; défense à 3,5 % du PIB à partir de 2031. Aucun chiffrage d'ensemble n'est publié.</li><li><b>Calculé par la maquette</b> : la répartition des 175 Md€ de niches (ménages 45, entreprises 40, cotisations 90) et du tiers de compensation (40 Md€ rendus sur les bas salaires, 18 Md€ sur l'impôt sur le revenu) ; l'impôt sur la fortune au barème de 2016 (4,5 Md€ nets de l'IFI) ; le point d'indice réindexé (la référence ne le revalorise qu'à 30 % de l'inflation : 1,2 point de plus par an) ; la défense (+38 Md€ en 2036) ; l'aide au développement à 0,7 % du PIB (+10 Md€) ; les enseignants (+10 %, 5 Md€).</li><li><b>Bascule vers la CSG</b> : saisie par ses effets annoncés pour les actifs (60 Md€ de salaire net, 28 Md€ de coût du travail). Une CSG relevée de 200 Md€ toucherait aussi les pensions (environ 22 % de son assiette, 45 Md€) et les revenus du capital (12 Md€) : c'est le sens de « redistribuer des inactifs vers les actifs ». Le reste, 31 Md€ à terme, n'est pas financé dans le programme. C'est la mesure qui pèse le plus sur le revenu des retraités.</li><li><b>Ordres de grandeur de la maquette</b> : prix du carbone (12 Md€ : un gaz au moins au prix de l'électricité, lu au pied de la lettre, rapporterait plutôt 20 Md€), électricité au coût de production (6 Md€ pris sur les marges), successions (exonération jusqu'à 1 M€ −8 Md€, taux de 50 à 60 % +13 Md€, surplus versé sur des comptes bloqués), impôts de production remplacés par l'impôt sur les sociétés à recette égale (15 Md€), participation (12 Md€ des dividendes vers les salaires), mesures sociales, logement, autres mesures hors liste économique (5 Md€).</li><li><b>Hors budget</b> : Fonds France, 20 Md€ par an investis de 2028 à 2032, et banque publique du logement, 10 Md€ de prêts par an. Comme pour le pôle public bancaire de LFI, la maquette n'en retient qu'une part comme investissement additionnel.</li><li><b>Écart à la cible</b> : à lui seul, le tiers « déficit » des niches (58 Md€) ramène le déficit d'environ 1,6 point de PIB, pas des 3,1 points qui séparent la référence de 2031 (6,0 %) des 2,9 % visés. Mesure par mesure, les dépenses nouvelles dépassent le tiers prévu pour les financer (58 Md€) : environ 135 Md€ en 2032, dont 22,5 pour la décarbonation, 15 pour la capitalisation (sans source de financement), 14 pour le point d'indice, 13 pour la défense. Décocher une ligne retire son coût.</li><li><b>Non modélisé</b> : règles constitutionnelles (déficit pluriannuel, neutralité carbone), taxe sur le foncier nu à la place de la taxe foncière (supposée à recette égale), régime de retraite par points à âge libre, nationalisation des autoroutes (après 2031), mesures européennes (consortium d'IA, mécanisme carbone aux frontières, Buy European Act), quotas et normes (pesticides, EGalim, rayon bio, CV anonyme).</li></ul></section>`;
const METH_AVANTGARDE = `<section class="card"><h2>Repère Institut Avant-garde : ce qui vient d'où</h2><ul class="src"><li><b>Ce n'est pas un candidat.</b> L'Institut Avant-garde, think tank non partisan du European Macro Policy Network, a publié en juin 2026 « L'ajustement sans les larmes. Rétablir l'équilibre budgétaire sans sacrifier l'avenir », dirigé par Cyprien Batut et Alexis Guillaume. Le programme est saisi ici comme point de comparaison : un plan de redressement construit par des économistes, mesure par mesure, sans promesse électorale à financer.</li><li><b>Chiffré par le rapport</b> : près d'une centaine de mesures, un socle commun de 35 Md€ d'économies et 42 Md€ de niches, plus 81, 60 ou 37 Md€ de recettes nouvelles selon le scénario, soit 157, 137 ou 113 Md€ (5,1, 4,5 ou 3,7 % du PIB). L'effort est étalé de façon linéaire sur sept ans, de 2026 à 2032. Le rapport le projette avec le modèle de soutenabilité de la dette de la Commission européenne (multiplicateur de 0,75, inflation de 2 %, taux longs vers 4 %) : dette à 124,8 % du PIB en 2032 puis 115 % en 2040 dans le scénario 1 ; 126,6 % puis 122 % dans le scénario 2 ; environ 128,5 % et une simple stabilisation dans le scénario 3.</li><li><b>Choix de la maquette</b> : le scénario 1, avec les montants des tableaux par chapitre (« fin des dépenses brunes » dans sa version maximaliste, 11,2 Md€). L'effort est ramassé sur le quinquennat : de la loi de finances 2028 à celle de 2032, par cinquièmes, soit environ 1 point de PIB par an au lieu de 0,7. Le scénario 2 retire l'impôt sur le revenu à 14 tranches (8 Md€) et la CVAE de 2021 (12 Md€) : 157 − 20 = 137. Décocher ces deux lignes le donne. Le scénario 3 retire 23 Md€ de recettes de plus, sans que le texte dise lesquelles : il n'est pas reconstitué.</li><li><b>Traduction en leviers</b> : l'impôt sur les sociétés à 33,5 % est chiffré à 8 Md€ par le rapport, alors que 8,5 points sur toutes les entreprises rapporteraient environ 23 Md€ avant réactions ; il est saisi comme une surtaxe sur les grandes entreprises, ce qui limite son effet sur l'investissement. La fiscalité des voitures de société (9,3 Md€) est répartie selon le chiffrage de Transport &amp; Environment cité par le rapport : taxe annuelle 4,2, amortissement 3, avantage en nature 2,1. L'abattement de 10 % sur les pensions porte sur les pensions au-delà de 1 500 € nets par mois. Le gel des exonérations de cotisations au montant de 2025 est saisi comme une hausse des cotisations sur les bas salaires : c'est la mesure qui coûte le plus d'emplois dans le modèle. La prévention (4,4 Md€) est comptée comme une baisse de la dépense de santé, comme le fait le tableau du rapport.</li><li><b>Écart non saisi</b> : les tableaux par chapitre additionnent 150 Md€, contre 157 Md€ annoncés. Le rapport ne ventile pas la différence ; la maquette ne l'invente pas.</li><li><b>Décoché par défaut</b> : les dépenses que les chapitres proposent sans les compter dans l'effort. Bouclier sanitaire à 400 € de reste à charge (7,2 Md€), classes allégées (2,9), revalorisation des enseignants (3,8), dépense par étudiant (2,6), SMIC +10 % (2,9 Md€ de coût public, les exonérations étant gelées). La synthèse dit que les trois scénarios partagent les mêmes hypothèses de dépenses, sans dire si celles-ci en font partie.</li><li><b>Référence différente</b> : le rapport mesure son effort par rapport aux prévisions AMECO de l'automne 2025, la maquette par rapport au budget Lecornu prolongé. Une partie de ces mesures a pu entrer dans les budgets 2026 et 2027 déjà présents dans la référence ; la maquette ne les retranche pas.</li><li><b>Non modélisé</b> : réemploi des dépenses brunes vers la transition et des économies d'assurance chômage vers l'accompagnement (sans montant), sécurité, justice et défense (aucun chiffrage ; le rapport renvoie le financement de la défense à l'échelon européen).</li></ul></section>`;
const METH_SRC = `<li><a href="https://www.institut-entreprise.fr/wp-content/uploads/2026/10/Analyse-primaire-contre-budget-RN-Note-de-contexte-IDEP.pdf">Institut de l'Entreprise, note du 6 octobre 2026</a> : retranscription et évaluation du plan du RN</li><li><a href="https://www.institutmontaigne.org/legislatives-2024/rassemblement-national/synthese">Institut Montaigne, chiffrage du programme RN des législatives 2024</a></li><li><a href="https://www.francetransactions.com/actus/actualites-socio-economiques/proposition-rn-budget-2027.html">France Transactions</a> et <a href="https://www.lagazettedescommunes.com/etat-et-collectivites/reformes-institutionnelles/parlement/plf-2027-le-contre-budget-du-rn-fait-bondir-les-elus-locaux.2DUUXNFQD5G5HA2QPBP46EVQLE.html">La Gazette des communes</a> : postes publics, collectivités</li><li><a href="https://melenchon2027.fr/programme/livre/">L'Avenir en commun, programme 2027</a>, et deux documents de campagne transmis : contre-budget 2027, pôle public bancaire</li><li><a href="https://www.assemblee-nationale.fr/dyn/17/amendements/2247/AN/1433.pdf">Assemblée nationale, amendement n° 1433 au projet de loi de finances pour 2026</a> : barème LFI à 14 tranches retenu ; <a href="https://www.assemblee-nationale.fr/dyn/15/amendements/4629/CION_FIN/CF11.pdf">amendement de 2021</a> : ancien barème</li><li><a href="https://www.institutmontaigne.org/presidentielle-2022/jean-luc-melenchon/rendre-la-csg-progressive-sur-14-tranches/">Institut Montaigne, chiffrage 2022 de la CSG progressive</a></li><li><a href="https://desintox.lafranceinsoumise.fr/vous-voulez-augmenter-les-impots/">La France insoumise</a> : seuil de 4 000 € nets</li><li><a href="https://www.moneyvox.fr/votre-argent/actualites/98673/smic-a-1-600-euros-les-pour-et-les-contre">MoneyVox</a> : estimation OFCE de l'effet d'un SMIC à 1 600 €</li><li><a href="https://www.service-public.gouv.fr/particuliers/vosdroits/F1419">Service-public.fr</a> : barème 2026 de l'impôt sur le revenu</li><li><a href="https://www.toutsurmesfinances.com/argent/a/smic-brut-net-montants-taux-et-revalorisation">Tout sur mes finances</a> : SMIC net depuis juin 2026</li><li><a href="https://www.edouardphilippe.fr/programme/comptes-publics">Édouard Philippe, programme, finances publiques</a>, <a href="https://www.edouardphilippe.fr/programme/retraites">retraites</a>, <a href="https://www.edouardphilippe.fr/programme/travail">travail</a>, <a href="https://www.edouardphilippe.fr/programme/entreprises">entreprises</a>, <a href="https://www.edouardphilippe.fr/programme/famille">famille</a> (pages mises à jour le 12 novembre 2026)</li><li><a href="https://www.timefrance.fr/politique/presidentielle-2027-le-decryptage-edouard-philippe-la-rigueur-avant-tout/">Time France, 5 novembre 2026</a> : décryptage du projet d'Édouard Philippe</li><li><a href="https://cryptoast.fr/?p=230808">Cryptoast, 22 octobre 2026</a> et <a href="https://dettedelafrance.fr/presidentielle-2027/nouvelle-energie">dettedelafrance.fr</a> : plan d'économies de David Lisnard, partage 120 / 40 / 40</li><li><a href="https://isoloir2027.fr/programme/david-lisnard">isoloir2027.fr</a> et <a href="https://2027etmoi.fr/candidats/lisnard.html">2027etmoi.fr</a> : mesures de David Lisnard, d'après le site de Nouvelle Énergie</li><li><a href="https://www.banque-france.fr/fr/statistiques/comptes-nationaux-financiers/taux-dendettement-des-agents-non-financiers-comparaisons-internationales-2026-q1">Banque de France, taux d'endettement des agents non financiers, 1er trimestre 2026</a> : dette des ménages et des sociétés non financières</li><li><a href="https://www.banque-france.fr/fr/communiques-de-presse/rapport-annuel-2025-de-la-balance-des-paiements-un-deficit-courant-quasi-stable-116-milliards-deuros">Banque de France, balance des paiements 2025</a> : solde courant 2025 et prévision 2026, part de la dette de l'État détenue à l'étranger fin 2025</li><li><a href="https://www.jechange.fr/banques/news/hausse-taux-emeutes-profite-creanciers-etrangers-58-pourcent-dette-francaise">jechange.fr, d'après l'Agence France Trésor</a> : détenteurs de la dette négociable de l'État au 31 mars 2026</li><li><a href="https://www.insee.fr/fr/statistiques/8996855">Insee, comptes de la Nation 2025</a> et <a href="https://www.jechange.fr/banques/news/100-euros-gagnes-entreprise-etat-encaisse-55-euros-cotisations-impots-flat-tax-tva">jechange.fr, d'après l'Insee</a> : partage de la valeur ajoutée des sociétés non financières</li><li><a href="https://lafrancehumaniste.fr/france2027.html">La France humaniste, « Réussir à nouveau »</a> : programme de Dominique de Villepin, 258 propositions, <a href="https://lafrancehumaniste.fr/programme/reussir-a-nouveau/chapitre-1.html">chapitres 1</a> à 25 (lus le 21 novembre 2026)</li><li><a href="https://www.institutavantgarde.fr/ajustement-sans-les-larmes/">Institut Avant-garde, « L'ajustement sans les larmes »</a>, juin 2026, et <a href="https://www.institutavantgarde.fr/wp-content/uploads/2026/06/IAG_Lajustement_sans_les_larmes.pdf">rapport complet</a> (lu le 26 novembre 2026) : repère de comparaison</li>`;
/* ---------- Méthode ---------- */
function renderMethode() {
  $('#view').innerHTML = '<section class="card"><h2>Ce que fait le modèle</h2><p class="note">Un modèle néo-keynésien annuel, calculé en écart à une trajectoire de référence. À court terme l\'activité dépend de la demande : consommation par dixième de niveau de vie, investissement, dépense publique, commerce extérieur. Les prix et les salaires s\'ajustent progressivement selon le chômage ; la compétitivité et l\'offre (capital, population active, productivité) ramènent ensuite l\'économie vers son potentiel. La croissance de fond n\'est pas calculée par le modèle : elle est posée, comme la somme de la croissance de la population active et des gains de productivité, corrigée du prix de l\'énergie, avec un rattrapage spontané que l\'on peut couper. Chaque mesure et chaque choc entre comme une impulsion, puis le modèle boucle : revenus, emploi, prix, recettes, dépenses, intérêts, dette, taux.</p>' +
    '<p class="note">La référence part du projet de budget pour 2027 (croissance de 1,0 %, ramenée ici à 0,8 % pour se rapprocher des prévisions indépendantes) : inflation de 1,8 %, déficit de 5,0 % du PIB, dette de 121,7 %, dépenses publiques à 56,9 % du PIB, prélèvements à 44,2 %, charge d\'intérêts de 91,2 Md€. Après 2027 elle prolonge la politique en place, sans réforme : la dépense primaire suit sa tendance et la dette se renouvelle aux taux de marché.</p>' +
    '<p class="note">Trois chiffrages par programme. Le central reprend les montants du candidat. Le pessimiste suppose que les mesures rapportent moins que prévu : 75 % des recettes et des économies, des coûts supérieurs de 15 %. Ce manque ne touche que les comptes publics : la mesure fait aux ménages et aux entreprises ce qu\'elle annonce, mais l\'État en tire moins. Une recette qui rentre mal vient de contournements et de départs, pas d\'un cadeau aux contribuables ; une économie qui fuit se reporte sur d\'autres dépenses publiques ; un surcoût achète la même chose plus cher. S\'y ajoutent des effets d\'offre défavorables au programme (ceux qui servent l\'économie réduits de moitié, ceux qui la desservent grossis de moitié) et des marchés qui réagissent plus fort à une dégradation qu\'à une amélioration. L\'optimiste fait l\'inverse. Le pessimiste est donc moins bon que le central sur les comptes publics et sur l\'activité, quel que soit le programme.</p></section>' +
    '<section class="card"><h2>Deux lectures du long terme : offre et demande</h2><ul class="src">' +
    '<li><b>Le désaccord.</b> Tous les économistes admettent que la demande fait l\'activité à court terme. Ils divergent sur la suite. Pour les uns, l\'activité revient vers un potentiel fixé par l\'offre : nombre d\'actifs, durée du travail, capital, productivité. Pour les autres, la demande façonne ce potentiel : une expansion longue ramène des gens vers l\'emploi et accélère la productivité, une récession longue détruit des capacités.</li>' +
    '<li><b>Lecture « offre ».</b> Un chômage plus bas que dans la référence fait monter les salaires et les prix année après année, la compétitivité se dégrade, et l\'activité redescend. Moins d\'actifs ou moins d\'heures, c\'est moins de production.</li>' +
    '<li><b>Lecture « demande ».</b> Quatre changements. Le potentiel rejoint l\'activité (80 % de l\'écart par an). Le chômage structurel suit le chômage observé (40 % de l\'écart par an), donc la pression sur les salaires s\'éteint en quelques années. La productivité gagne 0,3 % pour 1 % d\'activité en plus (loi de Kaldor-Verdoorn). Une baisse du nombre d\'actifs ne réduit plus directement l\'emploi ni la production. Deux freins restent : la hausse des prix pendant que le chômage baisse, et un taux d\'emprunt qui monte de 0,1 point par point de solde courant perdu. Ce dernier chiffre est une convention de la maquette.</li>' +
    '<li><b>Ce qui est affiché.</b> La valeur principale est calculée à mi-chemin (réglage « Lecture du long terme » à 0,5, page Réglages). Les deux lectures pures sont toujours calculées et donnent les bornes. Selon le programme, la lecture la plus favorable n\'est pas la même : la demande pour une relance, souvent l\'offre pour un plan d\'économies. Le résultat à mi-chemin n\'est pas « le plus probable », et il peut sortir légèrement des deux bornes.</li>' +
    '<li><b>Ce qui ne change pas.</b> Dans les deux lectures, la croissance annuelle revient près de celle de la référence une fois les mesures en place : une mesure déplace le niveau du PIB, pas son rythme. Ce qui diffère durablement, c\'est ce niveau, l\'emploi et la dette. Entre 2032 et 2037, le modèle suppose que les mesures restent en place, sans mesure nouvelle, sans choc et sans changement de taux de la BCE : c\'est une prolongation, pas une prévision.</li></ul></section>' +
    '<section class="card"><h2>Multiplicateurs, limites et réactions des taux</h2><ul class="src">' +
    '<li><b>Multiplicateur de la dépense publique.</b> Il dépend de la lecture. En lecture offre, un euro de dépense publique fait environ 0,8 euro de PIB la première année : les ménages épargnent une plus grande part du revenu supplémentaire, et 35 % de la dépense publique remplace de la dépense privée (éviction). En lecture demande, il fait environ 1,3 euro. À mi-chemin, 1,05. Un euro de prestations aux ménages modestes : 0,6, 0,85 et 1,05. Le curseur « coefficient multiplicateur » de la page Réglages ne joue en entier que sur la lecture demande : de 0,5 à 2,5, il fait passer le multiplicateur de la dépense de 1,05 à 1,8. Le résultat central faisant la moyenne avec la lecture offre, il n\'en reçoit que la moitié. Les estimations publiées vont de 0,5 à 1,5 selon les auteurs et la conjoncture ; le Haut Conseil des finances publiques raisonne avec 0,6 pour un ensemble de mesures, impôts compris. Les deux réglages sont dans la page Réglages.</li>' +
    '<li><b>Surchauffe.</b> La production ne peut pas dépasser durablement son potentiel de plus de 4 % (1,5 % sans frein, puis une marge de 2,5 % qui s\'épuise de façon exponentielle). Depuis 1980, l\'écart estimé pour la France n\'a pas dépassé 3 à 4 %. La demande non servie part en importations.</li>' +
    '<li><b>Chômage plancher.</b> Sous 5 % de chômage, les embauches deviennent difficiles ; le taux ne descend pas sous 3 %, niveau que la France n\'a plus connu depuis le début des années 1970. Les postes non pourvus sont de la production en moins.</li>' +
    '<li><b>Salaires et chômage bas.</b> La pression sur les salaires s\'accélère quand le chômage passe sous son niveau structurel : elle est multipliée par 1,3 pour un point d\'écart, 2,1 pour trois points. Des travaux récents sur l\'inflation de 2021-2023 concluent à un effet de ce type (Benigno et Eggertsson) ; le chiffre retenu est un choix de la maquette.</li>' +
    '<li><b>Taux d\'intérêt et inflation.</b> 30 % de l\'inflation supplémentaire passe dans le taux à dix ans : un emprunt à dix ans ne compense que l\'inflation attendue sur dix ans, pas celle d\'une année. La BCE relève son taux de 0,3 point par point d\'inflation française en plus, soit sa réaction habituelle rapportée au poids de la France dans la zone euro. La charge de la dette ne monte que peu à peu, au rythme du renouvellement des emprunts ; les titres indexés (9 % de la dette) coûtent plus cher tout de suite.</li>' +
    '<li><b>Marchés.</b> Leurs réactions à la dette et au déficit s\'amplifient quand la dette dépasse 120 % du PIB : fois 1,8 à 150 %, fois 3 à 175 %. Convention de la maquette.</li>' +
    '<li><b>Impôt sur le revenu et inflation.</b> Quand les revenus montent plus vite que les prix, l\'impôt monte une fois et demie plus vite qu\'eux : une partie des revenus passe dans les tranches supérieures. Quand ils ne montent que par l\'inflation, l\'impôt monte comme eux, car le barème est revalorisé chaque année (case de la page Réglages ; décochée, le barème est gelé et l\'inflation fait monter l\'impôt plus vite que les revenus). Le calcul est fait pour chaque dixième de niveau de vie et séparément pour les actifs et les retraités, selon la hausse de leurs revenus : des pensions indexées sur les prix et des salaires qui suivent avec retard ne paient pas le même supplément. Les barèmes des programmes (impôt sur le revenu et CSG à 14 tranches) suivent la même règle : leur gain est recalculé chaque année sur les revenus du programme, avec la progressivité propre au nouveau barème, mesurée par la microsimulation. Avant le 18 novembre 2026, le coefficient de 1,5 s\'appliquait aussi à la part due aux prix, ce qui gonflait les recettes d\'environ 3 Md€ en 2032 dans le programme LFI ; jusqu\'au 20 novembre, le gain des barèmes ne suivait que le PIB de la référence.</li>' +
    '<li><b>Impôts sur le capital et les hauts revenus.</b> Au-delà d\'une certaine dose, le rendement plafonne (évitement, départs) : impôt sur la fortune et successions, plein rendement jusqu\'à 20 Md€ de plus, plafond à 45 Md€ ; hauts revenus, 20 et 50 Md€ ; revenus du capital et surtaxe des grandes entreprises, 15 et 40 Md€. Repère : l\'impôt sur la fortune le plus lourd des pays développés, en Suisse, rapporte un peu plus de 1 % du PIB. Les montants des programmes saisis restent sous ces seuils.</li>' +
    '<li><b>Temps de travail.</b> Une baisse se fait à salaire mensuel maintenu, comme pour les 35 heures. Une hausse est payée : le salaire suit les heures. En lecture offre, la production finit par suivre (0,8 % par point d\'heures), mais les débouchés se gagnent en plusieurs années : la moitié au bout de deux ans, les quatre cinquièmes au bout de cinq. En attendant, il faut moins de salariés, ce que dit aussi Éric Heyer (OFCE) pour le court terme. En lecture demande, la production ne suit pas. Attention à la dose : le curseur porte sur les heures réellement faites. Les salariés à temps complet déclarent déjà 38,9 heures par semaine (Insee, 2025) ; une durée légale à 39 heures vaut +2 à +3 %, pas +11 %.</li>' +
    '<li><b>Âge de la retraite.</b> Les personnes concernées par un recul de l\'âge gardent pour la plupart leur emploi : les trois quarts, en lecture demande comme en lecture offre (l\'OFCE retient 80 % vers l\'emploi et 20 % vers le chômage pour la réforme de 2023). En lecture demande, cet effet s\'efface peu à peu : les entreprises ajustent leurs embauches à leurs commandes. Deux ans de plus étalés sur huit ans : +0,4 point de chômage en 2032 dans les lectures offre et mi-chemin, +0,5 en lecture demande.</li>' +
    '<li><b>Immigration.</b> Les nouveaux arrivants consomment et se logent comme un habitant moyen : en lecture demande, ils créent donc des débouchés en même temps qu\'ils cherchent un emploi. 100 000 arrivées nettes de plus par an : PIB +1,3 % en 2037 dans les trois lectures, chômage +0,4 à +1,2 point. Les études sur la France (d\'Albis, Boubtane, Coulibaly) trouvent un effet positif sur le PIB par habitant ; la hausse du chômage en lecture demande est donc une borne haute.</li>' +
    '<li><b>SMIC.</b> Réglage recalé sur le chiffrage d\'Éric Heyer (OFCE) pour un SMIC à 1 600 € : 322 000 destructions directes, compensées par la consommation et par les allègements de cotisations qui gonflent avec le SMIC, soit un peu moins de 30 000 destructions nettes. Pour +15 % (1 700 € nets), le modèle donne en 2030 : −128 000 emplois en lecture offre, −45 000 à mi-chemin, +52 000 en lecture demande.</li>' +
    '<li><b>Santé, éducation.</b> La part de ces budgets qui paie des salaires est comptée comme de l\'emploi public (pour moitié des embauches, pour moitié des revalorisations), et non plus aussi comme des commandes aux entreprises. Leur multiplicateur de première année revient à celui des autres dépenses : 0,8 en lecture offre, 1,1 à mi-chemin, 1,35 en lecture demande.</li>' +
    '<li><b>Droits de douane.</b> Les partenaires ripostent (0,45 % d\'exportations en moins par point de droits) et la productivité s\'érode (filières désorganisées, concurrence moindre). Dix points de droits : PIB −0,6 % en lecture offre, −0,4 % à mi-chemin, −0,2 % en lecture demande au bout de cinq ans. Repère : sur 151 pays de 1963 à 2014, Furceri, Hannan, Ostry et Rose (FMI) trouvent environ −0,1 % de production par point de droits au bout de cinq ans. La maquette est donc en dessous.</li>' +
    '<li><b>Blocage des prix.</b> Les marges des secteurs visés ne peuvent absorber qu\'un montant limité (10 Md€ par défaut, atteint progressivement) ; au-delà, l\'État compense, sans quoi les produits ne seraient plus vendus. Pour 15 Md€ : 7,8 Md€ pris sur les marges, 7,2 Md€ à la charge de l\'État. C\'est une hypothèse de la maquette, réglable ; à 0, tout est pris sur les marges, comme le dit le programme LFI.</li>' +
    '<li><b>Salaires.</b> Les hausses de coûts salariaux passent dans les prix pour moitié la première année, le reste l\'année suivante. En lecture demande, 60 % de la hausse est prise sur les marges, et l\'emploi comme l\'investissement réagissent dix fois moins au coût du travail et aux marges : une hausse générale des salaires de 10 % laisse alors le PIB à peu près inchangé (+0,1 % à trois ans), contre −2,9 % en lecture offre. Au-delà de +15 %, une hausse du SMIC détruit de plus en plus d\'emplois peu qualifiés.</li>' +
    '<li><b>Coût du travail chez les partenaires.</b> Cinq curseurs dans la page Chocs : Allemagne, Italie, Espagne, États-Unis, Chine. Valeur de départ : la hausse annuelle moyenne des cinq dernières années connues. Allemagne 3,4 %, Italie 2,5 %, Espagne 3,0 % (coût horaire dans l\'industrie, 2020-2025, Insee d\'après Eurostat ; France : 2,6 %) ; États-Unis 4,1 % (indice du coût de l\'emploi du secteur privé, 2021-2025, BLS) ; Chine 6,5 % (salaire moyen des unités urbaines non privées, 2020-2024, Bureau national des statistiques). La trajectoire de référence est supposée contenir ces rythmes : seul l\'écart au rythme de départ produit un effet, et il se cumule chaque année. 55 % de l\'écart passe dans les prix du partenaire. Chaque pays pèse sa part dans les échanges de biens de la France : Allemagne 13 %, Italie 8 %, États-Unis 8 %, Espagne 7,5 %, Chine 7 %. Limites : la concurrence sur les marchés tiers n\'est pas comptée, ce qui sous-estime surtout le poids de la Chine et de l\'Allemagne ; les monnaies ne réagissent pas ; la demande du partenaire ne change pas.</li>' +
    '<li><b>Crises mondiales.</b> Énergie, récession mondiale, panique financière, guerre commerciale, pandémie, productivité : les prix des partenaires de la France bougent comme les siens. Une crise ne donne donc plus d\'avantage de compétitivité durable.</li>' +
    '<li><b>Pôle public bancaire.</b> 40 % des financements sont réellement nouveaux ; le reste remplace des financements privés. Les bons projets se raréfient avec le montant : 100 Md€ de financements valent 73 Md€, 200 Md€ en valent 110. En lecture offre, l\'investissement ainsi financé évince de la dépense privée, comme la dépense publique. 4 % des montants sont comptés en pertes à la charge de l\'État, ordre de grandeur des pertes estimées sur les prêts garantis de 2020. Par défaut, les prêts ne sont pas comptés dans la dette publique, comme ceux de Bpifrance ou de la KfW allemande ; un réglage permet de les y compter (100 Md€ par an comptés en totalité : environ +18 points de dette en 2037).</li></ul></section>' +
    '<section class="card"><h2>Intelligence artificielle et chocs sectoriels</h2><p class="note">Ajoutés le 1er décembre 2026. Effets lus avec les réglages par défaut (mi-chemin entre lecture offre et lecture demande), choc en 2028, sans programme ; niveau « fort » pour l\'IA.</p><ul class="src">' +
    '<li><b>L\'IA remplace des emplois : deux lectures.</b> Le même progrès technique (les entreprises produisent autant avec moins de salariés), deux hypothèses sur l\'emploi. <i>Remplacement durable</i>, par défaut : 500 000, 1,2 million ou 2,5 millions d\'emplois remplacés en cinq ans, retrouvés au rythme de 5 % par an ensuite ; la moitié des personnes touchées ne pèse plus sur les salaires (compétences inadaptées). <i>Transition</i> : chaque vague d\'emplois détruits est retrouvée à 40 % par an, l\'investissement dans l\'IA est plus fort, et les gains se diffusent. Le remplacement durable correspond à l\'idée d\'une destruction rapide et massive dans des secteurs précis ; la transition, à celle des vagues d\'automatisation passées.</li>' +
    '<li><b>Qui perd son emploi.</b> Les personnes touchées sont surtout cadres et employés qualifiés : 18 % dans le dixième le plus riche, 17 % dans le neuvième, 2 % dans le premier (ordres de grandeur de la maquette). Secteurs : services aux entreprises 40 %, finance 22 %, commerce 18 %, tech 8 %, industrie 7 %, transports 5 %. Chacune perd son propre salaire (de 15 000 € nets par an dans le premier dixième à 75 000 € dans le dernier) et touche 70 % de son salaire net pendant 18 mois (allocation chômage, règles de 2023), puis l\'allocation moyenne retenue par le modèle.</li>' +
    '<li><b>Un chômeur mieux payé coûte plus cher.</b> Cotisations, CSG et impôt sur le revenu perdus à proportion du salaire, avec la progressivité de l\'impôt ; allocations à proportion du salaire. Pour 1,2 million d\'emplois remplacés, le déficit se creuse de 71 Md€ en 2032 (2,0 points de PIB) ; si les mêmes emplois étaient répartis comme l\'emploi moyen, il se creuserait de 49 Md€. L\'assurance chômage perd 19 Md€ au lieu de 15.</li>' +
    '<li><b>Où va le coût du travail économisé.</b> 50 % en marges (dont 30 % versés en dividendes, surtout au dixième le plus riche), 30 % à des fournisseurs d\'IA étrangers (importations), 20 % en baisse des prix. Réglable en mode expert, famille « Chocs : IA et secteurs ».</li>' +
    '<li><b>Résultats, niveau fort.</b> Remplacement durable : emploi −1,36 million en 2032, chômage +2,9 points, PIB −0,7 % (+0,3 % en lecture offre, −2,0 % en lecture demande), dette +19 points en 2037, part des salaires −2,5 points ; revenu disponible en 2032 : −0,4 % pour le premier dixième, −1,3 % pour le neuvième, inchangé pour le dixième le plus riche (les dividendes compensent). Transition : emploi −470 000 en 2032 puis +270 000 en 2037, PIB +0,4 % en 2032 et +1,3 % en 2037, dette presque inchangée. L\'ancien choc « Productivité (IA) », qui ne déplaçait aucun emploi, est remplacé.</li>' +
    '<li><b>Éclatement de la bulle de l\'IA.</b> Choc mondial : actions −10 à −35 %, demande adressée à la France −0,6 à −2,5 %, investissement en baisse (centres de données gelés), euro plus fort, énergie moins chère, tech et finance touchées d\'abord. Type 2000 : PIB −2,3 % la première année, −0,8 % au bout de trois ans.</li>' +
    '<li><b>Choc sectoriel libre.</b> Trois lignes au plus, chacune avec un secteur choisi dans un menu, une ampleur en % de sa valeur ajoutée, une durée et une nature. Débouchés : la demande finale baisse par les portes du secteur (consommation, investissement, logement, exportations ; les commandes publiques sont réparties, sauf pour la défense où elles sont traitées comme des commandes étrangères), nette des importations. Capacité : la production manque, remplacée par des importations sur le marché intérieur et perdue à l\'exportation, avec un peu d\'inflation. Fournisseurs français : de 0,2 € (finance) à 1,3 € (automobile) de valeur ajoutée perdue par euro perdu dans le secteur, ordres de grandeur à vérifier sur les tableaux entrées-sorties de l\'Insee. Exemples : fin du thermique (automobile −25 %, permanent, 2035) : PIB −0,4 % ; commandes d\'Airbus gelées (−20 %) : −0,5 % la première année ; tourisme −4 % : −0,3 % ; fermetures de grands sites industriels (industrie −5 %, capacité, permanent) : −1,0 %.</li></ul></section>' +
    '<section class="card"><h2>Chocs ajoutés le 1er décembre 2026</h2><p class="note">Quinze chocs, rangés par famille dans la page Chocs. Les montants sont des ordres de grandeur posés par la maquette à partir des repères indiqués ; les réglages propres à la BCE et au réarmement sont en mode expert (famille « Chocs : BCE et Europe »). Effets lus avec les réglages par défaut, choc en 2028, sans programme.</p><ul class="src">' +
    '<li><b>Rachats de dette par la BCE.</b> Un choc (stock acheté en deux ans, gardé trois ans) et un curseur de pilotage. Pour 10 % du PIB de la zone euro : taux à dix ans −0,5 point (milieu des estimations publiées pour 2015 et 2020, de 0,3 à 1 point), écart avec l\'Allemagne −0,2 point, actions +10 %, euro −5 %. Effet : PIB +1,1 % à trois ans, dette −6,6 points en 2032. La hausse des actions ne figure pas dans le pouvoir d\'achat, qui ne compte que les revenus. Non modélisé : les intérêts versés à la Banque de France, qui reviennent en partie à l\'État. Revente accélérée : effets inverses.</li>' +
    '<li><b>Bouclier de la BCE.</b> Au-delà de 0,5 point au-dessus de la référence, la BCE achète : seuls 15 % du dépassement passent. Version « sous conditions » : le bouclier n\'agit que l\'année qui suit un déficit sous 3 % ou un effort d\'au moins 0,5 point de PIB, sinon une alerte le signale. C\'est le cas de la référence : sans programme d\'économies, la France n\'y a pas droit. Version « refus » : hausses de l\'écart de taux multipliées par 1,3. Avec une attaque des marchés de 4 points : taux à dix ans +1,0 point au lieu de +4,0 (sans condition), +5,2 (refus).</li>' +
    '<li><b>Droits de douane américains et chinois.</b> Ils s\'ajoutent aux droits en vigueur (15 % aux États-Unis depuis l\'accord de juillet 2025 ; cognac et porc en Chine). Exportations vers les États-Unis : environ 5,5 % des exportations totales, biens et services ; vers la Chine : 2,6 %. Volume perdu supposé : 1 % par point de droit, de moins en moins au-delà de 25 points. Les exportateurs prennent une partie du droit sur leurs marges ; luxe, aéronautique et produits agricoles sont les plus touchés. Pas de riposte européenne. +25 points aux États-Unis : PIB −0,7 % la première année.</li>' +
    '<li><b>Afflux de produits chinois.</b> Importations en plus (5, 12 ou 25 Md€ au bout de trois ans), prix à la consommation en baisse, prix chinois en baisse sur quatre ans, automobile et industrie en recul. Niveau « large » : PIB −0,6 % à trois ans, inflation −0,2 point par an.</li>' +
    '<li><b>Rupture d\'approvisionnement.</b> Productivité en baisse temporaire, prix en hausse qui ne redescendent pas, exportations et investissement en recul, automobile, aéronautique et tech d\'abord. Type 2021-2022 : PIB −1,5 % la première année. Blocus de Taïwan : −5 %.</li>' +
    '<li><b>Krach immobilier.</b> Prix en baisse sur trois ans, puis remontée de 5 % de l\'écart par an. Construction : 0,6 % d\'investissement en logement en moins par point de baisse, qui repart avant les prix. Patrimoine : 0,04 % de consommation en moins par point. Droits de mutation : 15 Md€ par an (départements 13 Md€ en 2023, plus les communes), en baisse avec les prix ; la baisse des ventes passe déjà par celle de la construction. −20 % : PIB −1,6 % à trois ans, déficit +1,4 point en 2030.</li>' +
    '<li><b>Crise bancaire.</b> Crédit plus cher (+0,4 à +3 points), investissement et logement en baisse, Bourse en baisse, écart de taux en hausse (banques et État se fragilisent l\'un l\'autre). Recapitalisation de 20 ou 60 Md€ comptée dans la dette et remboursée au rythme de 10 % par an ; pertes de 2 ou 8 Md€ pour l\'État. Type 2008 : PIB −1,7 % la première année. L\'interrupteur « crédit » de la page Réglages amplifie l\'effet.</li>' +
    '<li><b>Mouvement social.</b> Grève longue : −0,25 % de consommation et −0,3 % d\'exportations l\'année du mouvement, rattrapés pour un tiers environ. Gilets jaunes : 10 Md€ par an de mesures pour les ménages modestes à partir de l\'année suivante (prime d\'activité, heures supplémentaires, CSG des retraités, décembre 2018). Mai 68 : une croissance attendue entre 5,5 et 6 % était ramenée vers 3 % par les grèves ; ici, −2,2 % de PIB la première année, en partie rattrapés. Les accords de Grenelle (SMIG +35 %, salaires +10 à 15 %) sont transposés à +10 % pour le SMIC et +6 % pour les salaires, parce que le SMIG de 1968 avait beaucoup décroché des autres salaires. Avec les réglages par défaut, cette hausse coûte ensuite environ 1 % de PIB ; en lecture demande, elle n\'en coûte rien.</li>' +
    '<li><b>Épargne des ménages.</b> Un point de taux d\'épargne vaut 1,2 % de consommation. Désépargne : l\'écart s\'efface de 15 % par an à partir de la cinquième année. Épargne de précaution : il s\'efface plus vite (25 % par an). −3 points : PIB +2,0 % à trois ans.</li>' +
    '<li><b>Guerre en Europe et réarmement.</b> Dépenses de défense, comme le levier « Défense » (moitié fonctionnement, moitié investissement, 12 % importés), atteintes en trois ans. Énergie +10 à +60 %, épargne de précaution, Bourse et tourisme en baisse, demande européenne en recul. +1 point de PIB : PIB −0,5 % la première année, puis +0,6 % en 2032 ; dette +7,9 points en 2037 si tout passe par la dette française.</li>' +
    '<li><b>Plan de relance européen.</b> Subventions européennes versées en quatre ans, dépensées en investissement public (État 60 %, collectivités 40 %) : recettes et dépenses montent ensemble. Partenaires qui investissent aussi (demande adressée en hausse), écart de taux en légère baisse. Remboursement après 2037, non compté. 40 Md€ : PIB +0,5 % pendant quatre ans.</li>' +
    '<li><b>Paix en Ukraine.</b> Énergie −4 à −12 %, épargne de précaution en baisse, Bourse et tourisme en hausse ; reconstruction (Banque mondiale et Union européenne, février 2026 : 588 milliards de dollars sur dix ans) au niveau le plus fort. Paix durable : PIB +0,3 %. Les dépenses de défense restent où elles sont.</li>' +
    '<li><b>Secteurs.</b> Les chocs visant un secteur (luxe, aéronautique, automobile, etc.) déplacent la valeur ajoutée entre secteurs : le total reste celui du PIB, qui bouge par les exportations, la consommation ou l\'investissement.</li>' +
    '<li><b>Limite connue.</b> En empilant plusieurs chocs forts (ou avec le remplacement massif d\'emplois par l\'IA), la dette peut s\'emballer sans limite (la réaction des marchés croît de façon exponentielle avec la dette). Le défaut existait avant ces ajouts : il touche aussi les chocs d\'origine, surtout en lecture demande avec rendement pessimiste des mesures.</li>' +
    '<li>Sources : <a href="https://www.douane.gouv.fr/actualites/etats-unis-plus-de-80-des-exportations-francaises-seraient-taxees-pres-de-10-selon-une">douane, échanges avec les États-Unis</a> ; <a href="https://www.tresor.economie.gouv.fr/PagesInternationales/Pages/c4ae4ad8-b576-4da7-866c-8dda0c0e091a/files/c3fd5e1c-d680-4400-9eaa-fb37f4d00f0b">Trésor, commerce France-Chine 2024</a> ; <a href="https://collectivites-locales.gouv.fr/files/Accueil/DESL/2024/BIS_190_DMTO.pdf">DGCL, droits de mutation 2023</a> ; <a href="https://www.larousse.fr/archives/journaux_annee/1968/45/productions">Journal de l\'année 1968, productions</a> ; <a href="https://www.ecb.europa.eu/pub/economic-bulletin/focus/2020/html/ecb.ebbox202005_03~12b5ff68bf.en.html">BCE, effets du programme de 2020</a>.</li></ul></section>' +
    '<section class="card"><h2>Pouvoir d\'achat par groupe, soldes par secteur, dette privée</h2><ul class="src">' +
    '<li><b>Pouvoir d\'achat par groupe.</b> Le modèle calcule le revenu réel de chaque dixième de niveau de vie. Les lignes « 10 %, 50 %, 90 % les moins riches » et « 10 % les plus riches » regroupent ces dixièmes : c\'est l\'écart du revenu total du groupe par rapport à la référence. Les montants en euros supposent 3,1 millions de ménages par dixième. Le modèle ne descend pas sous le dixième : il ne dit rien du 1 % le plus riche.</li>' +
    '<li><b>Soldes par secteur.</b> Le solde public, celui des ménages, celui des entreprises et celui du reste du monde s\'annulent par construction. Le solde du reste du monde est l\'opposé du solde courant de la France : balance commerciale, plus revenus et transferts, moins intérêts de la dette publique versés à l\'étranger. Le poste revenus et transferts est fixé pour retrouver le solde courant prévu en 2026 (−0,6 % du PIB). Le solde des ménages est leur revenu moins leur consommation et leur investissement en logement : 4,7 % du PIB au départ, d\'après les agrégats du modèle. Celui des entreprises, banques comprises, est le reste : c\'est la ligne la moins sûre.</li>' +
    '<li><b>Dette publique détenue à l\'étranger.</b> 55 % par défaut, appliqué à toute la dette publique. Les chiffres publiés portent sur la dette négociable de l\'État : 56,1 % fin 2025, 57,5 % au premier trimestre 2026. Ce réglage fixe les intérêts versés à l\'étranger et module le choc « attaque des marchés » : son ampleur est multipliée par 0,5 + 0,5 × part / 55. Cette formule est une convention de la maquette, sans source.</li>' +
    '<li><b>Part des salaires.</b> 100 moins le taux de marge des sociétés non financières, moins 2,2 points d\'impôts de production nets de subventions. En 2025, sur 100 € de valeur ajoutée, 65,6 € vont aux salariés, cotisations comprises, et 32,2 € à l\'excédent d\'exploitation. La maquette part d\'un taux de marge de 31,5 %, soit 66,3 % pour les salaires.</li>' +
    '<li><b>Dette privée.</b> Départ : 58,8 % du PIB pour les ménages et 75,4 % pour les sociétés non financières (premier trimestre 2026). Dans la référence, elle reste stable en % du PIB. Dans un programme, elle s\'en écarte parce que 80 % du logement neuf et 40 % de l\'investissement des entreprises sont supposés financés par emprunt, et parce que le PIB en euros change. Ces deux parts sont des hypothèses.</li>' +
    '<li><b>Crédit actif sur la demande</b> (page Réglages, décoché par défaut). Un point de taux d\'emprunt en plus retire chaque année 0,5 % de l\'encours au crédit nouveau ; la moitié de ce crédit en moins est de la dépense en moins, le reste aurait acheté des biens existants ; un euro d\'intérêts privés en plus retire 30 centimes de dépense. Le taux moyen de la dette privée suit les taux de marché lentement pour les ménages (15 % par an), plus vite pour les entreprises (35 %). Ces valeurs sont des ordres de grandeur posés par la maquette : Steve Keen décrit le mécanisme, pas ces chiffres.</li></ul></section>' +
    '<section class="card"><h2>Limites à garder en tête</h2><ul class="src"><li>C\'est une maquette, pas l\'équivalent des modèles du Trésor, de la Banque de France ou de l\'OFCE. Les élasticités viennent des ordres de grandeur publiés, pas d\'une estimation économétrique propre.</li><li>La ventilation par administration, par secteur, par taille d\'entreprise et par dixième de revenu repose sur des clés de répartition approchées.</li><li>Les rendements par défaut des leviers (un point de TVA, un point de CSG…) sont des ordres de grandeur à vérifier mesure par mesure.</li><li>Les résultats à dix ans indiquent une direction, pas une prévision.</li><li>Le plafond européen de dépense est un paramètre à ajuster selon la trajectoire négociée avec la Commission.</li><li>La BCE ne réagit pas d\'elle-même à l\'inflation : un programme qui fait monter les prix n\'est freiné par les taux que si vous les relevez dans la page Chocs et pilotage.</li></ul></section>' + METH_EXTRA + METH_RN + METH_DROITE + METH_VILLEPIN + METH_AVANTGARDE +
    '<section class="card"><h2>Sources du calage</h2><ul class="src">' +
    '<li><a href="https://www.economie.gouv.fr/actualites/video-presentation-du-projet-de-budget-pour-2027">Ministère de l\'Économie, présentation du projet de budget pour 2027</a> : croissance, déficit, dépenses, charge d\'intérêts</li>' +
    '<li><a href="https://www.touteleurope.eu/economie-et-social/budget-2027-ce-qu-il-faut-retenir-des-mesures-annoncees-par-le-gouvernement-lecornu/">Toute l\'Europe, budget 2027</a> : déficit 2025 et 2026, dette 2026 et 2027</li>' +
    '<li><a href="https://www.legifiscal.fr/actualites-fiscales/4656-presentation-plf-2027.html">LégiFiscal, principales mesures du projet de loi de finances</a> : prélèvements obligatoires, dépenses publiques</li>' +
    '<li><a href="https://www.senat.fr/lessentiel/plfss2027.pdf">Sénat, l\'essentiel sur le budget de la Sécurité sociale 2027</a> et <a href="https://www.politiquematin.fr/plfss-2027-senat-transmission-deficit-127-milliards-20261103-0036">PolitiqueMatin</a> : soldes et dépenses par branche</li>' +
    '<li><a href="https://www.insee.fr/fr/statistiques/9039499">Insee, comptes trimestriels du 2e trimestre 2026</a> : taux de marge, acquis de croissance</li>' +
    '<li><a href="https://www.insee.fr/fr/statistiques/9032359">Insee, chômage au 2e trimestre 2026</a> : 8,3 %</li>' +
    '<li><a href="https://www.insee.fr/fr/statistiques/fichier/version-html/9107965/IR266_IPCprov_oct26.pdf">Insee, prix à la consommation, octobre 2026</a></li>' +
    '<li><a href="https://www.top10banques.com/guides/bce-taux-inchanges-a-250-et-christine-lagarde-annonce-son-depart-pour-le-7-fevrier-2027">Décision de la BCE du 29 octobre 2026</a> : taux de dépôt à 2,50 %</li>' +
    '<li><a href="https://fr.euronews.com/2026/10/01/budget-2027-le-gouvernement-propose-un-effort-de-54-milliards-deuros-pour-ramener-le-defic">Euronews</a> : prévisions de croissance de la Banque de France et de l\'OFCE</li>' + METH_SRC +
    '</ul><p class="note">Taux d\'emprunt à 10 ans de référence : 4,7 %, soit 3,5 % pour l\'Allemagne et 1,2 point d\'écart, niveaux d\'octobre 2026 arrondis ; ils se modifient dans les réglages. Données relevées les 10 et 11 novembre 2026.</p></section>';
}


/* ---------- Page de garde ---------- */
function coverCta() {
  const a = $('#cover-cta'); if (!a) return; const on = state.programmes.filter(p => isCand(p) && state.shown.includes(p.id));
  a.href = on.length === 1 ? PAGES.programmes + '#' + on[0].id : on.length > 1 ? PAGES.synthese : PAGES.programmes;
}
function renderAccueil() {
  const box = $('#cover-progs'); if (!box) return;
  box.innerHTML = state.programmes.filter(isCand).map(p => '<label class="cand"><input type="checkbox" data-act="cshow" data-id="' + p.id + '"' + (state.shown.includes(p.id) ? ' checked' : '') + '><span class="cn">' + COVER_NAME[p.id] + '</span><span class="ct">' + (REPERE[p.id] || 'extrapolation') + '</span></label>').join('') +
    '<label class="cand soon"><input type="checkbox" disabled><span class="cn">Autres candidats</span><span class="ct">à venir</span></label>';
  coverCta();
}

/* ---------- Bandeau de résultat ---------- */
function liveBar() {
  const el = $('#live'), show = ['programmes', 'chocs', 'reglages'].includes(state.tab); el.style.display = show ? 'block' : 'none'; if (!show) return;
  const id = state.tab === 'programmes' && RES.progs[state.openProg] ? state.openProg : (state.shown.find(x => RES.progs[x]) || (RES.env ? 'env' : 'ref'));
  const s = scenList().find(x => x.id === id), R = getR(id).central, t = ti(state.horizon), ref = RES.ref;
  const it = (k, l, dec) => '<span><span class="k">' + l + '</span> <b>' + fmt(val(R, k, t), dec) + '</b>' + (id !== 'ref' ? ' <span class="k">(' + sgn(val(R, k, t) - val(ref, k, t), dec) + ')</span>' : '') + '</span>';
  $('.in', el).innerHTML = '<span class="hd">' + swatch(s) + '<b>' + esc(s.name) + '</b> · ' + state.horizon + '</span>' + it('gdpG', 'Croissance', 1) + it('u', 'Chômage', 1) + it('solde', 'Solde', 1) + it('debt', 'Dette', 1) + it('infl', 'Inflation', 1);
}

/* ---------- Navigation et événements ---------- */
const RENDER = { accueil: renderAccueil, synthese: renderSynthese, detail: renderDetail, programmes: renderProgrammes, chocs: renderChocs, reglages: renderReglages, scenarios: renderScenarios, methode: renderMethode };
function render() { const ys = $('#year'); if (ys) ys.value = state.horizon; RENDER[PAGE](); if ($('#live')) liveBar(); }
function rerenderIf(tab) { if (PAGE === tab) render(); }
// chaque section est une page : changer de section, c'est changer de page (l'état est enregistré avant)
function go(tab) { state.tab = PAGE; persist(); if (tab === PAGE) { render(); window.scrollTo(0, 0); } else location.href = PAGES[tab] || PAGES.synthese; }
let timer = null; const soon = fn => { clearTimeout(timer); timer = setTimeout(fn, 60); };
const prog = id => state.programmes.find(p => p.id === id);
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || b.tagName === 'INPUT' || b.tagName === 'SELECT' || b.tagName === 'TEXTAREA') return; const a = b.dataset.act, d = b.dataset;
  if (a === 'horizon') { state.horizon = +d.y; render(); persist(); }
  else if (a === 'show') { const i = state.shown.indexOf(d.id); if (i >= 0) state.shown.splice(i, 1); else { if (state.shown.filter(x => x !== 'env').length >= 4 && d.id !== 'env') state.shown.splice(state.shown.findIndex(x => x !== 'env'), 1); state.shown.push(d.id); } render(); persist(); }
  else if (a === 'mode') { state.chartMode = d.m; render(); persist(); }
  else if (a === 'dtab') { state.detailTab = d.d; render(); persist(); }
  else if (a === 'secmode') { state.secMode = d.m; render(); }
  else if (a === 'pmode') { state.mode = d.m; render(); persist(); }
  else if (a === 'resetp') { state.params = E.defaultParams(); recompute(); render(); }
  else if (a === 'addprog') { const p = { id: uid(), name: 'Programme ' + (state.programmes.length + 1), measures: [] }; state.programmes.push(p); state.openProg = p.id; if (state.shown.filter(x => x !== 'env').length < 4) state.shown.push(p.id); recompute(); render(); }
  else if (a === 'dupprog') { const p = prog(d.p), c = JSON.parse(JSON.stringify(p)); c.id = uid(); c.name = p.name + ' (copie)'; state.programmes.push(c); state.openProg = c.id; recompute(); render(); }
  else if (a === 'delprog') { state.programmes = state.programmes.filter(p => p.id !== d.p); state.shown = state.shown.filter(x => x !== d.p); recompute(); render(); }
  else if (a === 'addmeas') { const sel = document.getElementById('add-' + d.p); if (sel && sel.value) { const P2 = prog(d.p); P2.measures.push({ lever: sel.value, value: 0, start: 2027, ramp: 1 }); openM[d.p + '-' + (P2.measures.length - 1)] = true; state.openProg = d.p; recompute(); render(); } }
  else if (a === 'addcustom') { const P2 = prog(d.p); P2.measures.push({ custom: 1, nom: '', canal: 'c_revmen', montant: 10, eff: [30, 60, 100], start: 2028, ramp: 2 }); openM[d.p + '-' + (P2.measures.length - 1)] = true; state.openProg = d.p; recompute(); render(); }
  else if (a === 'addass') { const P2 = prog(d.p); P2.measures.push({ ass: 'a_rev', nom: '', lo: 4000, hi: null, taux: 1, marg: 1, start: 2028, ramp: 1 }); openM[d.p + '-' + (P2.measures.length - 1)] = true; state.openProg = d.p; recompute(); render(); }
  else if (a === 'addbar') { const P2 = prog(d.p); P2.measures.push({ bar: { ir: copyBar(E.MICRO.IR_LFI), csg: copyBar(E.MICRO.CSG_LFI), garde: 4000 }, nom: '', start: 2028, ramp: 1 }); openM[d.p + '-' + (P2.measures.length - 1)] = true; state.openProg = d.p; recompute(); render(); }
  else if (a === 'barpreset') { const m = prog(d.p).measures[+d.i]; if (d.v === 'lfi') m.bar = { ir: copyBar(E.MICRO.IR_LFI), csg: copyBar(E.MICRO.CSG_LFI), garde: 4000 }; else if (d.v === 'lfi21') m.bar = { ir: copyBar(E.MICRO.IR_LFI21), csg: copyBar(E.MICRO.CSG_LFI21), garde: 4000 }; else m.bar = { ir: copyBar(E.MICRO.IR_NOW), csg: null, garde: null }; state.openProg = d.p; recompute(); render(); }
  else if (a === 'baradd') { const m = prog(d.p).measures[+d.i], r = m.bar[d.k], last = r[r.length - 1] || [0, 0]; r.push([Math.round(last[0] * 1.5 / 1000) * 1000 || 10000, last[1]]); state.openProg = d.p; recompute(); render(); }
  else if (a === 'bardel') { const m = prog(d.p).measures[+d.i]; m.bar[d.k].splice(+d.r, 1); if (!m.bar[d.k].length) m.bar[d.k] = null; state.openProg = d.p; recompute(); render(); }
  else if (a === 'delmeas') { const ms = prog(d.p).measures, n = ms.length; ms.splice(+d.i, 1); for (let k = +d.i; k < n; k++) { openM[d.p + '-' + k] = openM[d.p + '-' + (k + 1)]; } delete openM[d.p + '-' + (n - 1)]; state.openProg = d.p; recompute(); render(); }
  else if (a === 'stepm') { const m = prog(d.p).measures[+d.i], l = E.LEV[m.lever]; m.value = +((+m.value || 0) + (+d.s) * l.step).toFixed(4); const inp = document.getElementById('mv-' + d.p + '-' + d.i); if (inp) inp.value = m.value; afterMeasure(d.p, +d.i); }
  else if (a === 'shlv') { const s = state.shocks.find(x => x.id === d.id); s.level = +d.l; recompute(); render(); }
  else if (a === 'shopt') { const s = state.shocks.find(x => x.id === d.id); s.opt = +d.o; recompute(); render(); }
  else if (a === 'secnat') { const s = state.shocks.find(x => x.id === d.id); s.nat = d.v; recompute(); render(); }
  else if (a === 'secpre') { const p = E.SEC_PRESETS[+d.i], lines = state.shocks.filter(x => /^sec\d$/.test(x.id)), s = lines.find(x => !x.on) || lines[0];
    Object.assign(s, { on: true, sec: p.sec, amp: p.amp, dur: p.dur, nat: p.nat, year: p.year }); if (!state.shown.includes('env')) state.shown.push('env'); recompute(); render(); }
  else if (a === 'preset') { const k = E.PILOT.find(x => x.id === d.k); state.pilot[k.id] = k.abs ? state.params[k.abs] : 0; recompute(); render(); }
  else if (a === 'scsave') scSave();
  else if (a === 'scload') { const s = share.list.find(x => x.id === d.id); if (s) { try { loadSnapshot(JSON.parse(s.data)); } catch (err) { } } }
  else if (a === 'scdel') { if (share.mode === 'partage') { db.collection('scenarios').doc(d.id).delete().catch(() => { const m = $('#scmsg'); if (m) m.textContent = 'Suppression refusée.'; }); } else { const l = localList().filter(x => x.id !== d.id); saveLocal(l); share.list = l; render(); } }
  else if (a === 'sccopy') { const txt = JSON.stringify(snapshot()), ta = $('#scjson'); ta.value = txt; ta.select(); try { navigator.clipboard.writeText(txt).then(() => { $('#scmsg').textContent = 'Scénario copié.'; }, () => { $('#scmsg').textContent = 'Copie automatique refusée : le texte est sélectionné ci-dessous, copiez-le à la main.'; }); } catch (err) { $('#scmsg').textContent = 'Le texte est sélectionné ci-dessous, copiez-le à la main.'; } }
  else if (a === 'scimport') { try { loadSnapshot(JSON.parse($('#scjson').value)); } catch (err) { $('#scmsg').textContent = 'Texte illisible : collez un scénario copié depuis cette page.'; } }
  else if (a === 'scfresh') { const keep = state.tab; state = defaultState(); state.programmes = []; state.shown = []; state.detailScen = 'ref'; recompute(); go('programmes'); }
});
function afterMeasure(pid, i) { state.openProg = pid; soon(() => { recompute(); const m = prog(pid).measures[i], el = document.getElementById('mh-' + pid + '-' + i), sh = document.getElementById('msh-' + pid + '-' + i); if (el && m) el.innerHTML = measHint(m); if (sh && m) sh.textContent = measShort(m); progSummary(pid); liveBar(); }); }
document.addEventListener('input', e => {
  const b = e.target; if (!b.dataset || !b.dataset.act) return; const a = b.dataset.act, d = b.dataset;
  if (a === 'param') { const p = E.PARAMS.find(x => x.id === d.k); state.params[d.k] = +b.value; $('#qv-' + d.k).textContent = fmt(+b.value, pdec(p)); $('#q-' + d.k).classList.toggle('mod', Math.abs(+b.value - p.def) > 1e-9); soon(() => { recompute(); drawMult(); liveBar(); }); }
  else if (a === 'pilot') { const k = E.PILOT.find(x => x.id === d.k), v = +b.value; state.pilot[d.k] = v; $('#pv-' + d.k).textContent = (k.abs ? fmt(v, 2) : sgn(v, k.step < 1 ? (k.step < 0.1 ? 2 : 1) : 0)) + ' ' + k.unit; $('#pp-' + d.k).classList.toggle('mod', Math.abs(v - (k.abs ? state.params[k.abs] : 0)) > 1e-9); soon(() => { recompute(); liveBar(); }); }
  else if (a === 'mf' && b.tagName === 'INPUT') { setMeasure(b); }
  else if (a === 'secamp') { const s = state.shocks.find(x => x.id === d.id); s.amp = +b.value; $('#sa-' + d.id).textContent = sgn(s.amp, 0) + ' %'; soon(() => { recompute(); liveBar(); }); }
  else if (a === 'bf') { const m = prog(d.p).measures[+d.i]; if (m && m.bar && m.bar[d.k] && m.bar[d.k][+d.r]) { m.bar[d.k][+d.r][+d.c] = Math.max(0, +b.value || 0); afterMeasure(d.p, +d.i); } }
  else if (a === 'pname') { prog(d.p).name = b.value; const sp = b.closest('details').querySelector('summary span'); if (sp) sp.textContent = b.value || 'Programme'; persist(); liveBar(); }
});
function setMeasure(b) {
  const d = b.dataset, m = prog(d.p).measures[+d.i], f = d.f; if (!m) return;
  if (f === 'nom') { m.nom = b.value; const t = b.closest('details.meas'); if (t) { const sp = t.querySelector('.mt'); if (sp && sp.firstChild) sp.firstChild.nodeValue = measTitle(m); } }
  else if (f === 'canal' || f === 'grp') m[f] = b.value;
  else if (f === 'ass') { const a = E.ASS[b.value]; m.ass = b.value; m.lo = a.seuil ? (a.id === 'a_pat' ? 1.3 : a.id === 'a_succ' ? 150 : a.kind === 'cash' ? 0 : 4000) : null; m.hi = a.id === 'v_adultes' ? 1500 : null; m.grp = a.grp ? a.grp[0][0] : null; m.taux = a.kind === 'cash' ? 100 : 1; m.marg = a.seuil ? 1 : 0; m.chiffre = null; }
  else if (f.startsWith('eff')) { m.eff = (m.eff || [50, 100, 100]).slice(); m.eff[+f.slice(3)] = +b.value || 0; }
  else if (f === 'chiffre' || f === 'lo' || f === 'hi' || f === 'end') m[f] = b.value === '' ? null : +b.value;
  else if (f === 'garde') m.bar.garde = b.value === '' ? null : +b.value;
  else m[f] = +b.value || 0;
  afterMeasure(d.p, +d.i);
}
document.addEventListener('change', e => {
  const b = e.target; if (!b.dataset || !b.dataset.act) return; const a = b.dataset.act, d = b.dataset;
  if (a === 'var') { state.chartVar = b.value; render(); persist(); }
  else if (a === 'band') { state.band = b.checked; drawChart(); persist(); }
  else if (a === 'tview') { state.tableView = b.checked; render(); persist(); }
  else if (a === 'dscen') { state.detailScen = b.value; render(); persist(); }
  else if (a === 'mf' && b.tagName === 'SELECT') { setMeasure(b); if (d.f === 'canal' || d.f === 'ass') { state.openProg = d.p; soon(() => { recompute(); render(); }); } }
  else if (a === 'baron') { const m = prog(d.p).measures[+d.i]; m.bar[d.k] = b.checked ? (d.k === 'ir' ? copyBar(E.MICRO.IR_NOW) : [[0, 9.5]]) : null; state.openProg = d.p; recompute(); render(); }
  else if (a === 'pfrom') { state.pilot.from[d.k] = +b.value; recompute(); liveBar(); }
  else if (a === 'shon') { state.shocks.find(x => x.id === d.id).on = b.checked; if (b.checked && !state.shown.includes('env')) state.shown.push('env'); recompute(); render(); }
  else if (a === 'shyr') { state.shocks.find(x => x.id === d.id).year = +b.value; recompute(); liveBar(); }
  else if (a === 'secset') { state.shocks.find(x => x.id === d.id)[d.k] = b.value; recompute(); liveBar(); }
  else if (a === 'sanc') { state.sanctions = b.checked; recompute(); liveBar(); }
});
document.addEventListener('toggle', e => { const d = e.target; if (!d.classList) return; if (d.classList.contains('prog') && d.open) { state.openProg = d.dataset.p; liveBar(); } else if (d.classList.contains('meas')) openM[d.dataset.m] = d.open; }, true);
let rz = null; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (state.tab === 'synthese') drawChart(); else if (state.tab === 'detail' && state.detailTab === 'secu') render(); }, 150); });

document.addEventListener('change', e => {
  const b = e.target, d = b.dataset || {}, a = d.act;
  if (a === 'mtog') { const p = prog(d.p), m = p && p.measures[+d.i]; if (!m) return; if (b.checked) delete m.off; else m.off = true; b.closest('.mrow').classList.toggle('off', !b.checked); recomputeProg(p.id); progSummary(p.id); liveBar(); }
  else if (a === 'iridx') { state.params.irIdx = b.checked ? 1 : 0; recompute(); render(); }
  else if (a === 'credon') { state.params.credOn = b.checked ? 1 : 0; recompute(); render(); }
  else if (a === 'avar') { state.asideVar = b.value; drawAside(); persist(); }
  else if (a === 'year') { state.horizon = +b.value; render(); persist(); }
  else if (a === 'cshow') { const i = state.shown.indexOf(d.id); if (b.checked && i < 0) { if (state.shown.filter(x => x !== 'env').length >= 4) state.shown.splice(state.shown.findIndex(x => x !== 'env'), 1); state.shown.push(d.id); } else if (!b.checked && i >= 0) state.shown.splice(i, 1); persist(); coverCta(); }
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return; const d = b.dataset, a = d.act;
  if (a === 'selprog') { state.openProg = d.p; try { history.replaceState(null, '', '#' + d.p); } catch (err) { } render(); persist(); }
  else if (a === 'sectog') { const p = prog(d.p), s = p && sections(p)[+d.k]; if (!s) return; const anyOn = s.items.some(i => !p.measures[i].off); s.items.forEach(i => { if (anyOn) p.measures[i].off = true; else delete p.measures[i].off; }); recomputeProg(p.id); render(); }
  else if (a === 'resetprog') { const i = state.programmes.findIndex(p => p.id === d.p); if (i >= 0 && ORIGIN[d.p] && window.confirm('Rétablir la version d\'origine de ce programme ? Vos modifications et vos cases décochées seront perdues.')) { state.programmes[i] = ORIGIN[d.p](); Object.keys(openM).forEach(k => delete openM[k]); recompute(); render(); } }
});
document.addEventListener('input', e => {
  const b = e.target; if (!b.dataset || b.dataset.act !== 'pname') return;
  const t = $('.ptitle'), c = $('.chip[data-act="selprog"][aria-pressed="true"] span'); if (t) t.textContent = b.value || 'Programme'; if (c) c.textContent = b.value || 'Programme';
});
window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (PAGE === 'programmes') drawAside(); }, 150); });

if (PAGE === 'programmes') { const h0 = location.hash.slice(1); if (prog(h0)) state.openProg = h0; }
window.addEventListener('hashchange', () => { const h1 = location.hash.slice(1); if (PAGE === 'programmes' && prog(h1) && h1 !== state.openProg) { state.openProg = h1; render(); persist(); } });
if (PAGE !== 'accueil') recompute();
render();
})();
