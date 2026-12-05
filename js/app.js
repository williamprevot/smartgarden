/* SmartGarden : calculs et affichage. Généré depuis la page maître (artifact).
   Les données climatiques, carburant, El Niño et mercuriales embarquées ici servent de secours ;
   l'appli charge ensuite les fichiers de data/ puis la base Supabase si elle est configurée. */
(function(){
'use strict';

/* ---------- Territoire actif (données propres à chaque territoire dans js/territoires/) ---------- */
// Un territoire dont les données ne sont pas terminées (pret:false) n'est ouvert qu'avec ?t=<nom>&test=1 : les agriculteurs ne le voient jamais par erreur
const TERR_ID = (() => { try { const u = new URLSearchParams(location.search), q = u.get('t'); if (q && window.TERRITOIRES && window.TERRITOIRES[q] && (window.TERRITOIRES[q].pret || u.get('test')==='1')) return q; } catch(e){} return 'guyane'; })();
const TERR = window.TERRITOIRES[TERR_ID];

/* ---------- Climat : archive des relevés mensuels (Météo-France via Infoclimat), fenêtre glissante de 120 mois ---------- */
let CLIMAT = TERR.climat;
let ENSO = TERR.enso;
const NY = 11, NM = 132;
const NORM = TERR.norm;
let CARBU = TERR.carbu;

/* ---------- Réseau routier (km par la route, grands axes) ---------- */
const NODES = TERR.noeuds;
const EDGES = TERR.routes;
const MARKET_NODE = TERR.noeudMarche;
const NODE = Object.fromEntries(NODES.map(n=>[n.id,n]));
const ADJ = {}; EDGES.forEach(([a,b,km])=>{ (ADJ[a]=ADJ[a]||[]).push([b,km]); (ADJ[b]=ADJ[b]||[]).push([a,km]); });
const DIST = {};
for (const n of NODES) if (ADJ[n.id]){ const d = {[n.id]:0}, done = new Set(); for(;;){ let u = null; for (const k in d) if (!done.has(k) && (u===null || d[k]<d[u])) u = k; if (u===null) break; done.add(u); for (const [v,km] of ADJ[u]) if (d[v]==null || d[u]+km < d[v]) d[v] = d[u]+km; } DIST[n.id] = d; }

const STN = TERR.stations;
const MOIS = ['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
const MOIS3 = ['jan','fév','mar','avr','mai','jun','jul','aoû','sep','oct','nov','déc']; // sur téléphone, 12 mois tiennent dans la largeur

const ZONES = TERR.zones;

const MARCHES = TERR.marches;
const CATS = {feuille:{nom:'Légumes-feuilles', court:'feuilles'}, fruit:{nom:'Légumes-fruits', court:'fruits'}, courge:{nom:'Courges, haricots, maïs', court:'courges, maïs'}, racine:{nom:'Racines et tubercules', court:'racines'}, verger:{nom:'Fruits et cultures pérennes', court:'fruits'}};

/* cycle = jours de la plantation à la 1re récolte en bonnes conditions ; recS = semaines de récolte ; rdt kg/m² ; prix €/kg moyen annuel à Cayenne ;
   cout €/m² (intrants + main-d'œuvre) ; anim = part de la récolte perdue (animaux, ravageurs) en pression moyenne ; pluieMax mm/mois toléré ; besoin mm/mois ;
   sP/sS/sH sensibilité pluie/sécheresse/humidité ; tmin-tmax plage idéale ; tcrit T° max critique ; amp amplitude saisonnière des prix */
const CULTURES = [
  {id:'laitue',nom:'Laitue',cat:'feuille',lune:'haut',cycle:45,recS:2,rdt:2.0,prix:6.5,cout:3.0,anim:0.2,nuis:'limaces, chenilles, fourmis-manioc, biches',pluieMax:200,besoin:120,sP:.8,sS:.9,sH:.6,tmin:20,tmax:27,tcrit:31,amp:1.2,paques:false,abri:true},
  {id:'chou_chinois',nom:'Chou chinois',cat:'feuille',lune:'haut',cycle:40,recS:2,rdt:3.0,prix:4.5,cout:2.2,anim:0.2,nuis:'chenilles, altises, fourmis-manioc, biches',pluieMax:220,besoin:120,sP:.6,sS:.8,sH:.5,tmin:20,tmax:28,tcrit:32,amp:1.0,paques:false,abri:true},
  {id:'packchoi',nom:'Pak-choï',cat:'feuille',lune:'haut',cycle:35,recS:2,rdt:2.5,prix:4.2,cout:.9,anim:0.2,nuis:'chenilles, altises, fourmis-manioc, biches',pluieMax:220,besoin:120,sP:.6,sS:.8,sH:.5,tmin:20,tmax:28,tcrit:32,amp:1.0,paques:false,abri:true},
  {id:'chou',nom:'Chou pommé',cat:'feuille',lune:'haut',cycle:90,recS:3,rdt:3.5,prix:3.5,cout:2.5,anim:0.2,nuis:'teigne et chenilles du chou, pucerons, biches',pluieMax:220,besoin:120,sP:.7,sS:.7,sH:.6,tmin:18,tmax:27,tcrit:32,amp:1.0,paques:true,abri:true},
  {id:'bredes',nom:'Bredes (épinard pays)',cat:'feuille',lune:'haut',cycle:30,recS:4,rdt:2.5,prix:5.0,cout:1.8,anim:.08,nuis:'chenilles, criquets',pluieMax:350,besoin:120,sP:.4,sS:.7,sH:.3,tmin:22,tmax:32,tcrit:35,amp:.7,paques:true,abri:false},
  {id:'cive',nom:'Cive',cat:'feuille',lune:'haut',cycle:75,recS:6,rdt:2.0,prix:9.0,cout:2.5,anim:.05,nuis:'thrips, fourmis-manioc',pluieMax:280,besoin:110,sP:.5,sS:.6,sH:.4,tmin:20,tmax:30,tcrit:34,amp:1.0,paques:false,abri:true},
  {id:'persil',nom:'Persil',cat:'feuille',lune:'haut',cycle:70,recS:8,rdt:1.5,prix:12.0,cout:2.5,anim:0.2,nuis:'chenilles, fourmis-manioc',pluieMax:250,besoin:110,sP:.6,sS:.7,sH:.5,tmin:18,tmax:28,tcrit:32,amp:1.0,paques:false,abri:true},
  {id:'tomate',nom:'Tomate',cat:'fruit',lune:'haut',cycle:85,recS:5,rdt:5.0,prix:5.5,cout:6.0,anim:0.3,nuis:'oiseaux, rats, agoutis, mouches des fruits, noctuelles',pluieMax:180,besoin:130,sP:1.0,sS:.8,sH:.9,tmin:20,tmax:27,tcrit:32,amp:1.35,paques:false,abri:true},
  {id:'concombre',nom:'Concombre salade',cat:'fruit',lune:'haut',cycle:50,recS:4,rdt:4.0,prix:3.2,cout:3.0,anim:0.3,nuis:'chrysomèles, rats, agoutis, mouches des cucurbitacées, pucerons',pluieMax:250,besoin:130,sP:.7,sS:.8,sH:.7,tmin:22,tmax:30,tcrit:34,amp:1.1,paques:true,abri:true},
  {id:'concombre_long',nom:'Concombre long',cat:'fruit',lune:'haut',cycle:55,recS:4,rdt:4.0,prix:2.5,cout:1.3,anim:0.3,nuis:'chrysomèles, mouches des cucurbitacées, rats, agoutis, pucerons',pluieMax:250,besoin:130,sP:.7,sS:.8,sH:.7,tmin:22,tmax:30,tcrit:34,amp:1.1,paques:true,abri:true},
  {id:'concombre_piquant',nom:'Concombre piquant',cat:'fruit',lune:'haut',cycle:60,recS:6,rdt:2.5,prix:4.5,cout:.8,anim:0.3,nuis:'chrysomèles, mouches des cucurbitacées, rats, agoutis',pluieMax:300,besoin:120,sP:.5,sS:.6,sH:.5,tmin:22,tmax:32,tcrit:35,amp:1.0,paques:true,abri:false},
  {id:'concombre_torchon',nom:'Concombre torchon (papangaye)',cat:'fruit',lune:'haut',cycle:70,recS:8,rdt:3.0,prix:3.0,cout:.8,anim:0.3,nuis:'chrysomèles, mouches des cucurbitacées, rats, agoutis',pluieMax:300,besoin:120,sP:.5,sS:.6,sH:.5,tmin:22,tmax:32,tcrit:35,amp:.9,paques:true,abri:false},
  {id:'sorossi',nom:'Sorossi (margose)',cat:'fruit',lune:'haut',cycle:60,recS:10,rdt:2.0,prix:4.5,cout:.8,anim:0.3,nuis:'mouches des cucurbitacées, chrysomèles, rats, agoutis',pluieMax:300,besoin:120,sP:.5,sS:.6,sH:.5,tmin:22,tmax:32,tcrit:35,amp:.8,paques:true,abri:false},
  {id:'poivron',nom:'Poivron',cat:'fruit',lune:'haut',cycle:120,recS:8,rdt:2.5,prix:6.5,cout:4.5,anim:0.3,nuis:'oiseaux, rats, mouches des fruits, acariens',pluieMax:200,besoin:130,sP:.8,sS:.7,sH:.7,tmin:21,tmax:29,tcrit:33,amp:1.2,paques:false,abri:true},
  {id:'aubergine',nom:'Aubergine',cat:'fruit',lune:'haut',cycle:100,recS:10,rdt:5.6,prix:4.0,cout:3.5,anim:0.3,nuis:'chenilles foreuses, acariens',pluieMax:300,besoin:130,sP:.5,sS:.6,sH:.5,tmin:22,tmax:32,tcrit:35,amp:.9,paques:true,abri:true},
  {id:'gombo',nom:'Gombo',cat:'fruit',lune:'haut',cycle:55,recS:10,rdt:1.8,prix:7.0,cout:2.5,anim:.08,nuis:'pucerons, punaises',pluieMax:350,besoin:120,sP:.3,sS:.5,sH:.3,tmin:24,tmax:33,tcrit:36,amp:.8,paques:false,abri:false},
  {id:'oseille',nom:'Oseille de Guinée',cat:'fruit',lune:'haut',cycle:120,recS:6,rdt:.8,prix:5.0,cout:.4,anim:.06,nuis:'cochenilles, chenilles',pluieMax:300,besoin:110,sP:.5,sS:.4,sH:.5,tmin:22,tmax:33,tcrit:36,amp:1.3,paques:false,abri:false},
  {id:'piment',nom:'Piment fort',cat:'fruit',lune:'haut',cycle:110,recS:16,rdt:1.2,prix:12.0,cout:3.5,anim:0.17,nuis:'oiseaux, mouches des fruits',pluieMax:250,besoin:120,sP:.6,sS:.6,sH:.6,tmin:22,tmax:30,tcrit:34,amp:.9,paques:false,abri:true},
  {id:'piment_veg',nom:'Piment végétarien',cat:'fruit',lune:'haut',cycle:100,recS:16,rdt:1.5,prix:10.0,cout:1.3,anim:0.17,nuis:'oiseaux, mouches des fruits, thrips',pluieMax:250,besoin:120,sP:.6,sS:.6,sH:.6,tmin:22,tmax:30,tcrit:34,amp:.9,paques:false,abri:true},
  {id:'giraumon',nom:'Giraumon',cat:'courge',lune:'haut',cycle:100,recS:3,rdt:1.7,prix:2.8,cout:1.2,anim:0.25,nuis:'rats, agoutis, cochons-bois, biches, chrysomèles, mouches des cucurbitacées',pluieMax:280,besoin:110,sP:.6,sS:.5,sH:.6,tmin:22,tmax:30,tcrit:34,amp:.5,paques:false,abri:false},
  {id:'courgette',nom:'Courgette',cat:'courge',lune:'haut',cycle:50,recS:5,rdt:3.5,prix:5.0,cout:1.1,anim:0.3,nuis:'mouches des cucurbitacées, chrysomèles, rats, agoutis, oïdium',pluieMax:200,besoin:120,sP:.8,sS:.7,sH:.8,tmin:20,tmax:30,tcrit:34,amp:1.1,paques:true,abri:true},
  {id:'christophine',nom:'Christophine',cat:'courge',lune:'haut',cycle:110,recS:26,rdt:4.0,prix:4.0,cout:1.0,anim:.08,nuis:'pucerons, mouches des fruits, rongeurs',pluieMax:300,besoin:120,sP:.5,sS:.7,sH:.6,tmin:18,tmax:28,tcrit:32,amp:.8,paques:true,abri:false},
  {id:'pasteque',nom:'Pastèque',cat:'courge',lune:'haut',cycle:80,recS:3,rdt:3.5,prix:2.0,cout:1.4,anim:0.2,nuis:'rats, agoutis, cochons-bois, pakiras, mouches des cucurbitacées',pluieMax:180,besoin:120,sP:.9,sS:.5,sH:.7,tmin:22,tmax:32,tcrit:36,amp:1.0,paques:false,abri:false},
  {id:'melon',nom:'Melon',cat:'courge',lune:'haut',cycle:75,recS:3,rdt:2.0,prix:4.0,cout:2.0,anim:0.35,nuis:'rats, agoutis, cochons-bois, mouches des cucurbitacées',pluieMax:160,besoin:120,sP:1.0,sS:.5,sH:.9,tmin:22,tmax:32,tcrit:36,amp:1.1,paques:false,abri:true},
  {id:'haricot',nom:'Haricot kilomètre (chinois)',cat:'courge',lune:'haut',cycle:60,recS:6,rdt:2.0,prix:6.0,cout:2.5,anim:.10,nuis:'pucerons, chenilles, oiseaux, biches',pluieMax:300,besoin:120,sP:.4,sS:.6,sH:.4,tmin:22,tmax:32,tcrit:35,amp:.9,paques:true,abri:false},
  {id:'haricot_vert',nom:'Haricot vert',cat:'courge',lune:'haut',cycle:55,recS:3,rdt:1.2,prix:6.0,cout:.8,anim:.10,nuis:'pucerons, chrysomèles, mouches blanches, biches',pluieMax:220,besoin:110,sP:.7,sS:.6,sH:.7,tmin:18,tmax:28,tcrit:32,amp:1.0,paques:true,abri:true},
  {id:'mais',nom:'Maïs doux',cat:'courge',lune:'haut',cycle:80,recS:2,rdt:1.2,prix:3.0,cout:1.0,anim:.25,nuis:'oiseaux, rats, agoutis, cochons-bois',pluieMax:350,besoin:120,sP:.3,sS:.6,sH:.3,tmin:22,tmax:32,tcrit:36,amp:.6,paques:false,abri:false},
  {id:'patate',nom:'Patate douce',cat:'racine',lune:'bas',cycle:120,recS:4,rdt:0.75,prix:3.2,cout:1.0,anim:0.2,nuis:'charançon de la patate, rats, agoutis, pakiras, cochons-bois, biches',pluieMax:350,besoin:100,sP:.4,sS:.4,sH:.1,tmin:22,tmax:32,tcrit:36,amp:.4,paques:false,abri:false},
  {id:'navet',nom:'Navet',cat:'racine',lune:'bas',cycle:50,recS:2,rdt:2.5,prix:2.5,cout:.7,anim:.10,nuis:'chenilles, altises, pucerons',pluieMax:220,besoin:110,sP:.7,sS:.7,sH:.5,tmin:18,tmax:28,tcrit:32,amp:.9,paques:false,abri:true},
  {id:'radis',nom:'Radis',cat:'racine',lune:'bas',cycle:30,recS:1,rdt:2.5,prix:3.5,cout:.6,anim:.08,nuis:'altises, chenilles',pluieMax:200,besoin:110,sP:.7,sS:.8,sH:.4,tmin:18,tmax:28,tcrit:32,amp:.8,paques:false,abri:true},
  {id:'dachine',nom:'Dachine',cat:'racine',lune:'bas',cycle:240,recS:6,rdt:0.55,prix:3.8,cout:1.5,anim:0.15,nuis:'agoutis, pakiras, cochons-bois',pluieMax:800,besoin:170,sP:0,sS:.8,sH:.1,tmin:22,tmax:32,tcrit:36,amp:.4,paques:false,abri:false},
  {id:'tayove',nom:'Tayove (chou caraïbe)',cat:'racine',lune:'bas',cycle:300,recS:6,rdt:2.0,prix:4.0,cout:.7,anim:.10,nuis:'agoutis, pakiras, cochenilles',pluieMax:600,besoin:150,sP:.1,sS:.7,sH:.1,tmin:22,tmax:32,tcrit:36,amp:.4,paques:false,abri:false},
  {id:'igname',nom:'Igname blanche',cat:'racine',lune:'bas',cycle:270,recS:6,rdt:2.5,prix:4.0,cout:2.0,anim:.12,nuis:'agoutis, cochons-bois, cochenilles',pluieMax:450,besoin:110,sP:.3,sS:.4,sH:.2,tmin:22,tmax:32,tcrit:36,amp:.5,paques:false,abri:false},
  {id:'igname_jaune',nom:'Igname jaune',cat:'racine',lune:'bas',cycle:300,recS:6,rdt:2.0,prix:7.5,cout:1.0,anim:.12,nuis:'agoutis, cochons-bois, cochenilles',pluieMax:450,besoin:110,sP:.3,sS:.4,sH:.2,tmin:22,tmax:32,tcrit:36,amp:.5,paques:false,abri:false},
  {id:'igname_violet',nom:'Igname violette',cat:'racine',lune:'bas',cycle:270,recS:6,rdt:2.5,prix:5.0,cout:1.0,anim:.12,nuis:'agoutis, cochons-bois, cochenilles',pluieMax:450,besoin:110,sP:.3,sS:.4,sH:.2,tmin:22,tmax:32,tcrit:36,amp:.5,paques:false,abri:false},
  {id:'manioc',nom:'Manioc',cat:'racine',lune:'bas',cycle:300,recS:8,rdt:1.65,prix:1.8,cout:.8,anim:0.3,nuis:'agoutis, pakiras, cochons-bois, fourmis-manioc',pluieMax:450,besoin:90,sP:.3,sS:.2,sH:.1,tmin:22,tmax:33,tcrit:37,amp:.3,paques:false,abri:false},
  {id:'gingembre',nom:'Gingembre',cat:'racine',lune:'bas',cycle:270,recS:6,rdt:1.5,prix:7.0,cout:3.0,anim:.05,nuis:'rongeurs, nématodes',pluieMax:400,besoin:120,sP:.4,sS:.6,sH:.3,tmin:22,tmax:30,tcrit:34,amp:.5,paques:false,abri:false}
];
/* Intrants hors main-d'œuvre (cout, €/m², prix 2026), dont semences ou plants (pl), heures de travail pour 100 m² et par culture hors vente (h), famille botanique (fam) */
const EXTRA = {laitue:{fam:'asteracees',cout:1.2,pl:.6,h:20}, chou_chinois:{fam:'brassicacees',cout:.9,pl:.4,h:14}, chou:{fam:'brassicacees',cout:1.0,pl:.5,h:27}, bredes:{fam:'amaranthacees',cout:.6,pl:.2,h:14},
  cive:{fam:'alliacees',cout:1.0,pl:.5,h:23}, persil:{fam:'apiacees',cout:.9,pl:.3,h:55}, tomate:{fam:'solanacees',cout:2.5,pl:1.2,h:45}, concombre:{fam:'cucurbitacees',cout:1.3,pl:.5,h:25},
  poivron:{fam:'solanacees',cout:1.8,pl:.9,h:35}, aubergine:{fam:'solanacees',cout:1.5,pl:.7,h:42}, gombo:{fam:'malvacees',cout:.8,pl:.2,h:30}, piment:{fam:'solanacees',cout:1.3,pl:.6,h:47},
  giraumon:{fam:'cucurbitacees',cout:.5,pl:.1,h:8}, pasteque:{fam:'cucurbitacees',cout:.7,pl:.2,h:10}, melon:{fam:'cucurbitacees',cout:1.0,pl:.4,h:22}, haricot:{fam:'fabacees',cout:.9,pl:.3,h:28},
  mais:{fam:'poacees',cout:.4,pl:.15,h:6}, patate:{fam:'convolvulacees',cout:.5,pl:.2,h:10}, dachine:{fam:'aracees',cout:.7,pl:.4,h:12}, igname:{fam:'dioscoreacees',cout:1.0,pl:.6,h:15},
  manioc:{fam:'euphorbiacees',cout:.3,pl:.1,h:9}, gingembre:{fam:'zingiberacees',cout:1.8,pl:1.2,h:20},
  packchoi:{fam:'brassicacees',cout:.9,pl:.4,h:14}, concombre_long:{fam:'cucurbitacees',cout:1.3,pl:.5,h:25}, concombre_piquant:{fam:'cucurbitacees',cout:.8,pl:.2,h:22},
  concombre_torchon:{fam:'cucurbitacees',cout:.8,pl:.2,h:24}, sorossi:{fam:'cucurbitacees',cout:.8,pl:.2,h:26}, oseille:{fam:'malvacees',cout:.4,pl:.1,h:25},
  piment_veg:{fam:'solanacees',cout:1.3,pl:.6,h:47}, courgette:{fam:'cucurbitacees',cout:1.1,pl:.4,h:26}, christophine:{fam:'cucurbitacees',cout:1.0,pl:.3,h:30},
  haricot_vert:{fam:'fabacees',cout:.8,pl:.4,h:35}, navet:{fam:'brassicacees',cout:.7,pl:.2,h:14}, radis:{fam:'brassicacees',cout:.6,pl:.2,h:16},
  tayove:{fam:'aracees',cout:.7,pl:.4,h:12}, igname_jaune:{fam:'dioscoreacees',cout:1.0,pl:.6,h:15}, igname_violet:{fam:'dioscoreacees',cout:1.0,pl:.6,h:15}};
CULTURES.forEach(c=>Object.assign(c, EXTRA[c.id]));
/* Lumière : heures de soleil par mois au-dessous desquelles le rendement baisse (sol) et force de la baisse (sL).
   Légumes-fruits et courges : plein soleil ; légumes-feuilles : se contentent de moins ; dachine et gingembre supportent l'ombre. */
const SOLEIL = {laitue:[110,.15], chou_chinois:[120,.2], chou:[130,.25], bredes:[120,.2], cive:[130,.25], persil:[110,.15],
  tomate:[180,.5], concombre:[160,.4], poivron:[170,.45], aubergine:[160,.4], gombo:[150,.3], piment:[160,.4],
  giraumon:[160,.4], pasteque:[190,.55], melon:[190,.6], haricot:[150,.35], mais:[180,.45],
  patate:[150,.35], dachine:[100,.1], igname:[130,.25], manioc:[150,.3], gingembre:[90,.1],
  packchoi:[120,.2], concombre_long:[160,.4], concombre_piquant:[150,.35], concombre_torchon:[160,.4], sorossi:[150,.35], oseille:[160,.35], piment_veg:[160,.4],
  courgette:[170,.45], christophine:[140,.3], haricot_vert:[150,.35], navet:[120,.2], radis:[110,.15], tayove:[110,.15], igname_jaune:[130,.25], igname_violet:[130,.25]};
CULTURES.forEach(c=>{ const v = SOLEIL[c.id] || [150,.3]; c.sol = v[0]; c.sL = v[1]; });
/* Densité de plantation : écartement entre rangs (r) et sur le rang (p) en cm, plants par m² (n), unité, source.
   F = fiches « Protection intégrée » FREDON / BSV Guyane ; G = référentiel technico-économique CGER Guyane ; P = fiche DAG Polynésie ; R = repère agronomique courant */
const DENS = {laitue:{r:25,p:25,n:16,u:'plants',src:'G'}, chou_chinois:{r:30,p:30,n:11,u:'plants',src:'R'}, chou:{r:65,p:50,n:3,u:'plants',src:'F'},
  bredes:{r:25,p:10,n:40,u:'plants',src:'R'}, cive:{r:20,p:20,n:25,u:'touffes',src:'R'}, persil:{r:25,p:15,n:27,u:'plants',src:'R'},
  tomate:{r:100,p:45,n:2.2,u:'plants tuteurés',src:'F'}, concombre:{r:150,p:40,n:1.7,u:'plants palissés',src:'F'}, poivron:{r:100,p:40,n:2.5,u:'plants',src:'G'},
  aubergine:{r:120,p:60,n:1.4,u:'plants',src:'F'}, gombo:{r:100,p:40,n:2.5,u:'plants',src:'R'}, piment:{r:100,p:50,n:2,u:'plants',src:'F'},
  giraumon:{r:200,p:150,n:.33,u:'plants',src:'R'}, pasteque:{r:150,p:100,n:.67,u:'plants',src:'P'}, melon:{r:140,p:100,n:.7,u:'plants',src:'P'},
  haricot:{r:100,p:30,n:6.7,u:'plants ramés (2 par trou)',src:'R'}, mais:{r:80,p:25,n:5,u:'plants',src:'R'},
  patate:{r:100,p:30,n:3.3,u:'boutures',src:'R'}, dachine:{r:100,p:60,n:1.7,u:'plants',src:'R'}, igname:{r:100,p:80,n:1.25,u:'semenceaux',src:'R'},
  manioc:{r:100,p:100,n:1,u:'boutures',src:'R'}, gingembre:{r:40,p:25,n:10,u:'morceaux de rhizome',src:'R'},
  packchoi:{r:30,p:25,n:13,u:'plants',src:'R'}, concombre_long:{r:150,p:40,n:1.7,u:'plants palissés',src:'R'}, concombre_piquant:{r:150,p:50,n:1.3,u:'plants',src:'R'},
  concombre_torchon:{r:200,p:60,n:.8,u:'pieds sur treille',src:'R'}, sorossi:{r:150,p:60,n:1.1,u:'pieds palissés',src:'R'}, oseille:{r:100,p:60,n:1.7,u:'plants',src:'R'},
  piment_veg:{r:100,p:50,n:2,u:'plants',src:'R'}, courgette:{r:100,p:80,n:1.25,u:'plants',src:'R'}, christophine:{r:300,p:200,n:.17,u:'pieds sur treille',src:'R'},
  haricot_vert:{r:50,p:10,n:20,u:'graines',src:'R'}, navet:{r:30,p:10,n:33,u:'plants',src:'R'}, radis:{r:20,p:5,n:100,u:'graines',src:'R'},
  tayove:{r:100,p:60,n:1.7,u:'plants',src:'R'}, igname_jaune:{r:100,p:80,n:1.25,u:'semenceaux',src:'R'}, igname_violet:{r:100,p:80,n:1.25,u:'semenceaux',src:'R'}};
const nfD = v => (Math.abs(v - Math.round(v)) < 1e-9 ? nf0 : nf1).format(v);
const SRC_AGRO = 'Chambre d’agriculture de la Guyane, guide 2022';
const ecartArbre = c => !(c && c.d) ? '' : `${nfD(c.d.r/100)} m entre les rangs × ${nfD(c.d.p/100)} m sur le rang en verger`
  + (c.d.ag ? `. Avec d’autres cultures (agroforesterie) : ${nfD(c.d.ag/100)} m entre arbres, étage ${c.d.et}. Source : ${SRC_AGRO}` : '');
const AUTRE = '__autre';   // choix « autre emplacement » du formulaire de plantation
const lieuAutre = () => { $('#plLieu').hidden = $('#plParc').value !== AUTRE; };
const ecart = c => { const d = DENS[c.id]; return d ? `${d.r} cm entre les rangs × ${d.p} cm sur le rang` : ''; };
const nbPl = (c, m2) => { const d = DENS[c.id]; return d ? Math.round(d.n*m2) : 0; };
const FAM = {asteracees:'astéracées', brassicacees:'choux (brassicacées)', amaranthacees:'amarantes', alliacees:'alliacées', apiacees:'apiacées', solanacees:'solanacées', cucurbitacees:'cucurbitacées',
  malvacees:'malvacées', fabacees:'légumineuses', poacees:'graminées', convolvulacees:'convolvulacées', aracees:'aracées', dioscoreacees:'ignames', euphorbiacees:'euphorbiacées', zingiberacees:'zingibéracées',
  musacees:'bananiers', bromeliacees:'ananas', caricacees:'papayer', passifloracees:'passiflores', cactacees:'cactus', anacardiacees:'anacardiacées (manguier, prunier)', lauracees:'avocatier', rutacees:'agrumes', annonacees:'annones', myrtacees:'myrtacées (goyavier)', sapindacees:'sapindacées (ramboutan)', arecacees:'palmiers'};
/* Fruits et cultures pérennes (on plante une fois, on récolte plusieurs années) : repères agronomiques courants.
   ans = années jusqu'à la 1re récolte ; vie = années de production ; rdtAn = kg (ou pièces) par m² et par an en pleine production ; recS = semaines de récolte par an ;
   prix = €/kg moyen à Cayenne de départ (les mercuriales DAAF le remplacent) ; coutPl = plants et mise en place €/m² ; coutAn = entretien €/m²/an ; h = heures pour 100 m² par an ;
   saison = période de récolte principale en Guyane */
const VERGER = [
  {id:'banane_cuire',nom:'Banane à cuire (plantain)',fam:'musacees',ans:1,vie:5,rdtAn:2.0,recS:52,prix:3.5,coutPl:1.5,coutAn:.8,h:15,anim:.10,nuis:'charançon du bananier, cercosporiose, rongeurs',pluieMax:450,besoin:150,sP:.2,sS:.7,amp:.4,saison:'toute l’année',d:{r:300,p:250,n:.13,u:'rejets'}},
  {id:'bacove_beurre',nom:'Bacove beurre',fam:'musacees',ans:1,vie:6,rdtAn:2.5,recS:52,prix:3.0,coutPl:1.5,coutAn:.9,h:15,anim:.10,nuis:'charançon du bananier, cercosporiose, rongeurs',pluieMax:450,besoin:150,sP:.2,sS:.7,amp:.4,saison:'toute l’année',d:{r:300,p:250,n:.13,u:'rejets'}},
  {id:'bacove_pomme',nom:'Bacove pomme',fam:'musacees',ans:1,vie:6,rdtAn:2.5,recS:52,prix:3.0,coutPl:1.5,coutAn:.9,h:15,anim:.10,nuis:'charançon du bananier, cercosporiose, rongeurs',pluieMax:450,besoin:150,sP:.2,sS:.7,amp:.4,saison:'toute l’année',d:{r:300,p:250,n:.13,u:'rejets'}},
  {id:'bacove_vert',nom:'Bacove verte',fam:'musacees',ans:1,vie:6,rdtAn:2.5,recS:52,prix:2.4,coutPl:1.5,coutAn:.9,h:15,anim:.10,nuis:'charançon du bananier, cercosporiose, rongeurs',pluieMax:450,besoin:150,sP:.2,sS:.7,amp:.4,saison:'toute l’année',d:{r:300,p:250,n:.13,u:'rejets'}},
  {id:'ananas',nom:'Ananas',fam:'bromeliacees',ans:1.5,vie:3,rdtAn:3.0,recS:8,prix:5.0,coutPl:2.5,coutAn:.8,h:30,anim:.10,nuis:'cochenilles (wilt), rongeurs',pluieMax:300,besoin:80,sP:.4,sS:.2,amp:.6,saison:'selon la date de plantation et l’induction florale',d:{r:90,p:30,n:4,u:'rejets'}},
  {id:'papaye',nom:'Papaye',fam:'caricacees',ans:.75,vie:2.5,rdtAn:4.0,recS:52,prix:3.7,coutPl:.8,coutAn:1.0,h:20,anim:.12,nuis:'mouches des fruits, acariens, virus',pluieMax:300,besoin:120,sP:.7,sS:.5,amp:.5,saison:'toute l’année',d:{r:250,p:200,n:.2,u:'plants'}},
  {id:'maracudja',nom:'Maracudja (fruit de la passion)',fam:'passifloracees',ans:.75,vie:3,rdtAn:1.5,recS:30,prix:4.8,coutPl:1.5,coutAn:.8,h:25,anim:.10,nuis:'punaises, mouches des fruits, chenilles',pluieMax:300,besoin:110,sP:.6,sS:.5,amp:.6,saison:'surtout de décembre à juillet',d:{r:300,p:300,n:.11,u:'pieds sur treille'}},
  {id:'pitaya',nom:'Pitaya',fam:'cactacees',ans:1.5,vie:15,rdtAn:1.5,recS:16,prix:5.0,coutPl:2.5,coutAn:.6,h:25,anim:.08,nuis:'pourriture des tiges, oiseaux, fourmis',pluieMax:250,besoin:60,sP:.8,sS:.1,amp:.6,saison:'saison des pluies',d:{r:300,p:200,n:.17,u:'tuteurs (3 plants chacun)'}},
  {id:'mangue',nom:'Mangue',fam:'anacardiacees',ans:4,vie:30,rdtAn:1.0,recS:12,prix:3.6,coutPl:.3,coutAn:.3,h:8,anim:.15,nuis:'mouches des fruits, anthracnose, chauves-souris',pluieMax:300,besoin:80,sP:.6,sS:.1,amp:.8,saison:'d’octobre à janvier',d:{r:1000,p:800,n:.0125,u:'arbres greffés',ag:1000,et:'moyen ou haut'}},
  {id:'avocat',nom:'Avocat',fam:'lauracees',ans:4,vie:25,rdtAn:.8,recS:12,prix:5.0,coutPl:.3,coutAn:.3,h:8,anim:.10,nuis:'pourriture des racines (sols mal drainés), punaises, rongeurs',pluieMax:250,besoin:100,sP:.8,sS:.4,amp:.6,saison:'surtout de juin à octobre',d:{r:800,p:800,n:.016,u:'arbres greffés',ag:1000,et:'moyen ou haut'}},
  {id:'orange',nom:'Orange',fam:'rutacees',ans:3,vie:25,rdtAn:2.0,recS:16,prix:3.4,coutPl:.4,coutAn:.4,h:10,anim:.10,nuis:'mouches des fruits, cochenilles, greening (HLB)',pluieMax:300,besoin:100,sP:.5,sS:.4,amp:.5,saison:'surtout d’octobre à février',d:{r:600,p:500,n:.033,u:'arbres greffés'}},
  {id:'mandarine',nom:'Mandarine',fam:'rutacees',ans:3,vie:25,rdtAn:2.0,recS:16,prix:4.5,coutPl:.4,coutAn:.4,h:12,anim:.10,nuis:'mouches des fruits, cochenilles, greening (HLB)',pluieMax:300,besoin:100,sP:.5,sS:.4,amp:.5,saison:'surtout d’octobre à février',d:{r:600,p:500,n:.033,u:'arbres greffés'}},
  {id:'citron',nom:'Citron vert',fam:'rutacees',ans:3,vie:25,rdtAn:1.5,recS:40,prix:6.3,coutPl:.4,coutAn:.4,h:12,anim:.08,nuis:'cochenilles, chancre, greening (HLB)',pluieMax:300,besoin:100,sP:.5,sS:.4,amp:.6,saison:'presque toute l’année',d:{r:600,p:500,n:.033,u:'arbres greffés',ag:250,et:'bas'}},
  {id:'chadeque',nom:'Chadèque',fam:'rutacees',ans:4,vie:30,rdtAn:2.0,recS:12,prix:2.9,coutPl:.4,coutAn:.3,h:8,anim:.08,nuis:'cochenilles, greening (HLB)',pluieMax:300,besoin:100,sP:.5,sS:.4,amp:.4,saison:'surtout d’août à décembre',d:{r:700,p:700,n:.02,u:'arbres'}},
  {id:'pamplemousse',nom:'Pamplemousse',fam:'rutacees',ans:3,vie:25,rdtAn:2.0,recS:12,prix:3.5,coutPl:.4,coutAn:.3,h:8,anim:.08,nuis:'cochenilles, greening (HLB)',pluieMax:300,besoin:100,sP:.5,sS:.4,amp:.4,saison:'surtout d’août à décembre',d:{r:700,p:700,n:.02,u:'arbres greffés'}},
  {id:'corossol',nom:'Corossol',fam:'annonacees',ans:3,vie:15,rdtAn:.8,recS:20,prix:8.0,coutPl:.4,coutAn:.4,h:12,anim:.15,nuis:'punaises, foreurs des fruits, anthracnose',pluieMax:300,besoin:100,sP:.6,sS:.4,amp:.5,saison:'surtout de juillet à décembre',d:{r:500,p:500,n:.04,u:'arbres',ag:500,et:'moyen ou haut'}},
  {id:'goyave',nom:'Goyave',fam:'myrtacees',ans:2,vie:20,rdtAn:1.5,recS:16,prix:5.0,coutPl:.3,coutAn:.3,h:12,anim:.15,nuis:'mouches des fruits, oiseaux',pluieMax:350,besoin:90,sP:.5,sS:.3,amp:.5,saison:'surtout de juillet à octobre',d:{r:500,p:400,n:.05,u:'arbres'}},
  {id:'prune_cythere',nom:'Prune de Cythère',fam:'anacardiacees',ans:3,vie:25,rdtAn:1.5,recS:16,prix:3.3,coutPl:.3,coutAn:.2,h:8,anim:.10,nuis:'mouches des fruits, oiseaux',pluieMax:350,besoin:90,sP:.4,sS:.3,amp:.5,saison:'surtout d’août à décembre',d:{r:600,p:600,n:.028,u:'arbres'}},
  {id:'ramboutan',nom:'Ramboutan',fam:'sapindacees',ans:5,vie:30,rdtAn:.8,recS:8,prix:7.0,coutPl:.5,coutAn:.4,h:10,anim:.15,nuis:'chauves-souris, oiseaux, foreurs',pluieMax:400,besoin:130,sP:.4,sS:.6,amp:.5,saison:'surtout de janvier à avril',d:{r:800,p:800,n:.016,u:'arbres greffés',ag:1000,et:'moyen ou haut'}},
  {id:'parepou',nom:'Parépou',fam:'arecacees',ans:4,vie:30,rdtAn:.8,recS:12,prix:6.0,coutPl:.3,coutAn:.2,h:8,anim:.12,nuis:'charançon des palmiers, rongeurs, oiseaux',pluieMax:500,besoin:130,sP:.2,sS:.5,amp:.5,saison:'surtout de décembre à mars',d:{r:500,p:500,n:.04,u:'palmiers'}},
  {id:'comou',nom:'Comou',fam:'arecacees',ans:6,vie:40,rdtAn:.3,recS:12,prix:5.0,coutPl:.2,coutAn:.1,h:5,anim:.10,nuis:'rongeurs, oiseaux',pluieMax:600,besoin:140,sP:.1,sS:.5,amp:.4,saison:'surtout de janvier à juin',d:{r:600,p:600,n:.028,u:'palmiers'}},
  {id:'coco',nom:'Coco sec',fam:'arecacees',ans:5,vie:50,rdtAn:.96,recS:52,prix:1.4,u:'pièce',coutPl:.2,coutAn:.15,h:5,anim:.08,nuis:'charançon des palmiers, rats',pluieMax:500,besoin:120,sP:.1,sS:.4,amp:.3,saison:'toute l’année',d:{r:800,p:800,n:.016,u:'cocotiers'}}
];
VERGER.forEach(c=>Object.assign(c, {cat:'verger', perenne:true, lune:'haut', paques:false}));
const ALL = CULTURES.concat(VERGER);
const U = c => c.u || 'kg';
const CROP = Object.fromEntries(ALL.map(c=>[c.id,c]));
/* Variation et associations des cultures
   1. Ravageurs et maladies partagés : deux cultures du même groupe se transmettent ces ennemis.
      mois = temps sans culture hôte pour que le sol ou la parcelle s'en débarrasse en bonne partie ;
      vole = insectes qui passent d'une planche à la voisine (les autres restent dans le sol : ils comptent pour la succession au même endroit). */
const SOLANA = ['tomate','poivron','aubergine','piment','piment_veg'], CUCURB = ['concombre','concombre_long','concombre_piquant','concombre_torchon','sorossi','courgette','christophine','giraumon','pasteque','melon'];
const RAV = {
  ralstonia:{nom:'flétrissement bactérien', mois:24, c:SOLANA},
  nematodes:{nom:'nématodes à galles', mois:6, c:SOLANA.concat(CUCURB, ['gombo','haricot','haricot_vert','laitue','patate','igname','igname_jaune','igname_violet','gingembre'])},
  mouche_cucurb:{nom:'mouches des cucurbitacées', mois:6, vole:true, c:CUCURB},
  chrysomeles:{nom:'chrysomèles', mois:4, vole:true, c:CUCURB.concat(['haricot','haricot_vert'])},
  chenilles_chou:{nom:'teigne et chenilles du chou, altises', mois:6, vole:true, c:['chou','chou_chinois','packchoi','navet','radis']},
  aleurodes:{nom:'mouches blanches et virus qu’elles transmettent', mois:3, vole:true, c:SOLANA.concat(['gombo','haricot','haricot_vert','concombre','concombre_long','courgette','melon','pasteque','patate'])},
  thrips:{nom:'thrips', mois:3, vole:true, c:['cive','piment','piment_veg','poivron']},
  charancon:{nom:'charançon de la patate douce', mois:12, c:['patate']},
  cochenilles:{nom:'cochenilles des tubercules', mois:12, c:['igname','igname_jaune','igname_violet','manioc']}
};
const RAV_DE = {}; for (const g in RAV) for (const id of RAV[g].c) (RAV_DE[id] = RAV_DE[id] || []).push(g);
const ravCommuns = (a, b, vole) => (RAV_DE[a.id]||[]).filter(g=>(RAV_DE[b.id]||[]).includes(g) && (!vole || RAV[g].vole));
/* 2. Ce que chaque culture prend ou laisse dans le sol
      fixe = légumineuse : ses racines fixent l'azote de l'air et en laissent pour la culture suivante ;
      exigeant = prend beaucoup d'azote et de potasse ; econome = se contente des restes ;
      profond = racines profondes : remontent des éléments que les cultures à racines courtes n'atteignent pas, et les laissent dans leurs résidus. */
const SOLR = {
  fixe:['haricot','haricot_vert'],
  exigeant:SOLANA.concat(CUCURB, ['chou','chou_chinois','packchoi','mais']),
  econome:['radis','navet','cive','persil','manioc','patate'],
  profond:['tomate','aubergine','gombo','oseille','manioc','patate','igname','igname_jaune','igname_violet','mais','giraumon','pasteque','christophine','dachine','tayove'],
  court:['laitue','chou_chinois','packchoi','radis','navet','cive','persil','bredes','haricot_vert','concombre','concombre_long','courgette']
};
const role = (c, k) => SOLR[k].includes(c.id);
/* Effet de la culture précédente (prev) sur la suivante (c), mo = mois écoulés depuis sa plantation (0 = elle vient d'être récoltée) ;
   enPlace = la culture précédente pousse encore : seuls les ennemis comptent, pas ce qu'elle laissera dans le sol.
   pen > 0 : rendement en baisse ; pen < 0 : rendement en hausse. */
function suite(prev, c, mo, enPlace){
  const r = {pen:0, why:[]}; if (!prev || prev.perenne || c.perenne) return r;
  mo = mo || 0;
  if (prev.fam === c.fam){ let p = 0, w = '';
    if (c.fam==='solanacees' && mo < 24){ p = .35*(1 + .3*state.basse/100); w = 'risque de flétrissement bactérien et de nématodes'; }
    else if (c.fam==='cucurbitacees' && mo < 12){ p = .2; w = 'risque de fusariose et de nématodes'; }
    else if (c.fam==='brassicacees' && mo < 12){ p = .15; w = 'risque de hernie et de ravageurs du chou'; }
    else if (mo < 6){ p = .1; w = 'sol fatigué par la même famille'; }
    if (p && prev.id===c.id) p += .05;
    if (p){ r.pen += p; r.why.push(w); }
  } else {
    const g = ravCommuns(prev, c).filter(k=>mo < RAV[k].mois);
    if (g.length){ r.pen += Math.min(.12, .06*g.length); r.why.push('mêmes ennemis (' + g.map(k=>RAV[k].nom).join(', ') + ')'); }
  }
  if (enPlace) return r;
  if (role(prev,'fixe') && mo < 8 && !role(c,'fixe')){ const b = role(c,'exigeant') ? .10 : .05; r.pen -= b; r.why.push('le haricot a laissé de l’azote dans le sol'); }
  else if (role(prev,'exigeant') && role(c,'exigeant') && prev.fam !== c.fam && mo < 6){ r.pen += .05; r.why.push('sol appauvri par une autre culture gourmande'); }
  if (role(prev,'profond') && role(c,'court') && mo < 8){ r.pen -= .03; r.why.push('les racines profondes du précédent ont remonté des éléments nutritifs'); }
  return r;
}
/* 3. Bons voisins : cultures qui s'aident quand elles poussent en même temps, côte à côte ou en rangs alternés */
const BONS = [
  {c:['mais','haricot'], x:'le haricot grimpe sur le maïs et lui laisse de l’azote'},
  {c:['mais','giraumon'], x:'le giraumon couvre le sol au pied du maïs, garde la fraîcheur et limite les herbes'},
  {c:['tomate','cive'], x:'la cive en bordure gêne une partie des insectes de la tomate'},
  {c:['chou','cive'], x:'l’odeur de la cive éloigne en partie les papillons dont les chenilles mangent les choux'},
  {c:['chou','persil'], x:'le persil attire les petites guêpes qui parasitent les chenilles du chou'},
  {c:['chou_chinois','cive'], x:'l’odeur de la cive éloigne en partie les papillons dont les chenilles mangent les choux'},
  {c:['packchoi','cive'], x:'l’odeur de la cive éloigne en partie les papillons dont les chenilles mangent les choux'},
  {c:['laitue','gombo'], x:'en saison sèche, la laitue souffre moins de la chaleur à l’ombre d’une culture haute'},
  {c:['laitue','mais'], x:'en saison sèche, la laitue souffre moins de la chaleur à l’ombre d’une culture haute'},
  {c:['manioc','patate'], x:'la patate douce entre les rangs couvre le sol et limite les mauvaises herbes'},
  {c:['manioc','haricot'], x:'le haricot entre les jeunes boutures couvre le sol et enrichit en azote'},
  {c:['aubergine','haricot_vert'], x:'le haricot vert enrichit le sol en azote sans partager les maladies de l’aubergine'},
  {c:['concombre','radis'], x:'le radis, vite récolté, occupe le sol pendant que le concombre s’installe'},
  {c:['concombre_long','cive'], x:'la cive en bordure gêne une partie des insectes'},
  {c:['laitue','radis'], x:'deux cultures courtes à racines différentes, sur le même rang'},
  {c:['dachine','igname'], x:'la dachine profite de l’ombre légère et de l’humidité au pied des tuteurs d’igname'},
  {c:['gombo','haricot'], x:'le haricot couvre le sol entre les pieds de gombo et lui laisse de l’azote'},
  {c:['oseille','patate'], x:'la patate douce couvre le sol entre les pieds d’oseille'},
  {c:['persil','tomate'], x:'le persil attire les insectes utiles qui mangent les pucerons'},
  {c:['banane_cuire','dachine'], x:'la dachine et le tayove poussent bien à l’ombre des bananiers'},
  {c:['banane_cuire','tayove'], x:'le tayove pousse bien à l’ombre des bananiers'},
  {c:['papaye','ananas'], x:'l’ananas occupe le sol entre les jeunes papayers et rapporte avant eux'},
  {c:['mangue','ananas'], x:'les premières années, l’ananas entre les jeunes arbres rapporte en attendant les fruits'},
  {c:['orange','haricot'], x:'le haricot entre les jeunes agrumes couvre le sol et l’enrichit en azote'},
  {c:['avocat','banane_cuire'], x:'le bananier fait de l’ombre aux jeunes avocatiers, qui craignent le plein soleil les premières années'}
];
const bonsVoisins = c => BONS.filter(b=>b.c.includes(c.id)).map(b=>({o:CROP[b.c.find(id=>id!==c.id)], x:b.x})).filter(v=>v.o);

/* Sols : grands domaines géologiques de Guyane (BRGM) et sols qu'ils donnent en terre haute et en terre basse */
const SOLS = TERR.sols;
const NODE_SOL = TERR.solsParNoeud;
let SOILFX = {haut:TERR.solDefaut[0], bas:TERR.solDefaut[1], pluie:1, sec:1, besoin:1, rdt:1};
const PLANTS_IDX = {2020:100, 2023:112.3, 2024:110.7}; // IPAMPA « semences et plants », base 100 en 2020 (Agreste)
const ZONE = Object.fromEntries(ZONES.map(z=>[z.id,z]));
const MKT = Object.fromEntries(MARCHES.map(m=>[m.id,m]));
const REF = TERR.marcheRef; // marché de référence pour les prix et les saisons
const IDX = [1.00,0.97,0.95,1.05,1.16,1.22,1.14,1.00,0.88,0.84,0.87,0.96];
const IDXM = IDX.reduce((a,b)=>a+b,0)/12;
const ABRI_AN = 3.0, ABRI_RDT = 1.3, FRET_KG = 1.6, ELAST = 0.4;
const PRO = window.PRO || {a:()=>true, exiger:()=>true}; // js/pro.js : gratuit / Pro (tout reste ouvert si la facturation n'est pas activée)
const ABRI_H = 1.25; // sous serre, plus de travail par semaine (taille, tuteurage) : référentiel 2019, par semaine de culture tomate x1,29, piment x1,17, poivron x1,39
const ABRI_ANIM = .65; // sous serre, pertes aux champs plus faibles : référentiel 2019, tomate 20 % au lieu de 30 % (x0,67), piment 10 % au lieu de 17 % (x0,59)
let ALEA = 0.15; // aléa de marché, recalculé sur les mercuriales dès qu'il y a assez de relevés
const PRESSION = {faible:.5, moyenne:1, forte:1.6};
/* Près de la forêt (« Beaucoup ») : biches, cochons-bois (pécaris), agoutis et rats mangent bien plus de récolte, et les mouches des fruits piquent presque tout
   sans protection. Pertes en plus des pertes « moyennes », pour les cultures qui ont ces ennemis dans leur liste de nuisibles. */
const GIBIER = /agouti|pakira|cochon|biche|rongeur|\brats?\b|pécari/i, MOUCHES = /mouches? des (fruits|cucurbitacées)/i, PLUS_FORET = .10, PERTE_MAX = .75;
function pertesAnimaux(c){
  const base = eff(c,'anim') * PRESSION[state.pression], n = c.nuis || '';
  const plus = state.pression === 'forte' ? (GIBIER.test(n) ? PLUS_FORET : 0) + (MOUCHES.test(n) ? PLUS_FORET : 0) : 0;
  return Math.min(PERTE_MAX, base + plus);
}
const CAT_COL = {feuille:'var(--c-feuille)', fruit:'var(--c-fruit)', courge:'var(--c-courge)', racine:'var(--c-racine)', verger:'var(--c-verger)'};
const CONDUITE_TXT = {sec:'plein champ sans arrosage', irrigue:'plein champ arrosé', abri:'sous abri arrosé'};
const LUNE_BONUS = .03;

/* ---------- État ---------- */
const DEF = {zone:TERR.zoneDefaut, lieu:{mode:'node', id:TERR.lieuDefaut}, conso:10, fuel:'gazole', profil:'', meca:'moto', hmod:100, trips:2, place:15, usure:0.10, conduite:'sec', surface:1000, vendu:80, basse:30, mo:'smic', taux:12.31, parcelle:'', parcelles:[], plantations:[], pression:'moyenne', metric:'mois', scenario:'moyenne', tri:'gain',
  cats:{feuille:true,fruit:true,courge:true,racine:true,verger:true}, crop:'tomate', week:0, overrides:{}, planches:4, planMode:'max', suivi:null};
let state = JSON.parse(JSON.stringify(DEF));
const PROFIL_ANCIEN = {fruits:'ferme'};   // « Mes arbres » a été réuni avec « Ma ferme » : on reprend l'ancien choix sans rien demander
const KEY = TERR.cle;
try { const s = JSON.parse(localStorage.getItem(KEY)||'null'); if (s && typeof s==='object') state = Object.assign(state, s, {week:0}); } catch(e){}
if (PROFIL_ANCIEN[state.profil]) state.profil = PROFIL_ANCIEN[state.profil];
if (!ZONE[state.zone]) state.zone = TERR.zoneDefaut;
if (![1,2,3,4,6].includes(state.planches)) state.planches = 4;
if (!['max','mix'].includes(state.planMode)) state.planMode = 'max';
if (!CROP[state.crop]) state.crop = 'tomate';
if (!PRESSION[state.pression]) state.pression = 'moyenne';
if (!['gain','prix'].includes(state.tri)) state.tri = 'gain';
state.cats = Object.assign({}, DEF.cats, state.cats);
if (!['feuille','fruit','courge','racine'].some(k=>state.cats[k])) state.cats.feuille = true;
delete state.perso; delete state.tc;
if (state.defautSec !== 1){ state.conduite = 'sec'; state.defautSec = 1; }
if (!Array.isArray(state.parcelles)) state.parcelles = [];
if (!Array.isArray(state.plantations)) state.plantations = [];
if (!Array.isArray(state.arbres)) state.arbres = [];
if (state.suivi && !(state.suivi.debut && Array.isArray(state.suivi.steps) && state.suivi.steps.length)) state.suivi = null;
if (!state.lieu || !state.lieu.mode) state.lieu = {mode:'node', id:TERR.zoneNoeud[state.zone] || TERR.lieuDefaut};
if (!['essence','gazole'].includes(state.fuel)) state.fuel = 'gazole';
function save(){ try { localStorage.setItem(KEY, JSON.stringify(state)); } catch(e){} window.dispatchEvent(new Event('cmg:save')); }
let OFFICIEL = TERR.officiel;

/* ---------- Outils ---------- */
// Si un élément manque (page et script mis en ligne à des moments différents), on travaille sur un élément détaché : le reste de l'appli continue de s'afficher.
const $ = s => document.querySelector(s) || document.createElement('div');
const esc = s => String(s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
const nf0 = new Intl.NumberFormat('fr-FR',{maximumFractionDigits:0});
const nf1 = new Intl.NumberFormat('fr-FR',{minimumFractionDigits:1,maximumFractionDigits:1});
const nf2 = new Intl.NumberFormat('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2});
const nfL = new Intl.NumberFormat('fr-FR',{maximumFractionDigits:1});
const eur = v => nf0.format(Math.round(v)) + ' €';
const pct = v => nf0.format(Math.round(v*100)) + ' %';
const sgn = v => (v>=0?'+':'−') + nf0.format(Math.abs(Math.round(v)));
const fd = d => d.getDate() + ' ' + MOIS[d.getMonth()];
const fdy = d => fd(d) + ' ' + d.getFullYear();
const JOURS = ['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];

const isoDay = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const uid = () => Math.random().toString(36).slice(2,10);
function mondayOf(d){ const x = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12); x.setDate(x.getDate() - ((x.getDay()+6)%7)); return x; }
const START = mondayOf(new Date());
function weekDate(w){ const d = new Date(START); d.setDate(d.getDate()+7*w); return d; }
function midWeek(w){ const d = weekDate(w); d.setDate(d.getDate()+3); return d; }
function monthPos(d){ const y=d.getFullYear(); const a=new Date(y,0,1), b=new Date(y+1,0,1); return 12*(d-a)/(b-a); }
function interp12(arr, d){ const x = monthPos(d) - 0.5; const i = Math.floor(x); const f = x - i; const a = arr[(i%12+12)%12], b = arr[((i+1)%12+12)%12]; return a*(1-f) + b*f; }
function outside(v, lo, hi){ return v < lo ? lo - v : (v > hi ? v - hi : 0); }
const joursPluie = p => 27*(1 - Math.exp(-p/170));
const zone = () => ZONE[state.zone];
/* Façon de travailler la terre. Le référentiel de la Guyane (RTE 2019) compte le motoculteur : 100 %. Les deux autres chiffres sont des repères de départ, pas des mesures : l'agriculteur les corrige avec ses propres heures. */
const MECA = {main:{nom:'À la main', pct:125}, moto:{nom:'Motoculteur', pct:100}, tracteur:{nom:'Tracteur', pct:75}};
/* Trois niveaux selon ce qui amène la personne : 1 = base (« Je démarre »), 2 = intermédiaire (« Je vends »), 3 = Pro (« J’organise »).
   Sans choix (« Passer »), tout est montré. Chaque rubrique porte data-niv : elle n'apparaît qu'à partir de ce niveau (css/styles.css). */
const NIVEAU = {debut:1, vendeur:2, ferme:3};
const niveau = () => NIVEAU[state.profil] || 3;
const PROFIL_INFO = {debut:'Base : fiches des fruits et légumes, calendrier des plantations et climat de ma zone.', vendeur:'Intermédiaire : la base, plus quoi planter au bon moment et où vendre.', ferme:'Pro : tout ce qui précède, plus ma ferme (parcelles de légumes ou d’arbres fruitiers, plan) et mon plan de l’année.'};
const MECA_INFO = {main:'À la main : le travail dure plus longtemps, l’appli le compte.', moto:'Motoculteur : c’est le repère du calcul.', tracteur:'Tracteur : le travail va plus vite, l’appli le compte.'};
function eff(c, k){ const o = state.overrides[c.id]; return (o && o[k] != null && isFinite(o[k])) ? o[k] : (k === 'h' ? c.h * state.hmod / 100 : c[k]); }

/* ---------- Emplacement de l'exploitation ---------- */
function hav(a1,o1,a2,o2){ const r = Math.PI/180, da = (a2-a1)*r, dO = (o2-o1)*r; const x = Math.sin(da/2)**2 + Math.cos(a1*r)*Math.cos(a2*r)*Math.sin(dO/2)**2; return 2*6371*Math.asin(Math.sqrt(x)); }
const inTerr = (lat, lon) => lat>TERR.boite.latMin && lat<TERR.boite.latMax && lon>TERR.boite.lonMin && lon<TERR.boite.lonMax;
function locate(lat, lon){
  const c0 = Math.cos(lat*Math.PI/180), X = (o)=>o*c0*111.32, Y = (a)=>a*110.57;
  let best = null;
  for (const [a,b,km] of EDGES){ const A = NODE[a], B = NODE[b];
    const ax = X(A.lon), ay = Y(A.lat), vx = X(B.lon)-ax, vy = Y(B.lat)-ay, px = X(lon), py = Y(lat), L2 = vx*vx+vy*vy;
    const t = clamp(L2 ? ((px-ax)*vx+(py-ay)*vy)/L2 : 0, 0, 1), dd = Math.hypot(ax+t*vx-px, ay+t*vy-py);
    if (!best || dd < best.dd) best = {a,b,km,t,dd}; }
  let fl = null; for (const n of NODES) if (n.fret){ const d = hav(lat,lon,n.lat,n.lon); if (!fl || d < fl.d) fl = {n,d}; }
  if (fl && best.dd > 35 && fl.d < best.dd) return {mode:'fret', zone:'fleuve', near:fl.n, access:fl.d};
  const acc = best.dd*1.3, near = best.t < .5 ? NODE[best.a] : NODE[best.b];
  return {mode:'road', zone:near.zone, near, access:acc, distTo: id => acc + Math.min(best.t*best.km + DIST[best.a][id], (1-best.t)*best.km + DIST[best.b][id])};
}
let LOC = null;
function resolveLoc(){
  const l = state.lieu; let r;
  if (l.mode==='node' && NODE[l.id]){ const n = NODE[l.id];
    r = n.fret ? {mode:'fret', zone:n.zone, near:n, access:0} : {mode:'road', zone:n.zone, near:n, access:0, distTo: id => DIST[n.id][id]};
    r.label = n.nom; }
  else if ((l.mode==='gps' || l.mode==='coords') && isFinite(l.lat) && isFinite(l.lon) && inTerr(l.lat, l.lon)){
    r = locate(l.lat, l.lon); r.label = `${l.mode==='gps'?'Votre position':'Vos coordonnées'}, près de ${r.near.nom}`; }
  else { state.lieu = {mode:'node', id:TERR.lieuDefaut}; return resolveLoc(); }
  r.dist = {}; for (const m of MARCHES) r.dist[m.id] = m.local ? 0 : (r.mode==='road' ? r.distTo(MARKET_NODE[m.id]) : null);
  LOC = r; state.zone = r.zone;
  const [sh, sb] = NODE_SOL[r.near.id] || TERR.solDefaut, b = state.basse/100, mix = k => (1-b)*SOLS[sh][k] + b*SOLS[sb][k];
  SOILFX = {haut:sh, bas:sb, pluie:mix('pluie'), sec:mix('sec'), besoin:mix('besoin'), rdt:mix('rdt')};
}

/* ---------- Carburant : prix préfectoral + tendance des 5 dernières années ---------- */
const FUEL = {};
function computeFuel(){
  for (const type of ['essence','gazole']){
    const s = Object.entries(CARBU.mois).map(([k,v])=>({k, t:+k.slice(0,4) + (+k.slice(5,7)-1)/12, v:+v[type]})).filter(x=>x.v>0).sort((a,b)=>a.t-b.t);
    const last = s[s.length-1], win = s.filter(x=>x.t > last.t - 5.75), first = win[0];
    const years = {}; win.forEach(x=>{ const y = Math.floor(x.t+1e-9); (years[y] = years[y] || []).push(x.v); });
    const pts = Object.entries(years).map(([y,a])=>[+y, a.reduce((p,q)=>p+q,0)/a.length]);
    const n = pts.length, mx = pts.reduce((q,p)=>q+p[0],0)/n, my = pts.reduce((q,p)=>q+p[1],0)/n;
    let num = 0, den = 0; pts.forEach(([x,y])=>{ num += (x-mx)*(y-my); den += (x-mx)**2; });
    FUEL[type] = {last, first, pts, slope: den ? num/den : 0, n:s.length};
  }
}
function fuelAt(type, d){ const m = FUEL[type]; const t = d.getFullYear() + (d.getMonth() + d.getDate()/31)/12; return Math.max(.8*m.last.v, m.last.v + m.slope*Math.max(0, t - m.last.t)); }
const moisCle = k => MOIS[+k.slice(5,7)-1] + ' ' + k.slice(0,4);

/* ---------- Séries climatiques par zone ---------- */
const SER = {};
function stationMonths(id){
  const ann = CLIMAT.stations[id].annees, out = {};
  for (const y of Object.keys(ann).map(Number)) for (let m=0;m<12;m++){ const v = ann[y]; if (v.p[m]!=null && v.t[m]!=null && v.x[m]!=null) out[y*12+m] = {p:v.p[m], t:v.t[m], x:v.x[m]}; }
  return out;
}
const moisAbs = A => MOIS[((A%12)+12)%12] + ' ' + Math.floor(A/12);
function series(zid){
  if (SER[zid]) return SER[zid];
  const st = ZONE[zid].st, sm = st.map(stationMonths);
  let E = Math.min(...sm.map(o=>Math.max(...Object.keys(o).map(Number))));
  while (E > 0 && sm.some(o=>!o[E])) E--;
  const S = E - NM + 1, r = {p:[],t:[],x:[],S,E,s0:((S%12)+12)%12};
  for (let i=0;i<NM;i++){ const A = S+i; for (const k of ['p','t','x']){ let v=0,n=0; for (const o of sm){ const q = o[A] || o[A-12] || o[A+12]; if (q){ v+=q[k]; n++; } } r[k][i] = n ? v/n : 0; } }
  const byM = k => Array.from({length:12},(_,m)=>{ const a=[]; for (let i=0;i<NM;i++) if ((S+i)%12===m) a.push(r[k][i]); return a; });
  const P = byM('p'), T = byM('t'), X = byM('x'), mean = a => a.reduce((x,y)=>x+y,0)/a.length;
  r.mp = P.map(mean); r.mt = T.map(mean); r.mx = X.map(mean); r.minp = P.map(a=>Math.min(...a)); r.maxp = P.map(a=>Math.max(...a));
  r.ann = Array.from({length:NY},(_,j)=>r.p.slice(j*12,j*12+12).reduce((a,b)=>a+b,0));
  const n = st.map(id=>NORM[id]);
  r.np = Array.from({length:12},(_,m)=> n.reduce((q,v)=>q+v.p[m],0)/n.length);
  r.nt = n.every(v=>v.t) ? Array.from({length:12},(_,m)=> n.reduce((q,v)=>q+v.t[m],0)/n.length) : null;
  let hot = null; const y0 = Math.floor(S/12), y1 = Math.floor(E/12);
  for (let y=y0; y<=y1; y++){ const ts = []; for (let m=0;m<12;m++){ const A=y*12+m; const qs = sm.map(o=>o[A]).filter(Boolean); if (qs.length===sm.length) ts.push(qs.reduce((q,v)=>q+v.t,0)/qs.length); } if (ts.length===12){ const t = mean(ts); if (!hot || t>hot.t) hot = {y,t}; } }
  r.hot = hot; r.label = moisAbs(S) + ' à ' + moisAbs(E);
  // Ensoleillement : relevés de Cayenne-Rochambeau (heures par mois) ; mois manquant = même mois d'une année voisine, sinon normale
  const SOL_ST = TERR.stationSoleil || 'cay', sa = CLIMAT.stations[SOL_ST].annees, sunAt = A => { const v = sa[Math.floor(A/12)]; const x = v && v.s ? v.s[((A%12)+12)%12] : null; return x!=null ? x : null; };
  r.s = Array.from({length:NM},(_,i)=>{ const A = S+i; return sunAt(A) ?? sunAt(A-12) ?? sunAt(A+12) ?? NORM[SOL_ST].s[((A%12)+12)%12]; });
  r.ms = byM('s').map(mean); r.ns = NORM[SOL_ST].s.slice();
  return SER[zid] = r;
}
/* Climat de la semaine w dans le scénario k : k-ième des 10 années de la fenêtre glissante */
const climCache = new Map();
function clim(w, k){
  const key = state.zone+':'+k+':'+w; let r = climCache.get(key); if (r) return r;
  const s = series(state.zone), d = midWeek(w);
  const base = ((START.getMonth() - s.s0) % 12 + 12) % 12;
  const x = base + (d.getFullYear()*12 + monthPos(d)) - (START.getFullYear()*12 + START.getMonth()) + k*12 - 0.5;
  const i = Math.floor(x), f = x - i, N = NM;
  const g = (a, j) => a[((j%N)+N)%N];
  const lin = a => g(a,i)*(1-f) + g(a,i+1)*f;
  const p = lin(s.p), jours = joursPluie(p);
  r = {pluie:p, jours, tmoy:lin(s.t), tmax:lin(s.x), hr:72+.6*jours, pluieSem:p*7/30.44, soleil:lin(s.s)};
  climCache.set(key, r); return r;
}

/* ---------- Pâques / Pentecôte ---------- */
function paques(y){ const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1; return new Date(y,mo-1,da,12); }
const PQ = {};
function fete(d){ const y = d.getFullYear(); const e = PQ[y] || (PQ[y] = paques(y)); const diff = Math.round((d-e)/86400000); if (diff>=-10 && diff<=1) return 1.25; if (diff>=43 && diff<=50) return 1.10; return 1; }

/* ---------- Prix ---------- */
function saison(c, m, d){ return (1 + c.amp*m.amp*(interp12(IDX,d)/IDXM - 1)) * (c.paques ? fete(d) : 1); }
let CAL = {};
/* Mercuriales DAAF : prix moyen Guyane par produit + prix moyen par famille dans chaque marché.
   Marché de l'appli -> colonne DAAF ; culture -> famille DAAF utilisée pour l'écart entre marchés. */
const MKT_DAAF = TERR.mktDaaf;
const FAM_DAAF = {cive:'condiments', persil:'condiments', piment:'condiments', piment_veg:'condiments', patate:'tubercules', dachine:'tubercules', igname:'tubercules', igname_jaune:'tubercules', igname_violet:'tubercules',
  tayove:'tubercules', manioc:'tubercules', melon:'fruits', pasteque:'fruits', gingembre:'fruits'};
VERGER.forEach(c=>{ FAM_DAAF[c.id] = c.fam==='rutacees' ? 'agrumes' : c.fam==='musacees' ? 'bananes' : 'fruits_tropicaux'; });
let RATIO = {}, DERNIER = {};
MARCHES.forEach(m=>{ m.mult0 = m.mult; });
function buildRatios(){
  RATIO = {}; const now = Date.now(), acc = {};
  for (const f of OFFICIEL.familles||[]){ const d = new Date(f.date+'T12:00:00'); if (isNaN(d) || !(+f[TERR_ID]>0)) continue;
    const w = Math.pow(.5, Math.max(0, now-d)/DEMI_VIE);
    for (const mid in MKT_DAAF){ const v = +f[MKT_DAAF[mid]]; if (!(v>0)) continue;
      const a = (acc[f.famille] = acc[f.famille] || {}); const o = (a[mid] = a[mid] || {s:0,w:0}); o.s += w*v/f[TERR_ID]; o.w += w; } }
  for (const fam in acc){ RATIO[fam] = {}; for (const mid in acc[fam]) RATIO[fam][mid] = acc[fam][mid].s/acc[fam][mid].w; }
  const L = RATIO.legumes; MARCHES.forEach(m=>{ m.mult = (L && L[REF] && L[m.id]) ? L[m.id]/L[REF] : m.mult0; });
}
function ratioMarche(c, mid){ const r = RATIO[FAM_DAAF[c.id] || 'legumes'] || RATIO.legumes; return r && r[mid] ? r[mid] : null; }
const DEMI_VIE = 2*365.25*86400000; // un relevé vieux de deux ans compte moitié moins qu'un relevé récent
function buildCal(){
  buildRatios(); CAL = {}; DERNIER = {}; const groups = {}, now = Date.now(), res = [];
  const add = (c, m, p, d) => (groups[c.id+'|'+m.id] = groups[c.id+'|'+m.id] || []).push({d,p,c,m,w:Math.pow(.5, Math.max(0, now-d)/DEMI_VIE)});
  const ventes = (state.plantations||[]).flatMap(x=>(x.ventes||[]).map(v=>({date:v.date, marche:v.marche, produit:x.culture, prix:v.prix})));
  for (const r of [].concat(OFFICIEL.releves||[], ventes)){
    const c = CROP[r.produit], p = +r.prix, d = new Date(r.date+'T12:00:00');
    if (!c || !(p>0) || isNaN(d)) continue;
    if (r.marche && r.marche !== TERR_ID){ const m = MKT[r.marche]; if (m) add(c, m, p, d); continue; }
    // Prix moyen Guyane -> prix de chaque marché selon l'écart relevé par la DAAF pour la famille du produit
    if (!DERNIER[c.id] || d > DERNIER[c.id].d) DERNIER[c.id] = {d, prix:p, min:+r.min||null, max:+r.max||null, obs:+r.obs||null};
    for (const mid in MKT_DAAF){ const q = ratioMarche(c, mid); add(c, MKT[mid], p*(q != null ? q : MKT[mid].mult0), d); }
  }
  for (const k in groups){
    const g = groups[k], c = g[0].c, m = g[0].m, W = g.reduce((s,x)=>s+x.w,0);
    const level = g.reduce((s,x)=>s + x.w*x.p/saison(c,m,x.d),0)/W;
    const months = Array.from({length:12},()=>({s:0,w:0})); g.forEach(x=>{ const o = months[x.d.getMonth()]; o.s += x.w*x.p; o.w += x.w; });
    const covered = months.filter(o=>o.w>0).length;
    const monthly = covered>=9 ? months.map((o,i)=> o.w ? o.s/o.w : level*saison(c,m,new Date(2026,i,15,12))) : null;
    const last = g.reduce((a,b)=> b.d>a.d ? b : a);
    (CAL[c.id] = CAL[c.id] || {})[m.id] = {n:g.length, level, monthly, last:{date:last.d, prix:last.p}};
    if (g.length >= 8) g.forEach(x=>res.push(x.p/(level*saison(c,m,x.d)) - 1));
  }
  if (res.length >= 40){ const mu = res.reduce((a,b)=>a+b,0)/res.length; ALEA = clamp(Math.sqrt(res.reduce((a,b)=>a+(b-mu)**2,0)/res.length), .05, .4); } else ALEA = .15;
}
function baseEstim(c){
  const o = state.overrides[c.id]; if (o && o.prix != null) return o.prix;
  return baseReel(c);
}
function baseReel(c){ // prix moyen annuel à Cayenne : mercuriales si disponibles, sinon estimation de départ
  const cal = CAL[c.id]; if (cal && cal[REF] && cal[REF].n >= 3) return cal[REF].level;
  if (cal){ let s=0,n=0; for (const mid in cal){ if (mid==='local') continue; s += cal[mid].level/MKT[mid].mult*cal[mid].n; n += cal[mid].n; } if (n>=3) return s/n; }
  return c.prix * (TERR.coefPrix || 1); // départ calibré sur la Guyane : coefPrix recale les cultures sans relevé local
}
const priceCache = new Map();
function priceW(c, m, w){
  const key = c.id+'|'+m.id+'|'+w; let v = priceCache.get(key); if (v != null) return v;
  const d = midWeek(w), base = baseEstim(c), cal = CAL[c.id] && CAL[c.id][m.id];
  if (m.local){ const ref = CAL[c.id] && CAL[c.id].local; v = (ref && ref.n>=3 ? ref.level : base*zone().local)*saison(c,m,d); }
  else if (cal && cal.monthly) v = interp12(cal.monthly, d);
  else v = ((cal && cal.n>=3) ? cal.level : base*m.mult)*saison(c,m,d);
  priceCache.set(key, v); return v;
}
function source(c, m){ const cal = CAL[c.id] && CAL[c.id][m.id]; return cal && cal.n>=3 ? 'reel' : 'estim'; }
/* La DAAF relève des prix de détail sur les marchés. Un producteur qui vend à un grossiste, à un revendeur ou en fin de marché touche moins :
   dans le Référentiel technico-économique agricole de Guyane 2019, le prix de gros vaut en moyenne 77 % du prix de détail pour les légumes (de 59 % à 94 %). */
const PRIX_GROS = TERR.prixGros != null ? TERR.prixGros : .77; // 1 si les prix du territoire sont déjà des prix producteurs
function marketPrices(c, h0, h1){
  const k = c.perenne ? 1 : PRIX_GROS;
  return MARCHES.map(m=>{ let s=0; for (let q=h0;q<=h1;q++) s += priceW(c,m,q); return {m, prix:k*s/(h1-h0+1), src:source(c,m)}; });
}
/* Semaines de préparation du sol, de repos et d'imprévus entre deux cultures sur la même planche */
const PAUSE = 2;

/* ---------- Lune (calculée pour les dates réelles) ---------- */
const SYN = 29.530588853, REFNM = Date.UTC(2000,0,6,18,14);
function moonAge(d){ const x = (d.getTime()-REFNM)/86400000; return ((x%SYN)+SYN)%SYN; }
function moonFav(c, d){ const a = moonAge(d); return c.lune==='bas' ? (a>=16.3 && a<=28.0) : (a>=1.5 && a<=13.3); }
function phaseNom(a){ const n=['Nouvelle lune','Premier croissant','Premier quartier','Gibbeuse croissante','Pleine lune','Gibbeuse décroissante','Dernier quartier','Dernier croissant']; return n[Math.floor((a/SYN)*8+0.5)%8]; }
function favFrac(c, w){ let n=0; for (let i=0;i<7;i++){ const d = weekDate(w); d.setDate(d.getDate()+i); if (moonFav(c,d)) n++; } return n/7; }
function sowDay(c, w){ // jour de plantation conseillé : 1er jour favorable de la semaine, sinon le plus proche (±4 j)
  for (let i=0;i<7;i++){ const d = weekDate(w); d.setDate(d.getDate()+i); if (moonFav(c,d)) return {d, fav:true}; }
  for (let off=1; off<=4; off++) for (const sg of [-1,1]){ const d = weekDate(w); d.setDate(d.getDate() + (sg<0 ? -off : 6+off)); if (d >= weekDate(0) && moonFav(c,d)) return {d, fav:true, hors:true}; }
  return {d: weekDate(w), fav:false};
}
function moonSVG(a, size){
  const r = size/2 - 1, cx = size/2, cy = size/2, ph = a/SYN, k = Math.cos(2*Math.PI*ph), wax = ph < .5, rx = Math.abs(k)*r;
  const inner = wax ? (k>0?0:1) : (k>0?1:0);
  const lit = `M${cx} ${cy-r} A${r} ${r} 0 0 ${wax?1:0} ${cx} ${cy+r} A${rx.toFixed(2)} ${r} 0 0 ${inner} ${cx} ${cy-r}Z`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${cx}" cy="${cy}" r="${r}" style="fill:var(--moon-dark)"/><path d="${lit}" style="fill:var(--moon-lit)"/></svg>`;
}

/* ---------- Simulation d'une plantation pour une année climatique ---------- */
function simulate(c, p, k){
  const abri = state.conduite==='abri' && c.abri, irrig = state.conduite!=='sec';
  const cycle = eff(c,'cycle'); let prog = 0, w = p;
  while (prog < 1 && w < p+90){ const cl = clim(w,k); const low = clamp((cl.jours-8)/18,0,1); const tf = 1 + .04*outside(cl.tmoy+(abri?1.5:0), c.tmin, c.tmax); prog += 7/(cycle*(1+(abri?.06:.12)*low)*tf); w++; }
  const g = w - p, h0 = w, h1 = h0 + c.recS - 1;
  let sp=0, sh=0, ss=0, st=0, so=0, ws=0, irrMm=0;
  for (let q=p; q<=h1; q++){
    const cl = clim(q,k), harv = q>=h0, late = !harv && (q-p) >= .6*g, wt = (harv||late) ? 1.5 : 1;
    let lp = Math.min(.9, c.sP*SOILFX.pluie*Math.min(.85, .7*Math.max(0, cl.pluie - c.pluieMax)/c.pluieMax)); if (abri) lp *= .25;
    let lh = c.sH*Math.max(0, cl.hr-80)/10*.35; if (abri) lh *= .6;
    const bes = c.besoin*SOILFX.besoin, def = Math.max(0, bes - .8*cl.pluie);
    let ls = 0; if (irrig) irrMm += def*7/30.44; else ls = Math.min(.9, c.sS*SOILFX.sec*Math.min(.9, def/bes)*.9);
    const lt = Math.min(.6, .06*Math.max(0, cl.tmax+(abri?2:0)-c.tcrit) + .04*outside(cl.tmoy+(abri?1.5:0), c.tmin, c.tmax));
    const lo = Math.min(.5, c.sL*Math.max(0, 1 - cl.soleil*(abri?.85:1)/c.sol));
    sp += wt*lp; sh += wt*lh; ss += wt*ls; st += wt*lt; so += wt*lo; ws += wt;
  }
  const L = {pluie:sp/ws, hum:sh/ws, sec:ss/ws, chaleur:st/ws, soleil:so/ws, anim:pertesAnimaux(c)*(abri?ABRI_ANIM:1)};
  const rdtPot = eff(c,'rdt')*(abri?ABRI_RDT:1)*SOILFX.rdt*(PERSO_F[c.id] ? PERSO_F[c.id].f : 1);
  const rdt = Math.max(.03*rdtPot, rdtPot*(1-L.pluie)*(1-L.hum)*(1-L.sec)*(1-L.chaleur)*(1-L.soleil)*(1-L.anim)*rotation(c,p).f);
  return {g,h0,h1,occ:h1-p+1,L,rdt,rdtPot,irrMm,abri,irrig};
}
/* Saisons analogues pondérées selon El Niño / La Niña annoncé */
const rotCache = new Map(), PERSO_F = {};
function seasonKey(A){ const y = Math.floor(A/12), m = ((A%12)+12)%12, y0 = m >= 6 ? y : y-1; return y0 + '-' + String(y0+1).slice(2); }
function ensoW(d){
  const s = series(state.zone), pv = ENSO && ENSO.prevision, base = ((START.getMonth() - s.s0) % 12 + 12) % 12;
  const keys = Array.from({length:NY},(_,k)=>seasonKey(s.S + base + 12*k)), uni = Array(NY).fill(1/NY);
  if (!pv) return {w:uni, alpha:0, keys};
  const [ey, em] = pv.emission.split('-').map(Number), [hy, hm] = pv.horizon.split('-').map(Number);
  const mH = (d.getFullYear()-ey)*12 + (d.getMonth()+1) - em, H = (hy-ey)*12 + hm - em;
  const alpha = clamp(pv.confiance||0, 0, 1) * clamp(1 - (mH - H)/4, 0, 1);
  const raw = keys.map(k=> ENSO.saisons[k]==null ? 0 : Math.exp(-((ENSO.saisons[k]-pv.oni)**2)/(2*.8*.8)));
  const S = raw.reduce((a,b)=>a+b,0);
  if (!S || alpha <= 0) return {w:uni, alpha:0, keys};
  return {w: raw.map(r=> alpha*r/S + (1-alpha)/NY), alpha, keys};
}
const topSaisons = (w, keys) => keys.map((k,i)=>({k, w:w[i]})).sort((a,b)=>b.w-a.w).filter(x=>x.w>.12).slice(0,3).map(x=>x.k).join(', ');
/* Rotation : ce qui a déjà poussé sur la parcelle choisie */
function rotation(c, p){ // ce qui a poussé ou pousse encore sur la parcelle choisie : famille, ennemis communs, azote, racines profondes
  const key = c.id+'|'+p; let r = rotCache.get(key); if (r) return r;
  r = {f:1, note:''};
  if (state.parcelle && !c.perenne){ const d = weekDate(p); let worst = null, bon = null;
    for (const x of state.plantations){ if (x.parcelle !== state.parcelle) continue;
      const pc = CROP[x.culture], dx = new Date(x.date+'T12:00:00'); if (!pc || !(dx < d)) continue;
      const fin = x.recolteDate ? new Date(x.recolteDate+'T12:00:00') : new Date(dx.getTime() + eff(pc,'cycle')*864e5); if (!pc.perenne) fin.setDate(fin.getDate() + 7*pc.recS);
      const mo = (d - dx)/(30.44*86400000), q = suite(pc, c, mo, !x.recolteKg && fin > d); if (!q.why.length) continue;
      const it = {pen:q.pen, note:`${pc.nom} sur cette parcelle depuis le ${fd(dx)} : ${q.why.join(', ')}`};
      if (q.pen > 0 && (!worst || q.pen > worst.pen)) worst = it; if (q.pen < 0 && (!bon || q.pen < bon.pen)) bon = it; }
    if (worst || bon) r = {f: 1 - (worst ? worst.pen : 0) - (bon ? bon.pen : 0), note: [worst, bon].filter(Boolean).map(i=>i.note).join('. ')}; }
  rotCache.set(key, r); return r;
}
/* Vos récoltes notées recalent le rendement du modèle pour votre ferme */
function persoFactor(c){
  const xs = (state.plantations||[]).filter(x=>x.culture===c.id && x.recolteKg>0 && x.predRdt>0 && x.surface>0).map(x=>(x.recolteKg/x.surface)/x.predRdt);
  if (!xs.length) return {f:1, n:0};
  const m = xs.reduce((a,b)=>a+b,0)/xs.length, n = xs.length;
  return {f: clamp(1 + (m-1)*n/(n+2), .3, 2), n, brut:m};
}
/* Hausse du prix des semences et plants (hors engrais) */
function plantsIdx(d){
  const pts = Object.entries(PLANTS_IDX).map(([y,v])=>[+y+.5, v]), n = pts.length, mx = pts.reduce((q,p)=>q+p[0],0)/n, my = pts.reduce((q,p)=>q+p[1],0)/n;
  let num = 0, den = 0; pts.forEach(([x,y])=>{ num += (x-mx)*(y-my); den += (x-mx)**2; });
  const sl = den ? num/den : 0, last = pts[n-1];
  return {v: last[1] + sl*(d.getFullYear() + d.getMonth()/12 - last[0]), sl, pct: sl/last[1]};
}
const PLANTS_REF = plantsIdx(new Date(2026,5,15)).v;

/* Agrégation : saisons pondérées × 3 situations de marché */
function aggregate(c, p){
  const sims = []; for (let k=0;k<NY;k++) sims.push(simulate(c,p,k));
  const EW = ensoW(midWeek(Math.round(sims.reduce((q,x)=>q+x.h0,0)/NY))), W = EW.w;
  const meanS = f => sims.reduce((q,x,i)=>q+W[i]*f(x),0);
  const L = {pluie:meanS(x=>x.L.pluie), hum:meanS(x=>x.L.hum), sec:meanS(x=>x.L.sec), chaleur:meanS(x=>x.L.chaleur), soleil:meanS(x=>x.L.soleil), anim:sims[0].L.anim};
  const h0 = Math.round(meanS(x=>x.h0)), h1 = h0 + c.recS - 1, rdtM = meanS(x=>x.rdt), vendu = state.vendu/100;
  const dH = midWeek(Math.round((h0+h1)/2)), fuelP = fuelAt(state.fuel, dH), gazP = fuelAt('gazole', dH);
  const soldKg = Math.max(1, rdtM*vendu*state.surface), trips = c.recS*state.trips, taux = state.mo==='smic' ? state.taux : 0;
  const mk = marketPrices(c, h0, h1).map(x=>{
    const km = LOC.dist[x.m.id]; let trTot = 0, hV = 0;
    if (x.m.local) hV = 2*c.recS;
    else if (LOC.mode==='fret'){ trTot = FRET_KG*soldKg + trips*state.place; hV = trips*6; }
    else { trTot = trips*(2*km*(state.conso/100*fuelP + state.usure) + state.place); hV = trips*(2*km/50 + 4); }
    return Object.assign(x, {km, trips: x.m.local ? 0 : trips, trTot, hV, tr: trTot/soldKg, net: x.prix - (trTot + hV*taux)/soldKg}); });
  const best = mk.reduce((a,b)=> b.net>a.net ? b : a);
  const prixEau = .25*gazP + .20; // €/m³ pompé au gazole
  const plF = plantsIdx(weekDate(p)).v/PLANTS_REF, intr = eff(c,'cout') - eff(c,'pl') + eff(c,'pl')*plF;
  const kH = sims[0].abri ? ABRI_H : 1, heures = eff(c,'h')*kH*state.surface/100 + best.hV, mo = heures*taux/state.surface;
  const chocs = [-ALEA, 0, ALEA], scen = [];
  const ATTAQUES = [[.6,.3],[1,.5],[1.6,.2]]; // année calme, normale, forte attaque des nuisibles (poids 30, 50 et 20 %)
  sims.forEach((x,i)=>{
    const pf = clamp(Math.pow(rdtM/x.rdt, ELAST), .75, 1.5);
    const eau = x.irrMm/1000*prixEau, abriC = x.abri ? ABRI_AN*x.occ/52 : 0, cout = intr + eau + abriC;
    const tr = best.m.local ? 0 : best.trTot/state.surface;
    for (const ch of chocs) for (const [ps, pw] of ATTAQUES){
      const adj = (1 - Math.min(.85, x.L.anim*ps)) / (1 - x.L.anim), rd = x.rdt*adj;
      const tr2 = best.m.local ? 0 : (LOC.mode==='fret' ? FRET_KG*rd*vendu + trips*state.place/state.surface : tr);
      const recette = rd*vendu*best.prix*pf*(1+ch), marge = recette - tr2 - cout - mo;
      scen.push({x, w:W[i]/3*pw, ch, recette, cout, eau, abriC, tr:tr2, marge, parMois: marge/((x.occ+PAUSE)/4.345)}); }
  });
  const mean = f => scen.reduce((q,y)=>q+y.w*f(y),0);
  const quant = (f, q) => { const a = scen.map(y=>({v:f(y), w:y.w, y})).sort((u,v)=>u.v-v.v); let cum = 0; for (const it of a){ cum += it.w; if (cum >= q - 1e-9) return it; } return a[a.length-1]; };
  const mv = state.metric==='mois' ? (y=>y.parMois) : (y=>y.marge);
  const val = state.scenario==='prudent' ? quant(mv,.2).v : mean(mv);
  const badIt = quant(y=>y.marge,.2), bad = badIt.y;
  const cause = bad.x.rdt < .85*rdtM && bad.ch >= 0 ? 'mauvaise récolte (météo)' : (bad.ch < 0 && bad.x.rdt >= .85*rdtM ? 'prix bas (marché saturé ou importations)' : 'météo et prix défavorables');
  const lf = favFrac(c, p), perte = scen.reduce((q,y)=>q+(y.marge<0?y.w:0),0);
  let si = 0; for (let q=h0;q<=h1;q++) si += saison(c, MKT[REF], midWeek(q)); si /= c.recS;
  const cout = mean(y=>y.cout), tr = mean(y=>y.tr), marge = mean(y=>y.marge);
  return {c, p, h0, h1, occ:h1-p+1, g:h0-p, L, sims, scen, W, ensoA:EW.alpha, ensoTop:topSaisons(W, EW.keys),
    rdt:rdtM, rdtPot:sims[0].rdtPot, cout, plF, coutEau:mean(y=>y.eau), coutAbri:mean(y=>y.abriC), tr, mo, heures, taux, recette:mean(y=>y.recette),
    marge, parMois:mean(y=>y.parMois), margeP20:badIt.v, parMoisP20:quant(y=>y.parMois,.2).v,
    minMarge:Math.min(...scen.map(y=>y.marge)), maxMarge:Math.max(...scen.map(y=>y.marge)),
    nPerte:Math.round(perte*10), rentables:Math.round((1-perte)*10), cause,
    remH: heures > 0 ? (marge + mo)*state.surface/heures : 0,
    prixRevient:(cout + tr + mo)/Math.max(.01, rdtM*vendu), mk, best, si, lf, val, fuelP, trips, rot:rotation(c,p), perso:PERSO_F[c.id],
    score: val + Math.abs(val)*LUNE_BONUS*(2*lf-1),
    abri:sims[0].abri, noAbri:state.conduite==='abri' && !c.abri, dureeJ:Math.round(meanS(x=>x.g)*7)};
}
/* Pluie attendue pour le mois i après le mois courant, pondérée par la saison annoncée */
function expectedMonth(i){
  const s = series(state.zone), base = ((START.getMonth() - s.s0) % 12 + 12) % 12, d = new Date(START.getFullYear(), START.getMonth()+i, 15, 12), EW = ensoW(d);
  let v = 0; for (let k=0;k<NY;k++) v += EW.w[k]*s.p[((base + i + 12*k) % NM + NM) % NM];
  return {d, v, alpha:EW.alpha};
}
let GRID = {};
/* ---------- Une même culture, trois façons de cultiver : où et quand rapporte-t-elle le plus ? ---------- */
const facCache = new Map(), FACONS = [['sec','Plein champ sans arrosage','Sans arrosage'], ['irrigue','Plein champ arrosé','Arrosé'], ['abri','Sous abri arrosé','Sous abri']];
function facons(c){
  let r = facCache.get(c.id); if (r) return r;
  const keep = state.conduite, cur = (keep==='abri' && !c.abri) ? 'irrigue' : keep; r = [];
  try {
    for (const [k, nom, court] of FACONS){
      if (k==='abri' && !c.abri) continue;
      let arr;
      if (k===cur) arr = GRID[c.id];
      else { state.conduite = k; arr = []; for (let p=0; p<52; p++) arr.push(aggregate(c,p)); }
      let b = 0; for (let i=1; i<52; i++) if (arr[i].score > arr[b].score) b = i;
      const s = arr[b]; r.push({k, nom, court, w:b, parMois:s.parMois, marge:s.marge, rent:s.rentables, remH:s.remH, cur:k===cur});
    }
  } finally { state.conduite = keep; }
  facCache.set(c.id, r); return r;
}
function renderFacons(c){
  const el = $('#dFacons'); if (!el) return;
  const rows = facons(c), cur = rows.find(r=>r.cur) || rows[0], best = rows.slice().sort((a,b)=>b.parMois-a.parMois)[0];
  const ou = r => `en plantant la semaine du ${fd(weekDate(r.w))}, ${eur(total(r.parMois))} par mois`;
  let lead;
  if (cur.parMois <= 0 && best.parMois > 0) lead = `Avec votre façon de cultiver, ce légume ne rapporte jamais (au mieux ${eur(total(cur.parMois))} par mois). ${best.nom} : ${ou(best)}.`;
  else if (best.parMois <= 0) lead = `Ce légume ne rapporte pas, quelle que soit la façon de cultiver, aux prix actuels du marché${state.mo==='smic' ? ' et avec votre temps de travail compté au SMIC' : ''}.`;
  else if (best.k !== cur.k && best.parMois > cur.parMois*1.25 + 50/state.surface) lead = `${best.nom} rapporterait plus : ${ou(best)}.`;
  else lead = 'Votre façon de cultiver est la plus rentable pour ce légume.';
  el.innerHTML = `<div class="chart-title">Et avec une autre façon de cultiver ?</div><p class="small" style="margin:0 0 8px">${lead}</p>
    <div class="scroll-x"><table><thead><tr><th>Façon</th><th>Planter vers le</th><th class="r">Gain par mois</th><th class="r">Sur la culture</th></tr></thead><tbody>` +
    rows.map(r=>`<tr class="${r===best && best.parMois>0 ? 'best' : ''}"><td>${r.court}${r.cur?'<span class="badge est">votre choix</span>':''}</td><td class="nw">${fd(weekDate(r.w))}</td><td class="r num nw ${r.parMois<0?'perte':'gain'}">${eur(total(r.parMois))}<span class="fac-s">${dots10(r.rent)}</span></td><td class="r num nw ${r.marge<0?'perte':'gain'}">${eur(total(r.marge))}</td></tr>`).join('') +
    `</tbody></table></div><p class="small muted" style="margin:6px 0 0">Barres : années gagnantes sur 10 simulées.${c.abri ? '' : ' Ce légume pousse mal sous abri.'}</p>`;
}
function computeAll(){
  climCache.clear(); priceCache.clear(); rotCache.clear(); satCache.clear(); yrCache.clear(); vergerCache.clear(); facCache.clear(); GRID = {};
  for (const c of CULTURES) PERSO_F[c.id] = persoFactor(c);
  for (const c of CULTURES){ const arr = []; for (let p=0;p<52;p++) arr.push(aggregate(c,p)); GRID[c.id] = arr; }
}
/* ---------- Fruits et cultures pérennes : calcul sur plusieurs années ---------- */
const MOISL = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const vergerCache = new Map(), VENTE_JOUR = 150; // kg (ou pièces) de fruits vendus par jour de marché
const Uq = c => U(c)==='kg' ? 'kg' : 'pièces', Up = c => U(c)==='kg' ? '€/kg' : '€ pièce', Upar = c => U(c)==='kg' ? 'par kg' : 'par pièce';
function moisPlantation(){ // début des pluies : 1er mois à 150 mm ou plus après le mois le plus sec (11 dernières saisons de la zone)
  const mp = series(state.zone).mp; let dry = 0; for (let i=1;i<12;i++) if (mp[i] < mp[dry]) dry = i;
  for (let k=1;k<12;k++){ const m = (dry+k)%12; if (mp[m] >= 150) return {m, dry, mm:mp[m]}; }
  return {m:(dry+2)%12, dry, mm:mp[(dry+2)%12]};
}
function vergerCalc(c){
  let V = vergerCache.get(c.id); if (V) return V;
  const s = series(state.zone), irrig = state.conduite!=='sec', bes = c.besoin*SOILFX.besoin;
  let sec = 0, mouil = 0, def = 0;
  s.mp.forEach(p=>{ const d = Math.max(0, bes - .8*p); def += d; sec += Math.min(1, d/bes); mouil += Math.min(1, Math.max(0, p - c.pluieMax)/c.pluieMax); });
  const L = {sec: irrig ? 0 : Math.min(.6, c.sS*SOILFX.sec*sec/12), pluie: Math.min(.6, c.sP*SOILFX.pluie*.6*mouil/12), anim: pertesAnimaux(c)};
  const rdtPot = eff(c,'rdtAn')*SOILFX.rdt, rdt = rdtPot*(1-L.sec)*(1-L.pluie)*(1-L.anim);
  const d6 = new Date(START); d6.setMonth(d6.getMonth()+6);
  const fuelP = fuelAt(state.fuel, d6), gazP = fuelAt('gazole', d6), vendu = state.vendu/100;
  const soldKg = Math.max(1, rdt*vendu*state.surface), taux = state.mo==='smic' ? state.taux : 0;
  const trips = Math.max(1, Math.min(c.recS*state.trips, Math.ceil(soldKg/VENTE_JOUR))); // fruits récoltés toute l'année : on ne va au marché que pour des charges utiles
  const route = x => { const km = LOC.dist[x.m.id]; let trTot = 0, hV = 0;
    if (x.m.local) hV = 2*c.recS;
    else if (LOC.mode==='fret'){ trTot = FRET_KG*soldKg + trips*state.place; hV = trips*6; }
    else { trTot = trips*(2*km*(state.conso/100*fuelP + state.usure) + state.place); hV = trips*(2*km/50 + 4); }
    return Object.assign(x, {km, trips: x.m.local ? 0 : trips, trTot, hV, tr: trTot/soldKg, net: x.prix - (trTot + hV*taux)/soldKg}); };
  const mkNow = marketPrices(c, 0, 3).map(route), mkAn = marketPrices(c, 0, 51).map(route);
  const best = mkAn.reduce((a,b)=> b.net>a.net ? b : a);
  const eau = irrig ? .5*def/1000*(.25*gazP + .20) : 0; // arrosage d'appoint en saison sèche, pompé au gazole
  const recette = rdt*vendu*best.prix, tr = best.trTot/state.surface, moC = eff(c,'h')*taux/100, moV = best.hV*taux/state.surface;
  const coutAn = eff(c,'coutAn'), margeAn = recette - tr - coutAn - eau - moC - moV;
  const Y = Math.min(25, Math.ceil(c.ans + c.vie)), flux = []; let cum = 0, retour = null;
  for (let y=1; y<=Y; y++){ // 1re année de récolte à moitié, puis pleine production jusqu'à la fin de vie
    const f = clamp(y - c.ans, 0, 1)*(y - c.ans <= 1 ? .5 : 1)*clamp(c.ans + c.vie - (y-1), 0, 1);
    const v = (f > 0 ? f*(recette - tr - moV) - coutAn - eau - moC : -.6*coutAn - .5*moC) - (y===1 ? eff(c,'coutPl') : 0);
    cum += v; flux.push({y, f, v, cum}); if (retour == null && cum >= 0 && f > 0) retour = y;
  }
  V = {c, L, rdtPot, rdt, mkNow, mkAn, best, recette, tr, eau, coutAn, moC, moV, margeAn, flux, retour, moyAn: cum/Y, Y, trips, fuelP, soldKg,
    prixRevient: (coutAn + eau + moC + moV + tr)/Math.max(.01, rdt*vendu), plant: moisPlantation(), irrig};
  vergerCache.set(c.id, V); return V;
}
function prochainMois(m){ const d = new Date(START.getFullYear(), m, 1); if (d < new Date(START.getFullYear(), START.getMonth(), 1)) d.setFullYear(d.getFullYear()+1); return d; }

/* ---------- Voisins et rotation ---------- */
function plantesEnPlace(){ // cultures notées dans le carnet qui sont encore au champ aujourd'hui
  const today = new Date();
  return (state.plantations||[]).filter(x=>{ const pc = CROP[x.culture], d0 = new Date(x.date+'T12:00:00'); if (!pc || d0 > today) return false;
    if (pc.perenne) return true; if (x.recolteKg) return false;
    const fin = x.recolteDate ? new Date(x.recolteDate+'T12:00:00') : new Date(d0.getTime() + eff(pc,'cycle')*864e5); fin.setDate(fin.getDate() + 7*pc.recS); return fin >= today; });
}
function risqueVoisins(c){ // cultures en place qui ont les mêmes ennemis
  if (c.perenne) return [];
  return plantesEnPlace().map(x=>({x, pc:CROP[x.culture], g:ravCommuns(c, CROP[x.culture], true)})).filter(y=>!y.pc.perenne && y.g.length)
    .map(y=>Object.assign(y, {parc:(state.parcelles.find(q=>q.id===y.x.parcelle)||{}).nom || 'une parcelle'}));
}
const nomL = c => nomCourt(c).toLowerCase();
function pestChip(c){
  const r = risqueVoisins(c); if (!r.length) return '';
  const y = r[0], g = y.g.map(k=>RAV[k].nom).join(', ');
  return `<span class="sat pest"><span class="sat-ic" aria-hidden="true"></span><span><b>Mêmes insectes</b> que ${esc(nomL(y.pc))} en place sur « ${esc(y.parc)} » (${esc(g)}) : plantez loin de cette culture.</span></span>`;
}
function voisinsHTML(c){
  const autres = CULTURES.filter(o=>o.id!==c.id), pil = (t, k) => `<span class="bd ${k}">${esc(t)}</span>`;
  const liste = (items, k) => {      // un même motif n'est écrit qu'une fois, suivi des cultures concernées
    const groupes = new Map();
    items.forEach(x => groupes.set(x.t, [...(groupes.get(x.t) || []), x.o]));
    return [...groupes].map(([t, os]) => `<li><span class="bd-row">${os.map(o => pil(nomCourt(o), k)).join('')}</span><span class="vwhy">${esc(t)}</span></li>`).join('');
  };
  const bons = bonsVoisins(c).slice(0,5).map(v => ({o: v.o, t: v.x}));
  let h = `<div class="vois">`;
  h += `<div class="vcol good"><h4>Bons voisins</h4><ul class="vgrp">${bons.length ? liste(bons, 'g') : '<li class="muted">Pas d’association particulière connue : séparez-le simplement des cultures qui ont les mêmes ennemis.</li>'}</ul></div>`;
  if (!c.perenne){
    const loin = autres.map(o=>{ const g = ravCommuns(c, o, true); return {o, g, sc:(o.fam===c.fam ? 1 : 0) + g.length}; }).filter(x=>x.g.length).sort((a,b)=>b.sc-a.sc);
    const gN = [...new Set(loin.flatMap(x=>x.g))].map(k=>RAV[k].nom), sol = (RAV_DE[c.id]||[]).filter(k=>!RAV[k].vole);
    h += `<div class="vcol warn"><h4>À éloigner</h4>${loin.length ? `<div class="bd-row">${loin.slice(0,8).map(x=>pil(nomCourt(x.o), 'w')).join('')}${loin.length>8 ? pil('et d’autres', 'n') : ''}</div><p class="small muted">Mêmes insectes : ${gN.map(n=>pil(n, 'n')).join('')}</p><p class="small muted">En place, elle leur sert de réservoir : plantez à distance ou sur une autre parcelle.</p>` : '<p>Aucune culture de l’appli n’attire les mêmes insectes.</p>'}
      ${sol.length ? `<p class="small muted">Dans le sol, au même endroit :</p><div class="bd-row">${sol.map(k=>pil(`${RAV[k].nom} : ${RAV[k].mois} mois sans ${RAV[k].c.length > 1 ? 'culture du groupe' : 'cette culture'}`, 'n')).join('')}</div>` : ''}</div>`;
    const tri = arr => arr.sort((a,b)=>a.r.pen-b.r.pen);
    let avant = tri(autres.map(o=>({o, r:suite(o, c, 0)})).filter(x=>x.r.pen < -.005)), apres = tri(autres.map(o=>({o, r:suite(c, o, 0)})).filter(x=>x.r.pen < -.005));
    const neutre = (f) => autres.filter(o=>o.fam!==c.fam && Math.abs(f(o).pen) < .005 && !f(o).why.length).slice(0,4).map(o=>({o, r:{why:['ni même famille ni mêmes ennemis'], pen:0}}));
    if (!avant.length) avant = neutre(o=>suite(o, c, 0));
    if (!apres.length) apres = neutre(o=>suite(c, o, 0));
    const col = (titre, arr) => `<div class="vcol"><h4>${titre}</h4><ul class="vgrp">${liste(arr.slice(0,4).map(x => ({o: x.o, t: x.r.why.join(', ') + (x.r.pen < -.005 ? ` (+${pct(-x.r.pen)})` : '')})), 'n')}</ul></div>`;
    h += col('À planter avant', avant) + col('À planter après', apres);
  }
  h += '</div>';
  const r = risqueVoisins(c);
  if (r.length) h += `<p class="sat pest big"><span class="sat-ic" aria-hidden="true"></span><span><b>Dans votre carnet :</b> ${esc(r.slice(0,3).map(y=>`${nomL(y.pc)} en place sur « ${y.parc} » (${y.g.length ? y.g.map(k=>RAV[k].nom).join(', ') : 'même famille'})`).join(', '))}. Plantez ce légume loin de ${r.length>1?'ces cultures':'cette culture'}, ou attendez la fin de ${r.length>1?'leur':'sa'} récolte.</span></p>`;
  return h;
}

/* ---------- Un fruit en détail ---------- */
const ansTxt = a => a < 1 ? `${Math.round(a*12)} mois` : `${nfD(a)} an${a>=2?'s':''}`;
function renderVergerDetail(c){
  const V = vergerCalc(c), pm = V.plant, d0 = prochainMois(pm.m), d1 = new Date(d0); d1.setMonth(d1.getMonth() + Math.round(c.ans*12));
  const nb = Math.max(1, Math.round(c.d.n*state.surface)), parAn = total(V.rdt);
  const plantTxt = V.irrig ? `Avec arrosage, vous pouvez planter toute l’année. Au début des pluies (${MOISL[pm.m]}, ${nf0.format(pm.mm)} mm en moyenne), l’arrosage coûte moins.`
    : `Plantez au début des pluies, quand la terre reste humide plusieurs mois : ${MOISL[pm.m]} dans votre zone (${nf0.format(pm.mm)} mm en moyenne, après ${MOISL[pm.dry]}, le mois le plus sec).`;
  const maint = d0.getFullYear()===START.getFullYear() && d0.getMonth()===START.getMonth();
  let h = `<div class="plan">
    <div class="pcard best"><div class="k">Quand planter</div><div class="big">${maint ? `Maintenant (${MOISL[pm.m]})` : esc(MOISL[pm.m].charAt(0).toUpperCase()+MOISL[pm.m].slice(1)) + ' ' + d0.getFullYear()}</div><div class="t">${esc(plantTxt)}</div>
      <div class="s">${esc(nf0.format(nb))} ${esc(c.d.u)} pour ${nf0.format(state.surface)} m² (${nfD(c.d.r/100)} m × ${nfD(c.d.p/100)} m).</div></div>
    <div class="pcard kg"><div class="k">Première récolte</div><div class="big">Après ${ansTxt(c.ans)}</div><div class="t">Vers ${MOISL[d1.getMonth()]} ${d1.getFullYear()} si vous plantez en ${MOISL[pm.m]}, puis environ ${nfD(c.vie)} ans de production. Récolte ${esc(c.saison)}.</div></div>
    <div class="pcard ${V.margeAn > 0 ? 'best' : 'evit'}"><div class="k">En pleine production</div><div class="big ${V.margeAn<0?'perte':'gain'}">${eur(total(V.margeAn))} par an</div>
      <div class="t">Environ ${nf0.format(parAn)} ${Uq(c)} par an sur ${nf0.format(state.surface)} m², vendus à ${esc(V.best.m.nom)} (${nf2.format(V.best.prix)} ${Up(c)}).</div></div>
  </div>
  <div class="kpis">
    <div><span class="k">Mise en place</span><span class="v perte">${eur(total(eff(c,'coutPl')))}</span><span class="s">plants et plantation, puis ${eur(total(V.coutAn))} d’entretien par an</span></div>
    <div><span class="k">Rentabilisé</span><span class="v">${V.retour ? (V.retour===1 ? 'dès la 1re année' : 'la '+V.retour+'e année') : 'jamais'}</span><span class="s">${V.retour ? 'l’argent gagné couvre la mise en place et l’attente' : 'les ventes ne couvrent pas les frais dans vos conditions'}</span></div>
    <div><span class="k">Gain moyen par an</span><span class="v ${V.moyAn<0?'perte':'gain'}">${eur(total(V.moyAn))}</span><span class="s">sur ${V.Y} ans, années d’attente comprises</span></div>
    <div><span class="k">Prix de revient</span><span class="v">${nf2.format(V.prixRevient)} ${Up(c)}</span><span class="s">prix minimum pour couvrir entretien, travail et transport en pleine production</span></div>
  </div>
  <div class="choice-btns"><button type="button" class="btn" id="vgPlante">Je plante ce fruit</button></div>
  `;
  const pourquoi = `
        <li><span>Rendement de référence en pleine production</span><span class="mono">${nf1.format(V.rdtPot)} ${Uq(c)}/m²</span></li>
        ${V.L.sec > .005 ? `<li><span>Manque d’eau en saison sèche sans arrosage</span><span class="neg">−${pct(V.L.sec)}</span></li>` : ''}
        ${V.L.pluie > .005 ? `<li><span>Excès de pluie (fruits abîmés, maladies)</span><span class="neg">−${pct(V.L.pluie)}</span></li>` : ''}
        ${V.L.anim > .005 ? `<li><span>Animaux et ravageurs (${esc(c.nuis)})</span><span class="neg">−${pct(V.L.anim)}</span></li>` : ''}
        <li><span>Recette (${nf0.format(state.vendu)} % vendus à ${nf2.format(V.best.prix)} ${Up(c)})</span><span class="pos">${eur(total(V.recette))}</span></li>
        ${V.tr > 0 ? `<li><span>Transport vers ${esc(V.best.m.nom)}</span><span class="neg">−${eur(total(V.tr))}</span></li>` : ''}
        <li><span>Entretien (engrais, taille, traitements)${V.eau > .005 ? ', arrosage '+nf2.format(V.eau)+' €/m²' : ''}</span><span class="neg">−${eur(total(V.coutAn + V.eau))}</span></li>
        <li><span>Main-d’œuvre${state.mo==='smic' ? '' : ', non comptée'} : entretien, récolte et vente</span><span class="neg">${V.moC + V.moV > 0 ? '−'+eur(total(V.moC + V.moV)) : '0 €'}</span></li>
        <li><span><b>Gain par an en pleine production</b></span><span class="${V.margeAn>=0?'pos':'neg'}"><b>${eur(total(V.margeAn))}</b></span></li>
  `;
  $('#vgBody').innerHTML = h; $('#vgFactors').innerHTML = pourquoi; $('#vgVoisBody').innerHTML = voisinsHTML(c);
}

/* ---------- Fiche d’un fruit ou d’un légume ----------
   Un menu déroulant « Légume ou fruit » (légumes par famille, puis fruits), et sous lui la fiche de la culture choisie, dans cet ordre :
   1. sa fiche d'identité (nom botanique, famille, origine, usages, multiplication, conditions idéales, nuisibles),
   2. quand la planter et ce qu'elle rapporte (réservé à Pro), puis, dans cet ordre : « Tous les chiffres » (qui contient ses chiffres de référence
      et « D'où viennent ces chiffres »), « Ajuster à ma ferme », « Voisins et rotation ». « Où vendre » est une section à part, qui suit ce choix.
   Il n'y a qu'une seule fiche dans la page (#fiche) : les identifiants restent uniques. */
const trierNom = L => L.slice().sort((a,b)=>a.nom.localeCompare(b.nom,'fr'));
function renderFiches(){
  const sel = $('#dCrop');
  if (!sel.options.length) sel.innerHTML = Object.entries(CATS).map(([k,v])=>`<optgroup label="${esc(v.nom)}">${trierNom(ALL.filter(c=>c.cat===k)).map(c=>`<option value="${c.id}">${esc(c.nom)}</option>`).join('')}</optgroup>`).join('');
  if (CROP[state.crop]) sel.value = state.crop;
}
function choisirCulture(id){ state.crop = id; state.week = 0; renderDetail(); markHeatSel(); renderVendre(); save(); }   // le menu de la fiche et celui d'« Où vendre » partagent le même choix
$('#dCrop').addEventListener('change', e=>choisirCulture(e.target.value));

/* ---------- Fiche d'identité d'une culture ----------
   Données : js/reference.js. Conditions idéales : base FAO EcoCrop. Arbres : ICRAF Agroforestree Database et Useful Trees quand l'espèce y figure. */
const REFS = window.REFERENCE || {};
const ECOCROP = 'https://ecocrop.apps.fao.org/ecocrop/srv/en/dataSheet?id=', ICRAF = 'https://apps.worldagroforestry.org/usefultrees/pdflib/';
const rfCard = (t, v, s, m, cls) => `<div class="rf${m ? ' mine' : ''}${cls ? ' ' + cls : ''}"><dt>${t}${m ? ' <span class="badge">vos valeurs</span>' : ''}</dt><dd><b>${v}</b>${s ? `<span>${s}</span>` : ''}</dd></div>`;
function renderIdent(c){
  const r = REFS[c.id] || {}, e = r.eco, plage = (a, b, u) => `${nfD(a)} à ${nfD(b)}${u}`;
  const premiere = rfCard('Nom botanique', r.sci ? `<i>${esc(r.sci)}</i>` : '—', '', false, 'txt') +
    rfCard('Famille', esc(r.fam || FAM[c.fam] || ''), c.perenne ? '' : 'sert à la rotation', false, 'txt') +
    rfCard('Origine', esc(r.orig || '—'), '', false, 'txt');
  const suite = (r.port ? rfCard('Type de plante', esc(r.port), '', false, 'txt') : '') +
    (r.util ? rfCard('À quoi ça sert', esc(r.util), '', false, 'txt') : '') +
    (r.multi ? rfCard('Multiplication', esc(r.multi), '', false, 'txt') : '') +
    (r.agro ? rfCard('Dans la ferme (agroforesterie)', esc(r.agro), '', false, 'txt') : '') +
    rfCard(c.perenne ? 'Principaux ennemis' : 'Principaux nuisibles', esc(c.nuis), '', false, 'txt');
  let eco = '';
  if (e){
    const cond = rfCard('Température idéale', plage(e.t[0], e.t[1], ' °C'), e.t.length > 3 ? `tolérée de ${nfD(e.t[2])} à ${nfD(e.t[3])} °C` : '') +
      (e.p ? rfCard('Pluie par an', plage(e.p[0], e.p[1], ' mm'), '') : '') +
      (e.ph ? rfCard('Acidité du sol (pH)', plage(e.ph[0], e.ph[1], ''), '') : '') +
      (e.alt >= 300 ? rfCard('Altitude maximale', `${nfD(e.alt)} m`, '') : '');
    eco = `<h5>Conditions idéales</h5><dl class="refs">${cond}</dl><p class="small muted">Repères généraux de la FAO pour cette espèce, pas des mesures ${TERR.de} : la rubrique « quand planter » ci-dessous tient compte de votre climat.</p>`;
  } else eco = '<h5>Conditions idéales</h5><p class="small muted">La FAO n’a pas de fiche pour cette culture : voyez « quand planter » ci-dessous et vos propres observations.</p>';
  const liens = [e ? `FAO EcoCrop (fiche ${e.ids.map(i=>`<a href="${ECOCROP}${i}" target="_blank" rel="noopener">${i}</a>`).join(' et ')})` : '',
    r.icraf ? `<a href="${ICRAF}${r.icraf}.pdf" target="_blank" rel="noopener">ICRAF Useful Trees</a>` : ''].filter(Boolean);
  const ouvert = $('#identMore') && $('#identMore').open;                  // on garde le volet ouvert quand on change de culture
  $('#dIdent').innerHTML = `<h4>Fiche d’identité</h4><dl class="refs">${premiere}</dl>
    <details class="more" id="identMore"${ouvert ? ' open' : ''}><summary>Toute la fiche d’identité</summary><div class="inner"><dl class="refs">${suite}</dl>${eco}${liens.length ? `<p class="small muted">Sources : ${liens.join(', ')}.</p>` : ''}</div></details>`;
}

/* ---------- Chiffres de référence d'une culture : durée, rendement, prix, travail, pertes ---------- */
function renderRef(c){
  const o = state.overrides[c.id] || {}, mine = k => o[k] != null && isFinite(o[k]);
  const rf = rfCard;
  const prix = DERNIER[c.id] ? `relevé DAAF ${nf2.format(DERNIER[c.id].prix)} € le ${fd(DERNIER[c.id].d)}` : 'estimation';
  let h;
  if (c.perenne){
    h = rf('Première récolte', `après ${ansTxt(c.ans)}`, `puis ${nfD(c.vie)} ans de production`) +
      rf('Plants', `${nfD(Math.round(c.d.n*10000))} /ha`, `${nfD(c.d.r/100)} × ${nfD(c.d.p/100)} m`) +
      (c.d.ag ? rf('Avec d’autres cultures', `${nfD(c.d.ag/100)} m entre arbres`, `agroforesterie, étage ${c.d.et}`) : '') +
      rf('Rendement', `${nf1.format(c.rdtAn)} ${Uq(c)}/m²/an`, 'en pleine production') +
      rf('Prix moyen sur l’année', `${nf2.format(baseEstim(c))} ${Up(c)}`, prix) +
      rf('Mise en place', `${nf1.format(c.coutPl)} €/m²`, 'plants et plantation') +
      rf('Entretien par an', `${nf2.format(c.coutAn)} €/m²`, 'engrais, taille, traitements') +
      rf('Travail pour 100 m²', `${nf0.format(c.h)} h`, 'par an') +
      rf('Récolte', esc(c.saison), '', false, 'wide');
  } else {
    const an = eff(c,'anim'), pc = c.pluieMax >= 400 ? ['ok','Supporte bien'] : c.pluieMax >= 250 ? ['mid','Moyen'] : ['no','Craint la pluie'];
    h = rf('De la plantation à la récolte', `${eff(c,'cycle')} jours`, `récolte pendant ${c.recS} semaine${c.recS>1?'s':''}`, mine('cycle')) +
      (DENS[c.id] ? rf('Plants', `${nfD(DENS[c.id].n)} /m²`, `${DENS[c.id].r} × ${DENS[c.id].p} cm`) : '') +
      rf('Rendement', `${nf1.format(eff(c,'rdt'))} kg/m²`, 'bonnes conditions, avant les pertes', mine('rdt')) +
      rf('Prix moyen sur l’année', `${nf2.format(baseEstim(c))} €/kg`, prix, mine('prix')) +
      rf('Achats', `${nf1.format(eff(c,'cout'))} €/m²`, `dont plants ${nf1.format(eff(c,'pl'))} €`, mine('cout')) +
      rf('Travail pour 100 m²', `${nf0.format(eff(c,'h'))} h`, '', mine('h')) +
      rf('Pertes animaux et ravageurs', `${nf0.format(an*100)} %`, `<span class="verdict ${an <= .08 ? 'faible' : an <= .12 ? 'mid' : 'no'}">${an <= .08 ? 'faibles' : an <= .12 ? 'moyennes' : 'fortes'}</span>`, mine('anim')) +
      rf('Pluie', `<span class="verdict ${pc[0]}">${pc[1]}</span>`, '') +
      rf('Soleil', `<span class="verdict faible">${c.sol>=170?'Plein soleil':c.sol>=140?'Bon soleil':c.sol>=115?'Soleil moyen':'Supporte l’ombre'}</span>`, '');
  }
  $('#dRef').innerHTML = `<h4>Chiffres de référence</h4><p class="small muted">${c.perenne ? 'Ordres de grandeur : comparez avec vos arbres.' : 'En plein champ, sol moyen, pression moyenne des animaux. Ce sont des ordres de grandeur : remplacez-les par vos chiffres dans « Ajuster à ma ferme » plus bas.'}</p><dl class="refs">${h}</dl>`;
}
function gatePanel(c){ // la fiche détaillée est réservée au Pro : « détail » pour les légumes, « verger » pour les fruits
  const det = $('#detail'), f = c.perenne ? 'verger' : 'detail_culture'; if (det.dataset.pro === f) return;
  det.dataset.pro = f; const g = det.querySelector(':scope > .pro-gate'); if (g) g.remove(); if (PRO.verrous) PRO.verrous();
}

/* ---------- Marché saturé ----------
   Signal 1 : la récolte tombe quand le prix est d'habitude bas (beaucoup de producteurs récoltent en même temps).
   Signal 2 : le dernier relevé DAAF est nettement sous celui des semaines précédentes (marché chargé en ce moment). */
const satCache = new Map(), yrCache = new Map();
function priceIdx(c, h0, h1){
  let yr = yrCache.get(c.id); if (yr == null){ let a = 0; for (let w=0; w<52; w++) a += priceW(c, MKT[REF], w); yr = a/52; yrCache.set(c.id, yr); }
  let s = 0, k = 0; for (let w=h0; w<=h1; w++){ s += priceW(c, MKT[REF], w); k++; }
  return yr > 0 && k ? (s/k)/yr : 1;
}
function daafTrend(c){
  const r = (OFFICIEL.releves||[]).filter(x=>x.produit===c.id && (!x.marche || x.marche===TERR_ID) && +x.prix>0).sort((a,b)=>a.date.localeCompare(b.date));
  if (r.length < 5) return null;
  const last = r[r.length-1], prev = r.slice(-9,-1), ref = prev.reduce((q,x)=>q + +x.prix, 0)/prev.length;
  if (Date.now() - new Date(last.date+'T12:00:00') > 35*864e5) return null; // relevé trop ancien pour parler du marché « en ce moment »
  return {d:new Date(last.date+'T12:00:00'), prix:+last.prix, ref, ch:+last.prix/ref - 1};
}
function saturation(s){
  const c = s.c, key = c.id+'|'+s.p; let r = satCache.get(key); if (r) return r;
  if (c.perenne){ const pi = priceIdx(c, 0, 3), tr = daafTrend(c); r = {pi, tr, harvest: pi <= .92, now: !!(tr && tr.ch <= -.12), altW:-1, alt:null}; r.on = r.harvest || r.now; satCache.set(key, r); return r; }
  const pi = priceIdx(c, s.h0, s.h1), tr = daafTrend(c);
  r = {pi, tr, harvest: pi <= .92, now: !!(tr && tr.ch <= -.12)};
  r.on = r.harvest || (r.now && s.h0 - s.p <= 10);
  if (r.on){
    let bw = -1; for (let w=Math.max(1, s.p-26); w<Math.min(52, s.p+27); w++){ if (w===s.p) continue; const g = GRID[c.id][w];
      if (g.val > 0 && priceIdx(c, g.h0, g.h1) >= 1 && (bw < 0 || g.score > GRID[c.id][bw].score)) bw = w; }
    r.altW = bw;
    const alt = visible().filter(x=>x.id!==c.id).map(x=>GRID[x.id][s.p]).filter(g=>g.val > 0 && priceIdx(g.c, g.h0, g.h1) >= 1.02).sort((a,b)=>b.score-a.score)[0];
    r.alt = alt ? alt.c : null;
  }
  satCache.set(key, r); return r;
}
const nomCourt = c => c.nom.replace(/ \(.*\)/,'');
function satText(s, r){
  const t = [];
  if (r.harvest) t.push(s.c.perenne ? `c’est la pleine saison, le prix est d’habitude ${pct(1-r.pi)} plus bas que le reste de l’année` : `la récolte tombe quand tout le monde en a, le prix est d’habitude ${pct(1-r.pi)} plus bas que le reste de l’année`);
  if (r.now && s.h0 - s.p <= 10) t.push(`le marché est chargé en ce moment, ${pct(-r.tr.ch)} moins cher que les semaines d’avant (relevé DAAF du ${fd(r.tr.d)})`);
  return t.map(x=>x.charAt(0).toUpperCase() + x.slice(1)).join('. ');
}
function satAlt(s, r){
  if (s.c.perenne) return 'Mieux : étaler les ventes sur plusieurs marchés, vendre à la ferme ou transformer (jus, confiture, sirop).';
  const a = [];
  if (r.altW >= 0) a.push(`planter ${r.altW > s.p ? 'plus tard, ' : ''}la semaine du ${fd(weekDate(r.altW))}`);
  if (r.alt) a.push(`choisir un autre légume : ${nomCourt(r.alt).toLowerCase()}`);
  return a.length ? 'Mieux : ' + a.join(', ou ') + '.' : 'Vendez en petites quantités et sur plusieurs marchés.';
}
function satChip(s){
  if (!PRO.a('alertes')) return '';
  const r = saturation(s); if (!r.on) return '';
  return `<span class="sat"><span class="sat-ic" aria-hidden="true"></span><span><b>Marché saturé.</b> ${esc(satText(s, r))}. ${esc(satAlt(s, r))}</span></span>`;
}

/* ---------- Où vendre ---------- */
function renderVendre(){
  const vis = visible(), top = vis.map(c=>GRID[c.id][0]).sort((a,b)=>b.score-a.score)[0];
  const id = (CROP[state.crop] && state.cats[CROP[state.crop].cat]) ? state.crop : (top ? top.c.id : vis[0].id);   // même choix que « Fiche d’un fruit ou d’un légume »
  $('#vCrop').innerHTML = Object.entries(CATS).filter(([k])=>state.cats[k]).map(([k,v])=>`<optgroup label="${esc(v.nom)}">${ALL.filter(c=>c.cat===k).map(c=>`<option value="${c.id}">${esc(c.nom)}</option>`).join('')}</optgroup>`).join('');
  $('#vCrop').value = id;
  const c = CROP[id], V = c.perenne ? vergerCalc(c) : null;
  const s = V ? {c, p:0, h0:0, h1:3, trips:V.trips, fuelP:V.fuelP, mk:V.mkNow, rdt:V.rdt} : GRID[id][0], sold = total(s.rdt)*state.vendu/100;
  $('#vWhen').innerHTML = V ? `Arbres en production : environ <b>${nf0.format(total(V.rdt))} ${Uq(c)} par an</b> sur ${nf0.format(state.surface)} m², dont ${nf0.format(sold)} à vendre en ${V.trips} jours de marché par an. Prix attendus ces 4 prochaines semaines.`
    : `Planté cette semaine : récolte ${esc(plage([s.h0, s.h1]))}, environ <b>${nf0.format(total(s.rdt))} kg</b>, dont ${nf0.format(sold)} kg à vendre en ${s.trips} jours de marché.`;
  const mk = s.mk.slice().sort((a,b)=>b.net-a.net), best = mk[0], carb = state.fuel==='gazole' ? 'gazole' : 'sans plomb';
  const bd = (t, k = 'n') => `<span class="bd ${k}">${esc(t)}</span>`;
  const mcard = m=>{
    const temps = Math.max(0, m.prix - m.tr - m.net);
    const ux = U(c)==='kg' ? 'kg' : 'pièce', cal = CAL[c.id] && CAL[c.id][m.m.id];
    let trajet;   // une ligne : d'où vient le coût du transport
    if (m.m.local) trajet = 'Vente à la ferme, pas de trajet';
    else if (LOC.mode==='fret') trajet = `Transport ${nf2.format(FRET_KG)} €/kg, ${eur(state.place)} de place par marché`;
    else { const fuelE = 2*m.km*state.conso/100*s.fuelP; trajet = `À ${nf0.format(m.km)} km, ${eur(2*m.km*(state.conso/100*s.fuelP + state.usure) + state.place)} par jour de marché${fuelE >= .5 ? `, dont ${eur(fuelE)} de ${carb}` : ''}`; }
    return `<li class="mcard${m===best?' best':''}">
      <span class="m-top"><span class="m-name">${esc(m.m.nom)}</span>${m===best?'<span class="badge">le meilleur</span>':''}</span>
      <span class="m-net ${m.net<0?'perte':'gain'}">${nf2.format(m.net)} €<small> ${Upar(c)} pour vous</small></span>
      <span class="bd-row">${bd(`Vendu ${nf2.format(m.prix)} €/${ux}`)}${m.tr>0 ? bd(`− Transport ${nf2.format(m.tr)} €`, 'w') : ''}${temps>.005 ? bd(`− Temps de vente ${nf2.format(temps)} €`, 'w') : ''}</span>
      <span class="m-info"><span>${esc(trajet)}</span>${cal ? `<span>Relevé DAAF du ${esc(fd(cal.last.date))} : ${nf2.format(cal.last.prix)} €/${ux}</span>` : ''}</span></li>`; };
  $('#vList').innerHTML = mk.slice(0,3).map(mcard).join(''); $('#vList2').innerHTML = mk.slice(3).map(mcard).join('');
  $('#vMore').hidden = mk.length <= 3; $('#vMoreSum').textContent = `Voir les ${mk.length-3} autres marchés`;
  const r = saturation(s), nom = nomCourt(c);
  $('#vSat').innerHTML = r.on ? `<p class="sat big"><span class="sat-ic" aria-hidden="true"></span><span><b>Marché saturé pour ${esc(nom.toLowerCase())}.</b> ${esc(satText(s, r))}. ${esc(satAlt(s, r))}</span></p>` : '';
  const second = mk[1], F = FUEL[state.fuel], dn = DERNIER[c.id], anyReal = s.mk.some(m=>m.src!=='estim');
  const lab = (t, ...x) => { const l = x.filter(Boolean); return l.length ? `<div class="pa-l"><b>${esc(t)}</b><span class="bd-row">${l.join('')}</span></div>` : ''; };   // une ligne : un titre, puis des pastilles
  const ecartM = second && best.net > second.net ? `${eur((best.net-second.net)*sold)} de plus que ${second.m.nom} ${V ? 'par an' : 'sur toute la récolte'}` : '';
  const sens = r.tr && !r.on ? bd(`Prix ${pct(Math.abs(r.tr.ch))} ${r.tr.ch>=0 ? 'plus haut' : 'plus bas'} que les semaines d’avant`, r.tr.ch>=0 ? 'g' : 'w') : '';
  $('#vNote').innerHTML =
    lab(`${nom} : prix relevés`, ...(dn ? [bd(`DAAF du ${fd(dn.d)} : ${nf2.format(dn.prix)} ${Up(c)} en moyenne ${TERR.en}`), dn.min && dn.max && bd(`de ${nf2.format(dn.min)} à ${nf2.format(dn.max)} €${dn.obs ? `, le plus souvent ${nf2.format(dn.obs)} €` : ''}`), sens] : [bd('Pas encore de relevé DAAF pour ce produit : prix estimés', 'w')]),
      !anyReal && bd('Sans relevés, les marchés côtiers ont le même prix estimé : le transport les départage', 'w')) +
    (r.on || !r.tr ? '' : lab(`${nom} : marché saturé ?`, r.now && bd('Marché chargé en ce moment', 'w'), bd(V ? 'Aucun en vue ces prochaines semaines' : `Aucun en vue pour une récolte ${plage([s.h0, s.h1])}`, 'g'))) +
    lab('Où vendre le mieux', bd(best.m.nom, 'g'), ecartM && bd(ecartM)) +
    (LOC.mode==='fret' ? '' : lab('Frais de route', bd(`${carb.charAt(0).toUpperCase() + carb.slice(1)} à ${nf2.format(F.last.v)} €/L (${moisCle(F.last.k)}, prix préfectoral)`), bd(`${nf1.format(state.conso)} L/100 km`), bd('Prix supposé stable jusqu’à la récolte'))) +
    '<p class="small muted">Réglez votre véhicule et vos frais dans « Mes réglages ».</p>';
}
function bestWeek(id){ const a = GRID[id]; let b = 0; for (let i=1;i<52;i++) if (a[i].score > a[b].score) b = i; return b; }
const visible = () => CULTURES.filter(c=>state.cats[c.cat]);
const total = v => v*state.surface;

/* ---------- Réglages ---------- */
function initControls(){
  $('#lieu').innerHTML = ZONES.map(z=>`<optgroup label="${esc(z.nom)}">${NODES.filter(n=>n.zone===z.id).map(n=>`<option value="${n.id}">${esc(n.nom)}</option>`).join('')}</optgroup>`).join('') + '<option value="__pos" hidden>Position choisie</option>';
  $('#cats').innerHTML = Object.entries(CATS).map(([k,v])=>`<button type="button" class="chip" data-v="${k}"><span class="cat-dot" style="background:${CAT_COL[k]}"></span>${esc(v.nom)}</button>`).join('');
  $('#lieu').addEventListener('change', e=>{ if (e.target.value==='__pos') return; state.lieu = {mode:'node', id:e.target.value}; update(); });
  const setPos = (mode, lat, lon) => { if (!inTerr(lat, lon)){ $('#lieuInfo').textContent = `Cette position est hors ${TERR.de} : choisissez votre commune dans la liste.`; return; } state.lieu = {mode, lat, lon}; update(); };
  $('#gps').addEventListener('click', ()=>{
    const fail = () => { $('#lieuInfo').textContent = 'Impossible de vous localiser ici. Ça marche dans l’appli installée sur votre téléphone. Sinon, choisissez votre commune dans la liste.'; };
    try { if (!navigator.geolocation) return fail(); $('#lieuInfo').textContent = 'Recherche de votre position, un instant.';
      navigator.geolocation.getCurrentPosition(pos=>setPos('gps', pos.coords.latitude, pos.coords.longitude), fail, {enableHighAccuracy:true, timeout:15000, maximumAge:600000}); } catch(e){ fail(); }
  });
  $('#coordGo').addEventListener('click', ()=>{ const num = v => parseFloat(String(v).replace(',','.').replace(/[^0-9.\-]/g,'')); setPos('coords', num($('#lat').value), num($('#lon').value)); });
  const seg = (id, key) => $(id).addEventListener('click', e=>{ const b = e.target.closest('button'); if (!b) return; state[key] = b.dataset.v; update(); });
  seg('#conduite','conduite'); seg('#fuel','fuel'); seg('#mo','mo'); seg('#metric','metric'); seg('#scenario','scenario'); seg('#pression','pression'); seg('#tri','tri');
  $('#profilSel').addEventListener('click', e=>{ const b = e.target.closest('button'); if (!b) return; const avant = state.profil; state.profil = b.dataset.v; update();
    if (NIVEAU[state.profil] >= 2 && NIVEAU[state.profil] > (NIVEAU[avant] || 1) && window.PRO && window.PRO.proposer) window.PRO.proposer(null, NIVEAU[state.profil]); });
  $('#meca').addEventListener('click', e=>{ const b = e.target.closest('button'); if (!b || !MECA[b.dataset.v]) return; state.meca = b.dataset.v; state.hmod = MECA[b.dataset.v].pct; update(); });
  $('#cats').addEventListener('click', e=>{ const b = e.target.closest('button'); if (!b) return; const k=b.dataset.v; const on = CAT_ORD.filter(x=>state.cats[x]).length; if (k!=='verger' && state.cats[k] && on===1) return; state.cats[k] = !state.cats[k]; if (!state.cats[CROP[state.crop].cat]) state.crop = visible()[0].id; update(); });
  let t; const deb = fn => { clearTimeout(t); t = setTimeout(fn, 300); };
  const curParc = () => state.parcelles.find(q=>q.id===state.parcelle);
  $('#surface').addEventListener('input', e=>{ const v = parseFloat(e.target.value); if (v>0){ state.surface = v; const pc = curParc(); if (pc) pc.surface = v; deb(update); } });
  $('#basse').addEventListener('input', e=>{ state.basse = +e.target.value; $('#basseV').textContent = state.basse+' %'; const pc = curParc(); if (pc) pc.basse = state.basse; deb(update); });
  $('#parcSel').addEventListener('change', e=>{ state.parcelle = e.target.value; const pc = curParc(); if (pc){ state.surface = pc.surface; state.basse = pc.basse; } update(); });
  $('#plCult').innerHTML = Object.entries(CATS).map(([k,v])=>`<optgroup label="${esc(v.nom)}">${ALL.filter(c=>c.cat===k).map(c=>`<option value="${c.id}">${esc(c.nom)}</option>`).join('')}</optgroup>`).join('');
  $('#plDate').value = isoDay(new Date());
  /* Détails facultatifs de la fiche de plantation (plan Pro) : écartement choisi, orientation des rangs, soleil */
  const extras = () => { const o = {}; if (!PRO.a('fiche_plantation')) return o;
    const r = parseFloat($('#plR').value), p = parseFloat($('#plP').value); if (r>0 && p>0) o.ecart = {r, p};
    if ($('#plOrient').value) o.orient = $('#plOrient').value; if ($('#plExpo').value) o.expo = $('#plExpo').value; return o; };
  function planter(P, parc, cult, date, surf, ex){ // enregistre une plantation, renvoie la phrase qui dit quand récolter
    const c = CROP[cult];
    if (c.perenne){ const d1 = new Date(date+'T12:00:00'); d1.setMonth(d1.getMonth() + Math.round(c.ans*12));
      state.plantations.push(Object.assign({id:uid(), parcelle:parc, culture:cult, date, surface:surf, recolteDate: isoDay(d1), ventes:[]}, ex));
      return `première récolte vers ${MOISL[d1.getMonth()]} ${d1.getFullYear()}`; }
    const keep = {parcelle:state.parcelle, surface:state.surface, basse:state.basse};
    state.parcelle = parc; state.surface = surf; state.basse = P.basse; resolveLoc(); rotCache.clear(); priceCache.clear();
    const pw = Math.round((new Date(date+'T12:00:00') - START)/(7*86400000)), sm = aggregate(c, pw);
    state.plantations.push(Object.assign({id:uid(), parcelle:parc, culture:cult, date, surface:surf, predRdt: sm.rdt/(PERSO_F[cult] ? PERSO_F[cult].f : 1), recolteDate: isoDay(weekDate(sm.h0)), ventes:[]}, ex));
    Object.assign(state, keep);
    return `récolte vers le ${fd(weekDate(sm.h0))}, environ ${nf0.format(sm.rdt*surf)} kg`;
  }
  $('#plParc').addEventListener('change', lieuAutre);
  $('#plForm').addEventListener('submit', e=>{ e.preventDefault(); let parc = $('#plParc').value, P = state.parcelles.find(q=>q.id===parc), neuf = '';
    if (parc === AUTRE){ // un emplacement qui n'est pas une parcelle déclarée : il rejoint la liste des parcelles, à placer sur le plan plus tard
      const nom = $('#plLieu').value.trim() || 'Autre emplacement', su = parseFloat($('#plSurf').value);
      if (!(su > 0)){ $('#plMsg').textContent = 'Indiquez la surface plantée, en m².'; return; }
      P = state.parcelles.find(q=>q.nom.toLowerCase() === nom.toLowerCase());
      if (!P){ P = {id:uid(), nom, surface:Math.round(su), basse:0}; state.parcelles.push(P); neuf = ` L’emplacement « ${nom} » est ajouté à vos parcelles : vous pourrez le placer sur le plan plus tard.`; }
      parc = P.id; $('#plLieu').value = '';
    }
    if (!P){ $('#plMsg').textContent = 'Choisissez où vous plantez.'; return; }
    const cult = $('#plCult').value, date = $('#plDate').value || isoDay(new Date()), surf = parseFloat($('#plSurf').value) || P.surface, ex = extras();
    const as = PRO.a('fiche_plantation') ? $('#plAssoc').value : '';
    if (as && as !== cult && !CROP[cult].perenne && !CROP[as].perenne){ // deux cultures sur la même planche : deux lignes du carnet reliées entre elles
      const part = Math.min(90, Math.max(5, parseFloat($('#plPart').value) || 30)), s2 = Math.round(surf*part/100), s1 = surf - s2, gid = uid();
      const m1 = planter(P, parc, cult, date, s1, Object.assign({assoc:gid}, ex)), m2 = planter(P, parc, as, date, s2, Object.assign({assoc:gid}, ex));
      $('#plMsg').textContent = `C’est noté : ${CROP[cult].nom} (${nf0.format(s1)} m²) associé à ${CROP[as].nom} (${nf0.format(s2)} m²) sur « ${P.nom} ». ${CROP[cult].nom} : ${m1}. ${CROP[as].nom} : ${m2}.${neuf}`;
    } else $('#plMsg').textContent = `C’est noté : ${CROP[cult].nom} sur « ${P.nom} ». ${planter(P, parc, cult, date, surf, ex).replace(/^./, m=>m.toUpperCase())}.${neuf}`;
    update(); });
  const plArbre = () => { const c = CROP[$('#plCult').value]; $('#plArbreInfo').hidden = !(c && c.perenne); };
  const plAssocInfo = () => { const c = $('#plCult').value, a = $('#plAssoc').value, el = $('#plAssocInfo'); if (!el) return;
    if (!a){ el.textContent = 'Laissez « Aucune » si vous ne plantez qu’une culture. Sinon, indiquez la part de la planche réservée à la culture associée.'; return; }
    if (a === c){ el.textContent = 'Choisissez une culture différente.'; return; }
    if (!CROP[c] || !CROP[a]){ el.textContent = ''; return; }
    el.textContent = (BONS_DE[c]||[]).includes(a) ? `${CROP[a].nom} est un bon voisin de ${CROP[c].nom} : bonne association.` : (RAV_VOIS[c] && RAV_VOIS[c].has(a)) ? `Attention : ${CROP[a].nom} et ${CROP[c].nom} attirent les mêmes insectes. Séparez-les si vous le pouvez.` : `Pas d’effet particulier connu entre ${CROP[c].nom} et ${CROP[a].nom}.`; };
  const plEcartInfo = () => { const id = $('#plCult').value, v = VERGER.find(q => q.id === id), d = DENS[id] || (v && v.d), el = $('#plEcartInfo'); if (!el) return; $('#plR').placeholder = d ? `conseillé ${d.r}` : ''; $('#plP').placeholder = d ? `conseillé ${d.p}` : '';
    el.textContent = d ? `Repère de l’appli pour ${v ? 'cet arbre' : 'ce légume'} : ${v ? ecartArbre(v) : ecart(CROP[id])}. Notez ce que vous avez réellement fait : cela aide à comparer les rendements.` : ''; };
  $('#plAssoc').innerHTML = '<option value="">Aucune culture associée</option>' + Object.entries(CATS).filter(([k])=>k!=='verger').map(([k,v])=>`<optgroup label="${esc(v.nom)}">${ALL.filter(c=>c.cat===k).map(c=>`<option value="${c.id}">${esc(c.nom)}</option>`).join('')}</optgroup>`).join('');
  $('#plCult').addEventListener('change', ()=>{ plAssocInfo(); plEcartInfo(); plArbre(); }); plArbre(); $('#plAssoc').addEventListener('change', plAssocInfo); plAssocInfo(); plEcartInfo();
  $('#ferme').addEventListener('click', e=>{ const b = e.target.closest('[data-act]'); if (!b) return; const id = b.dataset.id, act = b.dataset.act;
    const confirm2 = () => { if (b.dataset.ok==='1') return true; b.dataset.ok = '1'; b.textContent = 'Confirmer la suppression'; return false; };
    if (act==='delpl'){ if (!confirm2()) return; state.plantations = state.plantations.filter(x=>x.id!==id); update(); }
    else if (act==='rec'){ const row = b.closest('.act'), kg = parseFloat(row.querySelector('[data-in="kg"]').value), fin = row.querySelector('[data-in="kfin"]').value, x = state.plantations.find(q=>q.id===id); if (x && kg>=0){ x.recolteKg = kg; if (fin) x.recolteFin = fin; update(); } }
    else if (act==='vente'){ const row = b.closest('.act'), kg = parseFloat(row.querySelector('[data-in="vkg"]').value), prix = parseFloat(String(row.querySelector('[data-in="vprix"]').value).replace(',','.')), x = state.plantations.find(q=>q.id===id);
      if (x && kg>0 && prix>0){ const date = row.querySelector('[data-in="vdate"]').value || isoDay(new Date()), marche = row.querySelector('[data-in="vmar"]').value;
        const pp = prixAnnonce(x.culture, marche, date); // ce que l'appli annonçait pour ce marché à cette date, avant d'apprendre de cette vente
        (x.ventes = x.ventes || []).push({date, kg, prix, marche, predPrix: pp > 0 ? Math.round(pp*100)/100 : undefined}); update(); } }
    else if (act==='delv'){ if (!confirm2()) return; const x = state.plantations.find(q=>q.id===id); if (x && x.ventes){ x.ventes.splice(+b.dataset.i, 1); update(); } }
  });
  $('#vendu').addEventListener('input', e=>{ const v = parseFloat(e.target.value); if (v>=10 && v<=100){ state.vendu = v; deb(update); } });
  const numIn = (id, key, lo, hi) => $('#'+id).addEventListener('input', e=>{ const v = parseFloat(String(e.target.value).replace(',','.')); if (v>=lo && v<=hi){ state[key] = v; deb(update); } });
  numIn('taux','taux',0,300); numIn('conso','conso',2,60); numIn('trips','trips',1,14); numIn('place','place',0,500); numIn('usure','usure',0,2);
  $('#dWeek').addEventListener('input', e=>{ state.week = +e.target.value; renderDetail(); markHeatSel(); });
  $('#goBest').addEventListener('click', ()=>{ state.week = bestWeek(state.crop); renderDetail(); markHeatSel(); });
  $('#ycal').addEventListener('click', e=>{ const b = e.target.closest('.yc'); if (!b) return; if (e.detail && drag.fait) { drag.fait = false; return; } pickWeek(+b.dataset.week); });
  // Sur téléphone les 52 semaines tiennent dans l'écran : on choisit en posant le doigt, et on le glisse pour ajuster
  const drag = {on:false, fait:false};
  const weekAt = e => { const cs = $('#ycal').querySelectorAll('.yc'); if (cs.length < 52) return -1; const a = cs[0].getBoundingClientRect(), z = cs[51].getBoundingClientRect(); const x = (e.clientX - a.left) / (z.right - a.left); return Math.max(0, Math.min(51, Math.floor(x * 52))); };
  const pickWeek = w => { if (w < 0 || w === state.week) return; state.week = w; renderDetail(); markHeatSel(); };
  $('#ycal').addEventListener('pointerdown', e=>{ if (e.pointerType === 'mouse' || !e.target.closest('.yc')) return; drag.on = true; drag.fait = false; });
  $('#ycal').addEventListener('pointermove', e=>{ if (!drag.on || e.pointerType === 'mouse') return; const w = weekAt(e); if (w >= 0 && w !== state.week){ drag.fait = true; pickWeek(w); } });
  ['pointerup','pointercancel'].forEach(t => window.addEventListener(t, ()=>{ drag.on = false; }));
  $('#dVerger').addEventListener('click', e=>{ if (!e.target.closest('#vgPlante')) return; $('#plCult').value = state.crop; $('#plDate').value = isoDay(new Date()); $('#plSurf').value = state.surface; if (state.parcelle) $('#plParc').value = state.parcelle;
    allerCultures(); });
  $('#jePlante').addEventListener('click', ()=>{ $('#plCult').value = state.crop; $('#plDate').value = isoDay(sowDay(CROP[state.crop], state.week).d); $('#plSurf').value = state.surface; if (state.parcelle) $('#plParc').value = state.parcelle;
    allerCultures(); });
  const AK = {aRdt:'rdt',aPrix:'prix',aCout:'cout',aCycle:'cycle',aAnim:'anim',aH:'h'};
  Object.keys(AK).forEach(id=>{
    $('#'+id).addEventListener('change', e=>{ const key = AK[id]; let v = parseFloat(String(e.target.value).replace(',','.'));
      const o = state.overrides[state.crop] = state.overrides[state.crop] || {};
      if (key==='anim'){ if (v>=0 && v<=90) o.anim = v/100; else delete o.anim; } else { if (v>0) o[key] = v; else delete o[key]; }
      if (!Object.keys(o).length) delete state.overrides[state.crop];
      update(); });
  });
  $('#aReset').addEventListener('click', ()=>{ delete state.overrides[state.crop]; update(); });
  $('#vCrop').addEventListener('change', e=>choisirCulture(e.target.value));
}
/* La phrase sous l'emplacement : où l'on est, les marchés les plus proches, la zone de pluie et de soleil */
function texteLieu(){
  const dd = MARCHES.filter(m=>!m.local).map(m=>({m, d:LOC.dist[m.id]})).sort((a,b)=>a.d-b.d);
  return LOC.mode==='fret' ? `${LOC.label}. Pas de route jusqu’à la côte, le transport par pirogue ou avion est compté ${nf2.format(FRET_KG)} €/kg. Pluie et soleil de la zone ${zone().nom}.`
    : `${LOC.label}. Marchés les plus proches : ${dd.slice(0,3).map(x=>x.m.nom+' à '+nf0.format(x.d)+' km').join(', ')}. Pluie et soleil de la zone ${zone().nom}.`;
}
function syncControls(){
  $('#lieu').value = state.lieu.mode==='node' ? state.lieu.id : '__pos';
  $('#lieuInfo').textContent = texteLieu();
  $('#basse').value = state.basse; $('#basseV').textContent = state.basse + ' %';
  $('#solInfo').textContent = `Près de ${LOC.near.nom}, la terre haute est surtout du ${SOLS[SOILFX.haut].nom} et la terre basse de l’${SOLS[SOILFX.bas].nom}.`;
  $('#parcSel').innerHTML = '<option value="">Nouvelle parcelle (sans historique)</option>' + state.parcelles.map(q=>`<option value="${q.id}">${esc(q.nom)} (${nf0.format(q.surface)} m²)</option>`).join('');
  $('#parcSel').value = state.parcelles.some(q=>q.id===state.parcelle) ? state.parcelle : '';
  const F = FUEL[state.fuel]; $('#fuelInfo').textContent = `${state.fuel==='gazole'?'Gazole':'Sans plomb'} à ${nf2.format(F.last.v)} € le litre en ${moisCle(F.last.k)}, prix fixé par la préfecture.`;
  $('#mecaInfo').textContent = MECA_INFO[state.meca] || MECA_INFO.moto;
  document.body.dataset.niv = niveau();
  $('#profilInfo').textContent = PROFIL_INFO[state.profil] || 'Choisissez ce qui vous intéresse : l’accueil n’affiche que ce qu’il vous faut.';
  $('#plusTitre').textContent = $('#navPlus').textContent = niveau() === 1 ? 'Calendrier et climat' : 'En savoir plus';
  for (const [id,key] of [['#conduite','conduite'],['#metric','metric'],['#scenario','scenario'],['#pression','pression'],['#tri','tri'],['#fuel','fuel'],['#mo','mo'],['#meca','meca'],['#profilSel','profil']])
    document.querySelectorAll(id+' button').forEach(b=>b.setAttribute('aria-pressed', b.dataset.v===state[key]));
  document.querySelectorAll('#cats button').forEach(b=>b.setAttribute('aria-pressed', !!state.cats[b.dataset.v]));
  for (const id of ['surface','vendu','conso','trips','place','usure','taux']) if (document.activeElement !== $('#'+id)) $('#'+id).value = state[id];
  $('#semaineTxt').textContent = 'Semaine du ' + fdy(START);
  $('#scenInfo').textContent = state.scenario==='prudent'
    ? 'Les sommes affichées sont celles d’une mauvaise année. 4 années sur 5 font mieux.'
    : 'Les sommes affichées sont celles d’une année normale.';
  // Résumé des réglages : toujours visible, même quand le volet est fermé
  const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
  $('#pLieu').textContent = LOC.label; $('#pLieuS').textContent = 'zone ' + ZONE[state.zone].nom;
  $('#pCond').textContent = cap(CONDUITE_TXT[state.conduite]);
  $('#pSurf').textContent = nf0.format(state.surface) + ' m²';
  $('#pSurfS').textContent = (MECA[state.meca] || MECA.moto).nom.toLowerCase();
  $('#pVeh').textContent = `${state.fuel==='gazole'?'Diesel':'Essence'}, ${nfL.format(state.conso)} L aux 100 km`;
  $('#pVehS').textContent = `${nf2.format(F.last.v)} € le litre en ce moment`;
  $('#metricInfo').textContent = state.metric==='mois'
    ? 'Ce que rapporte chaque mois où la terre est occupée. Pratique pour comparer une laitue (2 mois) et une igname (10 mois).'
    : 'Ce que rapporte une récolte entière, quelle que soit sa durée. Utile si la place ne manque pas.';
  /* Chaque groupe de réglages dit où il en est sur sa ligne : on voit tout d'un coup d'œil sans rien ouvrir */
  const bas = t => t.charAt(0).toLowerCase() + t.slice(1), act = id => { const b = document.querySelector(`#${id} button[aria-pressed="true"]`); return b ? b.textContent.trim() : ''; };
  $('#vProfil').textContent = act('profilSel') || 'Tout afficher';
  $('#vExpl').textContent = `${LOC.label}, ${bas($('#pCond').textContent)}, ${$('#pSurf').textContent}`;
  $('#vTrav').textContent = `${act('meca')}, ${bas(act('mo'))}`;
  $('#vVente').textContent = `${state.vendu} % vendu, ${nfL.format(state.conso)} L aux 100 km, ${state.fuel==='gazole'?'diesel':'essence'}`;
  $('#vAutre').textContent = `Nuisibles : ${bas(act('pression').split(' (')[0])}, prudence : ${bas(act('scenario'))}`;
}
/* Un seul groupe ouvert à la fois : on avance réglage par réglage. En fermant les réglages, tout se replie. */
document.querySelectorAll('.set-grp').forEach(g => g.addEventListener('toggle', () => { if (g.open) document.querySelectorAll('.set-grp').forEach(o => { if (o !== g) o.open = false; }); }));
$('#settings').addEventListener('toggle', e => { if (!e.target.open) document.querySelectorAll('.set-grp').forEach(g => { g.open = false; }); });

/* ---------- Cette semaine ---------- */
function nextFav(c, from){ for (let i=0;i<30;i++){ const d = new Date(from); d.setDate(d.getDate()+i); if (moonFav(c,d)) return d; } return null; }
function sowLine(s){
  const sd = sowDay(s.c, s.p);
  if (!sd.fav){ const n = nextFav(s.c, weekDate(s.p)); return `Lune défavorable cette semaine${n?' : prochain jour favorable le '+fd(n):''}`; }
  return `Planter le ${JOURS[sd.d.getDay()]} ${fd(sd.d)} (lune ${s.c.lune==='bas'?'décroissante':'croissante'})`;
}
function reasonShort(s){
  const f = [[s.L.pluie,'Trop de pluie'],[s.L.hum,'Trop humide, maladies'],[s.L.sec,'Trop sec sans arrosage'],[s.L.chaleur,'Trop chaud'],[s.L.soleil,'Pas assez de soleil']].sort((a,b)=>b[0]-a[0])[0];
  if (f[0] > .12) return `${f[1]} : −${pct(f[0])} de récolte`;
  if (s.si < .95) return `Prix bas à la récolte (${pct(s.si-1)})`;
  return 'Période moins favorable';
}
const causeCourte = s => s.cause.startsWith('mauvaise') ? 'météo' : (s.cause.startsWith('prix') ? 'prix bas' : 'météo et prix');
function moonShort(s){
  const sd = sowDay(s.c, s.p);
  if (sd.fav) return `Lune : planter le ${JOURS[sd.d.getDay()].slice(0,3)}. ${fd(sd.d)}`;
  const n = nextFav(s.c, weekDate(s.p)); return n ? `Lune : attendre le ${fd(n)}` : 'Lune : pas de jour favorable proche';
}
const eurC = v => `<span class="${v<0?'perte':'gain'}">${eur(v)}</span>`;
let nowShown = 3, nowSig = '', nowTop = [], nowCard = null;
function prixPorteur(s){
  const c = s.c; if (c.perenne) return '';
  const pi = priceIdx(c, s.h0, s.h1); if (pi < 1.08) return '';
  const bw = bestWeek(c.id), hors = bw > 0 && GRID[c.id][bw].val > s.val*1.4;
  return `<span class="sat opp"><span class="sat-ic" aria-hidden="true"></span><span><b>${hors ? 'Hors saison qui peut payer.' : 'Prix porteur.'}</b> La récolte tombe à une période où ce légume est plus rare : prix attendu ${pct(pi-1)} au-dessus de sa moyenne de l’année.</span></span>`;
}
function drawNow(){
  const libre = PRO.a('liste_complete'), formule = PRO.formule ? PRO.formule('liste_complete') : 'Pro', nb = nowTop.length, n = Math.min(libre ? nowShown : 3, nb), reste = nb - n, btn = $('#recoMoreBtn');
  $('#recoList').innerHTML = nb ? nowTop.slice(0,n).map(nowCard).join('') : '<p class="muted">Aucune culture rentable cette semaine avec ces réglages. Essayez une autre façon de cultiver ou regardez le calendrier.</p>';
  btn.hidden = reste <= 0;
  btn.textContent = !libre ? (reste === 1 ? `Voir le légume suivant avec ${formule}` : `Voir les ${reste} autres légumes avec ${formule}`) : reste > 3 ? 'Voir 3 légumes de plus' : reste === 1 ? 'Voir le dernier légume' : `Voir les ${reste} derniers légumes`;
  $('#recoCount').textContent = !nb ? '' : reste > 0 ? `${n} légumes sur ${nb} rentables cette semaine` : nb === 1 ? 'Le seul légume rentable cette semaine' : `Les ${nb} légumes rentables cette semaine sont affichés`;
  $('#triInfo').textContent = (state.tri==='prix' ? 'Classés selon la rareté du légume au moment de la récolte : moins il y a de concurrence, mieux il est payé. Le gain reste positif pour tous. ' : 'Classés du plus gros gain au plus petit. ') + 'Pour voir ce qui devient possible hors saison, changez « Comment vous cultivez » dans les réglages (arrosage, sous abri).';
}
function renderNow(){
  const vis = visible();
  const sims = vis.map(c=>GRID[c.id][0]).sort((a,b)=>b.score-a.score);
  const top = sims.filter(s=>s.val>0);
  if (state.tri==='prix'){ const ix = s => s.c.perenne ? 0 : priceIdx(s.c, s.h0, s.h1); top.sort((a,b)=>ix(b)-ix(a) || b.score-a.score); }
  const sig = state.tri+'|'+top.map(s=>s.c.id).join(',');
  if (sig !== nowSig){ nowSig = sig; nowShown = 3; }
  nowTop = top;
  $('#nowTitle').textContent = 'À planter la semaine du ' + fd(START);
  $('#nowSub').textContent = `${LOC.label}, ${CONDUITE_TXT[state.conduite]}, ${nf0.format(state.surface)} m²${state.scenario==='prudent'?', en mode prudent':''}. Touchez un légume pour tout savoir.`;
  const parMois = state.metric==='mois';
  const card = (s,i)=>{ const v = parMois ? s.parMois : s.marge, p20 = parMois ? s.parMoisP20 : s.margeP20, cls = s.rentables>=8?'ok':s.rentables>=6?'mid':'no';
    return `<button type="button" class="rcard" data-crop="${s.c.id}" style="--cc:${CAT_COL[s.c.cat]}">
      <span class="rc-top"><span class="rc-rank">${i+1}</span><span class="rc-name">${esc(s.c.nom)}</span><span class="cat-tag">${esc(CATS[s.c.cat].nom)}</span></span>
      <span class="rc-money"><span class="rc-big ${v<0?'perte':'gain'}">${eur(total(v))}</span><span class="rc-unit">${parMois?'par mois':'sur la culture'}</span></span>
      <span class="rc-sub"><span>${parMois ? eurC(total(s.marge))+' sur toute la culture' : eurC(total(s.parMois))+' par mois'}</span><span class="verdict ${cls}">Gain positif ${s.rentables} fois sur 10</span></span>
      <span class="rc-facts">
        <span><span class="k">Récolte</span>du ${fd(weekDate(s.h0))} au ${fd(weekDate(s.h1+1))}</span>
        <span><span class="k">Vendre à</span>${esc(s.best.m.nom)}, ${nf2.format(s.best.prix)} €/kg</span>
      </span>
      ${satChip(s)}${prixPorteur(s)}${pestChip(s.c)}
      <span class="rc-foot">
        <span>${moonSVG(moonAge(sowDay(s.c,0).d),13)} ${esc(moonShort(s))}</span>
        <span><span>Mauvaise année : ${eurC(total(p20))}${parMois?' par mois':''} (${esc(causeCourte(s))})</span></span>
        ${(()=>{ const bw = bestWeek(s.c.id), bv = GRID[s.c.id][bw].val; return bw > 0 && bv > s.val*1.4 ? `<span class="rc-mieux">Encore mieux vers le ${fd(weekDate(bw))}</span>` : ''; })()}
      </span>
    </button>`; };
  nowCard = card; drawNow();
  const shown = new Set(top.map(s=>s.c.id));
  const cand = vis.filter(c=>!shown.has(c.id)).map(c=>{ const now = GRID[c.id][0], bw = bestWeek(c.id), best = GRID[c.id][bw]; return {now, bw, best, rel: best.val>0 ? (best.val-now.val)/best.val : 0}; })
    .filter(x=>x.best.val>0 && x.rel>.4).sort((a,b)=>b.rel-a.rel).slice(0,4);
  $('#avoidList').innerHTML = cand.length ? cand.map(x=>`<li><button type="button" class="acard" data-crop="${x.now.c.id}" style="--cc:${CAT_COL[x.now.c.cat]}">
      <span class="rc-top"><span class="a-name">${esc(x.now.c.nom)}</span><span class="cat-tag">${esc(CATS[x.now.c.cat].nom)}</span></span>
      <span class="bd-row"><span class="bd w">${esc(reasonShort(x.now).replace(' : ', ' ').replace(' de récolte', ''))}</span></span>
      <span class="a-duo"><span class="kv"><span class="k">Maintenant</span><span class="v">${eurC(total(x.now.val))}</span></span><span class="kv bon"><span class="k">Vers le ${fd(weekDate(x.bw))}</span><span class="v">${eurC(total(x.best.val))}</span></span></span>
      ${parMois ? '<span class="a-unit">par mois</span>' : ''}
      ${satChip(x.now)}
    </button></li>`).join('')
    : '<li class="small muted">Rien à éviter particulièrement cette semaine.</li>';
}

/* ---------- Calendrier ---------- */
const seuilZero = maxAbs => Math.max(10, maxAbs*.003); // en dessous : « ≈ 0 »
function colorFor(v, maxAbs){
  if (!isFinite(v) || maxAbs<=0) return 'var(--cell-0)';
  if (Math.abs(v) < seuilZero(maxAbs)) return 'var(--cell-0)';
  const t = v/maxAbs, a = Math.sqrt(Math.abs(t)); // échelle racine : les petits gains restent visibles à côté des très gros
  const step = a < .2 ? 1 : a < .4 ? 2 : a < .6 ? 3 : a < .8 ? 4 : 5;
  return `var(--${t>0?'p':'n'}${step})`;
}
function renderHeat(){
  const vis = visible(); let mx = 0, mn = 0;
  vis.forEach(c=>GRID[c.id].forEach(s=>{ const v = total(s.val); mx = Math.max(mx, Math.abs(v)); mn = Math.min(mn, v); }));
  let h = '<div></div>', nbJamais = 0;
  for (let w=0; w<52; w++){ const d = weekDate(w), pv = weekDate(w-1); h += `<div class="mlabel">${((w===0 && d.getDate()<=21) || (w>0 && d.getMonth()!==pv.getMonth())) ? MOIS[d.getMonth()] : ''}</div>`; }
  for (const [k,v] of Object.entries(CATS)){
    const cs = vis.filter(c=>c.cat===k); if (!cs.length) continue;
    h += `<div class="grp"><span class="cat-dot" style="background:${CAT_COL[k]}"></span>${esc(v.nom)}</div>`;
    for (const c of cs){
      const bw = bestWeek(c.id), vs = GRID[c.id].map(s=>s.val), hi = Math.max(...vs), lo = Math.min(...vs), seuil = hi - .25*(hi-lo), jamais = hi <= 0;
      if (jamais) nbJamais++;
      h += `<button type="button" class="rlabel${jamais?' jamais':''}" data-crop="${c.id}" style="--cc:${CAT_COL[k]}"${jamais?' title="Ne rapporte jamais avec votre façon de cultiver"':''}>${esc(c.nom)}</button>`;
      GRID[c.id].forEach((s,w)=>{ h += `<div class="c${w===bw?' best':''}${hi>lo && s.val>=seuil?' win':''}" data-crop="${c.id}" data-week="${w}" style="background:${colorFor(total(s.val),mx)}"></div>`; });
    }
  }
  $('#heat').innerHTML = h; markHeatSel();
  const lab = (state.metric==='mois' ? 'Marge par mois de terrain occupé' : 'Marge par récolte') + (state.scenario==='prudent' ? ', année difficile' : ', année normale');
  $('#heatLegend').innerHTML = `<span>${lab} (${nf0.format(state.surface)} m²) :</span>
    ${mn<0?`<span class="sw"><i style="background:var(--n5)"></i><i style="background:var(--n3)"></i><i style="background:var(--n1)"></i></span><span>perte jusqu'à <b class="perte">${eur(mn)}</b></span>`:''}
    <span class="sw"><i style="background:var(--cell-0)"></i></span><span>≈ 0 (moins de ${eur(seuilZero(Math.max(mx, -mn)))})</span>
    <span class="sw"><i style="background:var(--p1)"></i><i style="background:var(--p3)"></i><i style="background:var(--p5)"></i></span><span>gain jusqu'à <b class="gain">${eur(mx)}</b></span>
    <span><span class="bestmk"></span>meilleure semaine pour planter</span>
    <span><span class="winmk"></span>semaines idéales de chaque culture (cadre jaune), même si elle rapporte peu</span>${nbJamais?`<span class="jamais-note">Les noms en gris sont des cultures qui ne rapportent jamais avec votre façon de cultiver. Touchez-les pour voir ce qui change avec l’arrosage ou l’abri.</span>`:''}`;
}
function markHeatSel(){
  document.querySelectorAll('#heat .c.sel').forEach(el=>el.classList.remove('sel'));
  const el = document.querySelector(`#heat .c[data-crop="${state.crop}"][data-week="${state.week}"]`); if (el) el.classList.add('sel');
  document.querySelectorAll('#heat .rlabel').forEach(b=>{ if (b.dataset.crop===state.crop) b.setAttribute('aria-current','true'); else b.removeAttribute('aria-current'); });
}

/* ---------- Détail ---------- */
function niceStep(range){ const raw = range/4; const p = Math.pow(10, Math.floor(Math.log10(raw||1))); const n = raw/p; return (n<1.5?1:n<3?2:n<7?5:10)*p; }
/* ---------- Plan de l'année : que planter, où et quand pour gagner le plus ---------- */
/* Associations et successions : conseils agronomiques courants en maraîchage tropical */
const ASSOC = [
  {c:['mais','haricot','giraumon'], t:'Maïs, haricot et giraumon', x:'le haricot grimpe sur le maïs et enrichit le sol en azote, le giraumon couvre le sol et garde la fraîcheur.'},
  {c:['tomate','cive'], t:'Tomate et cive', x:'la cive en bordure occupe l’espace entre les pieds et gêne une partie des insectes.'},
  {c:['chou','chou_chinois','persil','cive'], t:'Choux avec cive ou persil', x:'leur odeur éloigne en partie les papillons dont les chenilles mangent les choux.'},
  {c:['laitue','gombo','mais'], t:'Laitue à l’ombre du gombo ou du maïs', x:'en saison sèche, la laitue souffre moins de la chaleur sous une culture haute.'},
  {c:['manioc','patate'], t:'Manioc et patate douce', x:'la patate douce entre les rangs couvre le sol et limite les mauvaises herbes.'},
  {c:['aubergine','poivron','piment','piment_veg','haricot'], t:'Solanacées puis haricot', x:'après tomate, poivron, aubergine ou piment, un haricot repose la terre. Pas d’autre légume de cette famille au même endroit avant 2 ans.'},
  {c:['haricot','haricot_vert','tomate','chou','concombre','courgette','mais'], t:'Haricot avant un légume gourmand', x:'le haricot laisse de l’azote dans le sol : tomate, chou, concombre, courgette ou maïs planté derrière en profite.'},
  {c:['manioc','patate','igname','igname_jaune','igname_violet','laitue','packchoi','radis','navet','cive'], t:'Racines profondes, puis racines courtes', x:'manioc, patate douce ou igname vont chercher des éléments en profondeur et en laissent dans leurs résidus : une salade, un pak-choï, des radis ou de la cive derrière en profitent.'},
  {c:CUCURB, t:'Pas deux cucurbitacées à la suite', x:'concombres, courgette, giraumon, melon, pastèque, christophine et sorossi ont les mêmes mouches et nématodes : laissez 6 mois à un an entre deux, et ne les plantez pas à côté d’une planche en fin de récolte.'},
  {c:['chou','chou_chinois','packchoi','navet','radis'], t:'Choux, pak-choï, navet et radis', x:'ils ont les mêmes chenilles et altises : ne les enchaînez pas sur la même planche et ne semez pas à côté d’une planche infestée.'}
];
const rotPen = (prev, c) => suite(prev, c, 0).pen; // même règle que la rotation du carnet
const BONS_DE = {}; BONS.forEach(b=>b.c.forEach(id=>{ (BONS_DE[id] = BONS_DE[id] || []).push(...b.c.filter(o=>o!==id)); }));
const RAV_VOIS = {}; CULTURES.forEach(c=>{ RAV_VOIS[c.id] = new Set(CULTURES.filter(o=>o.id!==c.id && o.fam!==c.fam && ravCommuns(c, o, true).length).map(o=>o.id)); }); // insectes qui volent d'une planche à l'autre
const CAT_ORD = ['feuille','fruit','courge','racine'];
function buildPlan(mode){
  const N = 52, beds = state.planches, bedM2 = state.surface/beds, cats = CAT_ORD.filter(k=>state.cats[k]), used = {};
  const occH = Array.from({length:N},()=>new Set()), occF = Array.from({length:N},()=>new Set()), occC = Array.from({length:N},()=>new Set()), out = [];
  for (let b=0; b<beds; b++){
    const cands = mode==='mix' && cats.length ? visible().filter(c=>c.cat===cats[b % cats.length]) : visible();
    const fixeA = {}, vc = new Map(); let r, passe = 0, rep;
    do { // un légume ne revient pas deux fois sur la même planche : s'il est choisi plusieurs fois, on ne garde que sa meilleure date et on relance le calcul
    const memo = new Map();
    const val0 = (c, p, prev) => {
      const s = GRID[c.id][p], base = state.scenario==='prudent' ? s.margeP20 : s.marge;
      let v = base - rotPen(prev, c)*s.recette, oh = 0, of = 0, oe = 0, oa = 0;
      const ens = RAV_VOIS[c.id], amis = BONS_DE[c.id] || [], dur = s.h1-p+1;
      for (let w=s.h0; w<=Math.min(N-1, s.h1); w++) if (occH[w].has(c.id)) oh++;
      for (let w=p; w<=Math.min(N-1, s.h1); w++){ if (occF[w].has(c.fam)) of++; let e = false, a = false;
        for (const id of occC[w]){ if (!e && ens.has(id)) e = true; if (!a && amis.includes(id)) a = true; } if (e) oe++; if (a) oa++; }
      // étaler les récoltes, ne pas inonder le marché d'un même légume, ne pas tout miser sur une famille,
      // ne pas mettre côte à côte des légumes qui ont les mêmes ennemis, rapprocher les bons voisins
      v -= .35*s.recette*oh/c.recS + .08*s.recette*of/dur + .06*s.recette*oe/dur - .03*s.recette*oa/dur + .45*s.recette*(used[c.id]||0);
      return [v, Math.min(1, (N-p)/(s.h1-p+1)), s.recette];
    };
    const val = (c, p, prev) => { if (fixeA[c.id] !== undefined && fixeA[c.id] !== p) return -1; const k = c.id+'|'+p+'|'+(prev ? prev.id : ''); let a = vc.get(k); if (!a){ a = val0(c, p, prev); vc.set(k, a); } return a[0]*a[1]; };
    const f = (w, prevId) => {
      if (w >= N) return {v:0, st:[]};
      const key = w+'|'+prevId; if (memo.has(key)) return memo.get(key);
      let best = f(w+1, prevId); const prev = prevId ? CROP[prevId] : null;
      for (const c of cands){ const s = GRID[c.id][w], v = val(c, w, prev); if (!(v > 0)) continue;
        const nx = f(s.h1+1+PAUSE, c.id); if (v + nx.v > best.v){ const base = state.scenario==='prudent' ? s.margeP20 : s.marge, eco = base - rotPen(prev, c)*s.recette;
          best = {v:v+nx.v, st:[{c, p:w, h0:s.h0, h1:s.h1, v, eco, eco12: eco*Math.min(1, (N-w)/(s.h1-w+1)), s}].concat(nx.st)}; } }
      memo.set(key, best); return best;
    };
    r = f(0, '');
    const cnt = {}; r.st.forEach(x=>{ cnt[x.c.id] = (cnt[x.c.id]||0) + 1; });
    rep = Object.keys(cnt).filter(k=>cnt[k] > 1);
    rep.forEach(k=>{ fixeA[k] = r.st.filter(x=>x.c.id===k).reduce((a,x)=> x.eco12 > a.eco12 ? x : a).p; });
    } while (rep.length && ++passe < 40);
    r.st = r.st.map((x,i,a)=>Object.assign({}, x, {prev: i ? a[i-1].c : null}));
    r.st.forEach(x=>{ used[x.c.id] = (used[x.c.id]||0) + 1; for (let w=x.h0; w<=Math.min(N-1,x.h1); w++) occH[w].add(x.c.id); for (let w=x.p; w<=Math.min(N-1,x.h1); w++){ occF[w].add(x.c.fam); occC[w].add(x.c.id); } });
    out.push({bed:b, m2:bedM2, cat: mode==='mix' && cats.length ? cats[b % cats.length] : null, steps:r.st, v:r.v, eco12:r.st.reduce((q,x)=>q+x.eco12,0)});
  }
  return {beds:out, m2:bedM2, tot:out.reduce((q,b)=>q + b.eco12*b.m2, 0)};
}
function renderPlanAnnee(){
  const P = buildPlan(state.planMode), O = buildPlan(state.planMode==='max' ? 'mix' : 'max'), N = 52;
  document.querySelectorAll('#paBeds button').forEach(b=>b.setAttribute('aria-pressed', +b.dataset.v===state.planches));
  document.querySelectorAll('#paMode button').forEach(b=>b.setAttribute('aria-pressed', b.dataset.v===state.planMode));
  const all = P.beds.flatMap(b=>b.steps.map(x=>Object.assign({bed:b.bed, m2:b.m2}, x))).sort((a,b)=>a.p-b.p || a.bed-b.bed);
  const tot = P.tot, weeksH = new Set(), crops = new Set();
  all.forEach(x=>{ crops.add(x.c.id); for (let w=x.h0; w<=Math.min(N-1,x.h1); w++) weeksH.add(w); });
  $('#paSub').textContent = `Quoi planter sur vos ${nf0.format(state.surface)} m² pendant 12 mois, planche par planche : familles alternées, récoltes étalées.`;
  $('#paSum').innerHTML = `<div><span class="k">Gain sur 12 mois</span><span class="v ${tot<0?'perte':'gain'}">${eur(tot)}</span><span class="s">environ ${eur(tot/12)} par mois</span></div>
    <div><span class="k">Récoltes à vendre</span><span class="v">${weeksH.size} semaines</span><span class="s">sur 52, pour un revenu plus régulier</span></div>
    <div><span class="k">Légumes</span><span class="v">${crops.size}</span><span class="s">${[...crops].map(id=>esc(CROP[id].nom.replace(/ \(.*\)/,''))).join(', ')}</span></div>`;
  const cats = CAT_ORD.filter(k=>state.cats[k]);
  const pl = (t, k = 'n') => t && `<span class="bd ${k}">${t}</span>`, ligne = (titre, ...b) => `<div class="pa-l"><b>${titre}</b><span class="bd-row">${b.filter(Boolean).join('')}</span></div>`;
  const calculs = pl('Mêmes calculs que l’appli : météo réelle, El Niño, soleil, prix DAAF, transport, travail');
  $('#paWhy').innerHTML = state.planMode==='max'
    ? ligne('Comment le plan est choisi', pl('Toutes les suites de légumes essayées sur 12 mois, pour chaque planche'), pl('On garde la plus rentable', 'g'), calculs) +
      ligne('Règles ajoutées', pl('Rotation : pas la même famille ni les mêmes ennemis au même endroit'), pl('Après un haricot : les légumes gourmands'), pl('Planches éloignées si elles attirent les mêmes insectes'), pl('Récoltes d’un même légume décalées entre planches'), pl('Pas trop souvent le même légume : on n’inonde pas le marché'))
    : ligne('Comment le plan est choisi', ...cats.map((k,i)=>pl(`Planche ${i+1} : ${esc(CATS[k].court)}`)), state.planches > cats.length && pl('puis on recommence'), pl('Sur chaque planche : la suite la plus rentable de la famille, rotation respectée', 'g'), calculs) +
      ligne('Pourquoi varier', pl('Maladie, mauvaise saison ou prix qui s’effondre : une partie seulement des cultures est touchée'), pl('Des produits différents à vendre'));
  const diff = O.tot - tot, ecartPct = pct(Math.abs(diff)/Math.max(1, state.planMode==='max' ? tot : Math.abs(tot)));
  $('#paCmp').innerHTML = state.planMode==='max'
    ? ligne('Autre objectif « Varier les cultures » (une famille par planche)', pl(eurC(O.tot)), pl(`${ecartPct} de ${diff<0?'moins':'plus'}`, diff<0 ? 'w' : 'g'), pl('risques (maladie, prix qui chute) mieux répartis', 'g'))
    : ligne('Autre objectif « Gagner le plus »', pl(eurC(O.tot)), pl(`${ecartPct} de ${diff>0?'plus':'moins'}`, diff>0 ? 'g' : 'w'), pl('moins de légumes différents, donc plus de risques', 'w'));
  // Frise
  let g = '';
  P.beds.forEach((b,i)=>{ const row = i+1;
    g += `<span class="lbl" style="grid-column:1;grid-row:${row}">Planche ${i+1}<small>${nf0.format(b.m2)} m²${b.cat ? ', '+esc(CATS[b.cat].court) : ''}</small></span><div class="track" style="grid-row:${row}"></div>`;
    b.steps.forEach(x=>{ const e = Math.min(N-1, x.h1), gp = Math.max(0, Math.min(100, (x.h0-x.p)/(e-x.p+1)*100));
      g += `<button type="button" class="gb" data-crop="${x.c.id}" data-week="${x.p}" style="grid-column:${x.p+2} / ${e+3};grid-row:${row};--cc:${CAT_COL[x.c.cat]};--g:${gp.toFixed(0)}%" title="${esc(x.c.nom)} : planter le ${fd(weekDate(x.p))}, récolte ${plage([x.h0,x.h1])}"><span>${esc(x.c.nom.replace(/ \(.*\)/,''))}</span></button>`; }); });
  const mr = P.beds.length + 1;
  for (let w=0; w<N; w++){ const d = weekDate(w), pv = weekDate(w-1); if ((w===0 && d.getDate()<=21) || (w>0 && d.getMonth()!==pv.getMonth())) g += `<span class="mo" style="grid-column:${w+2} / span 4;grid-row:${mr}">${MOIS[d.getMonth()]}</span>`; }
  $('#paGantt').innerHTML = g;
  // Étapes : la frise (une semaine à la fois, qui défile toute seule)
  const pucesPlan = x => {   // petites puces : rotation et voisins, en quelques mots
    const p = [];
    if (x.prev){ const r = suite(x.prev, x.c, 0); p.push(r.why.length ? [r.pen < -.005 ? 'g' : (r.pen > .005 ? 'w' : 'n'), `Après ${nomL(x.prev)} : ${r.why.join(', ')}`] : ['g', 'Rotation OK']); }
    const o = all.filter(y=>y.bed!==x.bed && y.p <= x.h1 && x.p <= y.h1), amis = BONS_DE[x.c.id] || [];
    const a = [...new Set(o.filter(y=>amis.includes(y.c.id)).map(y=>nomL(y.c)))], e = [...new Set(o.filter(y=>RAV_VOIS[x.c.id].has(y.c.id)).map(y=>nomL(y.c)))];
    if (a.length) p.push(['g', `Bon voisin : ${a.join(', ')}`]);
    if (e.length) p.push(['w', `Éloigner de ${e.join(', ')}`]);
    return p;
  };
  FR.plan = all.map(x=>({c:x.c.id, bed:x.bed, m2:x.m2, p:weekDate(x.p), h0:weekDate(x.h0), h1:finSem(weekDate(x.h1)), kg:x.s.rdt*x.m2, mk:x.s.best.m.nom, eco:x.eco*x.m2, puces:pucesPlan(x)}));
  renderFrise();
  // Classement
  const top = visible().map(c=>{ const arr = GRID[c.id], bw = bestWeek(c.id), s = arr[bw]; return {c, bw, s, v:s.parMois}; }).filter(x=>x.v>0).sort((a,b)=>b.v-a.v).slice(0,8);
  $('#paTop').innerHTML = `<thead><tr><th>Légume</th><th>Planter vers</th><th>Récolte dès</th><th class="r">Par mois</th></tr></thead><tbody>` +
    top.map(x=>`<tr data-crop="${x.c.id}" data-week="${x.bw}"><td><span class="cat-dot" style="background:${CAT_COL[x.c.cat]}"></span>${esc(x.c.nom.replace(/ \(.*\)/,''))}</td><td>${fd(weekDate(x.bw))}</td><td>${fd(weekDate(x.s.h0))}</td><td class="r num gain">${eur(total(x.s.parMois))}</td></tr>`).join('') + '</tbody>';
  // Associations utiles pour ce plan
  const inPlan = new Set(all.map(x=>x.c.id));
  const duoNoms = new Map();
  BONS.filter(b=>b.c.every(id=>inPlan.has(id))).forEach(b => duoNoms.set(b.x, [...new Set([...(duoNoms.get(b.x) || []), ...b.c.map(id=>nomCourt(CROP[id]))])]));
  const duo = [...duoNoms].map(([x, noms]) => `<li><b>${esc(noms.length > 1 ? noms.slice(0, -1).join(', ') + ' et ' + noms[noms.length - 1] : noms[0])}</b> : ${esc(x)}.</li>`);
  const as = ASSOC.filter(a=>a.c.some(id=>inPlan.has(id))).map(a=>`<li><b>${esc(a.t)}</b> : ${esc(a.x)}</li>`);
  $('#paAssoc').innerHTML = duo.concat(as.length ? as : ASSOC.slice(0,3).map(a=>`<li><b>${esc(a.t)}</b> : ${esc(a.x)}</li>`)).slice(0,6).join('') +
    `<li class="pa-l"><b>Ce plan évite</b><span class="bd-row">${['de replanter au même endroit une même famille ou les mêmes ennemis du sol', 'de mettre côte à côte des planches qui attirent les mêmes insectes', 'de gaspiller l’azote laissé par les haricots', 'd’inonder le marché : récoltes étalées'].map(t=>`<span class="bd n">${t}</span>`).join('')}</span><span class="small muted">Vérifiez que vos acheteurs peuvent prendre les quantités indiquées.</span></li>`;
}

/* ---------- La frise des étapes, le suivi du plan et la cloche ----------
   La frise montre une semaine à la fois ce qu'il y a à faire (planter, récolter) et défile toute seule : les étapes de la semaine
   apparaissent, puis laissent la place à celles de la semaine suivante. On peut la mettre en pause, reculer, avancer ou toucher une semaine.
   « Démarrer ce plan » l'enregistre (state.suivi) : la cloche en haut de page prévient alors, selon la vraie semaine, de ce qui reste à faire. */
const FR = {plan:[], sem:[], i:0, lect:true, t:0, to:0, vu:true, suspendu:false, jusqua:0, arret:0};
const CLOCHE_SVG = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>';
const finSem = d => new Date(d.getTime() + 6*864e5);
const dIso = t => { const [y, m, j] = String(t).split('-').map(Number); return new Date(y, m-1, j); };
const semDe = d => Math.round((d - START) / (7*864e5));   // semaine par rapport à celle-ci : 0 = cette semaine, négatif = passée
const plageC = (d0, d1) => d0.getMonth() === d1.getMonth() ? `${d0.getDate()} au ${fd(d1)}` : `${fd(d0)} au ${fd(d1)}`;
const sansMouv = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const suiviOn = () => !!state.suivi;
const cleEv = (t, s) => `${t}|${s.c}|${s.bed}|${isoDay(s.p)}`;
const triEv = (a, b) => (a.t === 'recolte') - (b.t === 'recolte') || a.s.bed - b.s.bed;
function pasSuivi(){   // les étapes enregistrées au démarrage du plan, remises sous la même forme que celles du plan calculé
  return state.suivi.steps.filter(s => CROP[s.c]).map(s => Object.assign({}, s, {p:dIso(s.p), h0:dIso(s.h0), h1:dIso(s.h1)}));
}
function evenements(pas){   // une entrée par semaine où il y a quelque chose à faire : [{w, ev:[{t, s, w, k}]}]
  const m = new Map();
  pas.forEach(s => [['plant', s.p], ['recolte', s.h0]].forEach(([t, d]) => { const w = semDe(d); if (w < 0 || w > 51) return; const e = {t, s, w, k:cleEv(t, s)}; if (m.has(w)) m.get(w).push(e); else m.set(w, [e]); }));
  return [...m.entries()].sort((a, b) => a[0] - b[0]).map(([w, ev]) => ({w, ev:ev.sort(triEv)}));
}
const kv = (k, v, cl) => `<span class="kv${cl ? ' '+cl : ''}"><span class="k">${k}</span><span class="v">${v}</span></span>`;
function carteEv(e, i){
  const s = e.s, c = CROP[s.c], d = DENS[s.c], pl = e.t === 'plant', fait = suiviOn() && !!state.suivi.faits[e.k];
  const t = pl
    ? [d ? kv(d.u.charAt(0).toUpperCase() + d.u.slice(1), nf0.format(nbPl(c, s.m2))) : '', d ? kv('Écart', `${d.r} × ${d.p} cm`) : '', kv('Récolte', plageC(s.h0, s.h1)), kv('Gain', eurC(s.eco))]
    : [kv('Jusqu’au', fd(s.h1)), kv('À vendre', `${nf0.format(s.kg)} kg`), kv('Où', esc(s.mk)), kv('Gain', eurC(s.eco))];
  return `<li class="fr-card ${pl ? 'plant' : 'recolte'}${fait ? ' fait' : ''}" data-crop="${s.c}" data-week="${Math.max(0, Math.min(51, semDe(s.p)))}" style="--cc:${CAT_COL[c.cat]};--i:${i || 0}">
    <div class="fr-top"><span class="bd act ${pl ? 'p' : 'r'}">${pl ? 'Planter' : 'Récolter'}</span><span class="bd">Planche ${s.bed+1}</span><span class="bd n">${nf0.format(s.m2)} m²</span></div>
    <div class="fr-nom">${esc(c.nom)}</div>
    <div class="fr-kv">${t.join('')}</div>
    ${pl && s.puces && s.puces.length ? `<div class="bd-row">${s.puces.map(([k, x]) => `<span class="bd ${k}">${esc(x)}</span>`).join('')}</div>` : ''}
    ${suiviOn() ? `<button type="button" class="fr-fait" data-k="${esc(e.k)}" aria-pressed="${fait}">${fait ? 'Fait' : 'Marquer comme fait'}</button>` : ''}
  </li>`;
}
function enteteSem(w){
  const reste = w === 0 ? '<span class="bd act">Maintenant</span>' : `<span class="bd n">Dans ${w} semaine${w > 1 ? 's' : ''}</span>`;
  return `<span class="fr-sem">${w === 0 ? 'Cette semaine' : 'Semaine du ' + fd(weekDate(w))}</span>${reste}`;
}
function rubanHTML(){   // 52 cases, une par semaine ; un point de couleur là où il y a quelque chose à faire ; une pastille se déplace
  const par = new Map(FR.sem.map((g, i) => [g.w, i]));
  let h = '';
  for (let w = 0; w < 52; w++){ const i = par.get(w), g = i != null ? FR.sem[i] : null;
    h += g ? `<button type="button" class="fr-w ev${g.ev.some(e => e.t === 'plant') ? ' p' : ''}${g.ev.some(e => e.t === 'recolte') ? ' r' : ''}" data-i="${i}" style="grid-column:${w+1}" aria-label="Aller à la semaine du ${fd(weekDate(w))}"></button>` : `<span class="fr-w" style="grid-column:${w+1}"></span>`; }
  for (let w = 0; w < 50; w++){ const d = weekDate(w), pv = weekDate(w-1); if ((w === 0 && d.getDate() <= 21) || (w > 0 && d.getMonth() !== pv.getMonth())) h += `<span class="fr-mo" style="grid-column:${w+1} / span ${Math.min(4, 52-w)}">${MOIS[d.getMonth()]}</span>`; }
  return h + '<span class="fr-cur" id="frCur" aria-hidden="true"></span>';
}
function renderFrise(){
  if (!$('#frise')) return;
  FR.sem = evenements(suiviOn() ? pasSuivi() : FR.plan);
  $('#frVide').hidden = FR.sem.length > 0; $('#frCorps').hidden = !FR.sem.length;
  if (!FR.sem.length) return;
  $('#frRuban').innerHTML = rubanHTML();
  FR.i = Math.min(FR.i, FR.sem.length - 1);
  frVoir(FR.i, 0);
  majSuivi();
  frLire();
}
function frVoir(i, sens){   // sens : 1 en avant, -1 en arrière, 0 sans mouvement
  const n = FR.sem.length; if (!n) return;
  FR.i = ((i % n) + n) % n;
  const g = FR.sem[FR.i], sc = $('#frScene');
  const dessiner = () => {
    $('#frWeek').innerHTML = enteteSem(g.w);
    $('#frStage').innerHTML = g.ev.map((e, k) => carteEv(e, k)).join('');
    $('#frCount').textContent = `Étape ${FR.i + 1} sur ${n}`;
    $('#frCur').style.setProperty('--pos', g.w);
    document.querySelectorAll('#frRuban .fr-w').forEach((b, w) => { b.classList.toggle('on', w === g.w); b.classList.toggle('past', w < g.w); });
    $('#frPrev').disabled = $('#frNext').disabled = n < 2;
  };
  clearTimeout(FR.to);
  if (!sens || sansMouv() || !sc.offsetParent){ dessiner(); sc.classList.remove('sort', 'entre'); return; }
  sc.style.setProperty('--dir', sens);
  sc.classList.add('sort');
  FR.to = setTimeout(() => { dessiner(); sc.classList.remove('sort'); sc.classList.add('entre'); void sc.offsetWidth; sc.classList.remove('entre'); }, 280);
}
function frLire(){   // défilement automatique, qui s'arrête dès qu'on touche à la frise ou qu'elle n'est plus à l'écran
  clearInterval(FR.t); FR.t = 0;
  const b = $('#frPlay'); if (!b) return;
  const seul = sansMouv() || FR.sem.length < 2;
  b.hidden = seul; b.setAttribute('aria-pressed', String(!FR.lect)); b.firstElementChild.textContent = FR.lect ? 'Pause' : 'Reprendre';
  if (seul || !FR.lect) return;
  FR.t = setInterval(() => { const sc = $('#frScene'); if (!sc || !sc.offsetParent || document.hidden || !FR.vu || FR.suspendu || Date.now() < FR.jusqua) return; frVoir(FR.i + 1, 1); }, 5000);
}
const frMain = () => { FR.jusqua = Date.now() + 9000; };   // l'utilisateur a pris la main : pas de défilement pendant quelques secondes
function majSuivi(){
  const b = $('#frSuivi'); if (!b) return;
  b.innerHTML = suiviOn()
    ? `<span class="bd g">Plan démarré le ${fd(dIso(state.suivi.debut))}</span><span class="small muted">La cloche en haut de la page vous prévient chaque semaine.</span><button type="button" class="btn ghost" id="frStop">Arrêter le suivi</button>`
    : `<div class="fr-inv"><b>Suivre ce plan ?</b><span class="small muted">La cloche vous dit chaque semaine quoi planter et quoi récolter.</span></div><button type="button" class="btn" id="frStart">Démarrer ce plan</button>`;
}
function demarrerSuivi(){
  if (!FR.plan.length || !PRO.exiger('plan_annuel')) return;
  state.suivi = {debut:isoDay(START), faits:{}, notif:'', steps:FR.plan.map(s => ({c:s.c, bed:s.bed, m2:Math.round(s.m2), p:isoDay(s.p), h0:isoDay(s.h0), h1:isoDay(s.h1), kg:Math.round(s.kg), mk:s.mk, eco:Math.round(s.eco), puces:s.puces}))};
  FR.i = 0; save(); renderFrise(); majCloche();
}
function arreterSuivi(){ state.suivi = null; FR.i = 0; save(); renderPlanAnnee(); majCloche(); }
function basculerFait(k){
  if (!suiviOn()) return;
  if (state.suivi.faits[k]) delete state.suivi.faits[k]; else state.suivi.faits[k] = isoDay(new Date());
  save(); if (FR.sem.length) frVoir(FR.i, 0); majCloche();
}
/* Ce qu'il y a à faire d'après la vraie semaine : cette semaine, ce qui est en retard, la semaine prochaine */
function tachesSuivi(){
  const r = {cette:[], retard:[], suiv:[], suivW:0}; if (!suiviOn()) return r;
  const now = new Date(), futurs = [];
  pasSuivi().forEach(s => [['plant', s.p], ['recolte', s.h0]].forEach(([t, d]) => {
    const w = semDe(d), e = {t, s, w, k:cleEv(t, s)}, fait = !!state.suivi.faits[e.k];
    if (w === 0) r.cette.push(e);
    else if (w < 0 && !fait && (t === 'plant' ? w >= -3 : now <= finSem(s.h1))) r.retard.push(e);
    else if (w > 0 && w <= 51) futurs.push(e);
  }));
  if (futurs.length){ r.suivW = Math.min(...futurs.map(e => e.w)); r.suiv = futurs.filter(e => e.w === r.suivW); }   // la prochaine semaine où il y a quelque chose à faire
  r.cette.sort(triEv); r.suiv.sort(triEv); r.retard.sort((a, b) => a.w - b.w || triEv(a, b));
  return r;
}
const nbAFaire = () => { const t = tachesSuivi(); return t.cette.filter(e => !state.suivi.faits[e.k]).length + t.retard.length; };
const verbe = e => (e.t === 'plant' ? 'planter ' : 'récolter ') + nomL(CROP[e.s.c]) + ` (planche ${e.s.bed+1})`;
function majCloche(){
  const n = suiviOn() ? nbAFaire() : 0, b = $('#clocheN'), c = $('#cloche');
  if (b){ b.hidden = !n; b.textContent = n; }
  if (c){ c.classList.toggle('sonne', n > 0 && !sansMouv()); c.setAttribute('aria-label', suiviOn() ? (n ? `Rappels : ${n} à faire cette semaine` : 'Rappels : rien à faire cette semaine') : 'Rappels de la semaine'); }
  try { if (navigator.setAppBadge) { if (n) navigator.setAppBadge(n); else navigator.clearAppBadge(); } } catch(e){}
  if ($('#clocheDlg').open) dessinerCloche();
}
function dessinerCloche(){
  const corps = $('#clocheBody');
  if (!suiviOn()){
    corps.innerHTML = `<div class="cl-vide"><div class="cl-ic" aria-hidden="true">${CLOCHE_SVG}</div><p class="cl-t">Aucun plan démarré</p><p class="muted">Démarrez votre plan de l’année : la cloche vous dit chaque semaine quoi planter et quoi récolter.</p><button type="button" class="btn" id="clVoir">Voir mon plan de l’année</button></div>`;
    return;
  }
  const t = tachesSuivi(), f = state.suivi.faits, tot = t.cette.length, faits = t.cette.filter(e => f[e.k]).length;
  const lot = (titre, liste, cl) => liste.length ? `<section class="cl-lot ${cl || ''}"><h3>${titre} <span class="bd n">${liste.length}</span></h3><ul class="fr-stage">${liste.map((e, k) => carteEv(e, k)).join('')}</ul></section>` : '';
  const perm = 'Notification' in window ? Notification.permission : 'none';
  const notif = perm === 'granted' ? '<span class="bd g">Notification activée</span><span class="small muted">Elle s’affiche quand vous ouvrez l’appli.</span>'
    : perm === 'denied' ? '<span class="bd w">Notifications bloquées</span><span class="small muted">Autorisez-les dans les réglages du navigateur.</span>'
    : perm === 'default' ? '<button type="button" class="btn ghost" id="clNotif">Me prévenir par notification</button>' : '';
  corps.innerHTML = `<div class="cl-top"><span class="bd act">Semaine du ${fd(START)}</span>${tot ? `<span class="bd ${faits === tot ? 'g' : 'n'}">${faits} sur ${tot} faits</span>` : ''}</div>`
    + (tot ? `<div class="cl-prog" role="img" aria-label="${faits} faits sur ${tot}">${t.cette.map(e => `<i class="${f[e.k] ? 'on' : ''}"></i>`).join('')}</div>` : '')
    + (tot && faits === tot && !t.retard.length ? '<p class="cl-bravo">Bravo, tout est fait pour cette semaine !</p>' : '')
    + (!tot && !t.retard.length ? '<p class="cl-rien"><b>Rien à faire cette semaine.</b> Profitez-en pour surveiller vos planches.</p>' : '')
    + lot('Cette semaine', t.cette) + lot('À rattraper', t.retard, 'retard') + lot(t.suivW === 1 ? 'La semaine prochaine' : `Prochaine étape : semaine du ${fd(weekDate(t.suivW))}`, t.suiv, 'suiv')
    + `<div class="cl-pied">${notif}<button type="button" class="btn ghost" id="clVoir">Voir tout mon plan</button><button type="button" class="linkbtn" id="clStop">Arrêter le suivi</button></div>`;
}
function ouvrirCloche(){
  dessinerCloche(); const d = $('#clocheDlg');
  if (!d.open){ if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', ''); }
}
function notifier(force){   // une notification par jour, à l'ouverture de l'appli (sans serveur, pas de rappel quand l'appli est fermée)
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  if (!force && (!suiviOn() || state.suivi.notif === isoDay(new Date()))) return;
  const t = tachesSuivi(), due = t.cette.filter(e => !(state.suivi && state.suivi.faits[e.k])).concat(t.retard);
  if (!force && !due.length) return;
  if (suiviOn()){ state.suivi.notif = isoDay(new Date()); save(); }
  const corps = !due.length ? 'Rappels activés. Rien à faire cette semaine.' : 'À faire : ' + due.slice(0, 3).map(verbe).join(', ') + (due.length > 3 ? ` et ${due.length - 3} autre${due.length > 4 ? 's' : ''}` : '') + '.';
  const opts = {body:corps, icon:'img/icon-192.png', badge:'img/icon-192.png', tag:'cmg-semaine'};
  try {
    if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) navigator.serviceWorker.getRegistration().then(r => r ? r.showNotification('SmartGarden', opts) : new Notification('SmartGarden', opts)).catch(() => {});
    else new Notification('SmartGarden', opts);
  } catch(e){}
}
function voirMonPlan(){
  const d = $('#clocheDlg'); if (d.open) d.close();
  openAcc('accPlan'); const f = $('#frise'); if (f) f.scrollIntoView({behavior: sansMouv() ? 'auto' : 'smooth', block:'start'});
}
function initFrise(){
  const fr = $('#frise'); if (!fr) return;
  if ('IntersectionObserver' in window){ FR.vu = false; new IntersectionObserver(es => { FR.vu = es[es.length - 1].isIntersecting; }).observe(fr); }
  fr.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'frPrev') { frMain(); frVoir(FR.i - 1, -1); }
    else if (b.id === 'frNext') { frMain(); frVoir(FR.i + 1, 1); }
    else if (b.id === 'frPlay') { FR.lect = !FR.lect; frLire(); }
    else if (b.classList.contains('fr-w')) { frMain(); const i = +b.dataset.i; if (i !== FR.i) frVoir(i, i > FR.i ? 1 : -1); }
    else if (b.id === 'frStart') demarrerSuivi();
    else if (b.id === 'frStop') { if (FR.arret) { clearTimeout(FR.arret); FR.arret = 0; arreterSuivi(); } else { b.textContent = 'Confirmer l’arrêt'; FR.arret = setTimeout(() => { FR.arret = 0; majSuivi(); }, 4000); } }
    else if (b.classList.contains('fr-fait')) basculerFait(b.dataset.k);
  });
  const st = $('#frStage');
  st.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') FR.suspendu = true; });
  st.addEventListener('pointerleave', () => { FR.suspendu = false; });
  st.addEventListener('pointerdown', frMain);
  st.addEventListener('focusin', () => { FR.suspendu = true; });
  st.addEventListener('focusout', () => { FR.suspendu = false; });
  const dlg = $('#clocheDlg');
  $('#cloche').addEventListener('click', ouvrirCloche);
  $('#clocheClose').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => {
    if (e.target === dlg) return dlg.close();
    const b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('fr-fait')) basculerFait(b.dataset.k);
    else if (b.id === 'clVoir') voirMonPlan();
    else if (b.id === 'clStop') { arreterSuivi(); dessinerCloche(); }
    else if (b.id === 'clNotif') { if ('Notification' in window) Notification.requestPermission().then(() => { dessinerCloche(); notifier(true); }).catch(() => {}); }
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden){ majCloche(); notifier(false); } });
}

