// Vérifications du code sans navigateur (quelques secondes) :
//   - tous les fichiers JavaScript se lisent sans erreur de syntaxe
//   - aucun identifiant (id="...") en double dans une page (un doublon casse silencieusement un formulaire)
//   - les fichiers de données (data/**/*.json) et le manifeste sont du JSON valide
//   - tout ce que charge index.html est dans la liste du mode hors connexion (sw.js), et ces fichiers existent
//   - les liens et images locaux des pages existent
//   node tests/statique.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const RACINE = path.resolve(__dirname, '..');
let echecs = 0, total = 0;
const ok = (cond, msg) => { total++; if (!cond) echecs++; console.log((cond ? '  OK     ' : '  ÉCHEC  ') + msg); return cond; };
const lire = f => fs.readFileSync(path.join(RACINE, f), 'utf8');
const existe = f => fs.existsSync(path.join(RACINE, f));
function parcourir(dossier, filtre, out = []){
  for (const e of fs.readdirSync(path.join(RACINE, dossier), {withFileTypes: true})){
    const rel = path.posix.join(dossier, e.name);
    if (e.isDirectory()){ if (!['node_modules', '.git', 'tests', 'stores', 'supabase'].includes(e.name)) parcourir(rel, filtre, out); }
    else if (filtre(rel)) out.push(rel);
  }
  return out;
}

// 1. syntaxe JavaScript
const scripts = ['sw.js', ...parcourir('js', f => f.endsWith('.js'))];
const mauvais = [];
for (const f of scripts){ try { new vm.Script(lire(f), {filename: f}); } catch (e) { mauvais.push(f + ' : ' + e.message); } }
ok(!mauvais.length, `syntaxe correcte dans ${scripts.length} fichiers JavaScript` + (mauvais.length ? ' : ' + mauvais.join(' | ') : ''));

// 2. identifiants uniques
const pages = fs.readdirSync(RACINE).filter(f => f.endsWith('.html'));
for (const p of pages){
  const html = lire(p).replace(/<script[\s\S]*?<\/script>/gi, ''), vus = {}, doubles = [];
  for (const m of html.matchAll(/\sid="([^"]+)"/g)){ if (vus[m[1]]) doubles.push(m[1]); vus[m[1]] = 1; }
  ok(!doubles.length, `${p} : identifiants uniques (${Object.keys(vus).length})` + (doubles.length ? ', en double : ' + [...new Set(doubles)].join(', ') : ''));
}

// 3. JSON
const jsons = [...parcourir('data', f => f.endsWith('.json')), 'manifest.webmanifest'];
const casses = [];
for (const f of jsons){ try { const j = JSON.parse(lire(f)); if (j === null || (typeof j === 'object' && !Object.keys(j).length)) casses.push(f + ' (vide)'); } catch (e) { casses.push(f + ' : ' + e.message); } }
ok(!casses.length, `${jsons.length} fichiers JSON valides et non vides (données et manifeste)` + (casses.length ? ' : ' + casses.join(' | ') : ''));

