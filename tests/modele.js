// Test du modèle de calcul, sans navigateur : exécute js/app.js dans un faux DOM et compare les chiffres
// (gain par mois, rentabilité, plan de l'année) à ceux enregistrés dans tests/reference/modele/.
//
//   node tests/modele.js verifier   compare les 4 territoires x 3 pressions x 3 façons de cultiver, et les plans
//   node tests/modele.js maj        réécrit les références (à faire quand VOUS changez le modèle volontairement)
//   node tests/modele.js une <territoire> <stats|plan> [pression] [conduite]   affiche un seul résultat
//
// La date est figée (1er décembre 2026) : le plan de l'année part de la semaine en cours, il changerait sinon chaque semaine.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const RACINE = path.resolve(__dirname, '..'), REF = path.join(__dirname, 'reference', 'modele');
const TERRITOIRES = ['guyane', 'guadeloupe', 'martinique', 'reunion'], PRESSIONS = ['faible', 'moyenne', 'forte'], CONDUITES = ['sec', 'irrigue', 'abri'];
const cmd = process.argv[2];

function lister(){
  const l = [];
  for (const t of TERRITOIRES){
    for (const p of PRESSIONS) for (const c of CONDUITES) l.push({nom: `${t}-stats-${p}-${c}`, args: ['une', t, 'stats', p, c]});
    l.push({nom: `${t}-plan`, args: ['une', t, 'plan']});
  }
  return l;
}
function sortie(args){
  const r = cp.spawnSync(process.execPath, [__filename, ...args], {encoding: 'utf8', env: Object.assign({}, process.env, {TZ: 'America/Cayenne'}), maxBuffer: 1 << 26});
  if (r.status !== 0) throw new Error(`le modèle ne s'exécute pas (${args.join(' ')}) :\n${r.stderr || r.stdout}`);
  return r.stdout;
}
if (cmd === 'verifier' || cmd === 'maj'){
  let ecarts = 0; const liste = lister();
  if (cmd === 'maj') fs.mkdirSync(REF, {recursive: true});
  for (const {nom, args} of liste){
    const out = sortie(args), f = path.join(REF, nom + '.txt');
    if (cmd === 'maj'){ fs.writeFileSync(f, out); continue; }
    if (!fs.existsSync(f)){ console.log(`  ÉCHEC  ${nom} : pas de référence (lancez : node tests/modele.js maj)`); ecarts++; continue; }
    const att = fs.readFileSync(f, 'utf8');
    if (att === out) continue;
    ecarts++; console.log(`  ÉCHEC  ${nom} : les chiffres ont changé`);
    const a = att.split('\n'), b = out.split('\n'); let n = 0;
    for (let i = 0; i < Math.max(a.length, b.length) && n < 4; i++) if (a[i] !== b[i]){ console.log(`           attendu : ${a[i]}\n           obtenu  : ${b[i]}`); n++; }
  }
  if (cmd === 'maj') console.log(`  ${liste.length} références réécrites dans tests/reference/modele/`);
  else if (ecarts) console.log(`  ${ecarts} résultat(s) différent(s) sur ${liste.length}. Si le changement est voulu : node tests/modele.js maj`);
  else console.log(`  OK     ${liste.length} résultats du modèle identiques aux références (4 territoires, 9 conditions, 4 plans)`);
  process.exit(ecarts ? 1 : 0);
}
if (cmd !== 'une'){ console.error('usage : node tests/modele.js verifier | maj | une <territoire> <stats|plan> [pression] [conduite]'); process.exit(2); }