/* ---------- Quand planter : réponse simple ---------- */
const CLS_TXT = {bon:'Bon moment pour planter', pos:'Planter : possible', evit:'Planter : à éviter'};
function classes(arr){
  const vmax = Math.max(...arr.map(x=>x.val));
  return arr.map(x=> (x.val <= 0 || x.rentables <= 5 || x.val < .25*vmax) ? 'evit' : (x.val >= .7*vmax && x.rentables >= 8 ? 'bon' : 'pos'));
}
function runs(ok){ // plages de semaines consécutives (l'année boucle : fin et début se rejoignent)
  const out = []; let a = -1;
  for (let w=0; w<=52; w++){ if (w<52 && ok[w]){ if (a<0) a = w; } else if (a>=0){ out.push([a, w-1]); a = -1; } }
  if (out.length > 1 && out[0][0]===0 && out[out.length-1][1]===51){ const last = out.pop(); out[0] = [last[0], out[0][1] + 52]; }
  return out;
}
const inRun = (r, w) => (w >= r[0] && w <= r[1]) || (w+52 >= r[0] && w+52 <= r[1]);
const wd = w => weekDate(w);
const dots10 = n => `<span class="dots10" role="img" aria-label="Gain positif dans ${n} cas sur 10 simulés">${'<i class="on"></i>'.repeat(n)}${'<i></i>'.repeat(10 - n)}</span>`;
const plage = r => r[0]===r[1] ? `la semaine du ${fd(wd(r[0]))}` : r[1]-r[0] >= 51 ? 'toute l’année' : `du ${fd(wd(r[0]))} au ${fd(new Date(wd(r[1]).getTime()+6*864e5))}`;
function renderPlan(c, arr, s, bw){
  const parMois = state.metric==='mois', unit = parMois ? ' par mois' : ' sur la culture';
  const vmax = Math.max(...arr.map(x=>x.val)), cls = classes(arr);
  const at = w => arr[((w%52)+52)%52];
  let h = '';
  if (vmax <= 0){
    h += `<div class="pcard evit"><div class="k">Meilleur bénéfice</div><div class="big">Pas rentable cette année</div><div class="bd-row"><span class="bd w">Perte quelle que soit la semaine</span></div></div>`;
  } else {
    const top = runs(arr.map(x=>x.val >= .85*vmax)).map(r=>{ let pk = r[0]; for (let w=r[0]; w<=r[1]; w++) if (at(w).val > at(pk).val) pk = w; return {r, pk:((pk%52)+52)%52, v:at(pk).val}; }).sort((a,b)=>b.v-a.v);
    const main = top.find(t=>inRun(t.r, bw)) || top[0], other = top.find(t=>t!==main);
    const hs = at(main.r[0]), heH1 = at(main.r[1]).h1 + (main.r[1] >= 52 ? 52 : 0);
    h += `<div class="pcard best"><div class="k">Meilleur bénéfice</div><div class="big">Planter ${plage(main.r)}</div>
      <div class="bd-row"><span class="bd">Récolte ${plage([hs.h0, heH1])}</span></div>
      <div class="a-duo"><span class="kv bon"><span class="k">Gain${esc(unit)}</span><span class="v">${eurC(total(main.v))}</span></span><span class="kv"><span class="k">Gain positif</span><span class="v">${dots10(at(main.pk).rentables)}<span class="a-unit">${at(main.pk).rentables} cas sur 10</span></span></span></div>
      ${other ? `<div class="bd-row"><span class="bd n">Autre période</span><span class="bd">${plage(other.r)}</span><span class="bd g">${eur(total(other.v))}${esc(unit)}</span></div>` : ''}</div>`;
    // Plus grosse récolte (kilos)
    const rmax = Math.max(...arr.map(x=>x.rdt)); let wk = 0; arr.forEach((x,i)=>{ if (x.rdt > arr[wk].rdt) wk = i; });
    const rr = runs(arr.map(x=>x.rdt >= .95*rmax)).find(r=>inRun(r, wk)) || [wk, wk];
    const same = inRun(main.r, wk) || inRun(rr, main.pk);
    h += `<div class="pcard kg"><div class="k">Plus grosse récolte</div><div class="big">Planter ${plage(rr)}</div>
      <div class="a-duo"><span class="kv"><span class="k">Récolte</span><span class="v">${nf0.format(total(arr[wk].rdt))} kg</span></span><span class="kv"><span class="k">Gain${esc(unit)}</span><span class="v">${eurC(total(arr[wk].val))}</span></span></div>
      <div class="bd-row"><span class="bd">Pour ${nf0.format(state.surface)} m²</span><span class="bd">Récolte ${plage([arr[wk].h0, arr[wk].h1])}</span>${same ? '<span class="bd g">Aussi le meilleur bénéfice</span>' : '<span class="bd w">Tout le monde récolte, prix bas</span>'}</div></div>`;
  }
  // À éviter
  const ev = runs(cls.map(k=>k==='evit')).sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]));
  if (ev.length){ const r = ev[0], mid = at(Math.round((r[0]+r[1])/2));
    h += `<div class="pcard evit"><div class="k">À éviter</div><div class="big">Planter ${plage(r)}</div>
      <div class="bd-row"><span class="bd w">${esc(reasonShort(mid).replace(' : ', ' ').replace(' de récolte', ''))}</span>${mid.val < 0 ? '<span class="bd w">Perte d’argent</span>' : ''}</div>
      ${ev.length>1 ? `<div class="bd-row"><span class="bd n">Aussi</span>${ev.slice(1,3).map(q=>`<span class="bd">${plage(q)}</span>`).join('')}</div>` : ''}</div>`;
  } else h += `<div class="pcard"><div class="k">À éviter</div><div class="big">Rien à éviter</div><div class="bd-row"><span class="bd g">Rentable toute l’année</span></div></div>`;
  $('#plan').innerHTML = h;
  // Calendrier de plantation : planter / récolter / mois
  const cw = n => `grid-column:${n+2}`;
  let y = '<span class="lbl" style="grid-column:1;grid-row:1">Planter</span>';
  arr.forEach((x,w)=>{ y += `<button type="button" class="yc ${cls[w]}${w===state.week?' sel':''}${w===bw?' best':''}" data-week="${w}" style="${cw(w)};grid-row:1" aria-label="Planter la semaine du ${fd(weekDate(w))} : ${CLS_TXT[cls[w]]}, ${eur(total(x.val))}${unit}"></button>`; });
  y += '<span class="lbl" style="grid-column:1;grid-row:2">Récolter</span>';
  const a0 = Math.min(51, s.h0), a1 = Math.min(51, s.h1);
  if (s.h0 <= 51) y += `<div class="yh" style="grid-column:${a0+2} / ${a1+3};grid-row:2" title="Récolte ${plage([s.h0, s.h1])}"><span>récolte</span></div>`;
  else y += `<span class="small muted" style="grid-column:2 / 54;grid-row:2">récolte dans plus d’un an (${fd(weekDate(s.h0))})</span>`;
  for (let w=0; w<52; w++){ const d = weekDate(w), pv = weekDate(w-1); if ((w===0 && d.getDate()<=21) || (w>0 && d.getMonth()!==pv.getMonth())) if (w <= 49) y += `<span class="mo" style="grid-column:${w+2} / span ${Math.min(4, 52-w)};grid-row:3"><span class="ml">${MOIS[d.getMonth()]}</span><span class="ms">${MOIS3[d.getMonth()]}</span></span>`; }
  $('#ycal').innerHTML = y;
  $('#ycap').innerHTML = s.h0 <= 51 ? `Récolte <b>${plage([s.h0, s.h1])}</b>` : `Récolte dans plus d’un an (${fd(weekDate(s.h0))})`;
  // Semaine choisie
  const k = cls[state.week], box = document.querySelector('.choice');
  box.classList.toggle('evit', k==='evit'); box.classList.toggle('pos', k==='pos');
  $('#chK').textContent = state.week===0 ? 'Si vous plantez cette semaine' : `Si vous plantez la semaine du ${fd(weekDate(state.week))}`;
  $('#chV').className = 'verdict ' + (k==='bon' ? 'bon' : k==='pos' ? 'pos' : 'no'); $('#chV').textContent = CLS_TXT[k];
  $('#chVal').className = 'rc-big ' + (s.val<0 ? 'perte' : 'gain'); $('#chVal').textContent = eur(total(s.val)); $('#chUnit').textContent = unit.trim();
  $('#chTxt').innerHTML = `<div class="bd-row">${DENS[c.id] ? (() => { const d = DENS[c.id], n = nbPl(c, state.surface); return `<span class="bd">Écart ${d.r} × ${d.p} cm</span><span class="bd">${nf0.format(n)} ${esc(d.u)} pour ${nf0.format(state.surface)} m²</span><span class="bd n">Prévoir ${nf0.format(Math.ceil(n*1.1/10)*10)}, réserve de 10 %</span>`; })() : ''}<span class="bd">Récolte ${plage([s.h0, s.h1])}</span></div>
    <div class="a-duo a-trio"><span class="kv"><span class="k">À vendre</span><span class="v">${nf0.format(total(s.rdt))} kg</span></span><span class="kv" data-niv="2"><span class="k">Où</span><span class="v">${esc(s.best.m.nom)}<span class="a-unit">${nf2.format(s.best.prix)} €/kg</span></span></span><span class="kv"><span class="k">Gain positif</span><span class="v">${dots10(s.rentables)}<span class="a-unit">${s.rentables} cas sur 10</span></span></span></div>` +
    (state.week!==bw && vmax > 0 ? `<div class="bd-row"><span class="bd g">Au meilleur moment : ${eur(total(arr[bw].val))}${esc(unit)}</span></div>` : '') +
    (()=>{ const r = saturation(s); return r.on ? `<br><b>Alerte marché saturé.</b> ${esc(satText(s, r))}. ${esc(satAlt(s, r))}` : ''; })();
  $('#goBest').hidden = state.week===bw;
  $('#moreSum').textContent = `Tous les chiffres pour une plantation la semaine du ${fd(weekDate(state.week))}`;
}
function renderDetail(){
  const c = CROP[state.crop];
  $('#dCrop').value = c.id; $('#dCat').innerHTML = `<span class="cat-tag" style="--cc:${CAT_COL[c.cat]}">${esc(CATS[c.cat].nom)}</span>`;
  const vn = $('#vgNote'); vn.hidden = !c.perenne;
  if (c.perenne) vn.textContent = (state.cats.verger ? '' : 'Les fruits sont masqués dans « Où vendre » et dans les listes : activez « Fruits et cultures pérennes » dans Mes réglages. ') + `Planter au début des pluies (${MOISL[moisPlantation().m]} dans votre zone). Prix : mercuriales DAAF quand le fruit est relevé, sinon estimation. Rendements, entretien et années avant la 1re récolte sont des ordres de grandeur : comparez avec vos arbres.`;
  if ($('#vCrop').value !== state.crop) renderVendre();                      // « Où vendre » suit le choix, quelle que soit la façon dont on a choisi (menu, calendrier, carte)
  gatePanel(c); renderIdent(c); renderRef(c);
  const logis = c.perenne ? $('#vgRefSlot') : $('#moreBox > .inner'); [$('#dRef'), $('#fSources')].forEach(e => { if (e.parentNode !== logis) logis.append(e); });   // chiffres de référence et « D'où viennent ces chiffres » : au bas de « Tous les chiffres »
  $('#dAnn').hidden = !!c.perenne; $('#dVerger').hidden = !c.perenne;
  if (c.perenne){ $('#dTitle').textContent = `${c.nom} : quand planter, quand ça rapporte ?`; renderVergerDetail(c); return; }
  const arr = GRID[c.id], s = arr[state.week], bw = bestWeek(c.id);
  $('#dWeek').value = state.week; $('#dWeekTxt').textContent = fdy(weekDate(state.week));
  $('#dVois').innerHTML = voisinsHTML(c);
  $('#dTitle').textContent = `${c.nom} : quand planter ?`;
  renderPlan(c, arr, s, bw);
  $('#dSow').innerHTML = moonSVG(moonAge(sowDay(c,state.week).d),16) + ' ' + esc(sowLine(s));
  const bestLbl = state.week===bw ? 'c’est la meilleure semaine de l’année pour planter' : `meilleure semaine pour planter : celle du ${fd(weekDate(bw))}`;
  const mP20 = state.metric==='mois' ? s.parMoisP20 : s.margeP20;
  const marg = s.best.prix > 0 ? 1 - s.prixRevient/s.best.prix : 0;
  const P = (t, k = 'n') => t && `<span class="bd ${k}"><span>${t}</span></span>`, R = (...b) => `<span class="s bd-row">${b.filter(Boolean).join('')}</span>`;
  const verdictK = s.rentables>=8 ? 'g' : s.rentables>=6 ? 'n' : 'w';
  $('#kpis').innerHTML = `
    <div><span class="k">Récolte</span><span class="v">${fd(weekDate(s.h0))}</span>${R(P(`${s.dureeJ} jours après la plantation`), P(`pendant ${c.recS} semaine${c.recS>1?'s':''}`), P(`${nf0.format(total(s.rdt))} kg en tout`), P(`${nf1.format(s.rdt)} kg/m²`), P(`${pct(s.rdt/s.rdtPot)} d’une très bonne récolte`))}</div>
    <div><span class="k">Prix minimum de vente</span><span class="v">${nf2.format(s.prixRevient)} €/kg</span><span class="s">En dessous, vous perdez de l’argent (achats, travail et transport compris).</span>${R(marg>=0 ? P(`Marché ${pct(marg)} au-dessus`, 'g') : P('Marché en dessous', 'w'))}</div>
    <div><span class="k">Vendre à</span><span class="v">${nf2.format(s.best.prix)} €/kg</span>${R(P(esc(s.best.m.nom)), s.best.km ? P(`${nf0.format(s.best.km)} km`) : '', s.best.km ? P(`Transport ${nf2.format(s.best.tr)} €/kg`) : '')}</div>
    <div><span class="k">Vous gagnez en moyenne</span><span class="v ${s.marge<0?'perte':'gain'}">${eur(total(s.marge))}</span>${R(P(`${eurC(total(s.parMois))} par mois`, s.parMois<0 ? 'w' : 'g'), P(`Gain positif ${s.rentables} fois sur 10`, verdictK))}${R(P(`Mauvaise année : ${eurC(total(mP20))}${state.metric==='mois'?' par mois':''}`, 'w'), P(`Cause : ${esc(s.cause)}`), P('4 années sur 5 font mieux'))}${R(s.heures>0 ? P(`Votre heure de travail : ${nf2.format(s.remH)} €`) : '', s.heures>0 && state.mo==='smic' ? P(`${s.remH>=state.taux?'plus':'moins'} que le SMIC (${nf2.format(state.taux)} €)`, s.remH>=state.taux ? 'g' : 'w') : '', state.week===bw ? P(bestLbl.charAt(0).toUpperCase()+bestLbl.slice(1), 'g') : P(bestLbl.charAt(0).toUpperCase()+bestLbl.slice(1)))}</div>`;
  renderFacons(c);
  // Barres
  const pick = state.metric==='mois' ? (x=>[x.parMois,x.parMoisP20]) : (x=>[x.marge,x.margeP20]);
  const vals = arr.map(x=>pick(x).map(total));
  $('#chartUnit').textContent = (state.metric==='mois'?'€ par mois':'€ par culture') + `, pour ${nf0.format(state.surface)} m²`;
  let mx = Math.max(0, ...vals.flat()), mn = Math.min(0, ...vals.flat()); if (mx===mn) mx = mn+1;
  const st = niceStep(mx-mn); mx = Math.ceil(mx/st)*st; mn = Math.floor(mn/st)*st;
  const H = 170, y = v => H*(mx-v)/(mx-mn), cw = 100/52;
  let b = '';
  for (let v=mn; v<=mx+1e-9; v+=st) b += `<div class="grid${Math.abs(v)<1e-9?' zero':''}" style="top:${y(v)}px"></div><div class="ylab" style="top:${y(v)}px">${nf0.format(v)}</div>`;
  vals.forEach(([v,p20],i)=>{ const top = y(Math.max(v,0)), hh = Math.max(1, Math.abs(y(v)-y(0)));
    b += `<div class="col${i===state.week?' sel':''}${i===bw?' best':''}" data-week="${i}" style="left:${i*cw}%;width:${cw}%"><div class="bar${v<0?' neg':''}" style="top:${top}px;height:${hh}px"></div><div class="p20" style="top:${(y(p20)-1).toFixed(1)}px"></div></div>`; });
  $('#bars').innerHTML = b;
  let xa = ''; for (let w=0; w<52; w++){ const d = weekDate(w), pv = weekDate(w-1); if ((w===0 && d.getDate()<=21) || (w>0 && d.getMonth()!==pv.getMonth())) xa += `<span style="left:${w*cw}%">${MOIS[d.getMonth()]}</span>`; }
  $('#xaxis').innerHTML = xa;
  const rs = []; for (let w=0; w<52; w++){ let r=0; for (let k=0;k<NY;k++) r += clim(w,k).pluieSem; rs.push(r/NY); }
  const rmax = Math.max(...rs);
  const ss = []; for (let w=0; w<52; w++){ let h=0; for (let k=0;k<NY;k++) h += clim(w,k).soleil/30.44; ss.push(h/NY); }
  const smax = Math.max(...ss);
  $('#sun').innerHTML = `<span class="rl">${nf1.format(smax)} h/j</span>` + ss.map((h,w)=>`<div class="rb" data-sun="${w}" style="left:calc(${w*cw}% + 1px);width:calc(${cw}% - 2px);height:${(h/smax*30).toFixed(1)}px"></div>`).join('');
  $('#rain').innerHTML = `<span class="rl">${nf0.format(rmax)} mm</span>` + rs.map((r,w)=>`<div class="rb" data-rain="${w}" style="left:calc(${w*cw}% + 1px);width:calc(${cw}% - 2px);height:${(r/rmax*42).toFixed(1)}px"></div>`).join('');
  // Facteurs
  const f = [];
  f.push(`<li><span>Récolte en bonnes conditions${s.abri?' (abri +30 %)':''}</span><span class="mono">${nf1.format(s.rdtPot)} kg/m²</span></li>`);
  const lossLine = (lbl, v) => { if (v > .005) f.push(`<li><span>${lbl}</span><span class="neg">−${pct(v)}</span></li>`); };
  lossLine('Trop de pluie (pourriture, maladies, fruits abîmés)', s.L.pluie);
  lossLine('Air trop humide (champignons)', s.L.hum);
  lossLine('Manque d’eau sans arrosage', s.L.sec);
  lossLine('Trop chaud ou pas assez chaud', s.L.chaleur);
  lossLine(`Manque de soleil (besoin : ${nf0.format(c.sol)} h par mois)`, s.L.soleil);
  lossLine(`Animaux et ravageurs (${esc(c.nuis)})`, s.L.anim);
  f.push(`<li><span>Votre terre : ${100-state.basse} % de ${esc(SOLS[SOILFX.haut].court)}, ${state.basse} % d’${esc(SOLS[SOILFX.bas].court)}</span><span class="${SOILFX.rdt>=1?'pos':'neg'}">${SOILFX.rdt>=1?'+':'−'}${pct(Math.abs(SOILFX.rdt-1))}</span></li>`);
  if (s.rot.note) f.push(`<li><span>Rotation : ${esc(s.rot.note)}</span><span class="${s.rot.f>=1?'pos':'neg'}">${s.rot.f>=1?'+':'−'}${pct(Math.abs(s.rot.f-1))}</span></li>`);
  else if (state.parcelle) f.push(`<li><span>Rotation : rien de la même famille (${esc(FAM[c.fam]||c.fam)}) ni avec les mêmes ennemis sur cette parcelle ces derniers mois</span><span class="pos">bien</span></li>`);
  if (s.perso && s.perso.n) f.push(`<li><span>${s.perso.n>1?'Vos '+s.perso.n+' récoltes notées':'Votre récolte notée'} : rendement ajusté à votre ferme</span><span class="${s.perso.f>=1?'pos':'neg'}">${s.perso.f>=1?'+':'−'}${pct(Math.abs(s.perso.f-1))}</span></li>`);
  if (s.ensoA > .1) f.push(`<li><span>Saison annoncée (${esc(ENSO.prevision.libelle)}) : le calcul s’appuie surtout sur les saisons qui lui ressemblent (${esc(s.ensoTop)})</span><span class="muted">${pct(s.ensoA)}</span></li>`);
  if (s.noAbri) f.push(`<li><span>Ce légume pousse mal sous abri : calcul fait en plein champ arrosé</span><span class="muted"></span></li>`);
  const lag = s.dureeJ - Math.ceil(eff(c,'cycle')/7)*7; if (lag >= 4) f.push(`<li><span>Pousse plus lente (ciel couvert, température)</span><span class="neg">+${lag} j</span></li>`);
  const sp = s.si - 1; f.push(`<li><span>Prix au moment de la récolte, comparé au reste de l’année</span><span class="${sp>=0?'pos':'neg'}">${sp>=0?'+':'−'}${pct(Math.abs(sp))}</span></li>`);
  if (c.paques){ let fe = 1; for (let q=s.h0;q<=s.h1;q++) fe = Math.max(fe, fete(midWeek(q))); if (fe>1) f.push(`<li><span>Récolte avant ${fe>1.2?'Pâques':'la Pentecôte'} : demande du bouillon d’awara</span><span class="pos">+${pct(fe-1)}</span></li>`); }
  f.push(`<li><span>Ventes (${nf0.format(state.vendu)} % de la récolte vendue à ${nf2.format(s.best.prix)} €/kg, plus cher quand tout le monde récolte peu)</span><span class="pos">${eur(total(s.recette))}</span></li>`);
  if (s.tr > 0) f.push(`<li><span>Transport vers ${esc(s.best.m.nom)} (${s.best.km!=null?nf0.format(s.best.km)+' km, ':''}${s.trips} allers-retours)</span><span class="neg">−${eur(total(s.tr))}</span></li>`);
  f.push(`<li><span>Achats : semences, engrais, traitements${s.plF>1.005?` (plants ${sgn((s.plF-1)*100)} % plus chers d’ici la plantation)`:''}${s.coutEau>.005?', gazole de la pompe '+nf2.format(s.coutEau)+' €/m²':''}${s.coutAbri>0?', abri '+nf2.format(s.coutAbri)+' €/m²':''}</span><span class="neg">−${eur(total(s.cout))}</span></li>`);
  if (s.heures > 0) f.push(`<li><span>Votre travail : ${nf0.format(s.heures)} heures (${nf0.format(eff(c,'h')*(s.abri?ABRI_H:1)*state.surface/100)} au champ, ${nf0.format(s.best.hV)} pour vendre)${s.taux ? ' à '+nf2.format(s.taux)+' € de l’heure' : ', non compté'}</span><span class="neg">${s.mo>0 ? '−'+eur(total(s.mo)) : '0 €'}</span></li>`);
  f.push(`<li><span><b>Ce qui vous reste en moyenne</b>, entre ${eur(total(s.minMarge))} et ${eur(total(s.maxMarge))} selon la météo et le marché</span><span class="${s.marge>=0?'pos':'neg'}"><b>${eur(total(s.marge))}</b></span></li>`);
  $('#factors').innerHTML = f.join('');
  // Lune
  let mr = ''; const d0 = weekDate(state.week); d0.setDate(d0.getDate()-3);
  for (let i=0;i<14;i++){ const d = new Date(d0); d.setDate(d.getDate()+i); const a = moonAge(d), fav = moonFav(c,d);
    mr += `<div class="mday${fav?' fav':''}" title="${phaseNom(a)}"><span>${['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'][d.getDay()]}</span><span class="d">${d.getDate()}/${d.getMonth()+1}</span>${moonSVG(a,20)}<span>${fav?'favorable':'&nbsp;'}</span></div>`; }
  $('#moonrow').innerHTML = mr;
  $('#moonSub').textContent = (c.lune==='bas' ? 'les racines se plantent en lune décroissante' : 'les feuilles et les fruits se plantent en lune croissante') + ', phases de ' + weekDate(state.week).getFullYear();
  // Ajustements
  const o = state.overrides[c.id] || {};
  $('#aRdt').value = o.rdt ?? ''; $('#aRdt').placeholder = nf1.format(c.rdt);
  $('#aPrix').value = o.prix ?? ''; $('#aPrix').placeholder = nf1.format(baseReel(c));
  $('#aCout').value = o.cout ?? ''; $('#aCout').placeholder = nf1.format(c.cout);
  $('#aH').value = o.h ?? ''; $('#aH').placeholder = c.h;
  $('#aCycle').value = o.cycle ?? ''; $('#aCycle').placeholder = c.cycle;
  $('#aAnim').value = o.anim != null ? Math.round(o.anim*100) : ''; $('#aAnim').placeholder = Math.round(c.anim*100);
}

