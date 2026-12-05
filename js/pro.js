/* SmartGarden : ce qui est gratuit, ce qui demande un abonnement. Trois niveaux :
   - « Je démarre » : gratuit sans limite (fiches, calendrier des plantations, climat) ;
   - « Je vends » : le premier mois est offert à la création du compte, ensuite abonnement intermédiaire ;
   - « J’organise » : abonnement Pro, qui comprend aussi tout « Je vends ».
   - Tant que « pro.actif » n'est pas à true dans js/config.js (et que Supabase n'est pas configuré),
     tout est ouvert : rien ne change pour les utilisateurs.
   - Les droits viennent de la table « abonnements » (remplie par Stripe via la fonction stripe-webhook).
   - Le dernier état connu est gardé sur l'appareil : sans réseau, le Pro reste valable pendant « graceJours » jours.
   - Un verrou côté appli se contourne avec un peu de bricolage ; ce qui est vraiment protégé, c'est la sauvegarde
     en ligne (règles de la base, voir supabase/pro.sql). */
(function(){
  'use strict';
  const cfg = window.CMG_CONFIG || {}, P = cfg.pro || {};
  const supaOk = cfg.supabaseUrl && !/VOTRE/.test(cfg.supabaseUrl) && cfg.supabaseAnonKey && !/VOTRE/.test(cfg.supabaseAnonKey);
  const actif = !!(P.actif && supaOk);
  if (actif){ const ci = document.getElementById('cIntro'), av = document.getElementById('cAvantages'); if (ci) ci.textContent = 'Un compte garde vos réglages et votre ferme (parcelles, cultures, arbres) sur tous vos appareils. Créer un compte est gratuit.'; if (av) av.hidden = false; }

  /* Fonctions réservées au Pro. Pour en rendre une gratuite, ajoutez son nom à « gratuit » dans js/config.js. */
  const FONCTIONS = {
    liste_complete:   {titre:'Tous les légumes de la semaine', texte:'La liste complète des légumes rentables, au lieu des trois premiers.'},
    tri_concurrence:  {titre:'Classer par moins de concurrence', texte:'Repérez les légumes qui se vendent mieux parce qu’il y en a moins sur le marché.'},
    alertes:          {titre:'Alertes marché saturé', texte:'Sachez quels légumes éviter cette semaine et quoi planter à la place.'},
    marches:          {titre:'Où vendre, transport compris', texte:'Comparez les marchés avec le carburant, l’usure et la place payés.'},
    plan_annuel:      {titre:'Mon plan de l’année', texte:'Que planter, où et quand, pour étaler vos récoltes et gagner le plus.'},
    calendrier_annee: {titre:'Calendrier annuel des plantations', texte:'Tous les légumes, semaine par semaine, pour voir quand planter.'},
    detail_culture:   {titre:'Détails de mes légumes', texte:'Gain, récolte, prix et risques de chaque légume, pour chaque semaine de plantation. Les chiffres de référence restent gratuits.'},
    verger:           {titre:'Détails de mes fruits et arbres fruitiers', texte:'Combien rapporte un verger sur plusieurs années, avec l’attente avant la première récolte. Les chiffres de référence restent gratuits.'},
    fiche_plantation: {titre:'Fiche détaillée de chaque plantation', texte:'Culture seule ou associée, écartement, orientation, soleil reçu, et vos prix de vente comparés à ceux de l’appli.'},
    ferme:            {titre:'Ma ferme : parcelles, cultures, arbres et plan', texte:'Notez vos parcelles, vos plantations, vos récoltes et vos ventes, placez vos arbres sur un plan, et comparez avec les prévisions de l’appli.'},
    sync:             {titre:'Sauvegarde en ligne', texte:'Retrouvez vos réglages et votre ferme sur tous vos appareils.'}
  };
  /* Qui a droit à quoi :
     - libre : « Je démarre », gratuit sans limite (calendrier annuel, fiche d'un légume) ;
     - vendeur : « Je vends » (premier mois offert, puis abonnement intermédiaire) : liste complète, tri, alertes, marchés, sauvegarde en ligne ;
     - pro : « J’organise » : plan de l'année, verger, fiche de plantation, parcelles. Pro comprend tout ce que comprend « Je vends ». */
  const LIBRES = ['calendrier_annee', 'detail_culture'];
  Object.keys(FONCTIONS).forEach(f => { FONCTIONS[f].offre = ['liste_complete', 'tri_concurrence', 'alertes', 'marches', 'sync'].includes(f) ? 'vendeur' : 'pro'; });
  LIBRES.concat(P.gratuit || []).forEach(f => { if (FONCTIONS[f]) FONCTIONS[f].libre = true; });
  (P.payant || []).forEach(f => { if (FONCTIONS[f]) { FONCTIONS[f].libre = false; if (LIBRES.includes(f)) FONCTIONS[f].offre = 'vendeur'; } });   // pour remettre une fonction libre dans « Je vends »
  const RANG = {aucun: 0, vendeur: 1, pro: 2};
  const NOM_OFFRE = {vendeur: 'Je vends', pro: 'Pro'};

  const CLE = 'cmg-pro-v1', JOUR = 864e5, HEURE = 36e5;
  const GRACE_FIN = 3 * JOUR;                              // même tolérance que la base (fonction est_pro)
  const GRACE_HORS_LIGNE = (P.graceJours > 0 ? P.graceJours : 14) * JOUR;
  // Prix affichés : le vrai prix est celui créé dans Stripe. Ancienne forme {mois, an} reprise comme prix de Pro.
  const PRIX = {vendeur: Object.assign({mois:'2,99 €', an:'29 €'}, (P.prix || {}).vendeur), pro: Object.assign({mois:'5,99 €', an:'49 €'}, (P.prix || {}).pro || (typeof (P.prix || {}).mois === 'string' ? P.prix : {}))};
  const MOYENS = P.moyens || 'carte bancaire, Apple Pay, Google Pay ou PayPal';
  const ESSAI = P.essaiJours > 0 ? P.essaiJours : 0;
  const DUREE_ESSAI = ESSAI === 30 ? 'le premier mois' : 'les ' + ESSAI + ' premiers jours';

  let sb = null, user = null, ab = null, derniere = 0;
  const $ = s => document.querySelector(s);
  const fd = d => new Date(d).toLocaleDateString('fr-FR', {day:'numeric', month:'long', year:'numeric'});

  /* ----- Droits : fonction pure, testée à part ----- */
  function valide(a, now){
    if (!a || !['active', 'trialing', 'past_due'].includes(a.statut)) return false;
    const fin = Date.parse(a.periode_fin); if (!isFinite(fin)) return false;
    if (now > fin + GRACE_FIN) return false;               // période échue depuis plus de 3 jours
    const v = +a.verifie_le; if (!isFinite(v)) return false;
    if (now < v - HEURE) return false;                     // horloge de l'appareil reculée : on ne fait plus confiance au cache
    if (now - v > GRACE_HORS_LIGNE) return false;          // pas revérifié depuis trop longtemps
    return true;
  }
  const rang = () => valide(ab, Date.now()) ? (RANG[ab.offre] || RANG.pro) : 0;   // sans mention de formule (ancien abonné) : Pro
  const estPro = () => rang() >= RANG.pro;
  const offreActive = () => ['aucun', 'vendeur', 'pro'][rang()];
  const enTWA = () => { try {
    if (sessionStorage.getItem('cmg-twa') === '1') return true;
    if (document.referrer.indexOf('android-app://') === 0 || /[?&]twa=1/.test(location.search)) { sessionStorage.setItem('cmg-twa', '1'); return true; }
  } catch(e){} return false; };
  const achatPossible = () => !enTWA() || !!P.achatDansTWA; // dans l'appli du Play Store, Google impose son propre paiement

  function a(f){
    if (!actif) return true;
    const d = FONCTIONS[f]; if (!d || d.libre) return true;
    return rang() >= RANG[d.offre];
  }

  /* ----- Cache sur l'appareil ----- */
  const lireCache = () => { try { return JSON.parse(localStorage.getItem(CLE) || 'null'); } catch(e){ return null; } };
  const ecrireCache = () => { try { if (ab && user) localStorage.setItem(CLE, JSON.stringify(Object.assign({uid: user.id}, ab))); else localStorage.removeItem(CLE); } catch(e){} };
  if (actif) { const c = lireCache(); if (c && c.uid) { ab = c; } } // état provisoire avant la réponse de la connexion : évite un faux verrou au démarrage

  /* ----- Mise à jour depuis le serveur ----- */
  async function rafraichir(force){
    if (!actif || !sb || !user) return;
    if (!force && Date.now() - derniere < 60000) return;
    derniere = Date.now();
    const {data, error} = await sb.from('abonnements').select('statut, plan, offre, periode_fin, annule_en_fin_de_periode, source').maybeSingle();
    if (error) return;                                     // hors ligne ou panne : on garde ce qu'on sait
    ab = data ? Object.assign({}, data, {verifie_le: Date.now()}) : {statut:'aucun', verifie_le: Date.now()};
    ecrireCache(); notifier();
  }
  function notifier(){ interface_(); window.dispatchEvent(new CustomEvent('pro:change')); }

  /* ----- Verrous dans la page ----- */
  function interface_(){
    if (!actif) return;
    document.querySelectorAll('[data-pro]').forEach(el => {
      const f = el.dataset.pro, d = FONCTIONS[f], ferme = !a(f);
      el.classList.toggle('pro-lock', ferme);
      let g = el.querySelector(':scope > .pro-gate');
      if (ferme && d && !g) {
        g = document.createElement('div'); g.className = 'pro-gate'; g.setAttribute('role', 'note');
        g.innerHTML = '<span class="pro-badge"></span><p><b></b> <span></span></p><button type="button" class="btn" data-pro-open></button>'; g.querySelector('.pro-badge').textContent = NOM_OFFRE[d.offre];
        g.querySelector('b').textContent = d.titre + '.'; g.querySelector('p span').textContent = d.texte;
        g.querySelector('button').textContent = d.offre === 'vendeur' ? 'Découvrir la formule Je vends' : 'Découvrir SmartGarden Pro'; g.querySelector('button').dataset.proOpen = f;
        const t = el.querySelector(':scope > summary, :scope > .block-head, :scope > h3');
        if (t) t.after(g); else el.prepend(g);
      }
      if (!ferme && g) g.remove();
      const s = el.querySelector(':scope > summary');
      if (s) { let b = s.querySelector('.pro-badge'); if (ferme && !b) { b = document.createElement('span'); b.className = 'pro-badge'; b.textContent = d && NOM_OFFRE[d.offre] || 'Pro'; s.append(b); } else if (!ferme && b) b.remove(); }
    });
    compte();
  }

  /* ----- Bloc « Abonnement » dans Mon compte ----- */
  const abStripe = () => !!(ab && ab.source === 'stripe' && ['active', 'past_due'].includes(ab.statut));
  function texteAbonnement(){
    const o = offreActive();
    if (o !== 'aucun') {
      const plan = ab.plan === 'an' ? ['annuel', 'annuelle'] : ab.plan === 'mois' ? ['mensuel', 'mensuelle'] : null;
      if (ab.source === 'essai') return o === 'vendeur' ? `Premier mois offert, formule Je vends, jusqu’au ${fd(ab.periode_fin)}.` : `Essai gratuit de SmartGarden Pro, jusqu’au ${fd(ab.periode_fin)}.`;
      const nom = o === 'pro' ? 'SmartGarden Pro' : 'La formule Je vends';
      if (ab.source === 'manuel') return `${nom} offert${o === 'pro' ? '' : 'e'}, jusqu’au ${fd(ab.periode_fin)}.`;
      return `${nom}${plan ? ' ' + plan[o === 'pro' ? 0 : 1] : ''}. ` + (ab.annule_en_fin_de_periode ? `Résilié${o === 'pro' ? '' : 'e'} : accès jusqu’au ${fd(ab.periode_fin)}.` : `${o === 'pro' ? 'Renouvelé' : 'Renouvelée'} le ${fd(ab.periode_fin)}.`);
    }
    if (ab && ab.statut === 'past_due') return 'Le dernier paiement a échoué. Mettez à jour votre carte pour garder votre formule.';
    if (ab && ab.source === 'essai') return 'Votre premier mois offert est terminé. Choisissez une formule pour retrouver « Je vends » ; « Je démarre » reste gratuit.';
    return 'Vous utilisez la version gratuite.';
  }
  function compte(){
    const bloc = $('#proCompte'); if (!bloc) return;
    bloc.hidden = !actif || !user;
    if (bloc.hidden) return;
    $('#proStatut').textContent = texteAbonnement();
    const gerer = !!(ab && ab.source === 'stripe' && ['active', 'past_due', 'canceled', 'unpaid'].includes(ab.statut));
    const btn = $('#proCompteBtn');
    btn.hidden = !gerer && !achatPossible();
    btn.textContent = gerer ? 'Gérer mon abonnement' : rang() === RANG.vendeur ? 'Passer à Pro' : 'Choisir une formule';
    btn.dataset.mode = gerer ? 'gerer' : 'passer';
  }

  /* ----- Fenêtre des formules ----- */
  let modal = null, retour = null, plan = 'an', offre = 'vendeur', suite = null;
  function construire(){
    modal = document.createElement('div'); modal.className = 'pro-modal'; modal.hidden = true;
    modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-labelledby', 'proTitre');
    modal.innerHTML = `<div class="pro-card">
      <button type="button" class="pro-x" aria-label="Fermer">×</button>
      <span class="pro-badge" id="proBadge">Pro</span>
      <h2 id="proTitre">SmartGarden Pro</h2>
      <p class="pro-sub" id="proSub"></p>
      <div class="pro-offres" id="proOffres" role="radiogroup" aria-label="Formule">
        <button type="button" role="radio" data-offre="vendeur"><b>Je vends</b><span class="pro-o-s" id="proOv"></span></button>
        <button type="button" role="radio" data-offre="pro"><b>J’organise (Pro)</b><span class="pro-o-s" id="proOp"></span></button>
      </div>
      <ul class="pro-list" id="proList"></ul>
      <div class="pro-plans" id="proPlans" role="radiogroup" aria-label="Durée">
        <button type="button" role="radio" data-plan="an"><b>Annuel</b><span class="pro-prix"></span><span class="pro-eco"></span></button>
        <button type="button" role="radio" data-plan="mois"><b>Mensuel</b><span class="pro-prix"></span></button>
      </div>
      <p class="small muted" id="proEssai"></p>
      <div class="row-btns"><button type="button" class="btn" id="proGo"></button><button type="button" class="btn ghost" id="proNon">Plus tard</button></div>
      <div class="msg" id="proMsg" role="status"></div>
      <p class="small muted" id="proPaie" hidden></p>
      <p class="small muted">Résiliable à tout moment depuis votre compte. <a href="cgv.html">Conditions de vente</a></p>
    </div>`;
    document.body.append(modal);
    modal.addEventListener('click', e => {
      if (e.target === modal || e.target.closest('.pro-x') || e.target.closest('#proNon')) return fermer();
      const o = e.target.closest('[data-offre]'); if (o) { offre = o.dataset.offre; contenu(); }
      const p = e.target.closest('[data-plan]'); if (p) { plan = p.dataset.plan; plans(); }
      if (e.target.closest('#proGo')) action();
    });
    modal.addEventListener('keydown', e => {
      if (e.key === 'Escape') return fermer();
      if (e.key !== 'Tab') return;
      const f = [...modal.querySelectorAll('button:not([hidden]), a[href]')].filter(x => x.offsetParent !== null); if (!f.length) return;
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    });
  }
  const num = t => parseFloat(String(t).replace(',', '.'));
  function plans(){
    const pr = PRIX[offre];
    modal.querySelectorAll('[data-plan]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.plan === plan)));
    const m = num(pr.mois), y = num(pr.an);
    modal.querySelector('[data-plan="an"] .pro-prix').textContent = pr.an + ' par an';
    modal.querySelector('[data-plan="mois"] .pro-prix').textContent = pr.mois + ' par mois';
    const eco = isFinite(m) && isFinite(y) ? Math.round((1 - y / (12 * m)) * 100) : 0;
    modal.querySelector('[data-plan="an"] .pro-eco').textContent = eco > 0 ? `${eco} % moins cher` : '';
  }
  /* Tout ce qui dépend de la formule regardée : liste, prix, bouton, phrases. */
  let focus = null;
  function contenu(){
    const pr = rang(), o = offre, stripe = abStripe(), complet = pr >= RANG[o] && (stripe || (ab && ab.source === 'manuel'));
    modal.querySelectorAll('[data-offre]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.offre === o)));
    $('#proOv').textContent = `${PRIX.vendeur.mois} par mois` + (ESSAI ? ', ' + DUREE_ESSAI + ' offert' : '');
    $('#proOp').textContent = `${PRIX.pro.mois} par mois, tout compris`;
    const lis = Object.keys(FONCTIONS).filter(k => !FONCTIONS[k].libre && (o === 'pro' ? FONCTIONS[k].offre === 'pro' : FONCTIONS[k].offre === 'vendeur'));
    $('#proList').innerHTML = (o === 'pro' ? '<li class="inclus">Tout ce qui est dans « Je vends »</li>' : '') + lis.map(k => `<li${k === focus ? ' class="on"' : ''}>${FONCTIONS[k].titre}</li>`).join('');
    $('#proBadge').textContent = NOM_OFFRE[o];
    $('#proTitre').textContent = o === 'pro' ? 'J’organise (SmartGarden Pro)' : 'Je vends';
    const go = $('#proGo');
    modal.querySelector('#proPlans').hidden = !actif || !user || !achatPossible() || stripe || complet;
    const statut = user && ab && (pr || ab.source === 'essai') ? texteAbonnement() : '';
    $('#proEssai').textContent = !actif ? 'SmartGarden n’est pas encore ouvert aux abonnements. Pendant le lancement, tout est offert : vous pouvez continuer.'
      : !achatPossible() && !pr ? 'Les abonnements ne sont pas encore proposés dans cette version de l’application.'
      : stripe && pr < RANG[o] ? 'Pour changer de formule, ouvrez « Gérer mon abonnement » puis modifiez votre abonnement.'
      : !user && ESSAI ? `Créez un compte gratuit : ${DUREE_ESSAI} de « Je vends » est offert, sans carte bancaire.`
      : statut;
    const paie = $('#proPaie'); paie.hidden = !actif || !achatPossible(); paie.textContent = `Paiement sécurisé par Stripe : ${MOYENS}. Aucun numéro de carte ne passe par SmartGarden.`;
    if (!actif) go.hidden = true;
    else if (!achatPossible() && !pr) go.hidden = true;
    else {
      go.hidden = false;
      const mode = stripe ? 'gerer' : user ? 'passer' : 'compte';
      go.dataset.mode = mode;
      go.textContent = mode === 'gerer' ? 'Gérer mon abonnement' : mode === 'compte' ? 'Créer un compte gratuit' : o === 'pro' ? 'Passer à Pro' : 'Choisir Je vends';
      if (mode === 'passer' && complet) go.hidden = true;
    }
    plans();
  }
  /* opt.apercu : avant l'ouverture de la facturation, on montre l'offre sans rien vendre. opt.apres : appelé à la fermeture. opt.sub : phrase d'introduction. opt.offre : formule mise en avant. */
  function ouvrir(f, opt){
    opt = opt || {};
    if (!actif && !opt.apercu) return;
    if (!modal) construire();
    retour = document.activeElement; suite = opt.apres || null; focus = f;
    const d = FONCTIONS[f];
    offre = opt.offre || (d && !d.libre ? d.offre : rang() >= RANG.vendeur ? 'pro' : 'vendeur');
    $('#proSub').textContent = opt.sub || (d && !d.libre ? `${d.titre} fait partie de ${d.offre === 'pro' ? 'la formule Pro' : 'la formule Je vends'}.` : 'Choisissez ce qui vous convient. « Je démarre » reste gratuit.');
    $('#proNon').textContent = !actif ? 'Continuer' : 'Plus tard';
    $('#proMsg').textContent = ''; $('#proMsg').className = 'msg';
    contenu();
    modal.hidden = false; document.body.classList.add('pro-ouvert');
    ($('#proGo').hidden ? $('#proNon') : $('#proGo')).focus();
  }
  function fermer(){
    if (!modal || modal.hidden) return;
    modal.hidden = true; document.body.classList.remove('pro-ouvert'); if (retour && retour.focus) { try { retour.focus({preventScroll: true}); } catch(e){} }
    const s = suite; suite = null; if (s) s();
  }
  const msg = (t, err) => { const m = $('#proMsg'); if (m) { m.textContent = t; m.className = 'msg' + (err ? ' err' : ''); } };

  async function action(){
    const mode = $('#proGo').dataset.mode;
    if (mode === 'compte') { fermer(); const b = $('#compteBtn'); if (b) b.click(); return; }
    await passer(mode, plan, msg, offre);
  }
  async function passer(mode, formule, dire, quelleOffre){
    if (!sb || !user) return;
    dire('Un instant…');
    const {data, error} = await sb.functions.invoke(mode === 'gerer' ? 'billing-portal' : 'create-checkout', {body: {plan: formule, offre: quelleOffre || offre}});
    let url = data && data.url, erreur = data && data.erreur;
    if (error && !erreur) { try { const j = await error.context.json(); erreur = j.erreur; } catch(e){} }
    if (url) { location.href = url; return; }
    dire(erreur || 'Impossible pour le moment. Vérifiez votre connexion et réessayez.', true);
  }

  /* ----- Retour de la page de paiement ----- */
  function retourPaiement(){
    const m = /[?&]pro=(ok|annule)/.exec(location.search); if (!m) return;
    try { const u = new URL(location.href); u.searchParams.delete('pro'); history.replaceState(null, '', u.pathname + (u.search || '') + u.hash); } catch(e){}
    const bandeau = document.createElement('div'); bandeau.className = 'pro-bandeau'; bandeau.setAttribute('role', 'status');
    document.body.prepend(bandeau);
    if (m[1] === 'annule') { bandeau.textContent = 'Paiement annulé. Vous pouvez continuer avec la version gratuite.'; return setTimeout(() => bandeau.remove(), 6000); }
    bandeau.textContent = 'Merci ! Nous activons votre abonnement…';
    let n = 0; const t = setInterval(async () => {
      n++; await rafraichir(true);
      if (rang() > 0 && ab.source === 'stripe') { bandeau.textContent = 'Votre abonnement est actif. Merci !'; clearInterval(t); setTimeout(() => bandeau.remove(), 6000); }
      else if (n >= 12) { bandeau.textContent = 'Le paiement est reçu mais l’activation prend du temps. Rouvrez l’appli dans quelques minutes.'; clearInterval(t); setTimeout(() => bandeau.remove(), 10000); }
    }, 3000);
  }

  /* ----- Branchements ----- */
  document.addEventListener('click', e => {
    const o = e.target.closest('[data-pro-open]'); if (o) { e.preventDefault(); ouvrir(o.dataset.proOpen); return; }
    if (e.target.closest('#proCompteBtn')) { const b = $('#proCompteBtn'); if (b.dataset.mode === 'gerer') passer('gerer', plan, t => { $('#proStatut').textContent = t; }); else ouvrir(); }
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) rafraichir(); });
  window.addEventListener('online', () => rafraichir(true));
  document.addEventListener('DOMContentLoaded', () => { if (actif) { interface_(); retourPaiement(); document.querySelectorAll('[data-pro-legal]').forEach(l => { l.hidden = false; }); } });

  window.PRO = {
    actif,
    a,                                                      // la fonction est-elle disponible ?
    estPro,
    offre: offreActive,                                     // 'aucun', 'vendeur' ou 'pro'
    rang,
    formule: f => FONCTIONS[f] ? NOM_OFFRE[FONCTIONS[f].offre] : 'Pro',   // la formule qui donne accès à une fonction : « Je vends » ou « Pro »
    verrous: interface_,                                    // remet les verrous de la page à jour (la fiche d'un fruit et celle d'un légume n'ont pas le même)
    /* À appeler avant une action réservée : renvoie true si c'est permis, sinon ouvre la fenêtre Pro et renvoie false */
    exiger(f){ if (a(f)) return true; ouvrir(f); return false; },
    ouvrir,
    /* Choisir un profil qui demande une formule (niveau 2 : « Je vends », niveau 3 : « J’organise »). Si la personne y a droit, on continue tout de suite.
       Avant l'ouverture de la facturation, seul « J’organise » montre un aperçu de l'offre ; « Je vends » passe sans rien afficher. */
    proposer(apres, niveau){
      const pro = (niveau || 3) >= 3, requis = pro ? RANG.pro : RANG.vendeur;
      if ((actif && rang() >= requis) || (!actif && !pro)) { if (apres) apres(); return false; }
      ouvrir(pro ? 'ferme' : 'marches', {apres, apercu: !actif, offre: pro ? 'pro' : 'vendeur', sub: pro ? 'J’organise fait partie de la formule Pro.' : (ESSAI ? `Je vends : ${DUREE_ESSAI} est offert, puis un abonnement à petit prix.` : 'Je vends est une formule payante.')});
      return true;
    },
    abonnementPayantEnCours(){ return !!(actif && ab && ab.source === 'stripe' && ['active', 'past_due', 'trialing'].includes(ab.statut)); },
    brancher(client){ sb = client; },
    utilisateur(u){ user = u; if (!u) { ab = null; ecrireCache(); notifier(); } else { if (ab && ab.uid && ab.uid !== u.id) ab = null; rafraichir(true); interface_(); } },
    valide                                                  // exposé pour les tests
  };
})();
