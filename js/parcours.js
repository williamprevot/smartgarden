/* Parcours de découverte : on ne montre pas tout d'un coup.
   1. Premier lancement : un seul écran de bienvenue (js/app.js), puis une courte visite (js/tour.js).
   2. « Vos premiers pas » : trois petites actions selon ce qui amène la personne, cochées au fur et à mesure.
   3. Un tutoriel en fenêtre la première fois qu'on s'arrête dans une rubrique, avec un bouton « Aide » pour le revoir.
   4. Une invitation à enregistrer son profil (compte gratuit), une fois qu'il y a quelque chose à garder.
   Tout est rangé dans cet appareil (clé cmg-parcours-v1) : rien ne dépend du réseau, l'appli marche hors connexion. */
(function(){
  'use strict';
  const CLE = 'cmg-parcours-v1';
  const $ = s => document.querySelector(s);
  const PRO = window.PRO || {actif: false, a: () => true};
  const dispo = f => !f || !PRO.actif || PRO.a(f);
  const reduit = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const html = t => String(t).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const S = () => (window.CMG && window.CMG.api ? window.CMG.api.state : {});
  const ATTERRIR = {debut: '#now', vendeur: '#vendre', fruits: '#fiches', ferme: '#premiers'};

  /* ---------- Mémoire de l'appareil ---------- */
  let M = {vus: {}, faits: {}, masque: 0, rappel: 0, auto: 1};
  try { const x = JSON.parse(localStorage.getItem(CLE) || 'null'); if (x && typeof x === 'object') M = Object.assign(M, x); } catch(e){}
  M.vus = M.vus || {}; M.faits = M.faits || {};
  const ranger = () => { try { localStorage.setItem(CLE, JSON.stringify(M)); } catch(e){} };
  const fait = k => { if (M.faits[k]) return; M.faits[k] = 1; ranger(); premiers(); };

  /* ---------- Les tutoriels de rubrique : une fenêtre courte, qui montre les vrais éléments de la page ----------
     Elle s'ouvre une seule fois, quand on s'arrête dans la rubrique (pas pendant qu'on fait défiler). Le bouton « Aide » la rouvre. */
  const pro = f => PRO.actif && !PRO.a(f) ? ' Cette partie fait partie de SmartGarden Pro.' : '';
  const TUTOS = {
    now: {nom: 'Quoi planter', sec: '#now', etapes: [
      {sel: '#recoList .rcard', titre: 'Une carte, un légume', texte: () => 'Chaque carte est un légume à planter cette semaine, avec ce qu’il peut vous rapporter.', puces: ['Gain possible', 'Récolte', 'Où vendre']},
      {sel: '#tri', titre: 'Classez à votre façon', texte: () => 'Mettez en premier le plus gros gain, ou les légumes que peu de monde plante.' + pro('tri_concurrence'), puces: ['Plus gros gain', 'Moins de concurrence']},
      {sel: '#cloche', titre: 'La cloche', texte: () => 'Elle vous rappelle chaque semaine quoi planter et quoi récolter.', puces: ['Un chiffre rouge, c’est à faire', 'Touchez « Fait » une fois terminé']}]},
    fiches: {nom: 'Fiche d’un fruit ou d’un légume', sec: '#fiches', etapes: [
      {sel: '#dCrop', titre: 'Choisissez dans le menu', texte: () => 'Un fruit ou un légume : sa fiche s’affiche juste dessous.' + pro('detail_culture'), puces: ['Identité', 'Quand planter', 'Ce qu’il rapporte']},
      {sel: '#goBest', titre: 'La meilleure semaine', texte: () => 'Le gain change selon la semaine de plantation. Ce bouton vous amène à la meilleure.', puces: ['Semaine de plantation', 'Gain par mois']},
      {sel: '#whyBox > summary', titre: 'Les chiffres sont expliqués', texte: () => 'Touchez « Pourquoi ce chiffre » pour voir d’où il vient.', puces: ['Vous pouvez les corriger avec les vôtres']}]},
    vendre: {nom: 'Où vendre', sec: '#vendre', etapes: [
      {sel: '#vCrop', titre: 'Choisissez un légume', texte: () => 'Les marchés sont comparés pour lui, cette semaine.' + pro('marches'), puces: ['Un légume ou un fruit']},
      {sel: '.pa-leg', titre: 'Lisez le calcul', texte: () => 'Prix de vente, moins le transport, moins votre temps : ce qu’il vous reste par kilo.', puces: ['Prix de vente', 'Transport', 'Temps de vente']},
      {sel: '#vList > :first-child', titre: 'Le premier est le meilleur', texte: () => 'Le marché en haut vous laisse le plus. Les autres sont dessous.', puces: ['Le meilleur en premier']}]},
    planAn: {nom: 'Mon plan de l’année', sec: '#planAn', etapes: [
      {sel: '#paBeds', titre: 'Combien de planches ?', texte: () => 'Le nombre de planches que vous plantez en même temps.', puces: ['1', '2', '3', '4', '6']},
      {sel: '#paMode', titre: 'Votre but', texte: () => 'Gagner le plus, ou varier les cultures.', puces: ['Gagner le plus', 'Varier les cultures']},
      {sel: '#frise', titre: 'Les étapes du plan', texte: () => 'Chaque étape dit quoi planter et à quelle date. Passez à la suivante avec « Suivant ».', puces: ['Précédent', 'Suivant']}]},
    annee: {nom: 'Calendrier annuel', sec: '#annee', etapes: [
      {sel: '#heat', titre: 'Un légume par ligne', texte: () => 'Chaque case est une semaine de plantation, de janvier à décembre. Touchez-en une pour le détail.', puces: ['Une ligne, un légume', 'Une case, une semaine']},
      {sel: '#heatLegend', titre: 'La légende des couleurs', texte: () => 'Elle dit ce que rapporte chaque couleur, et marque la meilleure semaine de chaque légume.', puces: ['Gain', 'Perte', 'Meilleure semaine']}]},
    ferme: {nom: 'Ma ferme', sec: '#ferme', etapes: [
      {sel: '#fOnglets', titre: 'Cinq rubriques', texte: () => 'Commencez par une parcelle, puis notez ce que vous plantez, récoltez et vendez.' + pro('ferme'), puces: ['Parcelles', 'Cultures', 'Arbres', 'Plan', 'Bilan']}]},
    climat: {nom: 'Climat de ma zone', sec: '#climat', etapes: [
      {sel: '#climSum', titre: 'Votre zone en bref', texte: () => 'La pluie, la température et le soleil de votre zone, comparés aux saisons normales.', puces: ['Pluie', 'Température', 'Soleil']},
      {sel: '#climTable', titre: 'Saison par saison', texte: () => 'Faites défiler le tableau : l’écart montre si l’année est plus sèche ou plus humide que d’habitude.', puces: ['Relevés', 'Attendu']}]}
  };
  const LU = {vendre: 'vendre', planAn: 'plan', fiches: 'fiche'};   // avoir vu la rubrique coche le premier pas qui s'y rapporte

  function ouvrirTuto(k){
    const g = TUTOS[k];
    if (!g || !window.TOUR || attente()) return false;
    return window.TOUR.demarrer({nom: g.nom, etapes: g.etapes, passer: 'Fermer', terminer: 'J’ai compris',
      plus: () => { M.auto = 0; ranger(); },
      ferme: () => { M.vus[k] = 1; if (LU[k]) M.faits[LU[k]] = 1; ranger(); premiers(); }});
  }
  const attente = () => document.body.classList.contains('premier') || document.body.classList.contains('tour-ouvert') || (window.TOUR && window.TOUR.ouverte());

  function monter(k){
    const sec = $(TUTOS[k].sec), tete = sec && sec.querySelector(':scope > .block-head'); if (!tete) return;
    const aide = document.createElement('button'); aide.type = 'button'; aide.className = 'help'; aide.textContent = 'Aide'; aide.dataset.g = k;
    aide.setAttribute('aria-haspopup', 'dialog'); aide.setAttribute('aria-label', 'Aide : ' + TUTOS[k].nom);
    tete.append(aide);
  }

  /* On ouvre le tutoriel de la rubrique qui occupe le milieu de l'écran, une fois que la personne s'est arrêtée (1 seconde sans défiler),
     ou juste après qu'elle a ouvert un volet. Jamais pendant la visite ni sur l'écran de bienvenue. */
  let muet = 0, minuteur = 0;
  function verifier(){
    if (M.auto === 0 || attente() || Date.now() < muet) return;
    const H = innerHeight, k = Object.keys(TUTOS).find(x => {
      if (M.vus[x]) return false;
      const e = $(TUTOS[x].sec); if (!e || !e.offsetParent) return false;
      const d = e.closest('details'); if (d && !d.open) return false;
      const r = e.getBoundingClientRect(); return r.top <= H * .5 && r.bottom >= H * .5;
    });
    if (k) ouvrirTuto(k);
  }
  const bientot = ms => { clearTimeout(minuteur); minuteur = setTimeout(verifier, ms); };

  /* ---------- Vos premiers pas ---------- */
  const aller = sel => { const el = $(sel); if (el) el.scrollIntoView({behavior: reduit() ? 'auto' : 'smooth', block: 'start'}); };
  const ferme = onglet => () => { if (window.FERME && window.FERME.ouvrir) window.FERME.ouvrir(onglet); else { const d = $('#accFerme'); if (d) d.open = true; aller('#accFerme'); } };
  const reglages = champ => () => { const d = $('#settings'); if (d) d.open = true; const c = $(champ); if (c) { c.scrollIntoView({block: 'center', behavior: reduit() ? 'auto' : 'smooth'}); setTimeout(() => c.focus({preventScroll: true}), 350); } };
  const n = k => (S()[k] || []).length;
  const ITEMS = {
    debut: [
      {t: 'Choisir un légume', s: 'Touchez une carte dans « À planter cette semaine »', ok: () => M.faits.carte, va: () => aller('#now')},
      {t: 'Voir où le vendre', s: 'Les marchés comparés, carburant payé', ok: () => M.faits.vendre, va: () => aller('#vendre'), f: 'marches'},
      {t: 'Noter ma première plantation', s: 'Pour suivre la récolte et les ventes', ok: () => n('plantations') > 0, va: ferme('cult'), f: 'ferme'}],
    vendeur: [
      {t: 'Voir les marchés de la semaine', s: 'Là où il vous reste le plus par kilo', ok: () => M.faits.vendre, va: () => aller('#vendre'), f: 'marches'},
      {t: 'Vérifier la consommation de mon véhicule', s: 'Pour un carburant calculé juste', ok: () => M.faits.veh, va: reglages('#conso')},
      {t: 'Choisir un légume à vendre', s: 'Touchez une carte dans « À planter cette semaine »', ok: () => M.faits.carte, va: () => aller('#now')}],
    fruits: [
      {t: 'Voir la fiche d’un fruit', s: 'Écartement, premières récoltes, rendement', ok: () => M.faits.fiche, va: () => aller('#fiches')},
      {t: 'Placer mes arbres sur un plan', s: 'Chaque arbre à sa place, avec son écartement', ok: () => n('arbres') > 0, va: ferme('arb'), f: 'ferme'},
      {t: 'Voir où vendre mes fruits', s: 'Les marchés comparés', ok: () => M.faits.vendre, va: () => aller('#vendre'), f: 'marches'}],
    ferme: [
      {t: 'Créer ma première parcelle', s: 'Un nom et une surface suffisent', ok: () => n('parcelles') > 0, va: ferme('parc'), f: 'ferme'},
      {t: 'Voir mon plan de l’année', s: 'Quoi planter, où et quand', ok: () => M.faits.plan, va: () => { const d = $('#accPlan'); if (d) d.open = true; aller('#accPlan'); }, f: 'plan_annuel'},
      {t: 'Noter une plantation', s: 'Pour suivre récolte et ventes', ok: () => n('plantations') > 0, va: ferme('cult'), f: 'ferme'}]
  };
  const liste = () => (ITEMS[S().profil] || ITEMS.debut).filter(x => dispo(x.f));

  function premiers(){
    const box = $('#premiers'); if (!box) return;
    const st = S(), items = liste(), faits = items.filter(x => x.ok()).length, fini = items.length > 0 && faits === items.length;
    if (!st.onboarded || document.body.classList.contains('premier') || M.masque || !items.length) { box.hidden = true; invitation(); return; }
    box.hidden = false;
    box.setAttribute('aria-labelledby', 'premTitre');
    box.innerHTML = `<div class="prem-top"><h2 id="premTitre">${fini ? 'Bravo, vous avez fait le tour' : 'Vos premiers pas'}</h2><span class="prem-n">${faits} sur ${items.length}</span></div>
      <ul class="prem-list">${items.map((x, i) => `<li class="${x.ok() ? 'fait' : ''}"><span class="ck" aria-hidden="true"></span><div><b>${html(x.t)}</b><span class="s">${html(x.s)}</span></div>${x.ok() ? '<span class="sr-only">Fait</span>' : `<button type="button" class="btn ghost" data-i="${i}">Y aller</button>`}</li>`).join('')}</ul>
      <div class="prem-bas"><span class="small muted">${fini ? 'Vous retrouvez tout dans les quatre rubriques.' : 'Vous pouvez faire dans l’ordre que vous voulez.'}</span><button type="button" class="linkbtn" id="premMasquer">${fini ? 'Terminer' : 'Masquer'}</button></div>`;
    box.querySelectorAll('button[data-i]').forEach(b => b.addEventListener('click', () => items[+b.dataset.i].va()));
    $('#premMasquer').addEventListener('click', () => { M.masque = 1; ranger(); premiers(); });
    invitation();
  }

  /* ---------- Enregistrer son profil : une invitation, jamais d'obligation ---------- */
  function invitation(){
    let n1 = $('#nudge');
    const btn = $('#compteBtn'), st = S();
    const pret = st.onboarded && btn && !btn.hidden && /connecter/i.test(btn.textContent) && !document.body.classList.contains('premier')
      && Date.now() > (M.rappel || 0) && (liste().filter(x => x.ok()).length >= 2 || n('plantations') || n('parcelles') || n('arbres'));
    if (!pret) { if (n1) n1.hidden = true; return; }
    if (!n1) {
      n1 = document.createElement('section'); n1.className = 'nudge'; n1.id = 'nudge'; n1.setAttribute('aria-labelledby', 'nudgeT');
      n1.innerHTML = `<h2 id="nudgeT" class="nudge-t">Gardez votre travail</h2>
        <p>Créez un compte gratuit pour retrouver vos réglages, vos parcelles et vos plantations sur tous vos téléphones. Sans compte, tout reste sur cet appareil.</p>
        <p class="small muted">L’appli marche aussi sans internet, au champ comme dans les bois.</p>
        <div class="row-btns"><button type="button" class="btn" id="nudgeOui">Créer mon compte</button><button type="button" class="btn ghost" id="nudgeNon">Plus tard</button></div>`;
      const ancre = $('#premiers'); (ancre || $('nav.quick')).after(n1);
      $('#nudgeOui').addEventListener('click', () => { const b = $('#compteBtn'); if (b) b.click(); });
      $('#nudgeNon').addEventListener('click', () => { M.rappel = Date.now() + 7 * 864e5; ranger(); n1.hidden = true; });
    }
    n1.hidden = false;
  }

  /* ---------- Où atterrir après les questions de départ ---------- */
  let arrivee = null;
  function atterrir(){
    const k = ATTERRIR[S().profil] || '#now', el = $(k === '#premiers' && $('#premiers').hidden ? '#now' : k);
    muet = Date.now() + 3000;          // pas de tutoriel tout de suite après la visite : il viendra quand la personne s'arrêtera dans la rubrique
    if (el) el.scrollIntoView({behavior: 'auto', block: 'start'});
    arrivee = null;
  }

  /* ---------- Branchements ---------- */
  window.addEventListener('cmg:onboarded', ev => {
    const d = ev.detail || {};
    if (d.applique && d.etapes && d.etapes.indexOf('vehicule') >= 0) M.faits.veh = 1;
    ranger(); premiers();
    if (!d.applique) return;
    arrivee = true;
    if (window.TOUR && window.TOUR.prevue && window.TOUR.prevue()) return; // la visite guidée finit par atterrir elle-même
    setTimeout(atterrir, 60);
  });
  window.addEventListener('cmg:tourfin', () => {
    M.vus.now = 1; ranger();           // la visite a déjà expliqué « Quoi planter »
    if (arrivee) atterrir(); else { premiers(); window.scrollTo({top: 0, behavior: reduit() ? 'auto' : 'smooth'}); }
  });
  window.addEventListener('cmg:save', () => { premiers(); });
  window.addEventListener('scroll', () => bientot(1000), {passive: true});
  document.addEventListener('click', e => {
    if (e.target.closest('.rcard')) fait('carte');
    const h = e.target.closest('.help'); if (h) ouvrirTuto(h.dataset.g);
    if (e.target.closest('nav.quick a')) bientot(1400);
  });
  document.addEventListener('change', e => { const i = e.target.id; if (i === 'dCrop') fait('fiche'); if (i === 'vCrop') fait('vendre'); if (i === 'conso') fait('veh'); });
  // Déplier un volet est un geste voulu : si sa rubrique n'a pas encore été expliquée et que son titre est à l'écran, on l'explique
  document.querySelectorAll('details.acc').forEach(d => d.addEventListener('toggle', () => {
    if (!d.open) return;
    setTimeout(() => {
      const k = Object.keys(TUTOS).find(x => !M.vus[x] && d.contains($(TUTOS[x].sec)));
      const r = d.querySelector('summary').getBoundingClientRect();
      if (k && M.auto !== 0 && !attente() && Date.now() >= muet && d.open && r.bottom > 0 && r.top < innerHeight * .8) ouvrirTuto(k);
    }, 700);
  }));
  const plan = $('#accPlan'); if (plan) plan.addEventListener('toggle', () => { if (plan.open) fait('plan'); });
  const again = $('#guidesAgain');
  if (again) again.addEventListener('click', () => {
    M = {vus: {}, faits: M.faits, masque: 0, rappel: 0, auto: 1}; ranger(); premiers();
    const st = $('#settings'); if (st) st.open = false; aller('#now'); bientot(1300);
  });

  Object.keys(TUTOS).forEach(monter);
  premiers();
  window.PARCOURS = {atterrir, premiers, tutos: Object.keys(TUTOS), ouvrir: ouvrirTuto};
})();