/* ---------- Climat ---------- */
function renderClimate(){
  const z = zone(), s = series(z.id);
  const stn = z.st.map(id=>STN[id]).join(' et ');
  const annR = s.mp.reduce((a,b)=>a+b,0), annN = s.np.reduce((a,b)=>a+b,0);
  const tR = s.mt.reduce((a,b)=>a+b,0)/12, tN = s.nt ? s.nt.reduce((a,b)=>a+b,0)/12 : null;
  const WM = TERR.coeurPluie ? TERR.coeurPluie.mois : [3,4], wet = WM.reduce((a,m)=>a+s.mp[m],0), wetN = WM.reduce((a,m)=>a+s.np[m],0);
  const solR = s.ms.reduce((a,b)=>a+b,0), solN = s.ns.reduce((a,b)=>a+b,0), solMin = s.ms.indexOf(Math.min(...s.ms));
  $('#cTitle').textContent = 'Climat récent : ' + z.nom;
  $('#cSrc').textContent = `Relevés de ${s.label}, station${z.st.length>1?'s':''} ${stn}${z.st.length>1?' (moyenne)':''}, comparés à la normale 1991-2020.`;
  $('#climSum').innerHTML = `
    <div><span class="k">Pluie par an, 11 dernières saisons</span><span class="v">${nf0.format(annR)} mm</span><span class="s">${sgn((annR/annN-1)*100)} % par rapport à 1991-2020. De ${nf0.format(Math.min(...s.ann))} à ${nf0.format(Math.max(...s.ann))} mm selon l’année</span></div>
    <div><span class="k">${TERR.coeurPluie ? esc(TERR.coeurPluie.libelle) : 'Avril + mai'}</span><span class="v">${nf0.format(wet)} mm</span><span class="s">${sgn((wet/wetN-1)*100)} % : le cœur de la saison des pluies ${wet>wetN*1.05?'est plus arrosé qu’avant':'reste proche de la normale'}</span></div>
    <div><span class="k">Température moyenne</span><span class="v">${nf1.format(tR)} °C</span><span class="s">${tN!=null ? (tR>=tN?'+':'−')+nf1.format(Math.abs(tR-tN))+' °C par rapport à 1991-2020' : 'pas de normale publiée pour comparer'}${s.hot?'. Année la plus chaude : '+s.hot.y:''}</span></div>
    <div><span class="k">Soleil par an</span><span class="v">${nf0.format(solR)} h</span><span class="s">${sgn((solR/solN-1)*100)} % par rapport à 1991-2020. Le moins de soleil : ${MOIS[solMin]} (${nf0.format(s.ms[solMin])} h), mesuré à ${esc((TERR.stations && TERR.stations[TERR.stationSoleil || 'cay']) || 'Cayenne-Rochambeau')}</span></div>`;
  const mx = Math.max(...s.maxp);
  $('#climTable').innerHTML = `<thead><tr><th>Mois</th><th class="r">Pluie (11 saisons)</th><th style="width:34%">mm</th><th class="r">Écart 1991-2020</th><th class="r">Année sèche à humide</th><th class="r">T° moy.</th><th class="r">T° max</th><th class="r">Soleil</th><th class="r">Humidité (est.)</th><th class="r">Attendu ${esc(ENSO.prevision ? ENSO.prevision.libelle : '')}</th></tr></thead><tbody>` +
    s.mp.map((p,i)=>{ const dv = (p/s.np[i]-1)*100, ex = expectedMonth(((i - START.getMonth()) % 12 + 12) % 12);
      return `<tr class="${p<120?'dry':''}"><td>${MOIS[i]}</td><td class="r num">${nf0.format(p)}</td>
      <td><div class="cbwrap"><div class="rng" style="left:${(s.minp[i]/mx*100).toFixed(1)}%;width:${((s.maxp[i]-s.minp[i])/mx*100).toFixed(1)}%"></div><div class="cb" style="width:${(p/mx*100).toFixed(1)}%;background:var(--rain)"></div><div class="cn" style="left:calc(${(s.np[i]/mx*100).toFixed(1)}% - 1px)"></div></div></td>
      <td class="r num ${dv>10?'delta-up':(dv<-10?'delta-hot':'')}">${sgn(dv)} %</td><td class="r num">${nf0.format(s.minp[i])} à ${nf0.format(s.maxp[i])}</td>
      <td class="r num">${nf1.format(s.mt[i])}</td><td class="r num">${nf1.format(s.mx[i])}</td><td class="r num">${nf0.format(s.ms[i])} h${(()=>{ const d = (s.ms[i]/s.ns[i]-1)*100; return Math.abs(d)>10 ? ` <span class="small ${d>0?'delta-up':'delta-hot'}">(${sgn(d)} %)</span>` : ''; })()}</td><td class="r num">${nf0.format(72+.6*joursPluie(p))} %</td><td class="r num">${ex.alpha>.15 ? `${nf0.format(ex.v)} <span class="small ${ex.v<p*.9?'delta-hot':(ex.v>p*1.1?'delta-up':'muted')}">(${sgn((ex.v/p-1)*100)} %)</span>` : '<span class="muted">comme d’habitude</span>'}</td></tr>`; }).join('') + '</tbody>';
}

