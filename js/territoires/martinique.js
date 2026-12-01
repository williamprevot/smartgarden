/* Territoire : Martinique. BROUILLON : pret:false, donc invisible dans l'appli (ouvrable seulement avec ?t=martinique&test=1).
   Réel et contrôlé : climat du Lamentin 2016-2026, normales 1991-2020, prix du carburant 2026 (août manque).
   Provisoire : prix des cultures (ceux de la Guyane x le coefficient de la Guadeloupe, faute de relevés du Parc Floral), distances par la route (calculées à vol d'oiseau x 1,35), sols (valeurs neutres).
   Absent : prix DAAF Martinique, nord Caraïbe et sud de l'île (pluie très différente de celle du Lamentin), calibrage des rendements et des ravageurs.
   Voir TERRITOIRES.md pour la liste complète. */
(function(){
window.TERRITOIRES = window.TERRITOIRES || {};
window.TERRITOIRES.martinique = {
  id:'martinique', nom:'Martinique', en:'en Martinique', de:'de Martinique', pret:false,
  cle:'calendrier-maraicher-martinique-v1',
  dossier:'data/martinique/',
  boite:{latMin:14.35, latMax:14.90, lonMin:-61.25, lonMax:-60.78},
  zoneDefaut:'centre', lieuDefaut:'fdf', marcheRef:'parcfloral',
  zoneNoeud:{centre:'fdf', atlantique:'robert'},
  solDefaut:['plaine','plaine'],
  prixGros:1.0,              // niveau de prix producteur supposé, comme en Guadeloupe : aucun coefficient gros/détail
  coefPrix:0.53,             // emprunté à la Guadeloupe (prix de la Guyane x 0,53), en attendant les relevés du Parc Floral
  coeurPluie:{mois:[9,10], libelle:'Octobre + novembre'},   // les deux mois les plus arrosés (normales 1991-2020), pour la carte « climat récent »
  stationSoleil:'lam',
  sources:"Pour vous conseiller, l’appli suit la pluie, la température et le soleil mesurés par Météo-France au Lamentin, le prix du carburant fixé par la préfecture et la saison annoncée par la NOAA. Les prix des légumes sont pour l’instant une estimation, en attendant les relevés de la DAAF Martinique.",
  cloud:false,
  climat: {"version":1,"source":"Infoclimat, relevés Météo-France, station du Lamentin (78925), mois par mois de 2016 à novembre 2026. Chaque année a été recoupée avec le total annuel de pluie et de soleil affiché par le site.","maj":"2026-12-01","stations":{"lam":{"nom":"Le Lamentin","infoclimat":"78925","slug":"le-lamentin","annees":{"2016":{"p":[106.5,88.4,189.9,60.6,145.2,241.4,324.9,193.0,322.8,194.2,352.1,241.1],"t":[26.0,26.4,26.4,27.8,28.2,28.2,28.4,28.7,28.1,28.3,27.2,26.8],"x":[29.5,29.9,30.0,31.6,31.4,31.1,31.4,32.0,31.8,32.2,30.6,30.0],"s":[185.2,187.1,221.3,200.8,193.7,187.3,206.8,237.9,205.1,200.6,157.2,195.2]},"2017":{"p":[93.0,45.2,124.7,133.1,179.6,183.6,130.2,273.8,290.6,231.3,107.3,362.9],"t":[25.6,25.8,26.2,27.3,27.9,28.0,28.4,28.6,28.2,27.9,27.5,26.6],"x":[29.2,29.5,29.5,30.7,30.8,30.8,31.6,31.9,31.8,31.4,31.2,30.1],"s":[211.1,206.3,215.2,201.4,182.0,161.8,237.3,220.7,187.4,206.2,215.4,201.3]},"2018":{"p":[155.6,165.0,67.1,166.4,204.0,169.8,112.2,276.3,129.5,214.2,209.9,114.2],"t":[26.2,25.4,26.4,26.5,27.0,27.8,28.0,28.2,28.1,27.6,27.4,26.0],"x":[29.4,28.8,29.9,29.8,30.0,30.6,30.8,31.2,31.6,31.6,30.4,29.2],"s":[209.3,210.6,222.2,193.8,233.4,212.6,233.4,236.9,219.7,222.4,186.6,218.8]},"2019":{"p":[70.5,33.7,41.0,74.4,95.4,94.9,195.0,214.0,191.0,326.3,207.9,147.8],"t":[25.3,25.9,26.3,26.7,27.8,28.3,28.4,28.4,28.5,27.8,27.4,27.0],"x":[28.8,29.6,29.7,30.0,30.9,31.0,31.3,31.8,32.6,31.7,31.4,30.4],"s":[225.9,210.1,227.7,227.8,219.5,182.1,233.8,222.1,227.0,212.6,208.4,221.0]},"2020":{"p":[107.0,86.6,43.8,24.6,38.6,117.6,238.9,252.9,156.0,440.1,324.5,93.4],"t":[25.9,26.3,26.0,27.4,28.4,28.7,28.5,29.1,28.7,27.6,27.2,26.2],"x":[29.6,29.6,29.8,31.3,31.6,31.8,31.7,32.5,32.9,31.3,30.2,30.0],"s":[222.3,189.7,244.1,239.6,238.1,223.4,234.0,243.0,210.9,160.9,164.1,236.4]},"2021":{"p":[74.2,135.7,93.4,51.4,39.9,224.5,172.6,154.0,176.7,202.4,96.7,61.0],"t":[26.1,26.0,26.1,27.0,27.9,27.9,28.1,28.3,28.3,28.3,27.4,27.0],"x":[29.1,29.0,29.4,30.5,30.9,30.7,31.0,31.4,32.4,31.8,31.1,30.1],"s":[215.9,198.2,233.1,212.4,240.9,187.2,238.0,220.4,228.4,212.4,213.8,220.1]},"2022":{"p":[58.8,65.6,105.5,49.3,66.5,210.0,215.2,269.0,255.7,283.1,297.0,92.7],"t":[25.4,25.8,26.4,26.8,28.0,28.3,28.1,28.3,28.3,27.9,27.4,26.0],"x":[29.1,29.5,29.5,30.2,31.0,31.3,30.8,31.5,32.1,31.3,30.5,29.8],"s":[204.9,210.5,228.4,206.2,198.1,226.4,221.6,218.1,198.6,188.5,188.3,232.4]},"2023":{"p":[94.8,71.8,37.2,81.4,61.2,194.2,359.0,197.4,212.3,355.4,232.9,184.4],"t":[25.6,25.5,25.8,27.0,28.1,28.7,28.8,29.2,28.9,28.5,27.7,26.9],"x":[29.0,29.0,29.9,30.7,31.6,31.9,31.7,32.8,33.2,32.4,31.4,30.4],"s":[195.3,213.3,252.6,228.0,244.7,222.9,214.2,235.9,238.8,193.9,215.7,201.0]},"2024":{"p":[135.9,40.8,49.9,32.0,89.1,172.3,290.2,280.7,413.6,152.0,319.8,134.4],"t":[26.8,27.1,27.5,28.4,29.4,29.3,28.9,28.8,28.9,28.9,28.2,27.0],"x":[30.2,31.1,31.5,32.2,32.9,32.7,32.1,32.4,32.8,33.0,32.2,30.8],"s":[217.9,208.1,227.3,242.9,237.7,247.6,232.4,210.5,205.4,230.5,181.9,209.8]},"2025":{"p":[190.7,206.3,57.4,135.9,207.2,79.7,160.7,95.3,193.1,228.0,160.3,123.8],"t":[26.6,26.3,26.8,27.5,28.1,28.5,28.4,29.3,28.6,28.6,27.6,26.5],"x":[30.2,29.7,30.8,31.0,31.1,31.2,31.7,32.8,32.7,32.7,31.0,29.9],"s":[191.5,188.5,239.4,204.6,174.3,207.6,241.1,256.1,235.6,211.6,213.2,191.6]},"2026":{"p":[160.4,48.1,117.2,66.4,114.0,62.2,73.2,131.6,99.1,117.4,191.3,null],"t":[26.2,26.2,26.1,27.0,27.9,28.7,28.9,29.3,29.4,28.9,28.9,null],"x":[30.0,30.1,29.7,30.7,31.2,31.6,31.9,32.4,32.9,32.6,32.7,null],"s":[216.4,215.3,226.4,190.3,234.0,222.7,213.0,235.7,243.8,216.5,316.1,null]}}}}},
  enso: {"version":1,"maj":"2026-11-25","source":"NOAA Climate Prediction Center (discussion ENSO du 12 nov. 2026 et probabilités de force RONI de nov. 2026) et IRI/CCSR (prévision de nov. 2026). Indice ONI de chaque saison passée : pic de l'hiver, valeurs arrondies. Même bassin que la Guadeloupe : mêmes saisons de référence.","prevision":{"emission":"2026-11","etat":"nino","libelle":"El Niño très fort","oni":2.5,"confiance":1.0,"horizon":"2027-05","texte":"El Niño continue de se renforcer : la NOAA (12 nov. 2026) donne 96 % de chances d'un épisode très fort (≥ +2,0 °C) en novembre-janvier et 79 % en décembre-février, puis un affaiblissement début 2027, El Niño restant probable jusqu'en mars-mai (80 %). L'IRI annonce El Niño à 100 % jusqu'en mars-mai 2027."},"saisons":{"2015-16":2.6,"2016-17":-0.7,"2017-18":-0.9,"2018-19":0.9,"2019-20":0.5,"2020-21":-1.3,"2021-22":-1.0,"2022-23":-1.0,"2023-24":2.0,"2024-25":-0.6,"2025-26":-0.6}},
  norm: {
  lam:{p:[115.2,81.6,82.3,123.0,137.6,166.6,198.1,257.3,219.3,256.7,260.8,158.1],t:[25.7,25.6,26.0,26.7,27.6,28.0,27.9,28.1,27.9,27.6,27.0,26.2],s:[202.0,201.5,229.1,217.5,216.8,195.1,215.7,223.4,207.1,204.9,182.8,193.3]}
},
  carbu: {"version":1,"source":"Prix maximums de vente au détail en Martinique fixés chaque mois par arrêté préfectoral (supercarburant sans plomb et gazole routier, €/L). Décembre 2026 : préfecture de Martinique du 30/11/2026 et Martinique La 1ère. Janvier à novembre : relevés de leprixducarburant.com et presse locale. Août 2026 manque.","maj":"2026-12-01","unite":"EUR/L","mois":{"2026-01":{"essence":1.64,"gazole":1.53},"2026-02":{"essence":1.67,"gazole":1.6},"2026-03":{"essence":1.69,"gazole":1.64},"2026-04":{"essence":1.86,"gazole":1.95},"2026-05":{"essence":1.96,"gazole":2.09},"2026-06":{"essence":1.99,"gazole":2.09},"2026-07":{"essence":1.91,"gazole":1.9},"2026-09":{"essence":1.9,"gazole":2.08},"2026-10":{"essence":2.1,"gazole":2.27},"2026-11":{"essence":2.15,"gazole":2.24},"2026-12":{"essence":1.79,"gazole":2.07}}},
  noeuds: [
  {id:'fdf',nom:'Fort-de-France',lat:14.6161,lon:-61.0588,zone:'centre'},
  {id:'lamentin',nom:'Le Lamentin',lat:14.615,lon:-60.996,zone:'centre'},
  {id:'ducos',nom:'Ducos',lat:14.564,lon:-60.971,zone:'centre'},
  {id:'saintjoseph',nom:'Saint-Joseph',lat:14.667,lon:-61.039,zone:'centre'},
  {id:'robert',nom:'Le Robert',lat:14.679,lon:-60.939,zone:'atlantique'},
  {id:'francois',nom:'Le François',lat:14.618,lon:-60.904,zone:'atlantique'}
],
  routes: [["fdf","lamentin",9],["fdf","saintjoseph",8],["saintjoseph","lamentin",10],["lamentin","ducos",8],["lamentin","robert",13],["robert","francois",10],["ducos","francois",13]],
  noeudMarche: {parcfloral:'fdf'},
  stations: {lam:'Le Lamentin'},
  zones: [{"id":"centre","nom":"Fort-de-France et Le Lamentin","communes":"Fort-de-France, Le Lamentin, Ducos, Saint-Joseph","st":["lam"],"dist":{"parcfloral":13},"local":1.0},{"id":"atlantique","nom":"Côte Atlantique (Le Robert, Le François)","communes":"Le Robert, Le François","st":["lam"],"dist":{"parcfloral":26},"local":1.0}],
  marches: [
  {id:'parcfloral', nom:'Parc Floral (Fort-de-France)', mult:1.00, amp:1.00},
  {id:'local', nom:'Bord de champ (vente directe)', mult:1.00, amp:0.90, local:true}
],
  sols: {
  plaine:{nom:'sol de la plaine du Lamentin', court:'Plaine', pluie:1, sec:1, besoin:1, rdt:1, desc:'valeurs neutres en attendant un calibrage avec la chambre d’agriculture'}
},
  solsParNoeud: {fdf:['plaine','plaine'], lamentin:['plaine','plaine'], ducos:['plaine','plaine'], saintjoseph:['plaine','plaine'], robert:['plaine','plaine'], francois:['plaine','plaine']},
  officiel: {"maj":"2026-12-01","releves":[],"familles":[]},
  mktDaaf: {parcfloral:'martinique'}
};
})();
