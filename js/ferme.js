/* Ma ferme : parcelles et arbres placés par latitude et longitude, plan dessiné, rendement réel comparé au modèle.
   Fait partie du plan Pro (fonction « ferme »). Les données sont dans l'état de l'appli (state.parcelles, state.arbres),
   donc sauvegardées sur l'appareil et, avec un compte Pro, dans le compte (js/cloud.js).
   Rien n'est calculé ici sans que la personne l'ait saisi : on dessine ce qu'elle a mesuré.
   Les couleurs du plan et des graphiques sont validées (rampes à une teinte, trois espèces en couleur au plus). */
(function(){
  'use strict';
  const A = window.CMG && window.CMG.api, ROOT = document.getElementById('ferme');
  if (!A || !ROOT) return;
  const {VERGER, CROP, SOLS, esc, nf0, nf1, nf2, fd, fdy, isoDay, uid} = A;
  const S = () => A.state;
  const $ = s => ROOT.querySelector(s), $$ = s => [...ROOT.querySelectorAll(s)];
  const ACC = document.getElementById('accFerme');
  const AN = new Date().getFullYear();
  /* Ce que la parcelle porte : des légumes, des arbres fruitiers ou les deux. Une ancienne parcelle sans type compte pour « les deux ». */
  const GENRES = {legumes: 'Légumes', fruitiers: 'Arbres fruitiers', mixte: 'Légumes et arbres'};
  const genreDe = p => GENRES[p && p.type] ? p.type : 'mixte';
  const segGenre = (cur, f) => `<div class="seg seg3" role="group" aria-label="Cette parcelle porte">${Object.keys(GENRES).map(k => `<button type="button" data-f="${f}" data-v="${k}" aria-pressed="${k === cur}">${GENRES[k]}</button>`).join('')}</div>`;
  const ui = {ptype: 'legumes', onglet: 'parc', choisi: false, couleur: 'recolte', echelle: true, arbre: null, parc: {}, grp: {}, vue: null, espRdt: '', ok: {}, msg: {}};

  /* ---------- Géométrie : on travaille en mètres autour d'un point d'origine ---------- */
  const rad = d => d*Math.PI/180, M_LAT = 110574, M_LNG = 111320;
  const okPos = p => !!p && isFinite(p.lat) && isFinite(p.lng) && Math.abs(p.lat) <= 90 && Math.abs(p.lng) <= 180 && (p.lat !== 0 || p.lng !== 0);
  const enM = (p, o) => ({x: (p.lng - o.lng)*Math.cos(rad(o.lat))*M_LNG, y: (p.lat - o.lat)*M_LAT});
  const deM = (x, y, o) => ({lat: o.lat + y/M_LAT, lng: o.lng + x/(M_LNG*Math.cos(rad(o.lat)))});
  const num = v => { const x = parseFloat(String(v == null ? '' : v).replace(/\s/g, '').replace(',', '.').replace('−', '-')); return isFinite(x) ? x : NaN; };
  const r6 = x => Math.round(x*1e6)/1e6;
  function poly(p){ // contour de la parcelle : les coins relevés, ou un rectangle autour du point central
    const c = (p.coins || []).filter(okPos);
    if (c.length >= 3) return c;
    const r = p.rect;
    if (okPos(p.centre) && r && r.long > 0 && r.larg > 0){
      const b = rad(r.cap || 0), u = {x: Math.sin(b), y: Math.cos(b)}, v = {x: Math.cos(b), y: -Math.sin(b)}, hl = r.long/2, hw = r.larg/2;
      return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, k]) => deM(a*hw*v.x + k*hl*u.x, a*hw*v.y + k*hl*u.y, p.centre));
    }
    return null;
  }
  function aire(pl){ const o = pl[0], q = pl.map(x => enM(x, o)); let s = 0; q.forEach((a, i) => { const b = q[(i + 1) % q.length]; s += a.x*b.y - b.x*a.y; }); return Math.abs(s)/2; }
  function points(){ // tout ce qui a une position
    const out = [];
    S().parcelles.forEach(p => { const pl = poly(p); if (pl) out.push(...pl); else if (okPos(p.centre)) out.push(p.centre); const cs = (p.coins || []).filter(okPos); if (cs.length < 3) out.push(...cs); });
    S().arbres.forEach(a => { if (okPos(a)) out.push(a); });
    return out;
  }
  function origine(){ const P = points(); if (!P.length) return null;
    const la = P.map(p => p.lat), ln = P.map(p => p.lng); return {lat: (Math.min(...la) + Math.max(...la))/2, lng: (Math.min(...ln) + Math.max(...ln))/2}; }

  /* ---------- Arbres : espèce, âge, récolte, prévision du modèle ---------- */
  const esp = a => VERGER.find(v => v.id === a.espece);
  const nomA = a => { const c = esp(a); return c ? c.nom.replace(/ \(.*\)/, '') : (a.nom || 'Arbre'); };
  const ageA = (a, an) => a.plante ? (an || AN) - a.plante : null;
  const lastProd = a => (a.prod || []).slice().sort((x, y) => y.annee - x.annee)[0] || null;
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  function attendu(a, annee){ // kg que le modèle attend de cet arbre cette année-là (même courbe que le calcul des fruits : début, première année à moitié, pleine production, fin de vie)
    const c = esp(a); if (!c || !a.plante || !(c.d && c.d.n > 0)) return null;
    const y = annee - a.plante + 1, f = clamp(y - c.ans, 0, 1)*(y - c.ans <= 1 ? .5 : 1)*clamp(c.ans + c.vie - (y - 1), 0, 1);
    return A.vergerCalc(c).rdt/c.d.n*f;
  }
  const dire = (el, t, err) => { if (!el) return; el.textContent = t; el.className = 'msg' + (err ? ' err' : ''); };
  const maj = () => { A.save(); rendre(); };

  /* ---------- Position GPS de l'appareil ----------
     Le premier signal reçu vient souvent du Wi-Fi ou des antennes, avec 20 à 100 m d'erreur, surtout près d'une maison.
     On écoute donc le GPS jusqu'à une précision correcte (but, en m) ou jusqu'à un temps maximum (max, en ms),
     on garde le meilleur relevé et on annonce sa précision. Un seul relevé à la fois (évite le double clic). */
  let gpsEnCours = false;
  function gps(ok, cible, opt){
    const o = Object.assign({but: 10, max: 12000}, opt);
    if (!navigator.geolocation) return dire(cible, 'Ce téléphone ne donne pas sa position. Tapez la latitude et la longitude.', true);
    if (gpsEnCours) return;
    gpsEnCours = true;
    const marge = c => c && c.accuracy > 0 ? c.accuracy : 0; // 0 : précision inconnue
    let meilleur = null, id = null, chrono = 0, fini = false;
    const terminer = err => {
      if (fini) return; fini = true; gpsEnCours = false; clearTimeout(chrono);
      if (id != null) { try { navigator.geolocation.clearWatch(id); } catch(e){} }
      if (!meilleur) return dire(cible, err && err.code === 1 ? 'La localisation est refusée pour ce site. Autorisez-la dans les réglages du téléphone, ou tapez la latitude et la longitude.' : 'Position introuvable. Sortez à l’air libre et réessayez, ou tapez la latitude et la longitude.', true);
      const p = {lat: r6(meilleur.latitude), lng: r6(meilleur.longitude), prec: Math.round(marge(meilleur))};
      dire(cible, p.prec ? `Position trouvée, à ${p.prec} m près.` : 'Position trouvée.'); ok(p);
    };
    dire(cible, 'Recherche de votre position, restez immobile…');
    try {
      id = navigator.geolocation.watchPosition(pos => {
        if (!meilleur || marge(pos.coords) <= marge(meilleur)) meilleur = pos.coords;
        if (marge(meilleur) <= o.but) return terminer();
        dire(cible, `Précision actuelle : ${Math.round(marge(meilleur))} m. J’attends un meilleur signal, restez immobile…`);
      }, terminer, {enableHighAccuracy: true, maximumAge: 0, timeout: o.max + 3000});
    } catch(e){ return terminer(e); }
    chrono = setTimeout(terminer, o.max);
  }
  const dist = (a, b) => { const q = enM(b, a); return Math.hypot(q.x, q.y); }; // distance en mètres entre deux points
  const etendue = pl => { let m = 0; pl.forEach((a, i) => pl.slice(i + 1).forEach(b => { m = Math.max(m, dist(a, b)); })); return m; }; // plus grand écart entre deux coins

  /* ---------- Couleurs : rampes à une teinte validées en clair et en sombre (voir css/styles.css, .ferme) ---------- */
  const RAMP_R = ['var(--f-r1)', 'var(--f-r2)', 'var(--f-r3)', 'var(--f-r4)', 'var(--f-r5)'];
  const RAMP_A = ['var(--f-a1)', 'var(--f-a2)', 'var(--f-a3)', 'var(--f-a4)', 'var(--f-a5)'];
  const SPEC = ['var(--f-s1)', 'var(--f-s2)', 'var(--f-s3)'];
  const AGES = [[0, 2, '0 à 2 ans'], [3, 5, '3 à 5 ans'], [6, 10, '6 à 10 ans'], [11, 20, '11 à 20 ans'], [21, 999, 'plus de 20 ans']];
  const CATC = {feuille: 'var(--c-feuille)', fruit: 'var(--c-fruit)', courge: 'var(--c-courge)', racine: 'var(--c-racine)', verger: 'var(--c-verger)'};

  /* ====================================================================================
     PLAN
     ==================================================================================== */
  const tip = document.createElement('div'); tip.className = 'f-tip'; tip.hidden = true; document.body.append(tip);
  const montrerTip = (t, x, y) => { tip.innerHTML = t; tip.hidden = false; const w = tip.offsetWidth; tip.style.left = Math.min(innerWidth - w - 8, Math.max(8, x + 12)) + 'px'; tip.style.top = (y + 14) + 'px'; };
  const cacherTip = () => { tip.hidden = true; };

  let geo = null; // ce qui est dessiné : mètres autour de l'origine, pour retrouver l'arbre touché
  function infosCouleur(arbres){
    const mode = ui.couleur;
    if (mode === 'espece'){
      const n = {}; arbres.forEach(a => { const k = a.espece === 'autre' ? 'autre:' + (a.nom || '') : a.espece; n[k] = (n[k] || 0) + 1; });
      const top = Object.keys(n).sort((a, b) => n[b] - n[a]).slice(0, 3), nom = k => k.indexOf('autre:') === 0 ? (k.slice(6) || 'Autre arbre') : nomA({espece: k});
      return {leg: top.map((k, i) => ({c: SPEC[i], t: nom(k)})).concat(top.length < Object.keys(n).length ? [{c: 'var(--f-gris)', t: 'Autres espèces'}] : []),
              col: a => { const i = top.indexOf(a.espece === 'autre' ? 'autre:' + (a.nom || '') : a.espece); return i >= 0 ? SPEC[i] : 'var(--f-gris)'; }};
    }
    if (mode === 'age'){
      return {leg: AGES.map((c, i) => ({c: RAMP_A[i], t: c[2]})).concat([{c: 'var(--f-vide)', t: 'Âge inconnu'}]),
              col: a => { const g = ageA(a); if (g == null || g < 0) return 'var(--f-vide)'; const i = AGES.findIndex(c => g >= c[0] && g <= c[1]); return i >= 0 ? RAMP_A[i] : 'var(--f-vide)'; }};
    }
    const mx = Math.max(0, ...arbres.map(a => (lastProd(a) || {kg: 0}).kg)), pas = mx > 0 ? mx/5 : 1;
    return {leg: mx > 0 ? RAMP_R.map((c, i) => ({c, t: `${nf1.format(pas*i)} à ${nf1.format(pas*(i + 1))} kg`})).concat([{c: 'var(--f-vide)', t: 'Pas de récolte notée'}]) : [{c: 'var(--f-vide)', t: 'Pas de récolte notée'}],
            col: a => { const p = lastProd(a); if (!p || !(mx > 0)) return 'var(--f-vide)'; return RAMP_R[Math.min(4, Math.floor(p.kg/mx*5 - 1e-9))] || RAMP_R[0]; }};
  }
  function ajuster(W, H){ // cadre tout ce qui est placé
    const o = origine(); if (!o) return null;
    const M = points().map(p => enM(p, o)), xs = M.map(m => m.x), ys = M.map(m => m.y);
    const bw = Math.max(20, Math.max(...xs) - Math.min(...xs)), bh = Math.max(20, Math.max(...ys) - Math.min(...ys));
    return {cx: (Math.max(...xs) + Math.min(...xs))/2, cy: (Math.max(...ys) + Math.min(...ys))/2, k: Math.min((W - 60)/bw, (H - 60)/bh)};
  }
  function dessiner(){
    const svg = $('#fSvg'); if (!svg) return;
    const box = $('.f-svgbox'), W = Math.max(260, box.clientWidth || 340), H = 430, o = origine();
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('height', H);
    if (!o){ svg.innerHTML = ''; geo = null; return; }
    if (!ui.vue) ui.vue = ajuster(W, H);
    const v = ui.vue, X = x => (x - v.cx)*v.k + W/2, Y = y => H/2 - (y - v.cy)*v.k;
    const arbres = S().arbres.filter(okPos), info = infosCouleur(arbres), today = new Date();
    let s = '';
    // parcelles
    S().parcelles.forEach(p => {
      const pl = poly(p); if (!pl) return;
      const m = pl.map(q => enM(q, o)), col = (function(){ // couleur de ce qui pousse en ce moment (culture annuelle non récoltée)
        const L = S().plantations.filter(x => x.parcelle === p.id && CROP[x.culture] && !CROP[x.culture].perenne && !x.recolteKg && (today - new Date(x.date + 'T12:00:00')) < 400*864e5);
        return L.length ? {c: CATC[CROP[L[0].culture].cat], t: [...new Set(L.map(x => CROP[x.culture].nom))].slice(0, 3).join(', ')} : {c: 'var(--muted)', t: ''}; })();
      const cx = m.reduce((a, q) => a + q.x, 0)/m.length, cy = m.reduce((a, q) => a + q.y, 0)/m.length;
      s += `<polygon class="f-parc" points="${m.map(q => X(q.x).toFixed(1) + ',' + Y(q.y).toFixed(1)).join(' ')}" style="fill:color-mix(in srgb, ${col.c} 20%, transparent);stroke:${col.c}"/>`;
      s += `<text class="f-lbl" x="${X(cx).toFixed(1)}" y="${(Y(cy) - 2).toFixed(1)}" text-anchor="middle">${esc(p.nom)}</text>` + (col.t ? `<text class="f-lbl2" x="${X(cx).toFixed(1)}" y="${(Y(cy) + 12).toFixed(1)}" text-anchor="middle">${esc(col.t)}</text>` : '');
    });
    // arbres
    geo = {o, W, H, X, Y, T: []};
    arbres.forEach(a => {
      const m = enM(a, o), px = X(m.x), py = Y(m.y);
      if (px < -20 || py < -20 || px > W + 20 || py > H + 20) return;
      const r = ui.echelle ? Math.max(3.5, (a.ramure > 0 ? a.ramure : 1.5)/2*v.k) : 5;
      geo.T.push({a, px, py});
      s += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${r.toFixed(1)}" class="f-arbre${ui.arbre === a.id ? ' sel' : ''}" style="fill:${info.col(a)}"/>`;
      if (r > 7) s += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${Math.max(1.5, (a.tronc > 0 ? a.tronc/200 : .1)*v.k).toFixed(1)}" class="f-tronc"/>`;
    });
    // numéro des coins, dans l'ordre où ils ont été relevés (le premier porte le 1)
    S().parcelles.forEach(p => (p.coins || []).filter(okPos).forEach((q, i) => { const m = enM(q, o), px = X(m.x), py = Y(m.y);
      if (px > -20 && py > -20 && px < W + 20 && py < H + 20) s += `<g class="f-coin"><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="9"/><text x="${px.toFixed(1)}" y="${py.toFixed(1)}">${i + 1}</text></g>`; }));
    // échelle, nord, soleil
    const cand = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000], L = cand.filter(c => c*v.k <= 110).pop() || 1;
    s += `<g class="f-axe"><line x1="14" y1="${H - 18}" x2="${(14 + L*v.k).toFixed(1)}" y2="${H - 18}"/><line x1="14" y1="${H - 23}" x2="14" y2="${H - 13}"/><line x1="${(14 + L*v.k).toFixed(1)}" y1="${H - 23}" x2="${(14 + L*v.k).toFixed(1)}" y2="${H - 13}"/><text x="${(14 + L*v.k/2).toFixed(1)}" y="${H - 26}" text-anchor="middle">${L >= 1000 ? L/1000 + ' km' : L + ' m'}</text>`
       + `<path d="M${W - 24},46 L${W - 18},58 L${W - 24},54 L${W - 30},58 Z" class="f-nord"/><text x="${W - 24}" y="38" text-anchor="middle">N</text>`
       + `<text class="f-sol" x="8" y="16" text-anchor="start">← Ouest, soleil du soir</text><text class="f-sol" x="8" y="31" text-anchor="start">Est, soleil du matin →</text></g>`;
    svg.innerHTML = s;
    const leg = $('#fLeg'); if (leg) leg.innerHTML = info.leg.map(l => `<span class="f-sw"><i style="background:${l.c}"></i>${esc(l.t)}</span>`).join('');
  }
  function planPanel(){
    const el = $('#fPlan'), o = origine(), sansPos = S().arbres.filter(a => !okPos(a)).length;
    if (!o){
      el.innerHTML = `<div class="f-vide"><p><b>Rien n’est encore placé.</b> Pour dessiner votre ferme :</p><ol><li>Dans <button type="button" class="linkbtn" data-f="onglet" data-v="parc">Parcelles</button>, donnez à chaque parcelle sa position (touchez « Ma position » debout au milieu) et sa forme.</li><li>Dans <button type="button" class="linkbtn" data-f="onglet" data-v="arb">Arbres</button>, notez vos arbres : un par un, ou toute une rangée d’un coup.</li></ol></div>`;
      geo = null; return;
    }
    el.innerHTML = `<div class="f-ctl"><label class="small">Couleur des arbres <select id="fCoul"><option value="recolte">Récolte de la dernière année</option><option value="age">Âge</option><option value="espece">Espèce</option></select></label>
      <label class="check small"><input type="checkbox" id="fEch"${ui.echelle ? ' checked' : ''}> <span>Taille réelle des couronnes</span></label>
      <span class="f-zoom"><button type="button" class="btn ghost" data-f="zoom" data-v="1.4" aria-label="Agrandir">+</button><button type="button" class="btn ghost" data-f="zoom" data-v="0.7" aria-label="Réduire">−</button><button type="button" class="btn ghost" data-f="fit">Tout voir</button></span></div>
      <div class="f-svgbox"><svg id="fSvg" role="img" aria-label="Plan de la ferme avec les parcelles et les arbres. La liste des arbres est dans l’onglet Arbres."></svg></div>
      <div class="f-leg" id="fLeg"></div>
      <p class="small muted">Faites glisser pour déplacer le plan, pincez ou utilisez + et − pour zoomer. Touchez un arbre pour voir sa fiche.${sansPos ? ` ${sansPos} arbre${sansPos > 1 ? 's' : ''} sans position ne figure${sansPos > 1 ? 'nt' : ''} pas sur le plan.` : ''}</p>
      <div class="f-sel" id="fSel"></div>`;
    $('#fCoul').value = ui.couleur;
    dessiner(); selCarte();
  }
  function selCarte(){
    const el = $('#fSel'); if (!el) return; const a = S().arbres.find(x => x.id === ui.arbre);
    if (!a){ el.innerHTML = ''; return; }
    const lp = lastProd(a), ag = ageA(a), at = lp ? attendu(a, lp.annee) : null, p = S().parcelles.find(q => q.id === a.parcelle);
    el.innerHTML = `<div class="f-fiche"><b>${esc(nomA(a))}</b>${p ? ', ' + esc(p.nom) : ''}<br><span class="small muted">${ag != null ? `Planté en ${a.plante}, ${ag} an${ag > 1 ? 's' : ''}. ` : ''}${a.hauteur > 0 ? `Haut de ${nf1.format(a.hauteur)} m. ` : ''}${a.tronc > 0 ? `Tronc de ${nf0.format(a.tronc)} cm. ` : ''}${a.ramure > 0 ? `Couronne de ${nf1.format(a.ramure)} m. ` : ''}${lp ? `Récolte ${lp.annee} : ${nf1.format(lp.kg)} kg${at > 0 ? ` (l’appli attendait ${nf1.format(at)} kg)` : ''}.` : 'Pas de récolte notée.'}</span><div class="row-btns"><button type="button" class="btn ghost" data-f="edit" data-id="${a.id}">Modifier cet arbre</button></div></div>`;
  }
  const proche = (x, y, rmax) => { if (!geo) return null; let b = null, d2 = rmax*rmax; geo.T.forEach(t => { const d = (t.px - x)**2 + (t.py - y)**2; if (d <= d2){ d2 = d; b = t; } }); return b; };
  const tipArbre = a => { const lp = lastProd(a), ag = ageA(a); return `<b>${esc(nomA(a))}</b>${ag != null ? `<br>${ag} an${ag > 1 ? 's' : ''}` : ''}${lp ? `<br>Récolte ${lp.annee} : ${nf1.format(lp.kg)} kg` : '<br>Pas de récolte notée'}`; };

  // glisser, pincer, molette, toucher
  let drag = null; const ptrs = new Map();
  const loc = (e, svg) => { const r = svg.getBoundingClientRect(); return {x: e.clientX - r.left, y: e.clientY - r.top}; };
  const zoomer = (f, px, py) => { const v = ui.vue, W = geo.W, H = geo.H; if (!v) return;
    const mx = v.cx + (px - W/2)/v.k, my = v.cy - (py - H/2)/v.k; v.k = clamp(v.k*f, .02, 400); v.cx = mx - (px - W/2)/v.k; v.cy = my + (py - H/2)/v.k; dessiner(); };
  ROOT.addEventListener('pointerdown', e => { const svg = e.target.closest('#fSvg'); if (!svg || !geo) return; svg.setPointerCapture(e.pointerId);
    ptrs.set(e.pointerId, loc(e, svg)); drag = {x0: e.clientX, y0: e.clientY, bouge: false, d0: ptrs.size === 2 ? [...ptrs.values()] : null}; });
  ROOT.addEventListener('pointermove', e => { const svg = e.target.closest('#fSvg'); if (!svg || !geo) return;
    if (ptrs.has(e.pointerId)){
      const av = ptrs.get(e.pointerId), nv = loc(e, svg); ptrs.set(e.pointerId, nv);
      if (ptrs.size === 2){ const [p, q] = [...ptrs.values()], pq = [...ptrs.keys()], other = ptrs.get(pq.find(k => k !== e.pointerId));
        const d1 = Math.hypot(av.x - other.x, av.y - other.y), d2 = Math.hypot(nv.x - other.x, nv.y - other.y); if (d1 > 0) zoomer(d2/d1, (p.x + q.x)/2, (p.y + q.y)/2); if (drag) drag.bouge = true; return; }
      if (drag){ if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 5) drag.bouge = true;
        if (drag.bouge){ ui.vue.cx -= (nv.x - av.x)/ui.vue.k; ui.vue.cy += (nv.y - av.y)/ui.vue.k; cacherTip(); if (!drag.raf) drag.raf = requestAnimationFrame(() => { if (drag) drag.raf = 0; dessiner(); }); } }
      return;
    }
    if (e.pointerType === 'mouse'){ const l = loc(e, svg), t = proche(l.x, l.y, 12); if (t) montrerTip(tipArbre(t.a), e.clientX, e.clientY); else cacherTip(); }
  });
  const fin = e => { const svg = e.target.closest && e.target.closest('#fSvg'); if (!ptrs.has(e.pointerId)) return;
    const l = svg ? loc(e, svg) : null, bouge = drag && drag.bouge; ptrs.delete(e.pointerId);
    if (!ptrs.size){ if (l && !bouge && e.type === 'pointerup'){ const t = proche(l.x, l.y, 18); ui.arbre = t ? t.a.id : null; dessiner(); selCarte(); } drag = null; } };
  ROOT.addEventListener('pointerup', fin); ROOT.addEventListener('pointercancel', fin);
  ROOT.addEventListener('pointerleave', cacherTip, true);
  ROOT.addEventListener('wheel', e => { const svg = e.target.closest('#fSvg'); if (!svg || !geo) return; e.preventDefault(); const l = loc(e, svg); zoomer(e.deltaY < 0 ? 1.2 : 1/1.2, l.x, l.y); }, {passive: false});

  /* ====================================================================================
     PARCELLES
     ==================================================================================== */
  const val = (card, k) => { const i = card.querySelector(`[data-k="${k}"]`); return i ? i.value : ''; };
  const noter = (P, m, t, err) => { ui.msg[P.id] = {t, err: !!err}; dire(m, t, err); }; // message gardé quand la carte est redessinée
  function coin(P, p, m){ // ajoute un coin, si la position est crédible
    const L = P.coins = P.coins || [], prev = L[L.length - 1], d = prev ? dist(prev, p) : null;
    if (p.prec > 15) return noter(P, m, `Le GPS n’est pas assez précis ici (à ${p.prec} m près). Sortez à l’air libre, loin des murs et des arbres, attendez quelques secondes et réessayez. Vous pouvez aussi taper la latitude et la longitude du coin.`, true);
    if (d != null && d < 2) return noter(P, m, `Ce point est à ${nf1.format(d)} m du coin précédent : vous n’avez pas changé de place. Marchez jusqu’au coin suivant, attendez quelques secondes, puis réessayez.`, true);
    L.push(p.prec ? {lat: p.lat, lng: p.lng, prec: p.prec} : {lat: p.lat, lng: p.lng}); ui.parc[P.id] = true; ui.vue = null;
    noter(P, m, `Coin ${L.length} ajouté${d != null ? `, à ${nf0.format(d)} m du coin précédent` : ''}${p.prec ? `, précision ${p.prec} m` : ''}.${p.prec > 8 ? ' Précision moyenne : restez à l’air libre pour les coins suivants.' : ''}`);
    maj();
  }
  function bilanSurface(p, pl, ar, coins){ // surface du plan comparée à la surface notée, avec une alerte quand elle est absurde
    const deCoins = coins.filter(okPos).length >= 3, trop = ar < 10 || ar < p.surface*.25; // moins de 10 m² : sous le minimum de l'appli
    if (trop){
      const e = deCoins ? Math.ceil(etendue(pl)) : 0;
      return `<div class="f-alerte" role="alert"><p class="small"><b>Surface mesurée sur le plan : ${ar < 1 ? 'moins de 1 m²' : 'environ ' + nf0.format(ar) + ' m²'}, contre ${nf0.format(p.surface)} m² notés.</b> Cela ne ressemble pas à votre parcelle.${deCoins ? ` Vos coins tiennent tous dans ${nf0.format(Math.max(e, 1))} m : le GPS n’a sans doute pas vu que vous changiez de place, ou son signal était trop faible (près d’un mur, sous des arbres). Refaites le tour en vous arrêtant quelques secondes à chaque coin, à l’air libre, ou indiquez la longueur et la largeur au point 2.` : ' Vérifiez la longueur et la largeur, en mètres.'}</p>${deCoins ? '<button type="button" class="linkbtn danger" data-f="coin-clear">Retirer ces coins</button>' : ''}</div>`;
    }
    return `<p class="small">Surface mesurée sur le plan : environ <b>${nf0.format(ar)} m²</b>${Math.abs(ar/p.surface - 1) > .03 ? `, contre ${nf0.format(p.surface)} m² notés. <button type="button" class="linkbtn" data-f="surf-use" data-v="${Math.round(ar)}">Prendre ${nf0.format(Math.round(ar))} m²</button>` : ', comme la surface notée.'}</p>`;
  }
  function carte(p){
    const pl = poly(p), ar = pl ? aire(pl) : null, c = p.centre || {}, r = p.rect || {}, coins = p.coins || [];
    const last = S().plantations.filter(x => x.parcelle === p.id && CROP[x.culture]).sort((a, b) => b.date.localeCompare(a.date))[0], nArb = S().arbres.filter(a => a.parcelle === p.id).length, cur = p.id === S().parcelle;
    return `<details class="f-card" data-id="${p.id}"${ui.parc[p.id] ? ' open' : ''}><summary><b>${esc(p.nom)}</b>, ${nf0.format(p.surface)} m² <span class="badge gen">${GENRES[genreDe(p)]}</span> <span class="badge${pl ? '' : ' est'}">${pl ? 'placée' : 'à placer'}</span>${cur ? ' <span class="badge">utilisée pour les calculs</span>' : ''}</summary>
      <div class="f-in">
        <h4>Cette parcelle</h4>
        ${segGenre(genreDe(p), 'ptype-set')}
        <div class="locrow"><input data-k="nom" data-lab="Nom" aria-label="Nom de la parcelle" value="${esc(p.nom)}"><input data-k="surf" data-lab="Surface, en m²" type="number" min="10" step="10" inputmode="decimal" aria-label="Surface en m²" value="${p.surface}"></div>
        <label class="small">Part en terre basse : <span class="num" data-v="basse">${p.basse} %</span></label>
        <input data-k="basse" type="range" min="0" max="100" step="10" value="${p.basse}" aria-label="Part en terre basse, en pour cent">
        <p class="small muted">Terre : ${esc(SOLS[A.SOILFX.haut].court)} en haut, ${esc(SOLS[A.SOILFX.bas].court)} en bas.${last ? ` Dernière culture : ${esc(CROP[last.culture].nom)}, le ${fd(new Date(last.date + 'T12:00:00'))}.` : ''}</p>
        <div class="row-btns"><button type="button" class="btn" data-f="parc-save">Enregistrer</button>${cur ? '' : '<button type="button" class="btn ghost" data-f="usep">Utiliser pour les calculs</button>'}</div>
        <h4>1. Où est la parcelle ?</h4>
        <p class="small muted">Debout au milieu de la parcelle, touchez « Ma position ». Vous pouvez aussi taper la latitude et la longitude, par exemple 4,9372 et −52,3260.</p>
        <div class="locrow"><input data-k="lat" inputmode="decimal" placeholder="Latitude" aria-label="Latitude du centre" value="${c.lat != null ? c.lat : ''}"><input data-k="lng" inputmode="decimal" placeholder="Longitude" aria-label="Longitude du centre" value="${c.lng != null ? c.lng : ''}"></div>
        <div class="row-btns"><button type="button" class="btn ghost" data-f="centre-gps">Ma position</button><button type="button" class="btn" data-f="centre-save">Enregistrer la position</button></div>
        <h4>2. Quelle forme ?</h4>
        <p class="small muted">Le plus simple : un rectangle. Direction : 0 si le grand côté va vers le nord, 90 vers l’est, 45 vers le nord-est.</p>
        <div class="locrow"><input data-k="long" type="number" min="1" step="1" inputmode="decimal" placeholder="Longueur en m" aria-label="Longueur en mètres" value="${r.long || ''}"><input data-k="larg" type="number" min="1" step="1" inputmode="decimal" placeholder="Largeur en m" aria-label="Largeur en mètres" value="${r.larg || ''}"><input data-k="cap" type="number" min="0" max="359" step="1" inputmode="numeric" placeholder="Direction en °" aria-label="Direction du grand côté en degrés" value="${r.cap != null ? r.cap : ''}"></div>
        <button type="button" class="btn ghost" data-f="rect-save">Enregistrer le rectangle</button>
        <details class="act"><summary>Forme irrégulière : relever les coins ${coins.length ? `(${coins.length})` : ''}</summary>
          <p class="small muted">Placez-vous à un coin, à l’air libre, touchez « Ajouter ce coin » et restez immobile quelques secondes. Puis marchez jusqu’au coin suivant, en faisant le tour. Avec trois coins ou plus, ils remplacent le rectangle.</p>
          ${coins.length ? `<ol class="small f-coins">${coins.map((q, i) => { const d = i ? dist(coins[i - 1], q) : null, det = [q.prec ? `précision ${q.prec} m` : '', d != null && isFinite(d) ? `à ${nf0.format(d)} m du coin ${i}` : ''].filter(Boolean).join(', ');
            return `<li><b>Coin ${i + 1}</b> : ${q.lat}, ${q.lng}${det ? ` <span class="muted">(${det})</span>` : ''} <button type="button" class="linkbtn danger" data-f="coin-del" data-i="${i}">Retirer</button></li>`; }).join('')}</ol>` : ''}
          <div class="locrow"><input data-k="clat" inputmode="decimal" placeholder="Latitude du coin" aria-label="Latitude du coin"><input data-k="clng" inputmode="decimal" placeholder="Longitude du coin" aria-label="Longitude du coin"></div>
          <div class="row-btns"><button type="button" class="btn ghost" data-f="coin-gps">Ajouter ce coin (ma position)</button><button type="button" class="btn ghost" data-f="coin-add">Ajouter les valeurs tapées</button>${coins.length ? '<button type="button" class="linkbtn danger" data-f="coin-clear">Tout retirer</button>' : ''}</div>
        </details>
        ${ar ? bilanSurface(p, pl, ar, coins) : ''}
        <div class="msg${ui.msg[p.id] && ui.msg[p.id].err ? ' err' : ''}" data-m role="status">${ui.msg[p.id] ? esc(ui.msg[p.id].t) : ''}</div>
        <div class="f-sup"><button type="button" class="linkbtn danger" data-f="delp">Supprimer la parcelle</button>${nArb ? `<span class="small muted">Ses ${nf0.format(nArb)} arbre${nArb > 1 ? 's' : ''} sont gardés, sans parcelle.</span>` : ''}</div>
      </div></details>`;
  }
  function parcPanel(){
    const P = S().parcelles;
    $('#fParc').innerHTML = (P.length ? '' : '<p class="muted">Aucune parcelle pour l’instant. Ajoutez la première ci-dessous.</p>') + P.map(carte).join('') +
      `<form id="fParcAdd" class="miniform"><p class="small muted">Que cultivez-vous sur cette parcelle ?</p><div id="fpType">${segGenre(ui.ptype, 'ptype')}</div><div class="locrow"><input id="fpNom" placeholder="Nom, ex. Verger du haut" aria-label="Nom de la parcelle" required><input id="fpSurf" type="number" min="10" step="10" placeholder="Surface en m²" aria-label="Surface en m²" required></div><label class="small">Part en terre basse : <span class="num" data-v="fpBasse">30 %</span></label><input id="fpBasse" type="range" min="0" max="100" step="10" value="30" aria-label="Part en terre basse, en pour cent"><button class="btn ghost" type="submit">Ajouter une parcelle</button></form>`;
  }

  /* ====================================================================================
     ARBRES
     ==================================================================================== */
  function arbForm(){
    const sel = $('#fEsp'); if (sel) return majOptions();
    $('#fArb').innerHTML = `<form id="fArbForm" class="miniform" novalidate>
      <h4>Ajouter des arbres</h4>
      <div class="locrow"><select id="fEsp" aria-label="Espèce"></select><input id="fEspNom" placeholder="Nom de l’arbre" aria-label="Nom de l’arbre" hidden></div>
      <div class="locrow"><select id="fParcSel" aria-label="Parcelle"></select><input id="fAnnee" type="number" min="1900" max="${AN}" step="1" inputmode="numeric" placeholder="Année de plantation" aria-label="Année de plantation" value="${AN}"></div>
      <label class="small" for="fMode">Combien d’arbres ?</label>
      <select id="fMode" aria-label="Un arbre ou une rangée"><option value="un">Un seul arbre</option><option value="rang">Une rangée ou un carré d’arbres identiques</option></select>
      <p class="small muted">Position du premier arbre (celui du coin de départ) :</p>
      <div class="locrow"><input id="fLat" inputmode="decimal" placeholder="Latitude" aria-label="Latitude"><input id="fLng" inputmode="decimal" placeholder="Longitude" aria-label="Longitude"><button type="button" class="btn ghost" data-f="add-gps">Ici, ma position</button></div>
      <div id="fGrille" hidden>
        <div class="locrow"><input id="fNbR" type="number" min="1" max="200" inputmode="numeric" placeholder="Arbres sur le rang" aria-label="Nombre d’arbres sur le rang" value="10"><input id="fEcR" type="number" min=".5" step=".5" inputmode="decimal" placeholder="Écart sur le rang (m)" aria-label="Écart entre deux arbres sur le rang, en mètres"></div>
        <div class="locrow"><input id="fNbL" type="number" min="1" max="100" inputmode="numeric" placeholder="Nombre de rangs" aria-label="Nombre de rangs" value="1"><input id="fEcL" type="number" min=".5" step=".5" inputmode="decimal" placeholder="Écart entre rangs (m)" aria-label="Écart entre deux rangs, en mètres"></div>
        <div class="locrow"><input id="fCap" type="number" min="0" max="359" inputmode="numeric" placeholder="Direction du rang en ° (0 = nord, 90 = est)" aria-label="Direction du rang en degrés" value="90"></div>
        <p class="small muted" id="fEcartInfo"></p>
        <p class="small muted" id="fGrInfo"></p>
      </div>
      <p class="small muted">Mesures, si vous les avez (vous pourrez les mettre à jour à chaque visite) :</p>
      <div class="locrow"><input id="fH" type="number" min="0" step=".1" inputmode="decimal" placeholder="Hauteur (m)" aria-label="Hauteur en mètres"><input id="fT" type="number" min="0" step="1" inputmode="decimal" placeholder="Tronc, diamètre (cm)" aria-label="Diamètre du tronc en centimètres"><input id="fRa" type="number" min="0" step=".1" inputmode="decimal" placeholder="Couronne, largeur (m)" aria-label="Largeur de la couronne en mètres"></div>
      <button type="submit" class="btn">Ajouter</button>
      <div class="msg" id="fArbMsg" role="status"></div>
    </form>
    <div id="fArbEdit"></div><div id="fArbListe"></div>`;
    majOptions();
  }
  function majOptions(){
    const e = $('#fEsp'), p = $('#fParcSel'); if (!e) return; const ve = e.value, vp = p.value;
    e.innerHTML = VERGER.slice().sort((a, b) => a.nom.localeCompare(b.nom, 'fr')).map(c => `<option value="${c.id}">${esc(c.nom)}</option>`).join('') + '<option value="autre">Autre arbre (je note son nom)</option>';
    p.innerHTML = '<option value="">Parcelle : aucune</option>' + S().parcelles.map(q => `<option value="${q.id}">${esc(q.nom)}</option>`).join('');
    if (ve) e.value = ve; if (vp && S().parcelles.some(q => q.id === vp)) p.value = vp;
    espAuto();
  }
  function espAuto(){ const c = VERGER.find(v => v.id === $('#fEsp').value); $('#fEspNom').hidden = !!c;
    const maj = (id, txt) => { const i = $('#' + id); if (!i) return; i.placeholder = txt; const s = i.parentNode && i.parentNode.classList.contains('f-lab') ? i.parentNode.querySelector('span') : null; if (s) s.textContent = txt; };
    if (c && c.d){ maj('fEcL', `Écart entre rangs, en m (conseillé ${nf1.format(c.d.r/100)})`); maj('fEcR', `Écart sur le rang, en m (conseillé ${nf1.format(c.d.p/100)})`); }
    else { maj('fEcL', 'Écart entre rangs, en m'); maj('fEcR', 'Écart sur le rang, en m'); }
    const ei = $('#fEcartInfo'); if (ei) ei.textContent = c && c.d ? `Repère de l’appli pour cet arbre : ${A.ecartArbre(c)}.` : '';
    grInfo(); }
  function grInfo(){ const nb = (num($('#fNbR').value) || 0)*(num($('#fNbL').value) || 0), el = $('#fGrInfo'); if (el) el.textContent = nb > 0 ? `Cela ajoutera ${nf0.format(nb)} arbre${nb > 1 ? 's' : ''}, tous de la même espèce, à partir de la position ci-dessus.` : ''; }
  function ajouter(){
    const g = id => $('#' + id), msg = g('fArbMsg'), e = g('fEsp').value, nom = g('fEspNom').value.trim();
    if (e === 'autre' && !nom) return dire(msg, 'Notez le nom de l’arbre.', true);
    const pos = {lat: num(g('fLat').value), lng: num(g('fLng').value)}, aPos = okPos(pos), mode = g('fMode').value;
    const h = num(g('fH').value), t = num(g('fT').value), ra = num(g('fRa').value), mes = {};
    if (h > 0) mes.hauteur = h; if (t > 0) mes.tronc = t; if (ra > 0) mes.ramure = ra;
    const base = Object.assign({espece: e, parcelle: g('fParcSel').value, plante: parseInt(g('fAnnee').value, 10) || AN, prod: []}, e === 'autre' ? {nom} : {}, mes, Object.keys(mes).length ? {hist: [Object.assign({d: isoDay(new Date())}, mes)]} : {});
    let pts = [Object.assign({}, aPos ? pos : {})];
    if (mode === 'rang'){
      const nr = Math.round(num(g('fNbR').value)), nl = Math.round(num(g('fNbL').value)), er = num(g('fEcR').value), el = nl > 1 ? num(g('fEcL').value) : 0, cap = num(g('fCap').value) || 0;
      if (!aPos) return dire(msg, 'Pour une rangée, indiquez la position du premier arbre (latitude et longitude, ou « Ici, ma position »).', true);
      if (!(nr >= 1) || !(nl >= 1) || (nr > 1 && !(er > 0)) || (nl > 1 && !(el > 0))) return dire(msg, 'Indiquez le nombre d’arbres, le nombre de rangs et les écarts en mètres.', true);
      if (nr*nl > 800) return dire(msg, 'Au plus 800 arbres à la fois. Faites-le en plusieurs fois.', true);
      const b = rad(cap), u = {x: Math.sin(b), y: Math.cos(b)}, w = {x: Math.cos(b), y: -Math.sin(b)}; pts = [];
      for (let j = 0; j < nl; j++) for (let i = 0; i < nr; i++){ const q = deM(i*er*u.x + j*el*w.x, i*er*u.y + j*el*w.y, pos); pts.push({lat: r6(q.lat), lng: r6(q.lng)}); }
    }
    pts.forEach(p => S().arbres.push(Object.assign({id: uid()}, base, p)));
    dire(msg, `${pts.length} arbre${pts.length > 1 ? 's' : ''} ajouté${pts.length > 1 ? 's' : ''}${pts.length && !aPos ? ' (sans position : ils ne figurent pas sur le plan)' : ''}.`);
    A.save(); listeArb(); ui.vue = null;
  }
  function editCarte(a){
    const lp = (a.prod || []).slice().sort((x, y) => y.annee - x.annee), h = a.hist || [];
    const avant = h.length > 1 ? h[h.length - 2] : null;
    return `<div class="f-card f-edit" data-id="${a.id}"><h4>${esc(nomA(a))}${ageA(a) != null ? `, ${ageA(a)} an${ageA(a) > 1 ? 's' : ''}` : ''}</h4>
      <div class="locrow"><input data-k="h" type="number" min="0" step=".1" inputmode="decimal" placeholder="Hauteur (m)" aria-label="Hauteur en mètres" value="${a.hauteur || ''}"><input data-k="t" type="number" min="0" step="1" inputmode="decimal" placeholder="Tronc (cm)" aria-label="Diamètre du tronc en centimètres" value="${a.tronc || ''}"><input data-k="r" type="number" min="0" step=".1" inputmode="decimal" placeholder="Couronne (m)" aria-label="Largeur de la couronne en mètres" value="${a.ramure || ''}"></div>
      ${avant ? `<p class="small muted">Dernière mesure précédente, le ${fdy(new Date(avant.d + 'T12:00:00'))} : ${[avant.hauteur ? nf1.format(avant.hauteur) + ' m de haut' : '', avant.tronc ? nf0.format(avant.tronc) + ' cm de tronc' : '', avant.ramure ? nf1.format(avant.ramure) + ' m de couronne' : ''].filter(Boolean).join(', ')}.</p>` : ''}
      <div class="locrow"><select data-k="etat" aria-label="État de l’arbre"><option value="">État : non précisé</option><option value="bon">En bonne santé</option><option value="moyen">Moyen</option><option value="malade">Malade ou abîmé</option><option value="mort">Mort</option></select><input data-k="plante" type="number" min="1900" max="${AN}" inputmode="numeric" placeholder="Année de plantation" aria-label="Année de plantation" value="${a.plante || ''}"></div>
      <div class="locrow"><input data-k="lat" inputmode="decimal" placeholder="Latitude" aria-label="Latitude" value="${a.lat != null ? a.lat : ''}"><input data-k="lng" inputmode="decimal" placeholder="Longitude" aria-label="Longitude" value="${a.lng != null ? a.lng : ''}"><button type="button" class="btn ghost" data-f="arb-gps">Ma position</button></div>
      <input data-k="note" placeholder="Note (maladie, taille, greffe…)" aria-label="Note" value="${esc(a.note || '')}">
      <label class="check small"><input type="checkbox" data-k="groupe"> <span>Appliquer les mesures et l’état à tous les arbres de la même espèce sur cette parcelle</span></label>
      <div class="row-btns"><button type="button" class="btn" data-f="arb-save">Enregistrer</button><button type="button" class="btn ghost" data-f="arb-close">Fermer</button></div>
      <h4>Récolte de l’arbre</h4>
      ${lp.length ? `<ul class="small f-prod">${lp.map((p, i) => { const at = attendu(a, p.annee); return `<li>${p.annee} : ${nf1.format(p.kg)} kg${at > 0 ? `, l’appli attendait ${nf1.format(at)} kg` : ''} <button type="button" class="linkbtn danger" data-f="prod-del" data-annee="${p.annee}">Retirer</button></li>`; }).join('')}</ul>` : '<p class="small muted">Aucune récolte notée.</p>'}
      <div class="locrow"><input data-k="pan" type="number" min="1900" max="${AN}" inputmode="numeric" placeholder="Année" aria-label="Année de la récolte" value="${AN}"><input data-k="pkg" type="number" min="0" step=".1" inputmode="decimal" placeholder="kg récoltés" aria-label="Kilos récoltés sur cet arbre"><button type="button" class="btn ghost" data-f="prod-add">Noter</button></div>
      <div class="row-btns"><button type="button" class="linkbtn danger" data-f="arb-del">Supprimer cet arbre</button></div>
      <div class="msg" data-m role="status"></div></div>`;
  }
  function listeArb(sansFiche){ // sansFiche : la fiche de l'arbre en cours vient d'être redessinée, on ne la touche pas (son message reste affiché)
    arbForm();
    const el = $('#fArbEdit'), a = S().arbres.find(x => x.id === ui.arbre);
    if (el && !sansFiche) { el.innerHTML = a && ui.onglet === 'arb' ? editCarte(a) : ''; const s = el.querySelector('[data-k="etat"]'); if (s && a) s.value = a.etat || ''; }
    const G = {}; S().arbres.forEach(t => { const k = (t.parcelle || '-') + '|' + (t.espece === 'autre' ? 'autre:' + (t.nom || '') : t.espece); (G[k] = G[k] || []).push(t); });
    const ks = Object.keys(G).sort((x, y) => nomA(G[x][0]).localeCompare(nomA(G[y][0]), 'fr'));
    $('#fArbListe').innerHTML = ks.length ? '<h4>Mes arbres</h4>' + ks.map(k => { const L = G[k], p = S().parcelles.find(q => q.id === L[0].parcelle), ags = L.map(t => ageA(t)).filter(x => x != null), moy = ags.length ? ags.reduce((u, v) => u + v, 0)/ags.length : null;
      return `<details class="f-grp" data-k="${esc(k)}"${ui.grp[k] ? ' open' : ''}><summary><b>${esc(nomA(L[0]))}</b>, ${p ? esc(p.nom) : 'sans parcelle'} : ${nf0.format(L.length)} arbre${L.length > 1 ? 's' : ''}${moy != null ? `, ${nf0.format(moy)} an${moy >= 2 ? 's' : ''} en moyenne` : ''}</summary>
        <div class="scroll-x"><table class="f-tab"><thead><tr><th scope="col">N°</th><th scope="col">Âge</th><th scope="col">Haut.</th><th scope="col">Tronc</th><th scope="col">Couronne</th><th scope="col">Dernière récolte</th><th></th></tr></thead><tbody>${L.slice(0, 60).map((t, i) => { const lp = lastProd(t);
          return `<tr><td>${i + 1}${okPos(t) ? '' : ' <span class="small muted">sans position</span>'}</td><td>${ageA(t) != null ? ageA(t) + ' an' + (ageA(t) > 1 ? 's' : '') : ''}</td><td>${t.hauteur ? nf1.format(t.hauteur) + ' m' : ''}</td><td>${t.tronc ? nf0.format(t.tronc) + ' cm' : ''}</td><td>${t.ramure ? nf1.format(t.ramure) + ' m' : ''}</td><td>${lp ? nf1.format(lp.kg) + ' kg (' + lp.annee + ')' : ''}</td><td><button type="button" class="linkbtn" data-f="edit" data-id="${t.id}">Modifier</button></td></tr>`; }).join('')}</tbody></table></div>
        ${L.length > 60 ? `<p class="small muted">Les 60 premiers sont listés. Touchez un arbre sur le plan pour modifier les autres.</p>` : ''}
        <button type="button" class="linkbtn danger" data-f="grp-del" data-k="${esc(k)}">Supprimer ces ${nf0.format(L.length)} arbres</button></details>`; }).join('')
      : '<p class="muted">Aucun arbre noté. Ajoutez le premier avec le formulaire ci-dessus.</p>';
  }

  /* ====================================================================================
     RENDEMENT RÉEL ET PRÉVISION
     ==================================================================================== */
  function observations(){ // une ligne par arbre et par année récoltée
    const out = []; S().arbres.forEach(a => (a.prod || []).forEach(p => { const e = attendu(a, p.annee), ag = a.plante ? p.annee - a.plante : null; out.push({a, annee: p.annee, kg: p.kg, e, age: ag}); })); return out;
  }
  const kgf = v => (v >= 100 ? nf0 : nf1).format(v);
  function rdtPanel(){
    const el = $('#fRdtArb'), obs = observations(), arbres = S().arbres;
    if (!arbres.length){ el.innerHTML = '<h3>Bilan : mes arbres</h3><p class="muted">Dès que vous aurez noté des arbres et leurs récoltes, vous verrez ici ce qu’ils produisent par rapport à la prévision de l’appli.</p>'; return; }
    const sp = {}; arbres.forEach(a => { const c = esp(a); if (c) (sp[c.id] = sp[c.id] || {c, arbres: [], obs: []}).arbres.push(a); });
    obs.forEach(o => { const c = esp(o.a); if (c && sp[c.id]) sp[c.id].obs.push(o); });
    const L = Object.values(sp).sort((a, b) => b.obs.length - a.obs.length || b.arbres.length - a.arbres.length);
    const avec = L.filter(s => s.obs.some(o => o.e > 0));
    if (!ui.espRdt || !sp[ui.espRdt]) ui.espRdt = (avec[0] || L[0] || {c: {}}).c.id || '';
    // barres : prévu par l'appli (gris) et chez vous (teinte de l'appli), sur les mêmes années récoltées
    const rows = avec.map(s => { const o = s.obs.filter(x => x.e > 0), r = o.reduce((u, x) => u + x.kg, 0)/o.length, p = o.reduce((u, x) => u + x.e, 0)/o.length, ratio = r/p; return {s, n: o.length, r, p, ratio}; });
    const mx = Math.max(1, ...rows.map(x => Math.max(x.r, x.p)));
    let h = '<h3>Bilan : mes arbres</h3>';
    h += rows.length ? `<h4>Ce que produit un arbre, comparé à la prévision de l’appli</h4><p class="small muted">Moyenne par arbre et par année récoltée, sur les mêmes arbres et les mêmes années.</p>
      <div class="f-bars" role="list">${rows.map(x => `<div class="f-brow" role="listitem"><div class="f-bnom"><b>${esc(nomA({espece: x.s.c.id}))}</b><span class="small muted">${x.n} mesure${x.n > 1 ? 's' : ''}</span></div>
        <div class="f-bar prev" style="width:${(x.p/mx*100).toFixed(1)}%" title="Prévu : ${nf1.format(x.p)} kg par arbre"><span>Prévu ${kgf(x.p)} kg</span></div>
        <div class="f-bar reel" style="width:${Math.max(.5, x.r/mx*100).toFixed(1)}%" title="Chez vous : ${nf1.format(x.r)} kg par arbre"><span>Chez vous ${kgf(x.r)} kg</span></div>
        <div class="small f-bcom">${Math.abs(x.ratio - 1) < .05 ? 'Comme prévu.' : x.ratio > 1 ? `${nf0.format((x.ratio - 1)*100)} % de plus que prévu.` : `${nf0.format((1 - x.ratio)*100)} % de moins que prévu.`}${x.n < 5 ? ' Encore peu de mesures.' : ''}</div></div>`).join('')}</div>
      <div class="f-leg"><span class="f-sw"><i style="background:var(--f-gris)"></i>Prévu par l’appli</span><span class="f-sw"><i style="background:var(--f-r3)"></i>Chez vous</span></div>`
      : (obs.length ? '<p class="muted">Vous avez noté des récoltes, mais l’appli ne prévoyait rien pour ces arbres à cet âge (trop jeunes, ou en fin de vie). Les chiffres sont dans le tableau ci-dessous : ils servent à corriger le modèle.</p>'
        : '<p class="muted">Notez la récolte de quelques arbres (onglet Arbres, « Modifier » puis « Récolte de l’arbre ») : l’appli la comparera avec sa prévision.</p>');
    // nuage : kg par arbre selon l'âge, avec la courbe prévue
    if (L.length){
      h += `<h4>Récolte selon l’âge de l’arbre</h4><label class="small" for="fRdtEsp">Espèce</label> <select id="fRdtEsp">${L.map(s => `<option value="${s.c.id}"${s.c.id === ui.espRdt ? ' selected' : ''}>${esc(nomA({espece: s.c.id}))}</option>`).join('')}</select>
        <div class="f-chart" id="fChart"></div>
        <div class="f-leg"><span class="f-sw"><i class="f-ligne"></i>Prévision de l’appli</span><span class="f-sw"><i class="f-pt"></i>Vos arbres</span></div>`;
    }
    // tableau (même contenu que les barres, en chiffres)
    h += `<h4>En chiffres</h4><div class="scroll-x"><table class="f-tab"><thead><tr><th scope="col">Espèce</th><th scope="col">Arbres</th><th scope="col">Âge moyen</th><th scope="col">Kg par arbre</th><th scope="col">Prévu</th></tr></thead><tbody>${L.map(s => {
      const ag = s.arbres.map(a => ageA(a)).filter(x => x != null), mo = ag.length ? ag.reduce((u, v) => u + v, 0)/ag.length : null, o = s.obs.filter(x => x.e > 0), r = o.length ? o.reduce((u, x) => u + x.kg, 0)/o.length : null, p = o.length ? o.reduce((u, x) => u + x.e, 0)/o.length : null;
      return `<tr><td>${esc(nomA({espece: s.c.id}))}</td><td>${s.arbres.length}</td><td>${mo != null ? nf0.format(mo) + ' ans' : ''}</td><td>${r != null ? nf1.format(r) + ' kg' : ''}</td><td>${p != null ? nf1.format(p) + ' kg' : ''}</td></tr>`; }).join('')}</tbody></table></div>`;
    // par parcelle
    const parc = S().parcelles.map(p => { const T = arbres.filter(a => a.parcelle === p.id); if (!T.length) return null; const pl = poly(p), ar = pl ? aire(pl) : p.surface, kg = T.reduce((u, a) => u + ((lastProd(a) || {kg: 0}).kg), 0), avecR = T.filter(a => lastProd(a)).length; return {p, n: T.length, avecR, kg, ar}; }).filter(Boolean);
    if (parc.length) h += `<h4>Par parcelle</h4><div class="scroll-x"><table class="f-tab"><thead><tr><th scope="col">Parcelle</th><th scope="col">Arbres</th><th scope="col">Récolte notée</th><th scope="col">Par m²</th></tr></thead><tbody>${parc.map(x => `<tr><td>${esc(x.p.nom)}</td><td>${x.n}</td><td>${x.avecR ? nf0.format(x.kg) + ' kg, sur ' + x.avecR + ' arbre' + (x.avecR > 1 ? 's' : '') : ''}</td><td>${x.avecR === x.n && x.ar > 0 ? nf2.format(x.kg/x.ar) + ' kg' : ''}</td></tr>`).join('')}</tbody></table></div><p class="small muted">On prend la dernière année notée de chaque arbre. Le kilo par m² n’est donné que si tous les arbres de la parcelle ont une récolte notée.</p>`;
    el.innerHTML = h; chart();
  }
  function chart(){
    const box = $('#fChart'); if (!box || !ui.espRdt) return;
    const c = VERGER.find(v => v.id === ui.espRdt); if (!c) return;
    const pts = observations().filter(o => o.a.espece === c.id && o.age != null && o.age >= 0), W = Math.max(280, box.clientWidth || 320), H = 230, m = {l: 44, r: 12, t: 12, b: 38};
    const modele = []; const maxAge = Math.max(c.ans + c.vie, ...pts.map(p => p.age + 1)), xa = Math.min(maxAge + 1, 40);
    for (let ag = 0; ag <= xa; ag++){ const e = attendu({espece: c.id, plante: AN - ag}, AN); modele.push({age: ag, e: e == null ? 0 : e}); }
    let ymax = Math.max(1, ...pts.map(p => p.kg), ...modele.map(p => p.e))*1.1; const X = a => m.l + a/xa*(W - m.l - m.r), Y = v => H - m.b - v/ymax*(H - m.t - m.b);
    const pas = (() => { const raw = ymax/4, p10 = Math.pow(10, Math.floor(Math.log10(raw))), f = raw/p10; return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10)*p10; })();
    ymax = Math.ceil(ymax/pas - 1e-9)*pas;
    let s = ''; for (let v = 0; v <= ymax + 1e-9; v += pas) s += `<line class="f-grid" x1="${m.l}" x2="${W - m.r}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}"/><text class="f-tick" x="${m.l - 6}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end">${nf0.format(v)}</text>`;
    const px = Math.max(1, Math.ceil(xa/10)); for (let ag = 0; ag <= xa; ag += px) s += `<text class="f-tick" x="${X(ag).toFixed(1)}" y="${H - m.b + 16}" text-anchor="middle">${ag}</text>`;
    s += `<line class="f-base" x1="${m.l}" x2="${W - m.r}" y1="${Y(0)}" y2="${Y(0)}"/><text class="f-tick" x="${(m.l + W - m.r)/2}" y="${H - 6}" text-anchor="middle">Âge de l’arbre, en années</text><text class="f-tick" transform="translate(11 ${(m.t + H - m.b)/2}) rotate(-90)" text-anchor="middle">kg par arbre</text>`;
    s += `<polyline class="f-modele" points="${modele.map(p => X(p.age).toFixed(1) + ',' + Y(p.e).toFixed(1)).join(' ')}"/>`;
    pts.forEach(p => { s += `<circle class="f-pt2" cx="${X(Math.min(p.age, xa)).toFixed(1)}" cy="${Y(p.kg).toFixed(1)}" r="5" data-t="${esc(nomA(p.a))}, ${p.age} an${p.age > 1 ? 's' : ''}, récolte ${p.annee} : ${nf1.format(p.kg)} kg${p.e > 0 ? ` (prévu ${nf1.format(p.e)} kg)` : ''}"/>`; });
    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" role="img" aria-label="Récolte par arbre selon l’âge, avec la courbe prévue par l’appli. Les chiffres sont dans le tableau ci-dessous.">${s}</svg>${pts.length ? '' : '<p class="small muted">Aucune récolte notée pour cette espèce : seule la prévision de l’appli est tracée.</p>'}`;
  }
  ROOT.addEventListener('pointermove', e => { const c = e.target.closest && e.target.closest('.f-pt2'); if (c) montrerTip(esc(c.dataset.t), e.clientX, e.clientY); else if (!e.target.closest('#fSvg')) cacherTip(); });

  /* ====================================================================================
     ACTIONS
     ==================================================================================== */
  function majOnglets(){
    $$('#fOnglets button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === ui.onglet)));
    [['parc', '#fParc'], ['cult', '#fCult'], ['arb', '#fArb'], ['plan', '#fPlan'], ['rdt', '#fRdt']].forEach(([k, s]) => { $(s).hidden = ui.onglet !== k; });
  }
  function rendre(){
    if (!ACC.open) return;
    if (!ui.choisi && !ui.auto){ ui.auto = true; const s0 = S(); ui.onglet = !s0.parcelles.length ? 'parc' : points().length ? 'plan' : s0.plantations.length ? 'cult' : 'parc'; } // première ouverture : le plan s'il y a de quoi le dessiner, sinon les cultures déjà notées, sinon les parcelles
    majOnglets();
    if (ui.onglet === 'plan') planPanel(); else if (ui.onglet === 'parc') parcPanel(); else if (ui.onglet === 'arb') listeArb(); else if (ui.onglet === 'rdt') rdtPanel();
  }
  // Intitulé visible au-dessus de chaque champ : un texte d'aide (placeholder) disparaît dès qu'on a une valeur, et on ne sait plus ce que le chiffre veut dire.
  function etiqueter(root){
    if (!root) return;
    root.querySelectorAll('.locrow > input').forEach(i => {
      if (i.hidden || i.type === 'checkbox' || i.type === 'hidden') return;
      let tx = i.getAttribute('data-lab') || i.getAttribute('placeholder') || '';
      if (/ex\./.test(tx)) tx = i.getAttribute('aria-label') || tx;
      if (!tx) return;
      const l = document.createElement('label'), s = document.createElement('span');
      l.className = 'f-lab'; s.textContent = tx; i.parentNode.insertBefore(l, i); l.appendChild(s); l.appendChild(i);
    });
  }
  etiqueter(ACC);
  new MutationObserver(rs => { if (rs.some(r => !(r.target.closest && r.target.closest('#fSvg')))) etiqueter(ACC); }).observe(ACC, {childList: true, subtree: true});
  ACC.addEventListener('toggle', () => { if (ACC.open) rendre(); });
  window.addEventListener('resize', (() => { let t; return () => { clearTimeout(t); t = setTimeout(() => { if (ACC.open && ui.onglet === 'plan'){ ui.vue = null; dessiner(); } else if (ACC.open && ui.onglet === 'rdt') chart(); }, 200); }; })());
  ROOT.addEventListener('toggle', e => { const d = e.target; if (!d.matches) return; if (d.matches('.f-card')) ui.parc[d.dataset.id] = d.open; else if (d.matches('.f-grp')) ui.grp[d.dataset.k] = d.open; }, true);

  ROOT.addEventListener('change', e => {
    const t = e.target;
    if (t.id === 'fCoul'){ ui.couleur = t.value; dessiner(); }
    else if (t.id === 'fEch'){ ui.echelle = t.checked; dessiner(); }
    else if (t.id === 'fEsp') espAuto();
    else if (t.id === 'fMode'){ $('#fGrille').hidden = t.value !== 'rang'; grInfo(); }
    else if (t.id === 'fRdtEsp'){ ui.espRdt = t.value; chart(); }
  });
  ROOT.addEventListener('input', e => { if (['fNbR', 'fNbL'].includes(e.target.id)) grInfo();
    const r = e.target; if (r.type === 'range'){ const s = (r.id === 'fpBasse' ? ROOT.querySelector('[data-v="fpBasse"]') : r.parentNode.querySelector('[data-v="basse"]')); if (s) s.textContent = r.value + ' %'; } });
  ROOT.addEventListener('submit', e => {
    e.preventDefault();
    if (e.target.id === 'fArbForm') return ajouter();
    if (e.target.id === 'fParcAdd'){ const nom = $('#fpNom').value.trim(), su = num($('#fpSurf').value); if (!nom || !(su > 0)) return;
      const id = uid(), b = +$('#fpBasse').value || 0; S().parcelles.push({id, nom, surface: su, basse: b, type: ui.ptype}); ui.parc[id] = true;
      if (!S().parcelle){ S().parcelle = id; S().surface = su; S().basse = b; } // la première parcelle sert aux calculs
      A.update(); parcPanel(); }
  });

  ROOT.addEventListener('click', e => {
    const b = e.target.closest('[data-f]'); if (!b) return;
    const f = b.dataset.f, card = b.closest('.f-card'), P = card && S().parcelles.find(q => q.id === card.dataset.id), m = card && card.querySelector('[data-m]');
    const confirmer = txt => { if (b.dataset.ok === '1') return true; b.dataset.ok = '1'; b.dataset.txt = b.textContent; b.textContent = txt; return false; };
    if (P) delete ui.msg[P.id]; // le message de l'action précédente n'a plus lieu d'être
    if (f === 'ptype'){ ui.ptype = b.dataset.v; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); return; }
    if (P && f === 'ptype-set'){ P.type = b.dataset.v; maj(); return; }
    if (f === 'onglet'){ ui.onglet = b.dataset.v; ui.choisi = true; rendre(); }
    else if (f === 'zoom'){ if (geo) zoomer(+b.dataset.v, geo.W/2, geo.H/2); }
    else if (f === 'fit'){ ui.vue = null; dessiner(); }
    else if (f === 'edit'){ ui.arbre = b.dataset.id; ui.onglet = 'arb'; ui.choisi = true; rendre(); const c = $('#fArbEdit'); if (c && c.scrollIntoView) c.scrollIntoView({block: 'start'}); }
    // parcelles
    else if (P && f === 'centre-gps') gps(p => { card.querySelector('[data-k="lat"]').value = p.lat; card.querySelector('[data-k="lng"]').value = p.lng; }, m);
    else if (P && f === 'centre-save'){ const c = {lat: num(val(card, 'lat')), lng: num(val(card, 'lng'))}; if (!okPos(c)) return dire(m, 'Latitude ou longitude invalide. En Guyane, la latitude est autour de 4 ou 5 et la longitude autour de −52 ou −53.', true);
      P.centre = c; ui.vue = null; maj(); }
    else if (P && f === 'rect-save'){ const lo = num(val(card, 'long')), la = num(val(card, 'larg')), cap = num(val(card, 'cap')) || 0;
      if (!(lo > 0 && la > 0)) return dire(m, 'Indiquez la longueur et la largeur en mètres.', true);
      if (!okPos(P.centre)) return dire(m, 'Placez d’abord la parcelle (étape 1), le rectangle se dessine autour de ce point.', true);
      P.rect = {long: lo, larg: la, cap: ((cap % 360) + 360) % 360}; ui.vue = null; maj(); }
    else if (P && f === 'coin-gps') gps(p => coin(P, p, m), m, {but: 6, max: 15000});
    else if (P && f === 'coin-add'){ const c = {lat: num(val(card, 'clat')), lng: num(val(card, 'clng'))}; if (!okPos(c)) return dire(m, 'Latitude ou longitude du coin invalide.', true);
      coin(P, {lat: r6(c.lat), lng: r6(c.lng)}, m); }
    else if (P && f === 'coin-del'){ (P.coins || []).splice(+b.dataset.i, 1); ui.vue = null; maj(); }
    else if (P && f === 'coin-clear'){ P.coins = []; ui.vue = null; maj(); }
    else if (P && f === 'parc-save'){ const nom = val(card, 'nom').trim(), su = num(val(card, 'surf')), ba = +val(card, 'basse');
      if (!nom) return dire(m, 'Donnez un nom à la parcelle.', true);
      if (!(su > 0)) return dire(m, 'Indiquez la surface en m².', true);
      P.nom = nom; P.surface = su; P.basse = ba; if (S().parcelle === P.id){ S().surface = su; S().basse = ba; } ui.parc[P.id] = true; A.update(); }
    else if (P && f === 'usep'){ S().parcelle = P.id; S().surface = P.surface; S().basse = P.basse; ui.parc[P.id] = true; A.update(); }
    else if (P && f === 'delp'){ if (!confirmer('Confirmer : supprimer la parcelle et ses plantations')) return;
      S().parcelles = S().parcelles.filter(q => q.id !== P.id); S().plantations = S().plantations.filter(x => x.parcelle !== P.id); S().arbres.forEach(a => { if (a.parcelle === P.id) a.parcelle = ''; });
      if (S().parcelle === P.id) S().parcelle = ''; delete ui.parc[P.id]; ui.vue = null; A.update(); }
    else if (P && f === 'surf-use'){ P.surface = +b.dataset.v; if (S().parcelle === P.id) S().surface = P.surface; ui.parc[P.id] = true; A.update(); }
    // arbres
    else if (f === 'add-gps') gps(p => { $('#fLat').value = p.lat; $('#fLng').value = p.lng; }, $('#fArbMsg'));
    else if (f === 'arb-close'){ ui.arbre = null; rendre(); }
    else if (f === 'arb-gps') gps(p => { card.querySelector('[data-k="lat"]').value = p.lat; card.querySelector('[data-k="lng"]').value = p.lng; }, m);
    else if (f === 'arb-save'){ const a = S().arbres.find(x => x.id === card.dataset.id); if (!a) return;
      const h = num(val(card, 'h')), t = num(val(card, 't')), r = num(val(card, 'r')), et = val(card, 'etat'), pl = parseInt(val(card, 'plante'), 10), lat = num(val(card, 'lat')), lng = num(val(card, 'lng')), nt = val(card, 'note').trim();
      const cibles = card.querySelector('[data-k="groupe"]').checked ? S().arbres.filter(x => x.parcelle === a.parcelle && x.espece === a.espece && (x.nom || '') === (a.nom || '')) : [a];
      cibles.forEach(x => { const av = {hauteur: x.hauteur, tronc: x.tronc, ramure: x.ramure};
        if (h > 0) x.hauteur = h; else if (x === a) delete x.hauteur; if (t > 0) x.tronc = t; else if (x === a) delete x.tronc; if (r > 0) x.ramure = r; else if (x === a) delete x.ramure;
        if (et) x.etat = et; else if (x === a) delete x.etat;
        if (av.hauteur !== x.hauteur || av.tronc !== x.tronc || av.ramure !== x.ramure){ const hs = x.hist = x.hist || [], j = {d: isoDay(new Date()), hauteur: x.hauteur, tronc: x.tronc, ramure: x.ramure}; if (hs.length && hs[hs.length - 1].d === j.d) hs[hs.length - 1] = j; else hs.push(j); if (hs.length > 30) hs.shift(); } });
      if (pl > 1800) a.plante = pl; if (okPos({lat, lng})){ a.lat = r6(lat); a.lng = r6(lng); } else if (card.querySelector('[data-k="lat"]').value === '' && card.querySelector('[data-k="lng"]').value === ''){ delete a.lat; delete a.lng; }
      if (nt) a.note = nt; else delete a.note;
      A.save(); if (ui.onglet === 'arb') { const el = $('#fArbEdit'); el.innerHTML = editCarte(a); const s = el.querySelector('[data-k="etat"]'); s.value = a.etat || ''; dire(el.querySelector('[data-m]'), cibles.length > 1 ? `Enregistré pour ${cibles.length} arbres.` : 'Enregistré.'); } listeArb(true); }
    else if (f === 'prod-add'){ const a = S().arbres.find(x => x.id === card.dataset.id), an = parseInt(val(card, 'pan'), 10), kg = num(val(card, 'pkg')); if (!a) return;
      if (!(an >= 1900 && an <= AN) || !(kg >= 0)) return dire(m, 'Indiquez l’année et les kilos récoltés.', true);
      a.prod = (a.prod || []).filter(p => p.annee !== an).concat([{annee: an, kg}]); A.save(); const el = $('#fArbEdit'); el.innerHTML = editCarte(a); el.querySelector('[data-k="etat"]').value = a.etat || ''; listeArb(true); }
    else if (f === 'prod-del'){ const a = S().arbres.find(x => x.id === card.dataset.id); if (!a) return; a.prod = (a.prod || []).filter(p => p.annee !== +b.dataset.annee); A.save(); const el = $('#fArbEdit'); el.innerHTML = editCarte(a); el.querySelector('[data-k="etat"]').value = a.etat || ''; listeArb(true); }
    else if (f === 'arb-del'){ if (!confirmer('Confirmer la suppression')) return; S().arbres = S().arbres.filter(x => x.id !== card.dataset.id); ui.arbre = null; maj(); }
    else if (f === 'grp-del'){ if (!confirmer('Confirmer : tout supprimer')) return; const k = b.dataset.k; S().arbres = S().arbres.filter(t => ((t.parcelle || '-') + '|' + (t.espece === 'autre' ? 'autre:' + (t.nom || '') : t.espece)) !== k); ui.arbre = null; maj(); }
  });

  function ouvrir(onglet, sel){ // depuis « Je plante » et les liens : ouvrir la rubrique sur le bon onglet
    ui.onglet = onglet || ui.onglet; ui.choisi = true; ACC.open = true; rendre();
    const cible = sel ? $(sel) : (ui.onglet === 'cult' ? $('#plSurf') : ui.onglet === 'parc' ? $('#fpNom') : null);
    ROOT.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start'});
    if (cible && cible.focus) cible.focus({preventScroll: true});
  }
  window.FERME = {ouvrir, rendre, ui, poly, aire, enM, deM, attendu, observations};
  rendre();
})();