/* ---------- Hypothèses ---------- */
function renderSources(){ // d'où viennent les chiffres de référence (lignes « D'où viennent ces chiffres » de Fiche d’un fruit ou d’un légume)
  const pi = plantsIdx(new Date());
  const b = (t, k = 'n') => `<span class="bd ${k}">${t}</span>`, l = (t, ...x) => `<div class="pa-l"><b>${t}</b><span class="bd-row">${x.join('')}</span></div>`;
  $('#hypNote').innerHTML = l('Plants : écartements', b('Fiches FREDON Guyane : tomate, concombre, chou, aubergine, piment'), b('Référentiel CGER Guyane : laitue, poivron'), b('DAG Polynésie : melon, pastèque'), b('Repères agronomiques courants : les autres')) +
    l('Rendement indiqué', b('Celui de bonnes conditions à cette densité'), b('Avant les pertes calculées par l’appli'), b('Calé sur le référentiel technico-économique de Guyane (2019) quand la culture y figure')) +
    l('Semences et plants', b(`Indice IPAMPA ${nf1.format(PLANTS_IDX[2024])} en 2024 (base 100 en 2020)`), b(`Tendance ${sgn(pi.pct*100)} % par an, appliquée à la date de plantation`), b('Engrais non indexés')) +
    l('Heure de travail', b(`${nf2.format(state.taux)} € (SMIC brut) si vous comptez votre temps`));
}