// 4. mode hors connexion
const sw = lire('sw.js');
ok(/const VERSION = 'smartgarden-v\d+'/.test(sw), 'sw.js : numéro de version présent (' + (sw.match(/VERSION = '([^']+)'/) || [])[1] + ')');
const coquille = (sw.match(/const COQUILLE = \[([\s\S]*?)\]/) || [, ''])[1].match(/'([^']+)'/g).map(s => s.slice(1, -1));
const manque = coquille.filter(f => f !== './' && !existe(f));
ok(!manque.length, `sw.js : les ${coquille.length} fichiers du mode hors connexion existent` + (manque.length ? ', introuvables : ' + manque.join(', ') : ''));
const index = lire('index.html');
const charges = [...index.matchAll(/<(?:script|link)[^>]+(?:src|href)="([^"#?]+)"/g)].map(m => m[1]).filter(u => !/^(https?:)?\/\//.test(u) && !/\.(webmanifest)$/.test(u));
const absents = charges.filter(u => !coquille.includes(u.replace(/^\.\//, '')));
ok(!absents.length, `index.html : les ${charges.length} scripts et feuilles de style locaux sont dans le mode hors connexion` + (absents.length ? ', absents de sw.js : ' + absents.join(', ') : ''));

// 5. liens et images locaux
const liens = [];
for (const p of pages) for (const m of lire(p).matchAll(/\s(?:href|src)="([^"]+)"/g)){
  const u = m[1].split('#')[0].split('?')[0];
  if (!u || /^(https?:|mailto:|tel:|data:|\/\/)/.test(u)) continue;
  if (!existe(u)) liens.push(`${p} → ${u}`);
}
ok(!liens.length, 'liens et images locaux des pages : tous présents' + (liens.length ? ', introuvables : ' + liens.join(' | ') : ''));

// 6. territoires : un fichier de calcul et un dossier de données chacun (hors Guyane, à la racine de data/)
const terr = fs.readdirSync(path.join(RACINE, 'js', 'territoires')).map(f => f.replace(/\.js$/, ''));
ok(['guyane', 'guadeloupe', 'martinique', 'reunion'].every(t => terr.includes(t)), 'les 4 territoires ont leur fichier : ' + terr.join(', '));
const sansDonnees = terr.filter(t => t !== 'guyane').filter(t => !existe(`data/${t}/mercuriales.json`));
ok(!sansDonnees.length, 'les territoires hors Guyane ont leurs prix (data/<territoire>/mercuriales.json)' + (sansDonnees.length ? ', manque : ' + sansDonnees.join(', ') : ''));

// 7. sécurité : politique du navigateur, script verrouillé, aucun secret dans les fichiers
const cspDe = html => (html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/) || [, ''])[1];
const csp = cspDe(index);
ok(csp !== '', 'index.html : politique de sécurité du navigateur (CSP) présente');
ok(pages.every(p => cspDe(lire(p)) === csp), `les ${pages.length} pages ont la même politique de sécurité`);
const dir = n => (csp.split(';').map(x => x.trim()).find(x => x.startsWith(n + ' ')) || '');
ok(!/unsafe-eval|unsafe-inline/.test(dir('script-src')) && /'self'/.test(dir('script-src')), 'CSP : scripts de ce site seulement, ni eval ni script en ligne');
ok(/object-src 'none'/.test(csp) && /base-uri 'self'/.test(csp) && /form-action 'self'/.test(csp), "CSP : pas d'objets externes, base et formulaires limités à ce site");
ok(!/\*(?!\.supabase\.co)/.test(csp.replace(/https:\/\/\*\.supabase\.co/g, '')) && !/ https?:( |;|$)/.test(csp), 'CSP : aucune source « tout le monde » (*, https:)');
const entetes = existe('_headers') ? lire('_headers') : '';
const cspEntete = (entetes.match(/Content-Security-Policy: (.+)/) || [, ''])[1].replace("; frame-ancestors 'none'; upgrade-insecure-requests", '');
ok(cspEntete === csp, '_headers : même politique que les pages, plus frame-ancestors et upgrade-insecure-requests');
ok(/X-Content-Type-Options: nosniff/.test(entetes) && /Strict-Transport-Security/.test(entetes) && /frame-ancestors 'none'/.test(entetes), '_headers : nosniff, HTTPS imposé, aucun cadre autorisé');
const horsScript = [];
for (const p of pages){
  const h = lire(p);
  if (/<script(?![^>]*\ssrc=)[^>]*>/i.test(h)) horsScript.push(p + ' : script en ligne');
  if (/\son[a-z]+\s*=\s*["']/i.test(h)) horsScript.push(p + ' : attribut on…=');
  if (/href\s*=\s*["']\s*javascript:/i.test(h)) horsScript.push(p + ' : lien javascript:');
}
for (const f of scripts.filter(f => f.startsWith('js/'))){
  const j = lire(f);
  if (/\son(click|error|load|mouse\w+|key\w+|change|input|submit)\s*=\s*\\?["']/i.test(j) || /javascript:/i.test(j) || /\beval\s*\(|new Function\s*\(/.test(j)) horsScript.push(f + ' : code en ligne ou eval');
}
ok(!horsScript.length, 'aucun script en ligne, attribut on…=, lien javascript:, eval' + (horsScript.length ? ' : ' + horsScript.join(' | ') : ''));
const sup = (index.match(/<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/@supabase\/supabase-js@([^"\/]+)\/[^"]+"([^>]*)>/) || []);
ok(/^\d+\.\d+\.\d+$/.test(sup[1] || '') && /integrity="sha256-[A-Za-z0-9+\/]{43}="/.test(sup[2] || '') && /crossorigin="anonymous"/.test(sup[2] || ''), 'script Supabase : version exacte (' + sup[1] + '), empreinte SRI et crossorigin');
const tousFichiers = parcourir('.', f => /\.(js|html|json|md|ts|sql|yml|webmanifest|py)$/.test(f) && !f.startsWith('dist/'));
const fuites = [];
const motifs = [[/sk_(live|test)_[A-Za-z0-9]{10,}/, 'clé secrète Stripe'], [/whsec_[A-Za-z0-9]{10,}/, 'secret de webhook'], [/rk_(live|test)_[A-Za-z0-9]{10,}/, 'clé Stripe restreinte'], [/eyJ[A-Za-z0-9_-]{15,}\.eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{10,}/, 'jeton JWT (clé Supabase ?)']];
for (const f of [...tousFichiers, 'supabase/ferme.sql', 'supabase/pro.sql', 'supabase/schema.sql', ...parcourir('supabase', f => f.endsWith('.ts') || f.endsWith('.sql') || f.endsWith('.md'))]){
  if (!existe(f) || f.startsWith('tests/')) continue;
  const t = lire(f);
  for (const [re, nom] of motifs) if (re.test(t)) fuites.push(f + ' : ' + nom);
}
ok(!fuites.length, 'aucun secret (clé Stripe, secret de webhook, jeton) dans les fichiers du dépôt' + (fuites.length ? ' : ' + [...new Set(fuites)].join(' | ') : ''));
ok(!/service_role/.test(['js/app.js', 'js/cloud.js', 'js/pro.js', 'js/ferme.js'].map(lire).join('')), 'la clé service_role n\'apparaît dans aucun fichier de l\'appli');
ok(existe('LICENSE') && existe('SECURITY.md') && existe('MONETISATION.md'), 'LICENSE, SECURITY.md et MONETISATION.md présents');

console.log(echecs ? `  ${echecs} échec(s) sur ${total} vérifications` : `  ${total} vérifications réussies`);
process.exit(echecs ? 1 : 0);