// ---- exécution d'un seul cas ----
const FIXE = Date.parse('2026-12-01T15:00:00Z'), VraieDate = Date;
global.Date = class extends VraieDate { constructor(...a){ if (a.length) super(...a); else super(FIXE); } static now(){ return FIXE; } };
global.setInterval = () => 0;   // la frise des étapes lance un minuteur : sans navigateur il garderait le processus ouvert
process.env.TERR = process.argv[3];
const mode = process.argv[4], pression = process.argv[5] || 'moyenne';
const file = path.join(RACINE, 'js', 'app.js');
let code = fs.readFileSync(file, 'utf8');
const terrFile = path.join(path.dirname(file), 'territoires', (process.env.TERR||'guyane') + '.js');
const terrCode = fs.existsSync(terrFile) ? fs.readFileSync(terrFile, 'utf8') : '';
const idx = code.lastIndexOf('})();');
code = code.slice(0, idx) + `
window.__T = {CULTURES, CROP, get GRID(){return GRID;}, state, computeAll, buildPlan, visible, DENS, update, PRESSION, weekDate, aggregate};
})();`;
function stub(){
  const f = function(){ return stub(); };
  const store = {};
  return new Proxy(f, {
    get(t,p){
      if (p === Symbol.toPrimitive) return () => '';
      if (p === 'length') return 0;
      if (p === 'dataset') return store.dataset || (store.dataset = {});
      if (p === 'style' || p === 'classList') return store[p] || (store[p] = stub());
      if (p === 'forEach') return () => {};
      if (p in store) return store[p];
      if (p === 'then') return undefined;
      if (p === 'querySelectorAll') return () => [];
      return stub();
    },
    set(t,p,v){ store[p] = v; return true; },
    apply(){ return stub(); }
  });
}
const doc = stub();
doc.querySelectorAll = () => [];
doc.getElementById = () => stub();
doc.createElement = () => stub();
const win = { addEventListener(){}, dispatchEvent(){ return true; }, CustomEvent: function(){},  matchMedia: () => ({matches:false, addEventListener(){}}), CMG: null, location: {hash:'', href:'http://x/', search: process.env.TERR ? '?t='+process.env.TERR+'&test=1' : ''} };
const ls = { _d:{}, getItem(k){ return this._d[k] ?? null; }, setItem(k,v){ this._d[k]=String(v); }, removeItem(k){ delete this._d[k]; } };
global.CustomEvent = function(){}; global.Event = function(){}; const fn = new Function('CustomEvent','Event','window','document','localStorage','navigator','fetch','location','matchMedia','requestAnimationFrame','setTimeout','clearTimeout','Intl', code);
try {
  if (terrCode) new Function('window', terrCode)(win);
  fn(function(){}, function(){}, win, doc, ls, {serviceWorker:null, userAgent:'node', language:'fr'}, () => Promise.resolve({ok:false, json:()=>null}), win.location, win.matchMedia, f=>f(), (f)=>0, ()=>{}, Intl);
} catch (e) { console.error('ERREUR au chargement :', e.stack.split('\n').slice(0,6).join('\n')); process.exit(1); }
const T = win.__T;
T.state.pression = pression; if (process.argv[6]) T.state.conduite = process.argv[6];
T.computeAll();
const f1 = v => (Math.round(v*100)/100).toString();
if (mode === 'stats'){
  console.log('pression', T.state.pression, 'surface', T.state.surface, 'conduite', T.state.conduite);
  console.log('id | rdt potentiel | rdt effectif moyen 52 sem | meilleur | gain/mois meilleure sem (1000 m²) | rentable x/10 (meilleure sem) | prix utilisé');
  const rows = T.CULTURES.map(c => { const arr = T.GRID[c.id]; const mean = arr.reduce((a,s)=>a+s.rdt,0)/arr.length; let bw = 0; arr.forEach((s,i)=>{ if (s.val > arr[bw].val) bw = i; }); const b = arr[bw];
    return {id:c.id, pot:c.rdt, mean, best:Math.max(...arr.map(s=>s.rdt)), pm:b.parMois*T.state.surface, marge:b.marge*T.state.surface, rent:b.rentables, prix:b.best.prix, anim:b.L.anim, occ:b.occ}; });
  rows.sort((a,b)=>b.pm-a.pm);
  rows.forEach(r => console.log([r.id, f1(r.pot), f1(r.mean), f1(r.best), Math.round(r.pm), r.rent, f1(r.prix), 'anim '+f1(r.anim), 'occ '+r.occ+' sem'].join(' | ')));
  const w0 = T.visible().map(c=>T.GRID[c.id][0]).sort((a,b)=>b.score-a.score).filter(s=>s.val>0);
  console.log('Semaine 0, légumes rentables :', w0.length, w0.slice(0,9).map(s=>s.c.id+' '+Math.round(s.parMois*T.state.surface)+'€/mois').join(', '));
}
if (mode === 'plan'){ T.buildPlan('max'); T.buildPlan('mix');
  const P = T.buildPlan('max');
  P.beds.forEach(b => console.log('planche', b.bed+1, b.steps.map(x=>x.c.id+'('+x.p+'-'+x.h1+')').join(' > ')));
  const all = P.beds.flatMap(b=>b.steps.map(x=>x.c.id)); const cnt = {}; all.forEach(i=>cnt[i]=(cnt[i]||0)+1);
  console.log('total gain 12 mois', Math.round(P.tot), '| légumes distincts', Object.keys(cnt).length, '| répétitions', JSON.stringify(Object.fromEntries(Object.entries(cnt).filter(([k,v])=>v>1))));
}