/* ---------- Saison annoncée ---------- */
function renderEnso(){
  const pv = ENSO && ENSO.prevision, box = $('#enso'); if (!pv){ box.hidden = true; return; } box.hidden = false;
  let e = 0, m = 0; const s = series(state.zone); for (let i=0;i<6;i++){ const x = expectedMonth(i); e += x.v; m += s.mp[x.d.getMonth()]; }
  const d0 = new Date(START.getFullYear(), START.getMonth(), 15), d5 = new Date(START.getFullYear(), START.getMonth()+5, 15);
  const sec = pv.etat==='nino', hum = pv.etat==='nina';
  const b = (t, k = 'n') => `<span class="bd ${k}">${t}</span>`;
  box.innerHTML = `<b>Saison à venir : ${esc(pv.libelle)}</b> <span class="small muted">(prévision NOAA, ${esc(moisCle(pv.emission))})</span>
    <span class="bd-row">${b(sec ? 'Saison sèche longue et chaude' : hum ? 'Saison plus pluvieuse que d’habitude' : 'Pas d’épisode marqué annoncé', sec ? 'w' : 'n')}${b(`De ${MOIS[d0.getMonth()]} à ${MOIS[d5.getMonth()]} : ${nf0.format(e)} mm de pluie prévus dans votre zone`)}${b(`${nf0.format(m)} mm d’habitude (${sgn((e/m-1)*100)} %)`)}${b('Tous les conseils en tiennent compte', 'g')}</span>`;
}

