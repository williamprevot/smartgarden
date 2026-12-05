/* Visite guidée : quatre écrans courts qui montrent la page d'accueil, rien de plus.
   - Démarre toute seule à la fin des questions de départ, une seule fois par appareil (sauf si on a choisi « Passer »).
   - Pour ceux qui ont déjà un profil : une invitation discrète, une seule fois.
   - Se relance à tout moment avec « Revoir la visite guidée » dans les réglages.
   Chaque rubrique a ensuite son propre tutoriel, la première fois qu'on s'y arrête (js/parcours.js). */
(function(){
  'use strict';
  const CLE = 'cmg-tour-v1';
  const $ = s => document.querySelector(s);
  const PRO = window.PRO || {actif: false, a: () => true};
  const reduit = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vu = () => { try { return localStorage.getItem(CLE) === '1'; } catch(e){ return false; } };
  const marquerVu = () => { try { localStorage.setItem(CLE, '1'); } catch(e){} };

  /* Chaque étape : une phrase courte, puis des puces qui résument l'essentiel. Les cadres ne montrent que ce qui est sur la page d'accueil,
     et la première étape montre la première rubrique du niveau choisi : « Quoi planter » pour « Je vends », les fiches pour « Je démarre ». */
  const val = x => typeof x === 'function' ? x() : x;
  const rubriques = () => [...document.querySelectorAll('nav.quick a')].filter(visible).map(a => a.textContent.trim());
  const ETAPES = [
    {sel: '#recoList .rcard', titre: 'Quoi planter cette semaine',
     texte: () => 'Un légume à planter maintenant, avec ce qu’il peut vous rapporter.' + (PRO.actif && !PRO.a('detail_culture') ? ' Le détail fait partie de SmartGarden Pro.' : ' Touchez-la pour tout savoir.'),
     puces: ['Gain possible', 'Quand récolter', 'Où vendre']},
    {sel: 'nav.quick', titre: () => rubriques().length > 2 ? 'Les rubriques' : 'Les deux rubriques',
     texte: () => 'Touchez-en une pour y aller. La première fois, un petit tutoriel vous explique comment la lire.',
     puces: rubriques},
    {sel: '#settings > summary', titre: 'Vos réponses',
     texte: () => 'Elles sont ici, et vous pouvez tout changer à tout moment, même ce qui vous intéresse.',
     puces: ['Lieu', 'Surface', 'Façon de travailler', 'Ce qui m’intéresse']},
    {sel: '#premiers:not([hidden])', titre: 'Vos premiers pas',
     texte: () => 'Trois petites actions pour bien démarrer. Elles se cochent toutes seules.',
     puces: ['Dans l’ordre que vous voulez', 'Vous pouvez les masquer']}
  ];
  const ETAPE_FICHES = {sel: '#dCrop', titre: 'Un fruit ou un légume',
     texte: () => 'Choisissez-en un dans le menu : sa fiche dit quand le planter, ce qu’il rapporte et avec quoi le cultiver.',
     puces: ['Quand planter', 'Ce qu’il rapporte', 'Ses voisins']};
  const premiere = () => { const q = $('#recoList .rcard'); return visible(q) ? ETAPES[0] : ETAPE_FICHES; };

  let racine = null, etapes = [], i = 0, ouvert = false, retour = null, raf = 0, mode = null;

  function visible(el){ if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; }
  function construire(){
    racine = document.createElement('div'); racine.className = 'tour'; racine.id = 'tour'; racine.hidden = true;
    racine.innerHTML = `<div class="tour-fond"></div><div class="tour-anneau" hidden></div>
      <div class="tour-carte" role="dialog" aria-modal="true" aria-labelledby="tourT" aria-describedby="tourX" tabindex="-1">
        <div class="tour-haut"><div class="tour-etape" id="tourN"></div><div class="ob-steps" id="tourB" aria-hidden="true"></div></div>
        <h2 id="tourT"></h2><p id="tourX"></p><div class="bd-row tour-puces" id="tourP"></div>
        <div class="tour-nav"><button type="button" class="linkbtn" id="tourPasser">Passer la visite</button><span class="tour-grow"></span>
          <button type="button" class="btn ghost" id="tourPrec">Précédent</button><button type="button" class="btn" id="tourSuiv">Suivant</button></div>
        <button type="button" class="linkbtn tour-plus" id="tourPlus" hidden>Ne plus afficher ces explications</button>
      </div>`;
    document.body.append(racine);
    racine.addEventListener('click', e => {
      if (e.target.closest('#tourSuiv')) return i >= etapes.length - 1 ? fermer() : aller(i + 1);
      if (e.target.closest('#tourPrec')) return aller(i - 1);
      if (e.target.closest('#tourPasser')) return fermer();
      if (e.target.closest('#tourPlus')) { if (mode && mode.plus) mode.plus(); return fermer(); }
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
    $('#tourN').textContent = (mode && mode.nom ? mode.nom + ', ' : '') + `${i + 1} sur ${etapes.length}`;
    $('#tourB').innerHTML = etapes.map((_, k) => `<span${k <= i ? ' class="on"' : ''}></span>`).join('');
    $('#tourT').textContent = val(e.titre); $('#tourX').textContent = e.texte();
    $('#tourP').replaceChildren(...(val(e.puces) || []).map(t => { const b = document.createElement('span'); b.className = 'bd'; b.textContent = t; return b; }));
    $('#tourPrec').hidden = i === 0;
    $('#tourSuiv').textContent = i === etapes.length - 1 ? (mode && mode.terminer) || 'Terminer' : 'Suivant';
    $('#tourPasser').hidden = i === etapes.length - 1; $('#tourPasser').textContent = (mode && mode.passer) || 'Passer la visite';
    $('#tourPlus').hidden = !(mode && mode.plus);
    if (el && visible(el)) {
      const r = el.getBoundingClientRect(), H = innerHeight, haut = Math.min(r.height, H * .45);
      const y = r.top + scrollY - Math.max(70, (H * .5 - haut) / 2 - (H > 600 ? 40 : 0));
      scrollTo({top: Math.max(0, y), behavior: reduit() ? 'auto' : 'smooth'});
    } else scrollTo({top: scrollY, behavior: 'auto'});
    racine.querySelector('.tour-carte').focus({preventScroll: true});
    $('#tourSuiv').focus({preventScroll: true});
  }

  /* Sans argument : la visite de la page d'accueil. Avec {nom, etapes, terminer, passer, fin, plus} : le tutoriel d'une rubrique, dans la même fenêtre. */
  function demarrer(opts){
    if (ouvert) return false;
    if (!racine) construire();
    mode = opts && opts.etapes ? opts : null;
    etapes = (mode ? mode.etapes : [premiere()].concat(ETAPES.slice(1))).filter(e => !e.sel || visible($(e.sel)));
    if (!etapes.length) { mode = null; return false; }
    const inv = $('.tour-invite'); if (inv) inv.remove();
    retour = document.activeElement; ouvert = true; racine.hidden = false; document.body.classList.add('tour-ouvert');
    const st = $('#settings'); if (st && !(mode && mode.garder)) st.open = false;
    if (!mode) scrollTo({top: 0, behavior: 'auto'});
    aller(0); cancelAnimationFrame(raf); raf = requestAnimationFrame(placer);
    return true;
  }
  function fermer(){
    if (!ouvert) return;
    const m = mode; mode = null;
    ouvert = false; cancelAnimationFrame(raf); racine.hidden = true; document.body.classList.remove('tour-ouvert');
    if (retour && retour.focus) { try { retour.focus({preventScroll: true}); } catch(e){} }
    if (m) { if (m.ferme) m.ferme(); return; }          // tutoriel d'une rubrique : on la marque comme vue
    marquerVu();
    window.dispatchEvent(new Event('cmg:tourfin'));
  }

  /* Invitation pour ceux qui ont déjà fini le guide de départ avant l'arrivée de la visite */
  function inviter(){
    if (vu() || ouvert || document.querySelector('.tour-invite')) return;
    const ob = $('#onboard'); if (!ob || !ob.hidden || document.body.classList.contains('premier')) return;
    const cible = $('nav.quick'); if (!cible) return;
    const b = document.createElement('div'); b.className = 'tour-invite'; b.setAttribute('role', 'note');
    b.innerHTML = '<p><b>Nouveau : la visite guidée.</b> Une minute pour voir comment lire les conseils de l’appli.</p><div class="row-btns"><button type="button" class="btn" id="tiOui">Faire la visite</button><button type="button" class="btn ghost" id="tiNon">Non merci</button></div>';
    cible.before(b);
    $('#tiOui').addEventListener('click', demarrer);
    $('#tiNon').addEventListener('click', () => { marquerVu(); b.remove(); });
  }

  /* Branchements */
  window.addEventListener('cmg:onboarded', ev => { if (ev.detail && ev.detail.applique && !vu()) setTimeout(demarrer, 400); });
  const again = $('#tourAgain'); if (again) again.addEventListener('click', demarrer);
  const etat = window.CMG && window.CMG.etat ? window.CMG.etat() : null;
  if (etat && etat.onboarded) setTimeout(inviter, 1500);
  window.TOUR = {demarrer, fermer, prevue: () => !vu(), ouverte: () => ouvert, premiere: () => premiere().sel === '#dCrop' ? 'fiches' : 'now'};
})();
