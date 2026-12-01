/* Visite guidée : quelques écrans qui montrent, un à un, les parties de l'appli.
   - Démarre toute seule à la fin du guide de départ (les 3 questions), une seule fois par appareil.
   - Pour ceux qui ont déjà un profil : une invitation discrète, une seule fois.
   - Se relance à tout moment avec « Revoir la visite guidée » dans les réglages. */
(function(){
  'use strict';
  const CLE = 'cmg-tour-v1';
  const $ = s => document.querySelector(s);
  const PRO = window.PRO || {actif: false, a: () => true};
  const reduit = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vu = () => { try { return localStorage.getItem(CLE) === '1'; } catch(e){ return false; } };
  const marquerVu = () => { try { localStorage.setItem(CLE, '1'); } catch(e){} };
  const pro = f => PRO.actif && !PRO.a(f) ? ' Cette rubrique fait partie de SmartGarden Pro.' : '';

  const ETAPES = [
    {sel: '#settings > summary', titre: 'Vos réglages',
     texte: () => 'Ici, l’appli retient votre lieu, votre façon de cultiver, votre surface et votre véhicule. Tous les gains sont calculés pour votre ferme. Touchez « Modifier » pour les changer quand vous voulez.'},
    {sel: '#recoList .rcard', titre: 'Ce qu’il faut planter cette semaine',
     texte: () => 'Chaque carte est un légume qui rapporte cette semaine. Le gros chiffre vert est le gain estimé pour votre surface. Dessous, vous voyez quand récolter et où vendre.' + (PRO.actif && !PRO.a('detail_culture') ? ' Le détail de chaque légume fait partie de SmartGarden Pro.' : ' Touchez une carte pour tout savoir sur ce légume.')},
    {sel: '#tri', titre: 'Classer les légumes',
     texte: () => '« Plus gros gain » met en tête les légumes qui rapportent le plus. « Moins de concurrence » met en tête ceux qui se vendent mieux parce qu’il y en a peu sur le marché au moment de la récolte.' + (PRO.actif && !PRO.a('tri_concurrence') ? ' Ce second classement fait partie de SmartGarden Pro.' : '')},
    {sel: 'nav.quick', titre: 'Les quatre rubriques',
     texte: () => 'Quoi planter, Où vendre, Mon plan et En savoir plus. Touchez-en une pour y aller directement.'},
    {sel: '#vendre > .block-head', titre: 'Où vendre',
     texte: () => 'Pour un légume, l’appli compare les marchés et vous montre ce qu’il vous reste par kilo, une fois le carburant, l’usure du véhicule et la place payés.' + pro('marches')},
    {sel: '#planAn > .block-head', titre: 'Mon plan de l’année',
     texte: () => 'Que planter, où et quand pendant douze mois, planche par planche, en alternant les familles de légumes et en étalant les récoltes.' + pro('plan_annuel')},
    {sel: '#plus > h2', titre: 'En savoir plus',
     texte: () => 'Planter un légume ou un fruit en détail, le calendrier annuel des plantations, le climat et la méthode de calcul. Et Ma ferme : vos parcelles, vos cultures, vos arbres, vos récoltes et vos ventes. L’appli ajuste ses prévisions à votre ferme.' + pro('ferme')},
    {sel: null, titre: 'Bon à savoir',
     texte: () => 'Les gains sont des estimations pour comparer des dates et des marchés, pas une promesse de revenu. Variez vos légumes et étalez vos semis : si tout le monde plante la même chose, le prix baisse. Vous pouvez revoir cette visite dans les réglages.'}
  ];

  let racine = null, etapes = [], i = 0, ouvert = false, retour = null, raf = 0;

  function visible(el){ if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; }
  function construire(){
    racine = document.createElement('div'); racine.className = 'tour'; racine.id = 'tour'; racine.hidden = true;
    racine.innerHTML = `<div class="tour-fond"></div><div class="tour-anneau" hidden></div>
      <div class="tour-carte" role="dialog" aria-modal="true" aria-labelledby="tourT" aria-describedby="tourX" tabindex="-1">
        <div class="tour-etape" id="tourN"></div>
        <h2 id="tourT"></h2><p id="tourX"></p>
        <div class="tour-nav"><button type="button" class="linkbtn" id="tourPasser">Passer la visite</button><span class="tour-grow"></span>
          <button type="button" class="btn ghost" id="tourPrec">Précédent</button><button type="button" class="btn" id="tourSuiv">Suivant</button></div>
      </div>`;
    document.body.append(racine);
    racine.addEventListener('click', e => {
      if (e.target.closest('#tourSuiv')) return i >= etapes.length - 1 ? fermer() : aller(i + 1);
      if (e.target.closest('#tourPrec')) return aller(i - 1);
      if (e.target.closest('#tourPasser')) return fermer();
    });
    racine.addEventListener('keydown', e => {
      if (e.key === 'Escape') return fermer();
      if (e.key === 'ArrowRight') { e.preventDefault(); if (i < etapes.length - 1) aller(i + 1); return; }
      if (e.key === 'ArrowLeft') { e.preventDefault(); if (i > 0) aller(i - 1); return; }
      if (e.key !== 'Tab') return;
      const b = [...racine.querySelectorAll('.tour-carte button')].filter(x => !x.hidden); if (!b.length) return;
      const k = b.indexOf(document.activeElement);
      if (e.shiftKey && k <= 0) { e.preventDefault(); b[b.length - 1].focus(); } else if (!e.shiftKey && k === b.length - 1) { e.preventDefault(); b[0].focus(); }
    });
  }

  /* Place le trou lumineux et le cadre sur l'élément montré, et la carte du côté opposé */
  function placer(){
    if (!ouvert) return;
    const e = etapes[i], el = e.sel ? $(e.sel) : null, fond = racine.querySelector('.tour-fond'), an = racine.querySelector('.tour-anneau'), carte = racine.querySelector('.tour-carte');
    if (!el || !visible(el)) { fond.style.clipPath = ''; an.hidden = true; carte.className = 'tour-carte centre'; }
    else {
      const r = el.getBoundingClientRect(), p = 6, W = innerWidth, H = innerHeight;
      const x1 = Math.max(0, r.left - p), y1 = Math.max(0, r.top - p), x2 = Math.min(W, r.right + p), y2 = Math.min(H, r.bottom + p);
      fond.style.clipPath = `polygon(evenodd, 0 0, ${W}px 0, ${W}px ${H}px, 0 ${H}px, 0 0, ${x1}px ${y1}px, ${x1}px ${y2}px, ${x2}px ${y2}px, ${x2}px ${y1}px, ${x1}px ${y1}px, 0 0)`;
      Object.assign(an.style, {left: x1 + 'px', top: y1 + 'px', width: (x2 - x1) + 'px', height: (y2 - y1) + 'px'}); an.hidden = false;
      carte.className = 'tour-carte ' + ((y1 + y2) / 2 > H * .55 ? 'haut' : 'bas');
    }
    raf = requestAnimationFrame(placer);
  }

  function aller(n){
    i = Math.max(0, Math.min(etapes.length - 1, n));
    const e = etapes[i], el = e.sel ? $(e.sel) : null;
    $('#tourN').textContent = `${i + 1} sur ${etapes.length}`;
    $('#tourT').textContent = e.titre; $('#tourX').textContent = e.texte();
    $('#tourPrec').hidden = i === 0;
    $('#tourSuiv').textContent = i === etapes.length - 1 ? 'Terminer' : 'Suivant';
    $('#tourPasser').hidden = i === etapes.length - 1;
    if (el && visible(el)) {
      const r = el.getBoundingClientRect(), H = innerHeight, haut = Math.min(r.height, H * .45);
      const y = r.top + scrollY - Math.max(70, (H * .5 - haut) / 2 - (H > 600 ? 40 : 0));
      scrollTo({top: Math.max(0, y), behavior: reduit() ? 'auto' : 'smooth'});
    } else scrollTo({top: scrollY, behavior: 'auto'});
    racine.querySelector('.tour-carte').focus({preventScroll: true});
    $('#tourSuiv').focus({preventScroll: true});
  }

  function demarrer(){
    if (ouvert) return;
    if (!racine) construire();
    etapes = ETAPES.filter(e => !e.sel || visible($(e.sel)));
    if (!etapes.length) return;
    const inv = $('.tour-invite'); if (inv) inv.remove();
    retour = document.activeElement; ouvert = true; racine.hidden = false; document.body.classList.add('tour-ouvert');
    const st = $('#settings'); if (st) st.open = false;
    scrollTo({top: 0, behavior: 'auto'});
    aller(0); cancelAnimationFrame(raf); raf = requestAnimationFrame(placer);
  }
  function fermer(){
    if (!ouvert) return;
    ouvert = false; cancelAnimationFrame(raf); racine.hidden = true; document.body.classList.remove('tour-ouvert');
    marquerVu();
    scrollTo({top: 0, behavior: reduit() ? 'auto' : 'smooth'});
    if (retour && retour.focus) { try { retour.focus({preventScroll: true}); } catch(e){} }
  }

  /* Invitation pour ceux qui ont déjà fini le guide de départ avant l'arrivée de la visite */
  function inviter(){
    if (vu() || ouvert || document.querySelector('.tour-invite')) return;
    const ob = $('#onboard'); if (!ob || !ob.hidden) return;
    const cible = $('nav.quick'); if (!cible) return;
    const b = document.createElement('div'); b.className = 'tour-invite'; b.setAttribute('role', 'note');
    b.innerHTML = '<p><b>Nouveau : la visite guidée.</b> Une minute pour voir comment lire les conseils de l’appli.</p><div class="row-btns"><button type="button" class="btn" id="tiOui">Faire la visite</button><button type="button" class="btn ghost" id="tiNon">Non merci</button></div>';
    cible.before(b);
    $('#tiOui').addEventListener('click', demarrer);
    $('#tiNon').addEventListener('click', () => { marquerVu(); b.remove(); });
  }

  /* Branchements */
  window.addEventListener('cmg:onboarded', () => { if (!vu()) setTimeout(demarrer, 500); });
  const again = $('#tourAgain'); if (again) again.addEventListener('click', demarrer);
  const etat = window.CMG && window.CMG.etat ? window.CMG.etat() : null;
  if (etat && etat.onboarded) setTimeout(inviter, 1500);
  window.TOUR = {demarrer, fermer};
})();