/* ---------- Carnet ---------- */
const ORIENT = {ns:'rangs nord-sud', eo:'rangs est-ouest', nesw:'rangs nord-est / sud-ouest', nwse:'rangs nord-ouest / sud-est'};
const EXPO = {plein:'plein soleil toute la journée', matin:'soleil le matin seulement', apres:'soleil l’après-midi seulement', mi:'mi-ombre', ombre:'ombre'};
function prixAnnonce(cid, mid, iso){ // prix producteur que l'appli annonce pour ce légume, ce marché et cette date
  const c = CROP[cid], m = MKT[mid]; if (!c || !m) return null;
  const d = new Date(iso+'T12:00:00'); if (isNaN(d)) return null;
  return (c.perenne ? 1 : PRIX_GROS) * priceW(c, m, Math.round((d - START)/(7*86400000)));
}
function renderCarnet(){
  const P = state.parcelles, L = state.plantations;
  const vParc = $('#plParc').value;
  $('#plParc').innerHTML = P.map(q=>`<option value="${q.id}">${esc(q.nom)}</option>`).join('') + `<option value="${AUTRE}">Autre emplacement (pas encore déclaré)</option>`;
  $('#plParc').value = P.some(q=>q.id===vParc) || vParc === AUTRE ? vParc : state.parcelle && P.some(q=>q.id===state.parcelle) ? state.parcelle : P.length ? P[0].id : AUTRE;
  $('#plNoParc').hidden = P.length > 0; $('#plForm').hidden = false; lieuAutre();
  const today = new Date();
  $('#plList').innerHTML = L.length ? L.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(x=>{ const c = CROP[x.culture], q = P.find(r=>r.id===x.parcelle), d = new Date(x.date+'T12:00:00');
      const pr = x.predRdt ? x.predRdt*(PERSO_F[x.culture] ? PERSO_F[x.culture].f : 1)*x.surface : null, rd = x.recolteDate ? new Date(x.recolteDate+'T12:00:00') : null;
      const vs = x.ventes || [], vKg = vs.reduce((a,v)=>a+v.kg,0), vEur = vs.reduce((a,v)=>a+v.kg*v.prix,0);
      const statut = c && c.perenne && rd ? (rd <= today ? `<b>en production</b> depuis ${MOISL[rd.getMonth()]} ${rd.getFullYear()}` : `première récolte vers ${MOISL[rd.getMonth()]} ${rd.getFullYear()}`)
        : x.recolteKg ? `récolté ${nf0.format(x.recolteKg)} kg, soit ${nf1.format(x.recolteKg/x.surface)} kg par m²${x.recolteFin ? ', récolte finie le '+fdy(new Date(x.recolteFin+'T12:00:00')) : ''}${pr?` (${sgn((x.recolteKg/(x.predRdt*x.surface)-1)*100)} % par rapport à la prévision)`:''}` : (rd ? (rd <= today ? `<b>récolte en cours ou à venir</b> depuis le ${fd(rd)}` : `récolte prévue vers le ${fd(rd)}`) : '');
      const mates = x.assoc ? L.filter(y=>y.assoc===x.assoc && y.id!==x.id && CROP[y.culture]) : [];
      const fiche = [mates.length ? `associé à ${mates.map(y=>CROP[y.culture].nom).join(', ')}` : '', x.ecart ? `plants espacés de ${x.ecart.r} cm entre les rangs et ${x.ecart.p} cm sur le rang` : '', x.orient ? ORIENT[x.orient] : '', x.expo ? EXPO[x.expo] : ''].filter(Boolean);
      const vlist = vs.length ? `<details class="act"><summary>Mes ventes (${vs.length})</summary><ul class="small vlist">${vs.map((v,k)=>{ const pp = v.predPrix > 0 ? v.predPrix : prixAnnonce(x.culture, v.marche, v.date), m = MKT[v.marche];
          return `<li>${fdy(new Date(v.date+'T12:00:00'))}${m ? ', '+esc(m.nom) : ''} : ${nf0.format(v.kg)} kg à ${nf2.format(v.prix)} € le kg${pp > 0 ? `, l’appli annonçait ${nf2.format(pp)} € (${sgn((v.prix/pp-1)*100)} %)` : ''} <button type="button" class="linkbtn danger" data-act="delv" data-id="${x.id}" data-i="${k}">Supprimer</button></li>`; }).join('')}</ul></details>` : '';
      return `<li style="border-left:4px solid ${c ? CAT_COL[c.cat] : 'var(--line)'}"><div><b>${esc(c ? c.nom : x.culture)}</b> sur ${q ? '« '+esc(q.nom)+' »' : 'une parcelle supprimée'}, mis en terre le ${fdy(d)}, ${nf0.format(x.surface)} m²</div>
        <div class="small muted">${statut ? statut.charAt(0).toUpperCase()+statut.slice(1).replace(/\.$/,'')+'.' : ''}${pr && !x.recolteKg ? ` Environ ${nf0.format(pr)} kg attendus.` : ''}${vKg ? ` Vendu ${nf0.format(vKg)} kg pour <span class="gain">${eur(vEur)}</span>.` : ''}</div>
        ${fiche.length ? `<div class="small muted">${esc(fiche.join(', ').replace(/^./, m=>m.toUpperCase()))}.</div>` : ''}
        <details class="act"><summary>Noter la récolte</summary><div class="locrow"><input type="number" min="0" step="1" placeholder="kg récoltés au total" data-in="kg" aria-label="Kilos récoltés au total"><input type="date" data-lab="Fin de récolte" data-in="kfin" value="${isoDay(new Date())}" aria-label="Date de fin de récolte"><button type="button" class="btn ghost" data-act="rec" data-id="${x.id}">Enregistrer</button></div></details>
        <details class="act"><summary>Noter une vente</summary><div class="locrow"><input type="number" min="0" step="0.1" placeholder="kg" data-in="vkg" aria-label="Kilos vendus"><input type="number" min="0" step="0.01" placeholder="€ le kg" data-in="vprix" aria-label="Prix au kilo"><input type="date" data-lab="Date de la vente" data-in="vdate" value="${isoDay(new Date())}" aria-label="Date de la vente"><select data-in="vmar" aria-label="Marché">${MARCHES.map(m=>`<option value="${m.id}">${esc(m.nom)}</option>`).join('')}</select><button type="button" class="btn ghost" data-act="vente" data-id="${x.id}">Enregistrer</button></div></details>
        ${vlist}
        <button type="button" class="linkbtn danger" data-act="delpl" data-id="${x.id}">Supprimer</button></li>`; }).join('')
    : '<li class="small muted">Aucune plantation notée. Quand vous plantez, notez-le ici : l’appli vous rappellera la récolte et apprendra de vos résultats.</li>';
  /* Vos prix comparés à ceux que l'appli annonçait pour le même marché et la même date */
  const parC = {};
  L.forEach(x=>(x.ventes||[]).forEach(v=>{ const pp = v.predPrix > 0 ? v.predPrix : prixAnnonce(x.culture, v.marche, v.date); if (!(pp > 0) || !CROP[x.culture]) return;
    const o = parC[x.culture] = parC[x.culture] || {n:0, kg:0, eur:0, pre:0}; o.n++; o.kg += v.kg; o.eur += v.kg*v.prix; o.pre += v.kg*pp; }));
  const lp = Object.entries(parC).sort((a,b)=>b[1].n-a[1].n);
  $('#carnetPrix').innerHTML = lp.length ? lp.map(([id,o])=>{ const e = (o.eur/o.pre-1)*100;
    return `<li>${esc(CROP[id].nom)} : ${o.n} vente${o.n>1?'s':''} à ${nf2.format(o.eur/o.kg)} € le kg en moyenne, l’appli annonçait ${nf2.format(o.pre/o.kg)} € aux mêmes dates et sur les mêmes marchés : ${Math.abs(e) < 3 ? 'vous êtes au même niveau.' : e > 0 ? `vous vendez ${nf0.format(e)} % plus cher.` : `vous vendez ${nf0.format(-e)} % moins cher.`}${o.n < 3 ? ' Encore peu de ventes, ce n’est pas un chiffre solide.' : ''}</li>`; }).join('')
    : '<li class="muted">Notez vos ventes avec leur date et leur marché : l’appli compare votre prix réel avec le prix qu’elle annonçait, et ajuste ses prix pour vous.</li>';
  const res = CULTURES.map(c=>({c, p:PERSO_F[c.id]})).filter(x=>x.p && x.p.n);
  $('#carnetRes').innerHTML = res.length ? res.map(x=>`<li>${esc(x.c.nom)} : vos récoltes font ${sgn((x.p.brut-1)*100)} % par rapport au modèle (${x.p.n} culture${x.p.n>1?'s':''}). L’appli applique ${sgn((x.p.f-1)*100)} % pour votre ferme, et s’en rapprochera à chaque nouvelle récolte notée.</li>`).join('')
    : '<li class="muted">Rien pour l’instant. Dès que vous notez une récolte, l’appli compare avec sa prévision et s’ajuste à votre ferme.</li>';
}

