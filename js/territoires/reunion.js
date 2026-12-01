/* Territoire : La Réunion. BROUILLON : pret:false, donc invisible dans l'appli (ouvrable seulement avec ?t=reunion&test=1).
   Réel et contrôlé : climat de Saint-Denis Gillot 2016-2026, normales 1991-2020, prix du carburant 2026, niveau des prix producteurs (relevé DAAF du 29/11/2026).
   Provisoire : un seul relevé de prix par produit, donc pas de saison des prix ; distances par la route (calculées à vol d'oiseau x 1,35) ; sols (valeurs neutres).
   Absent : l'ouest, le sud et les Hauts de l'île (pluie et température très différentes de la côte nord), cyclones de janvier à mars, cultures locales (letchi, vanille, géranium...), calibrage des rendements et des ravageurs.
   Les saisons sont inversées par rapport à la Guyane et aux Antilles : tout le calcul vient du climat mesuré, rien n'est réglé à la main.
   Voir TERRITOIRES.md pour la liste complète. */
(function(){
window.TERRITOIRES = window.TERRITOIRES || {};
window.TERRITOIRES.reunion = {
  id:'reunion', nom:'La Réunion', en:'à La Réunion', de:'de La Réunion', pret:false,
  cle:'calendrier-maraicher-reunion-v1',
  dossier:'data/reunion/',
  boite:{latMin:-21.45, latMax:-20.80, lonMin:55.15, lonMax:55.90},
  zoneDefaut:'nord', lieuDefaut:'saintdenis', marcheRef:'gros',
  zoneNoeud:{nord:'saintdenis'},
  solDefaut:['littoral','littoral'],
  prixGros:1.0,              // les prix du marché de gros de la DAAF sont déjà des prix payés aux producteurs
  coefPrix:0.56,             // prix de départ de l'appli (calé sur la Guyane) x 0.56 = écart médian du relevé DAAF du 29/11/2026 sur 15 cultures communes
  coeurPluie:{mois:[0,1], libelle:'Janvier + février'},   // les deux mois les plus arrosés (normales 1991-2020), pour la carte « climat récent »
  stationSoleil:'gil',
  sources:"Pour vous conseiller, l’appli suit les prix payés aux producteurs, relevés par la DAAF Réunion sur le marché de gros, la pluie, la température et le soleil mesurés par Météo-France à Saint-Denis Gillot et le prix du carburant fixé par la préfecture. Ici, l’appli ne tient pas compte d’El Niño.",
  cloud:false,
  climat: {"version":1,"source":"Infoclimat, relevés Météo-France, station de Saint-Denis Gillot (61980), mois par mois de 2016 à novembre 2026. Chaque année a été recoupée avec le total annuel de pluie et de soleil affiché par le site.","maj":"2026-12-01","stations":{"gil":{"nom":"Saint-Denis Gillot","infoclimat":"61980","slug":"sainte-marie-aeroport-de-saint-denis-gillot","annees":{"2016":{"p":[65.2,388.0,157.4,29.7,26.4,57.1,77.4,73.7,16.0,43.3,47.8,134.5],"t":[27.2,27.6,27.1,26.0,23.9,22.3,21.7,21.7,22.2,23.9,25.2,26.0],"x":[30.6,30.8,30.5,29.6,27.8,25.7,25.0,25.3,25.8,27.5,28.6,29.5],"s":[212.7,181.2,201.0,231.2,243.9,201.2,233.2,198.3,207.2,226.7,187.6,259.7]},"2017":{"p":[79.3,333.5,377.8,116.2,88.1,89.7,22.5,91.0,32.7,24.3,70.9,23.4],"t":[27.3,27.1,27.3,26.2,24.6,23.1,22.6,22.7,23.1,24.4,25.3,27.2],"x":[30.9,30.6,30.6,29.5,27.7,26.5,26.3,26.3,26.8,28.1,28.7,30.9],"s":[288.8,194.6,196.1,192.3,214.3,214.6,226.0,233.7,192.9,223.1,188.7,257.0]},"2018":{"p":[720.3,76.8,529.7,324.6,47.5,71.3,73.2,16.6,77.1,108.3,47.5,48.2],"t":[27.0,27.3,26.9,26.0,24.3,23.0,21.7,22.6,23.3,23.4,25.3,26.9],"x":[30.3,31.2,30.3,29.6,28.0,26.7,25.4,26.4,26.9,27.3,28.8,30.9],"s":[195.8,208.5,196.6,205.7,233.8,193.2,217.4,226.3,235.8,203.2,223.7,278.9]},"2019":{"p":[321.7,89.6,12.3,278.6,56.0,110.4,19.6,25.1,27.5,29.1,27.7,130.6],"t":[28.0,27.7,28.2,27.0,24.6,22.8,22.7,22.4,23.1,24.6,25.4,27.6],"x":[31.3,31.6,32.0,30.4,28.0,26.1,26.2,26.3,26.9,28.0,29.1,31.5],"s":[255.6,229.2,257.7,204.9,187.2,183.8,224.8,218.2,186.7,195.3,164.8,261.4]},"2020":{"p":[167.9,145.1,183.4,81.7,59.6,21.0,24.5,18.0,18.0,32.6,12.8,71.0],"t":[26.7,27.0,27.1,25.9,24.1,22.4,21.6,21.9,22.7,24.0,24.7,26.6],"x":[30.1,30.4,30.5,29.2,27.8,25.8,25.1,25.8,26.5,27.6,28.6,30.0],"s":[151.4,191.1,191.1,205.3,210.9,213.6,192.0,212.3,201.4,180.3,191.2,231.4]},"2021":{"p":[111.1,162.6,197.0,452.3,4.8,80.8,114.6,53.1,31.1,110.8,7.4,158.0],"t":[27.4,27.3,27.1,26.3,24.6,22.8,22.0,21.9,22.8,24.1,25.5,26.8],"x":[30.9,30.8,30.8,29.5,28.5,26.1,25.2,25.4,26.3,27.4,29.2,30.4],"s":[222.9,212.7,233.1,142.7,243.1,200.8,205.3,190.3,253.8,208.5,199.4,227.9]},"2022":{"p":[402.1,267.5,97.4,523.2,50.0,39.0,67.2,53.8,58.4,5.2,10.4,73.2],"t":[26.8,27.2,27.3,25.9,23.9,22.2,21.5,22.0,22.6,23.4,24.6,26.2],"x":[30.3,30.2,30.7,28.8,27.8,26.2,24.8,25.7,26.1,27.3,28.6,29.9],"s":[172.4,169.2,226.2,188.2,231.6,202.9,195.4,207.4,194.2,218.3,195.2,199.1]},"2023":{"p":[566.6,104.4,128.1,68.5,103.5,42.4,36.1,79.9,21.5,14.4,266.0,99.5],"t":[26.9,26.9,26.7,26.9,25.2,23.4,22.6,23.3,24.0,25.1,25.3,26.8],"x":[30.4,30.5,30.6,30.8,28.9,27.3,26.5,26.9,27.7,29.0,29.1,30.7],"s":[177.3,208.4,211.5,195.3,220.5,188.9,216.9,187.9,215.5,196.1,181.1,191.0]},"2024":{"p":[405.9,240.8,145.7,176.9,12.2,129.7,4.6,28.7,22.2,19.4,72.7,22.2],"t":[28.0,27.4,27.0,26.4,24.8,22.9,22.1,22.6,23.2,24.2,26.0,27.1],"x":[31.2,30.5,30.0,29.8,28.0,26.1,26.3,26.6,27.0,28.2,29.6,30.7],"s":[154.4,183.6,193.2,191.9,223.7,186.3,218.2,214.7,180.2,180.4,214.2,262.4]},"2025":{"p":[85.2,373.5,195.5,125.0,55.5,41.3,63.3,69.4,39.6,8.0,114.8,285.8],"t":[28.3,28.3,28.0,27.2,25.2,23.3,21.7,21.6,23.0,24.1,25.5,26.6],"x":[32.0,31.7,31.6,30.8,28.8,27.1,25.5,25.4,26.9,27.8,29.3,30.0],"s":[263.0,163.6,225.8,224.7,214.5,204.5,195.4,198.4,216.7,210.5,185.1,183.3]},"2026":{"p":[139.8,116.5,103.7,86.4,41.1,62.9,46.3,68.9,33.2,21.0,79.6,null],"t":[27.1,27.7,27.7,26.9,25.3,23.4,23.0,23.3,23.1,24.8,26.7,null],"x":[30.5,31.4,31.5,31.0,29.4,27.7,27.4,27.2,27.1,28.6,30.8,null],"s":[217.5,204.4,225.1,230.5,200.0,190.8,178.2,209.5,174.2,181.8,300.2,null]}}}}},
  enso: {"version":1,"maj":"2026-12-01","source":"Pas de lecture El Niño / La Niña à La Réunion : le lien avec la pluie y est trop faible pour s'appuyer dessus.","prevision":null,"saisons":{}},
  norm: {
  gil:{p:[270.2,279.3,264.5,133.4,95.8,66.9,50.9,54.8,48.5,43.3,62.5,160.2],t:[26.9,27.0,26.6,25.8,24.2,22.6,21.8,21.9,22.4,23.5,24.7,26.1],s:[218.1,195.5,215.0,216.1,213.9,210.0,222.4,216.2,210.5,210.8,212.0,226.8]}
},
  carbu: {"version":1,"source":"Prix maximums de vente au détail à La Réunion fixés chaque mois par arrêté préfectoral (supercarburant sans plomb et gazole routier, €/L). Janvier à novembre 2026 : relevés de leprixducarburant.com. Décembre 2026 : presse locale du 30/11/2026.","maj":"2026-12-01","unite":"EUR/L","mois":{"2026-01":{"essence":1.56,"gazole":1.23},"2026-02":{"essence":1.51,"gazole":1.22},"2026-03":{"essence":1.54,"gazole":1.25},"2026-04":{"essence":1.96,"gazole":1.77},"2026-05":{"essence":1.93,"gazole":1.83},"2026-06":{"essence":1.94,"gazole":1.71},"2026-07":{"essence":1.82,"gazole":1.53},"2026-08":{"essence":1.78,"gazole":1.55},"2026-09":{"essence":1.83,"gazole":1.68},"2026-10":{"essence":2.0,"gazole":1.8},"2026-11":{"essence":2.11,"gazole":1.69},"2026-12":{"essence":1.82,"gazole":1.62}}},
  noeuds: [
  {id:'saintdenis',nom:'Saint-Denis',lat:-20.8789,lon:55.4481,zone:'nord'},
  {id:'saintemarie',nom:'Sainte-Marie',lat:-20.8978,lon:55.5486,zone:'nord'},
  {id:'saintesuzanne',nom:'Sainte-Suzanne',lat:-20.905,lon:55.607,zone:'nord'}
],
  routes: [["saintdenis","saintemarie",14],["saintemarie","saintesuzanne",8]],
  noeudMarche: {gros:'saintdenis'},
  stations: {gil:'Saint-Denis Gillot'},
  zones: [{"id":"nord","nom":"Nord (Saint-Denis, Sainte-Marie, Sainte-Suzanne)","communes":"Saint-Denis, Sainte-Marie, Sainte-Suzanne","st":["gil"],"dist":{"gros":18},"local":1.0}],
  marches: [
  {id:'gros', nom:'Marché de gros (prix producteurs)', mult:1.00, amp:1.00},
  {id:'local', nom:'Bord de champ (vente directe)', mult:1.00, amp:0.90, local:true}
],
  sols: {
  littoral:{nom:'sol du littoral nord', court:'Littoral', pluie:1, sec:1, besoin:1, rdt:1, desc:'valeurs neutres en attendant un calibrage avec la chambre d’agriculture'}
},
  solsParNoeud: {saintdenis:['littoral','littoral'], saintemarie:['littoral','littoral'], saintesuzanne:['littoral','littoral']},
  officiel: {"maj":"2026-12-01","releves":[{"date":"2026-11-29","produit":"aubergine","prix":2.0,"daaf":"Aubergine"},{"date":"2026-11-29","produit":"christophine","prix":2.5,"daaf":"Chouchou"},{"date":"2026-11-29","produit":"citron","prix":4.0,"daaf":"Citron vert"},{"date":"2026-11-29","produit":"giraumon","prix":2.0,"daaf":"Citrouille giraumon"},{"date":"2026-11-29","produit":"courgette","prix":2.0,"daaf":"Courgette"},{"date":"2026-11-29","produit":"maracudja","prix":8.0,"daaf":"Fruit de la passion"},{"date":"2026-11-29","produit":"gingembre","prix":6.0,"daaf":"Gingembre"},{"date":"2026-11-29","produit":"haricot_vert","prix":3.0,"daaf":"Haricot vert"},{"date":"2026-11-29","produit":"manioc","prix":1.0,"daaf":"Manioc"},{"date":"2026-11-29","produit":"papaye","prix":1.5,"daaf":"Papaye"},{"date":"2026-11-29","produit":"pasteque","prix":2.0,"daaf":"Pasteque"},{"date":"2026-11-29","produit":"patate","prix":1.4,"daaf":"Patate douce"},{"date":"2026-11-29","produit":"piment","prix":12.0,"daaf":"Piment vert petit"},{"date":"2026-11-29","produit":"poivron","prix":3.5,"daaf":"Poivron vert"},{"date":"2026-11-29","produit":"tomate","prix":1.65,"daaf":"Tomate petite plein champ"}],"familles":[]},
  mktDaaf: {gros:'reunion'}
};
})();
