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

console.log(echecs ? `  ${echecs} échec(s) sur ${total} vérifications` : `  ${total} vérifications réussies`);
process.exit(echecs ? 1 : 0);