/* ---------- Données ---------- */
function renderStatus(){
  const n = (OFFICIEL.releves||[]).length, pill = $('#pillPrix'), sc = series(state.zone);
  const ds = n ? OFFICIEL.releves.map(r=>r.date).sort() : [];
  if (n){ pill.classList.add('ok'); $('#pillPrixTxt').textContent = `Prix des marchés relevés jusqu'au ${fd(new Date(ds[ds.length-1]+'T12:00:00'))}`; }
  else { pill.classList.remove('ok'); $('#pillPrixTxt').textContent = 'Prix estimés, en attendant les relevés'; }
  $('#pillClim').textContent = 'Climat : relevés jusqu’à ' + moisAbs(sc.E);
  $('#dataStatus').textContent = `Pluie, température et soleil mesurés de ${sc.label}. Prix : ${n ? n+' prix relevés par la DAAF sur les marchés' : 'pas encore de relevé de la DAAF, ce sont des estimations'}.`;
  let nm = 0; for (const id in CLIMAT.stations) nm += Object.keys(stationMonths(id)).length;
  const nc = Object.keys(CARBU.mois).length, lastC = Object.keys(CARBU.mois).sort().pop();
  $('#archive').innerHTML = `<li>Climat : ${nf0.format(nm)} mois-stations archivés, dernier mois complet : ${moisAbs(sc.E)}${CLIMAT.maj?' (mise à jour du '+fdy(new Date(CLIMAT.maj+'T12:00:00'))+')':''}.</li>` +
    `<li>Mercuriales : ${n ? `${nf0.format(n)} relevés du ${fdy(new Date(ds[0]+'T12:00:00'))} au ${fdy(new Date(ds[ds.length-1]+'T12:00:00'))}` : 'aucune pour l’instant. Elles seront ajoutées dès que le site de la DAAF répondra'}${OFFICIEL.maj?' (mise à jour du '+fdy(new Date(OFFICIEL.maj+'T12:00:00'))+')':''}.</li>` +
    `<li>Carburant : ${nc} mois de prix préfectoraux archivés, dernier : ${moisCle(lastC)}.</li>`;
  renderFuel();
}

/* Pied de page : édition, dates des données, droits */
function renderFooter(){
  if (!$('#ftGrid')) return;
  const nom = 'SmartGarden ' + TERR.nom, an = START.getFullYear();
  const rel = (OFFICIEL.releves||[]).map(r=>r.date).sort(), dd = s => fdy(new Date(s+'T12:00:00'));
  const sc = series(state.zone), lastC = Object.keys(CARBU.mois).sort().pop();
  const majs = [OFFICIEL.maj, CLIMAT.maj, CARBU.maj, ENSO && ENSO.maj].filter(Boolean).sort();
  let ed = majs.length ? `Mise à jour le ${dd(majs[majs.length-1])}.` : '';
  if (TERR.majJour !== undefined){ const d = new Date(); d.setHours(12,0,0,0); do { d.setDate(d.getDate()+1); } while (d.getDay() !== TERR.majJour); ed += ` Prochains prix le ${JOURS[d.getDay()]} ${fd(d)}`.replace(/\.$/, '') + '.'; }
  const cell = (k, v) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`;
  if ($('#srcClimTerr')){ // sources des territoires autres que la Guyane, tirées de leurs fichiers de données
    const nr = (OFFICIEL.releves||[]).length;
    $('#srcPrixTerr').textContent = nr ? `Prix : relevés de la DAAF ${TERR.de.replace(/^de /, '')} jusqu'au ${dd(rel[rel.length-1])}.` : `Prix : estimés à partir de la Guyane, faute de relevé local pour l'instant.`;
    $('#srcClimTerr').textContent = 'Climat : ' + (CLIMAT.source || 'relevés Météo-France');
    $('#srcEnsoTerr').textContent = (ENSO && ENSO.source ? 'El Niño et La Niña : ' + ENSO.source + ' ' : '') + (CARBU.source ? 'Carburant : ' + CARBU.source : '');
  }
  $('#ftNom').textContent = nom; $('#ftEd').textContent = ed.trim(); $('#ftCopy').textContent = `© ${an} ${nom}`;
  $('#ftGrid').innerHTML = cell('Prix des marchés', rel.length ? dd(rel[rel.length-1]) : 'estimations') + cell('Météo', moisAbs(sc.E)) +
    cell('Carburant', lastC ? moisCle(lastC) : '') + (ENSO && ENSO.prevision && ENSO.maj ? cell('Saison annoncée', moisCle(ENSO.maj.slice(0,7))) : '');
}
function renderFuel(){
  const box = (type, lbl) => { const F = FUEL[type], d6 = new Date(); d6.setMonth(d6.getMonth()+6);
    const ch = F.last.v/F.first.v - 1;
    return `<div><span class="k">${lbl}</span><span class="v">${nf2.format(F.last.v)} €/L</span><span class="s">En ${moisCle(F.last.k)}, ${ch>=0?'+':'−'}${pct(Math.abs(ch))} depuis ${moisCle(F.first.k)}.<br>Il ${F.slope>=0?'monte':'baisse'} d’environ ${nf0.format(Math.abs(F.slope*100))} centimes par an. Prévu dans 6 mois : ${nf2.format(fuelAt(type, d6))} €/L</span></div>`; };
  const ys = [...new Set(Object.keys(CARBU.mois).map(k=>k.slice(0,4)))].sort();
  const ym = (y, type) => { const a = Object.entries(CARBU.mois).filter(([k])=>k.startsWith(y)).map(([,v])=>+v[type]).filter(v=>v>0); return a.length ? nf2.format(a.reduce((p,q)=>p+q,0)/a.length) : ''; };
  $('#fuelBox').innerHTML = `<div class="fuelgrid">${box('essence','Sans plomb')}${box('gazole','Gazole')}</div>
    <div class="scroll-x"><table class="small" style="margin-top:10px"><thead><tr><th>Année</th><th class="r">Sans plomb (moy.)</th><th class="r">Gazole (moy.)</th></tr></thead><tbody>${ys.map(y=>`<tr><td>${y}</td><td class="r num">${ym(y,'essence')}</td><td class="r num">${ym(y,'gazole')}</td></tr>`).join('')}</tbody></table></div>
    <p class="note">Prix maximums fixés chaque mois par la préfecture. L’appli prolonge la tendance jusqu’à la date de récolte.</p>`;
}

/* ---------- Infobulles et clics ---------- */
const tip = $('#tip');
function showTip(html, x, y){ tip.innerHTML = html; tip.hidden = false; const r = tip.getBoundingClientRect(); let L = x+14, T = y - r.height - 14; if (L + r.width > innerWidth-8) L = x - r.width - 14; if (T < 8) T = y + 18; tip.style.left = Math.max(8,L)+'px'; tip.style.top = Math.max(8,T)+'px'; }
function hideTip(){ tip.hidden = true; }
function cellTip(cid, w){ const s = GRID[cid][w]; return `<b>${esc(s.c.nom)}</b> planté la semaine du ${fd(weekDate(w))}<br>Récolte du ${fd(weekDate(s.h0))} au ${fd(weekDate(s.h1+1))}<br>Gain moyen : <b>${eur(total(s.marge))}</b> (${eur(total(s.parMois))} par mois)<br>Gain positif ${s.rentables} fois sur 10. Mauvaise année : ${eur(total(s.margeP20))}<br>Vendre à ${esc(s.best.m.nom)}, ${nf2.format(s.best.prix)} €/kg`; }
function openAcc(id){ const d = document.getElementById(id); if (d) d.open = true; }
function allerCultures(){ if (window.FERME && window.FERME.ouvrir) window.FERME.ouvrir(state.parcelles.length ? 'cult' : 'parc'); else openAcc('accFerme'); }
const goDetail = () => { $('#fiches').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block:'start'}); };
$('#heat').addEventListener('pointermove', e=>{ const el = e.target.closest('.c'); if (!el){ hideTip(); return; } showTip(cellTip(el.dataset.crop, +el.dataset.week), e.clientX, e.clientY); });
$('#heat').addEventListener('pointerleave', hideTip);
$('#heat').addEventListener('click', e=>{ const el = e.target.closest('[data-crop]'); if (!el) return; state.crop = el.dataset.crop; state.week = el.dataset.week!=null ? +el.dataset.week : bestWeek(state.crop); hideTip(); renderDetail(); markHeatSel(); save(); goDetail(); });
$('#paBeds').addEventListener('click', e=>{ const b = e.target.closest('button'); if (!b) return; state.planches = +b.dataset.v; renderPlanAnnee(); save(); });
$('#paMode').addEventListener('click', e=>{ const b = e.target.closest('button'); if (!b) return; state.planMode = b.dataset.v; renderPlanAnnee(); save(); });
['#paGantt','#frStage','#paTop'].forEach(sel=> $(sel).addEventListener('click', e=>{ if (e.target.closest('.fr-fait')) return; const el = e.target.closest('[data-crop]'); if (!el) return; state.crop = el.dataset.crop; state.week = +el.dataset.week; renderDetail(); markHeatSel(); save(); goDetail(); }));
$('#recoMoreBtn').addEventListener('click', ()=>{ if (!PRO.exiger('liste_complete')) return; nowShown += 3; drawNow(); });
$('#tri').addEventListener('click', e=>{ const b = e.target.closest('button'); if (b && b.dataset.v==='prix' && !PRO.exiger('tri_concurrence')) e.stopImmediatePropagation(); }, true);
window.addEventListener('pro:change', ()=>{ renderNow(); });
$('#recoList').addEventListener('click', e=>{ const el = e.target.closest('[data-crop]'); if (!el || !PRO.exiger('detail_culture')) return; state.crop = el.dataset.crop; state.week = 0; renderDetail(); markHeatSel(); save(); goDetail(); });
$('#avoidList').addEventListener('click', e=>{ const el = e.target.closest('[data-crop]'); if (!el || !PRO.exiger('detail_culture')) return; state.crop = el.dataset.crop; state.week = 0; renderDetail(); markHeatSel(); save(); goDetail(); });
$('#bars').addEventListener('pointermove', e=>{ const el = e.target.closest('.col'); if (!el || !GRID[state.crop]){ hideTip(); return; } showTip(cellTip(state.crop, +el.dataset.week), e.clientX, e.clientY); });
$('#bars').addEventListener('pointerleave', hideTip);
$('#bars').addEventListener('click', e=>{ const el = e.target.closest('.col'); if (!el) return; state.week = +el.dataset.week; renderDetail(); markHeatSel(); });
$('#rain').addEventListener('pointermove', e=>{ const el = e.target.closest('.rb'); if (!el){ hideTip(); return; } const w = +el.dataset.rain; let p=0, t=0, so=0, lo=1e9, hi=0; for (let k=0;k<NY;k++){ const cl = clim(w,k); p += cl.pluieSem; t += cl.tmoy; so += cl.soleil; lo = Math.min(lo, cl.pluieSem); hi = Math.max(hi, cl.pluieSem); }
  showTip(`Semaine du ${fd(weekDate(w))}<br>Pluie moyenne (11 saisons) : <b>${nf0.format(p/NY)} mm</b><br>selon l’année : ${nf0.format(lo)} à ${nf0.format(hi)} mm<br>Température moyenne ${nf1.format(t/NY)} °C<br>Soleil : environ ${nf1.format(so/NY/30.44)} h par jour`, e.clientX, e.clientY); });
$('#rain').addEventListener('pointerleave', hideTip);
$('#sun').addEventListener('pointermove', e=>{ const el = e.target.closest('.rb'); if (!el){ hideTip(); return; } const w = +el.dataset.sun; let so=0, lo=1e9, hi=0;
  for (let k=0;k<NY;k++){ const h = clim(w,k).soleil/30.44; so += h; lo = Math.min(lo, h); hi = Math.max(hi, h); }
  showTip(`Semaine du ${fd(weekDate(w))}<br>Soleil moyen (11 saisons) : <b>${nf1.format(so/NY)} h par jour</b><br>selon l’année : ${nf1.format(lo)} à ${nf1.format(hi)} h`, e.clientX, e.clientY); });
$('#sun').addEventListener('pointerleave', hideTip);
document.addEventListener('pointermove', e=>{ if (!tip.hidden && !e.target.closest('#heat, #bars, #rain, #sun')) hideTip(); }, {passive:true});
document.addEventListener('pointerdown', e=>{ if (!e.target.closest('#heat, #bars, #rain, #sun')) hideTip(); }, {passive:true});
window.addEventListener('scroll', hideTip, {passive:true});

/* ---------- Mise à jour ---------- */
function update(){ computeFuel(); resolveLoc(); syncControls(); buildCal(); computeAll(); renderStatus(); renderNow(); renderVendre(); renderPlanAnnee(); renderHeat(); renderDetail(); renderFiches(); renderClimate(); renderSources(); renderEnso(); renderCarnet(); renderFooter(); if (window.FERME) window.FERME.rendre(); save(); }
/* ---------- Guide de départ ---------- */
/* Premier lancement : deux écrans seulement (ce qui m'intéresse, puis l'emplacement), avec « Passer ». Le reste (façon de cultiver, surface, véhicule) a une valeur de départ, visible et modifiable dans « Mes réglages » ; tout le reste de l'appli se découvre ensuite, rubrique par rubrique (js/parcours.js). */
const OB = {i:0, profil:'debut', lieu:null};
const OB_ETAPES = ['profil', 'lieu'];
function obRender(){
  const dernier = OB.i === OB_ETAPES.length-1;
  document.querySelectorAll('.ob-step').forEach(el=> el.hidden = el.dataset.step !== OB_ETAPES[OB.i]);
  $('#obSteps').innerHTML = OB_ETAPES.map((_,k)=>`<span${k<=OB.i?' class="on"':''}></span>`).join('');
  $('#obEyebrow').textContent = `Étape ${OB.i+1} sur ${OB_ETAPES.length}`;
  $('#obBack').hidden = OB.i === 0; $('#obNext').textContent = dernier ? 'Commencer' : 'Suivant';
  document.querySelectorAll('#obProfil button').forEach(b=>b.setAttribute('aria-pressed', b.dataset.v === OB.profil));
  $('#obProfilInfo').textContent = PROFIL_INFO[OB.profil];
}
/* Le texte sous l'emplacement est celui des réglages : on essaie l'emplacement choisi, on lit le texte, puis on remet l'emplacement de l'appli */
function obLieuMaj(){
  const sv = state.lieu; state.lieu = OB.lieu; resolveLoc(); const t = texteLieu(); state.lieu = sv; resolveLoc();
  $('#obLieuInfo').textContent = t; $('#obLieu').value = OB.lieu.mode === 'node' ? OB.lieu.id : '__pos';
}
function obOpen(){
  Object.assign(OB, {i:0, profil:state.profil || 'debut', lieu:state.lieu.mode==='node' ? state.lieu : {mode:'node', id:TERR.lieuDefaut}});
  $('#obLieu').innerHTML = $('#lieu').innerHTML; obLieuMaj();
  $('#onboard').hidden = false; $('#settings').open = false; document.body.classList.add('premier'); obRender();
  (window.scrollTo && window.scrollTo(0, 0));
}
function obClose(apply){
  state.profil = OB.profil; state.lieu = OB.lieu;   // « Passer » garde aussi ce qui est coché : la page et les premiers pas disent la même chose ; il n'y a juste ni visite ni offre Pro
  state.onboarded = true; $('#onboard').hidden = true; document.body.classList.remove('premier'); update();
  const fin = () => window.dispatchEvent(new CustomEvent('cmg:onboarded', {detail:{applique:!!apply, profil:state.profil, etapes:OB_ETAPES}})); // js/tour.js et js/parcours.js prennent le relais
  if (apply && NIVEAU[state.profil] >= 2 && window.PRO && window.PRO.proposer) window.PRO.proposer(fin, NIVEAU[state.profil]); else fin();   // « J’organise » : l'offre Pro d'abord
  if (!apply) (window.scrollTo && window.scrollTo(0, 0));
}
const obPos = (mode, la, lo) => { if (!inTerr(la, lo)){ $('#obLieuInfo').textContent = `Cette position est hors ${TERR.de} : choisissez votre commune dans la liste.`; return; } OB.lieu = {mode, lat:la, lon:lo}; obLieuMaj(); };
$('#obLieu').addEventListener('change', e=>{ if (e.target.value === '__pos') return; OB.lieu = {mode:'node', id:e.target.value}; obLieuMaj(); });
$('#obGps').addEventListener('click', ()=>{
  const fail = () => { $('#obLieuInfo').textContent = 'Impossible de vous localiser ici. Ça marche dans l’appli installée sur votre téléphone. Sinon, choisissez votre commune dans la liste.'; };
  try { if (!navigator.geolocation) return fail(); $('#obLieuInfo').textContent = 'Recherche de votre position, un instant.';
    navigator.geolocation.getCurrentPosition(pos=>obPos('gps', pos.coords.latitude, pos.coords.longitude), fail, {enableHighAccuracy:true, timeout:15000, maximumAge:600000}); } catch(e){ fail(); }
});
$('#obCoordGo').addEventListener('click', ()=>{ const num = v => parseFloat(String(v).replace(',','.').replace(/[^0-9.\-]/g,'')); obPos('coords', num($('#obLat').value), num($('#obLon').value)); });
$('#obProfil').addEventListener('click', e=>{ const b = e.target.closest('button'); if (!b) return; OB.profil = b.dataset.v; obRender(); });
$('#obNext').addEventListener('click', ()=>{ if (OB.i < OB_ETAPES.length-1){ OB.i++; obRender(); } else obClose(true); });
$('#obBack').addEventListener('click', ()=>{ if (OB.i > 0){ OB.i--; obRender(); } });
$('#obSkip').addEventListener('click', ()=> obClose(false));
$('#obAgain').addEventListener('click', obOpen);

initControls();
state.week = 0; update();
if (!state.onboarded) obOpen();
state.week = 0; renderDetail(); markHeatSel();
initFrise(); majCloche(); notifier(false);
/* ---------- Archives : fichiers du site, puis base Supabase si elle est plus récente ---------- */
const getJSON = u => fetch(u, {cache:'no-cache'}).then(r=> r.ok ? r.json() : null).catch(()=>null);
const plusRecent = (neuf, actuel) => !actuel || !actuel.maj || (neuf && neuf.maj && neuf.maj >= actuel.maj);
function appliquerArchives({climat:cj, mercuriales:mj, carburant:fj, enso:ej}){
  let changed = false;
  if (ej && ej.saisons && ej.prevision && plusRecent(ej, ENSO)){ ENSO = ej; changed = true; }
  if (cj && cj.stations && Object.keys(STN).every(id=>cj.stations[id] && cj.stations[id].annees) && plusRecent(cj, CLIMAT)){ CLIMAT = cj; for (const k in SER) delete SER[k]; changed = true; }
  if (fj && fj.mois && plusRecent(fj, CARBU) && Object.keys(fj.mois).length >= Object.keys(CARBU.mois).length){ CARBU = fj; changed = true; }
  if (mj && Array.isArray(mj.releves) && mj.releves.length && plusRecent(mj, OFFICIEL)){
    const rel = mj.releves.filter(r=>r && CROP[r.produit] && (!r.marche || r.marche===TERR_ID || MKT[r.marche]) && +r.prix>0);
    if (rel.length){ OFFICIEL = {maj:mj.maj||null, releves:rel, familles:Array.isArray(mj.familles) ? mj.familles : (OFFICIEL.familles||[])}; changed = true; }
  }
  if (changed){ const keep = state.week; update(); state.week = keep; renderDetail(); markHeatSel(); }
}
document.querySelectorAll('[data-terr]').forEach(el => { if (TERR[el.dataset.terr]) el.textContent = TERR[el.dataset.terr]; });
/* Méthode, sources et mise à jour : fenêtre ouverte par les liens du pied de page (et par « D'où viennent ces chiffres ») */
const infoDlg = $('#infoDlg');
function ouvrirInfo(id){
  if (!infoDlg.open) { if (typeof infoDlg.showModal === 'function') infoDlg.showModal(); else infoDlg.setAttribute('open', ''); }
  const el = document.getElementById(id), corps = infoDlg.querySelector('.info-body');
  if (corps) corps.scrollTop = el ? corps.scrollTop + el.getBoundingClientRect().top - corps.getBoundingClientRect().top - 4 : 0;
}
document.querySelectorAll('[data-info]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); ouvrirInfo(a.dataset.info); }));
$('#infoClose').addEventListener('click', () => infoDlg.close());
infoDlg.addEventListener('click', e => { if (e.target === infoDlg) infoDlg.close(); });
document.querySelectorAll('[data-seul]').forEach(el => { if (el.dataset.seul !== TERR_ID) el.hidden = true; }); // texte qui ne vaut que pour un territoire
document.querySelectorAll('[data-pas]').forEach(el => { if (el.dataset.pas === TERR_ID) el.hidden = true; });
Promise.all([getJSON(TERR.dossier+'climat.json'), getJSON(TERR.dossier+'mercuriales.json'), getJSON(TERR.dossier+'carburant.json'), getJSON(TERR.dossier+'enso.json')])
  .then(([cj, mj, fj, ej])=>appliquerArchives({climat:cj, mercuriales:mj, carburant:fj, enso:ej}));

/* ---------- Passerelle avec js/cloud.js (comptes et sauvegarde) ---------- */
window.CMG = {
  territoire: TERR_ID,
  etat: () => JSON.parse(JSON.stringify(state)),
  /* Ce dont js/ferme.js (Ma ferme : plan, arbres, rendement réel) a besoin ; il lit et modifie le même état que l'appli */
  api: {get state(){ return state; }, TERR, TERR_ID, VERGER, CROP, DENS, MOISL, SOLS, get SOILFX(){ return SOILFX; }, PRO, vergerCalc, ecartArbre, esc, nf0, nf1, nf2, eur, sgn, fd, fdy, isoDay, uid, update, save, openAcc},
  appliquer: (partiel) => { const keep = state.week; Object.assign(state, partiel); if (PROFIL_ANCIEN[state.profil]) state.profil = PROFIL_ANCIEN[state.profil]; if (!Array.isArray(state.parcelles)) state.parcelles = []; if (!Array.isArray(state.plantations)) state.plantations = []; if (!Array.isArray(state.arbres)) state.arbres = []; if (partiel.onboarded){ $('#onboard').hidden = true; document.body.classList.remove('premier'); } update(); state.week = keep; renderDetail(); markHeatSel(); majCloche(); },
  archives: a => TERR.cloud ? appliquerArchives(a) : null // la base en ligne ne contient que les archives de la Guyane
};
})();
