"""Parcours de découverte : premier écran seul, profils, mécanisation, consommation, tutoriels de rubrique en fenêtre, premiers pas,
invitation à enregistrer son profil, repères visuels harmonisés. Tout doit marcher sans réseau (mode local)."""
import json

KEY = 'calendrier-maraicher-guyane-v3'
VISIBLES = "() => [...document.querySelectorAll('.wrap > *')].filter(e => e.offsetParent !== null || e.tagName === 'FOOTER' && getComputedStyle(e).display !== 'none').map(e => e.id || e.tagName.toLowerCase())"
HEURES = """() => { const r = [...document.querySelectorAll('#detail .rf')].find(x => /Travail pour 100 m²/.test(x.textContent)); return r ? parseFloat(r.querySelector('dd b').textContent.replace(/[^0-9,.]/g, '').replace(',', '.')) : null; }"""
TUTO = """(sel) => { const x = document.getElementById('tour'); if (!x || x.hidden) return null; const a = x.querySelector('.tour-anneau'), r = a.hidden ? null : a.getBoundingClientRect(), el = sel ? document.querySelector(sel) : null, q = el ? el.getBoundingClientRect() : null;
  return {n: document.getElementById('tourN').textContent, titre: document.getElementById('tourT').textContent, plus: !document.getElementById('tourPlus').hidden,
          anneau: r && [r.left, r.top, r.width, r.height], el: q && [q.left, q.top, q.width, q.height]}; }"""
PARCELLE = {'id': 'p1', 'nom': 'Haut', 'surface': 400, 'basse': 20}
PLANT = {'id': 'x1', 'culture': 'tomate', 'parcelle': 'p1', 'date': '2026-11-20', 'surface': 100}


def tester(t):
    ok = t.ok

    # ---- 1. premier lancement : un seul écran, avec « Passer »
    ctx, pg, errs = t.nouveau(cloud=False, scheme='light', w=390, h=844, etat=False, tour_vu=False, attente=2500)
    vis = pg.evaluate(VISIBLES)
    ok(set(vis) == {'top', 'onboard', 'foot'} or set(vis) == {'top', 'onboard', 'ft'} or ('onboard' in vis and 'nav' not in vis and 'settings' not in vis and 'now' not in vis), 'première arrivée : seulement le logo, l’écran de bienvenue et le pied de page (%s)' % vis)
    ok(pg.locator('h1 .logo').is_visible() and pg.locator('footer.foot').is_visible(), 'le logo et le pied de page restent')
    ok(pg.locator('#obSkip').is_visible() and pg.locator('#obProfil button').count() == 4, '« Passer » est là, avec quatre profils au choix')
    ok(pg.locator('#obNext').is_hidden() and pg.locator('#obSteps span').count() == 0, 'avant le choix du profil : pas de bouton Suivant, pas d’étapes à compter')
    ok(pg.evaluate("() => document.documentElement.scrollHeight") < 1500, 'l’écran de bienvenue est court (pas de 7 000 px de contenu derrière)')
    pg.locator('#obSkip').click(); pg.wait_for_timeout(1500)
    e = t.etat(pg)
    ok(e.get('onboarded') and not e.get('profil') and pg.evaluate("() => !document.body.classList.contains('premier')"), '« Passer » : l’appli s’ouvre avec les réglages de départ')
    ok(pg.locator('nav.quick').is_visible() and pg.locator('#recoList .rcard').count() >= 3, 'après « Passer » : les conseils sont là')
    ok(pg.evaluate("() => { const x = document.getElementById('tour'); return !x || x.hidden; }"), '« Passer » ne lance pas la visite guidée')
    ok(pg.locator('#premiers').is_visible() and pg.locator('#premiers .prem-list li').count() == 3, 'quand même : trois premiers pas, que l’on peut masquer')
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()

    # ---- 2. « Je vends » : quatre étapes, consommation du véhicule modifiable à la main
    ctx, pg, errs = t.nouveau(cloud=False, scheme='light', w=390, h=844, etat=False, tour_vu=True, parcours_vu=False, attente=2500)
    pg.locator('#obProfil button[data-v=vendeur]').click(); pg.wait_for_timeout(250)
    ok(pg.locator('#obSteps span').count() == 4 and 'Étape 2 sur 4' in pg.locator('#obEyebrow').text_content(), 'profil « Je vends » : 4 étapes, on est à la deuxième')
    pg.locator('#obNext').click(); pg.wait_for_timeout(200)
    ok(pg.locator('#obMeca button').count() == 3 and pg.locator('#obSurf').is_visible(), 'étape « Comment cultivez-vous » : surface et façon de travailler la terre (à la main, motoculteur, tracteur)')
    pg.locator('#obMeca button[data-v=tracteur]').click(); pg.wait_for_timeout(150)
    pg.locator('#obNext').click(); pg.wait_for_timeout(200)
    ok(pg.locator('#obConso').is_visible() and pg.locator('#obVeh button').count() == 3, 'étape véhicule : trois exemples et un champ pour sa propre consommation')
    pg.locator('#obVeh button[data-v="13"]').click(); pg.wait_for_timeout(100)
    ok(pg.locator('#obConso').input_value() == '13', 'un exemple remplit le champ de consommation')
    pg.locator('#obConso').fill('11.5'); pg.wait_for_timeout(100)
    ok(pg.locator('#obVeh button[aria-pressed=true]').count() == 0, 'une consommation personnelle : plus d’exemple coché')
    ok('Voir mes conseils' in pg.locator('#obNext').inner_text(), 'dernière étape : « Voir mes conseils »')
    pg.locator('#obNext').click(); pg.wait_for_timeout(1500)
    e = t.etat(pg)
    ok(e['profil'] == 'vendeur' and abs(e['conso'] - 11.5) < 1e-9 and e['meca'] == 'tracteur' and e['hmod'] == 75, 'réponses enregistrées : profil, consommation 11,5, tracteur (75 %%) (%s)' % {k: e.get(k) for k in ('profil', 'conso', 'meca', 'hmod')})
    ok(pg.evaluate("() => { const r = document.getElementById('vendre').getBoundingClientRect(); return r.top > -40 && r.top < 260; }"), 'le profil « Je vends » arrive directement sur « Où vendre »')
    ok(pg.locator('#premiers .prem-list li').first.inner_text().startswith('Voir les marchés'), 'premiers pas du vendeur : les marchés d’abord')
    ok(pg.locator('#premiers li.fait').count() == 1 and 'consommation' in pg.locator('#premiers li.fait').inner_text(), 'la consommation, déjà réglée dans l’assistant, est cochée')
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()

    # ---- 3. « J’ai des arbres » : deux étapes seulement ; « Ma ferme » : quatre
    ctx, pg, errs = t.nouveau(cloud=False, scheme='light', w=390, h=844, etat=False, tour_vu=True, parcours_vu=True, attente=2500)
    pg.locator('#obProfil button[data-v=fruits]').click(); pg.wait_for_timeout(250)
    ok(pg.locator('#obSteps span').count() == 2 and 'Voir mes conseils' in pg.locator('#obNext').inner_text(), 'profil « arbres fruitiers » : lieu puis conseils, deux étapes')
    pg.locator('#obNext').click(); pg.wait_for_timeout(1200)
    ok(t.etat(pg)['profil'] == 'fruits' and pg.evaluate("() => { const r = document.getElementById('fiches').getBoundingClientRect(); return r.top > -40 && r.top < 260; }"), 'arrivée dans « Fruits et légumes »')
    ctx.close()
    ctx, pg, errs = t.nouveau(cloud=False, scheme='light', w=390, h=844, etat=False, tour_vu=True, parcours_vu=False, attente=2500)
    pg.locator('#obProfil button[data-v=ferme]').click(); pg.wait_for_timeout(250)
    ok(pg.locator('#obSteps span').count() == 4, 'profil « toute ma ferme » : 4 étapes')
    pg.locator('#obBack').click(); pg.wait_for_timeout(200)
    ok(pg.locator('#obProfil button[aria-pressed=true]').get_attribute('data-v') == 'ferme' and pg.locator('#obBack').is_hidden(), 'Retour ramène au choix du profil, qui reste coché')
    pg.locator('#obProfil button[data-v=ferme]').click(); pg.wait_for_timeout(150)
    for _ in range(3): pg.locator('#obNext').click(); pg.wait_for_timeout(200)
    pg.wait_for_timeout(900)
    ok(pg.evaluate("() => { const r = document.getElementById('premiers').getBoundingClientRect(); return r.top > -40 && r.top < 260; }") and pg.locator('#premiers .prem-list li').first.inner_text().startswith('Créer ma première parcelle'), '« Ma ferme » arrive sur les premiers pas : créer une parcelle')
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()

    # ---- 4. mécanisation : heures de travail selon la façon de travailler ; les heures mesurées par l’agriculteur ne bougent pas
    ctx, pg, errs = t.nouveau(cloud=False, scheme='light', w=390, h=844, etat={'onboarded': True, 'crop': 'tomate'})
    pg.evaluate("() => { document.getElementById('settings').open = true; }"); pg.wait_for_timeout(300)
    ok(pg.locator('#meca button[aria-pressed=true]').get_attribute('data-v') == 'moto' and pg.locator('#hmod').input_value() == '100', 'par défaut : motoculteur, 100 % du référentiel')
    h_moto = pg.evaluate(HEURES)
    pg.locator('#meca button[data-v=main]').click(); pg.wait_for_timeout(300)
    h_main = pg.evaluate(HEURES)
    ok(pg.locator('#hmod').input_value() == '125' and h_main and h_moto and abs(h_main / h_moto - 1.25) < 0.02, 'à la main : 125 %% des heures, la fiche suit (%s h puis %s h)' % (h_moto, h_main))
    pg.locator('#meca button[data-v=tracteur]').click(); pg.wait_for_timeout(300)
    h_trac = pg.evaluate(HEURES)
    ok(pg.locator('#hmod').input_value() == '75' and abs(h_trac / h_moto - 0.75) < 0.02, 'tracteur : 75 %% des heures (%s h)' % h_trac)
    pg.locator('#hmod').fill('50'); pg.wait_for_timeout(700)
    ok(t.etat(pg)['hmod'] == 50 and abs(pg.evaluate(HEURES) / h_moto - 0.5) < 0.02 and '50 %' in pg.locator('#mecaInfo').inner_text(), 'on peut corriger le pourcentage avec ses propres heures')
    pg.locator('#hmod').fill('500'); pg.wait_for_timeout(500)
    ok(t.etat(pg)['hmod'] == 50, 'un pourcentage absurde (500) est refusé')
    pg.evaluate("() => { document.getElementById('settings').open = false; }")
    pg.evaluate("() => { const s = window.CMG.api.state; s.overrides = {tomate: {h: 20}}; window.CMG.api.update(); }"); pg.wait_for_timeout(400)
    ok(abs(pg.evaluate(HEURES) - 20) < 0.01, 'les heures que l’agriculteur a lui-même mesurées ne sont pas modifiées par le pourcentage')
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()

    # ---- 5. consommation modifiable directement dans les réglages ; profil modifiable aussi
    ctx, pg, errs = t.nouveau(cloud=False, scheme='light', w=390, h=844, etat={'onboarded': True, 'profil': 'debut'}, parcours_vu=False)
    pg.evaluate("() => { document.getElementById('settings').open = true; }"); pg.wait_for_timeout(300)
    pg.locator('#conso').fill('14'); pg.wait_for_timeout(700)
    ok(t.etat(pg)['conso'] == 14 and '14' in pg.locator('#pVeh').inner_text(), 'consommation 14 L : enregistrée et visible dans le résumé des réglages')
    pg.locator('#profilSel button[data-v=ferme]').click(); pg.wait_for_timeout(400)
    ok(t.etat(pg)['profil'] == 'ferme' and pg.locator('#premiers .prem-list li').first.inner_text().startswith('Créer ma première parcelle'), 'changer de profil dans les réglages change les premiers pas')
    ok(len(pg.locator('.set-h').all()) == 5 and pg.locator('#settings .set-h').first.text_content().strip() == 'Mon profil', 'les réglages sont rangés en 5 groupes titrés')
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()

    # ---- 6. tutoriels de rubrique : une fenêtre, une seule fois, quand on s'arrête dans la rubrique ; « Aide » les rouvre
    ctx, pg, errs = t.nouveau(cloud=False, scheme='light', w=390, h=844, etat={'onboarded': True}, tour_vu=True, parcours_vu=False, reduced=True, attente=2500)
    ok(pg.locator('.guide').count() == 0 and pg.locator('.help').count() == 7, 'plus d’encadré explicatif dans la page : un bouton « Aide » par rubrique (%d)' % pg.locator('.help').count())
    ok(pg.evaluate(TUTO) is None, 'à l’arrivée sur l’appli : aucune fenêtre')
    tetes = pg.evaluate("""() => ['now', 'fiches', 'vendre'].map(id => { const h = document.querySelector('#' + id + ' > .block-head'), t = h.querySelector('h2').getBoundingClientRect(), p = h.querySelector('p').getBoundingClientRect(), a = h.querySelector('.help').getBoundingClientRect(), r = h.getBoundingClientRect();
        return [id, Math.abs(t.left - r.left) < 2, Math.abs(p.left - r.left) < 2, Math.abs(a.left - r.left) < 2 || a.left > t.right - 1]; })""")
    ok(all(a and b and c for _, a, b, c in tetes), 'titre, phrase d’explication et « Aide » alignés à gauche (%s)' % tetes)
    ok(pg.evaluate("() => document.querySelector('#fiches h2').textContent") == 'Fiche d’un fruit ou d’un légume', 'la rubrique des fiches a un titre clair')
    pg.evaluate("() => { const r = document.getElementById('vendre').getBoundingClientRect(); window.scrollBy(0, r.top - 60); }"); pg.wait_for_timeout(300)
    ok(pg.evaluate(TUTO) is None, 'pendant qu’on fait défiler : aucune fenêtre')
    pg.wait_for_timeout(1500)
    e = pg.evaluate(TUTO)
    ok(e and e['n'].startswith('Où vendre') and e['titre'] == 'Choisissez un légume', 'on s’arrête dans « Où vendre » : sa fenêtre s’ouvre (%s)' % (e or {}).get('n'))
    vus = []
    for sel in ('#vCrop', '.pa-leg', '#vList > :first-child'):
        e = pg.evaluate(TUTO, sel)
        vus.append((e or {}).get('titre'))
        el, an = (e or {}).get('el'), (e or {}).get('anneau')
        ok(e and an and abs(an[0] - max(0, el[0] - 6)) <= 3 and abs(an[1] - max(0, el[1] - 6)) <= 3 and abs(an[2] - min(el[2] + 12, 390)) <= 14, 'le cadre entoure bien « %s » (%s / %s)' % (sel, an, el))
        if sel != '#vList > :first-child': pg.locator('#tourSuiv').click(); pg.wait_for_timeout(500)
    ok(vus == ['Choisissez un légume', 'Lisez le calcul', 'Le premier est le meilleur'] and pg.locator('#tourSuiv').inner_text().strip() == 'J’ai compris' and pg.locator('#tourB span').count() == 3 and pg.locator('#tourN').text_content().startswith('Où vendre, 3 sur 3'), 'trois étapes, barre de progression, dernier bouton « J’ai compris » (%s)' % vus)
    ok(pg.locator('.tour-etape ~ .ob-steps').count() == 1 and pg.locator('#tourP .bd').count() >= 1, 'même barre de progression que l’assistant de départ, et des puces')
    pg.locator('#tourSuiv').click(); pg.wait_for_timeout(300)
    ok(pg.evaluate(TUTO) is None and json.loads(pg.evaluate("() => localStorage.getItem('cmg-parcours-v1')"))['vus'].get('vendre') == 1, '« J’ai compris » ferme la fenêtre et s’en souvient')
    pg.reload(); pg.wait_for_timeout(2500)
    pg.evaluate("() => { const r = document.getElementById('vendre').getBoundingClientRect(); window.scrollBy(0, r.top - 60); }"); pg.wait_for_timeout(2000)
    ok(pg.evaluate(TUTO) is None, 'après rechargement : la rubrique déjà expliquée ne rouvre rien')
    pg.locator('#vendre .help').click(); pg.wait_for_timeout(600)
    ok((pg.evaluate(TUTO) or {}).get('titre') == 'Choisissez un légume', 'le bouton « Aide » rouvre le tutoriel')
    pg.locator('#tourPasser').click(); pg.wait_for_timeout(300)
    ok(pg.evaluate(TUTO) is None, '« Fermer » le ferme')
    pg.evaluate("() => { const r = document.getElementById('fiches').getBoundingClientRect(); window.scrollBy(0, r.top - 60); }"); pg.wait_for_timeout(2000)
    e = pg.evaluate(TUTO)
    ok(e and e['n'].startswith('Fiche d’un fruit ou d’un légume') and e['titre'] == 'Choisissez dans le menu' and e['plus'], 'dans les fiches : la fenêtre s’ouvre et propose « Ne plus afficher »')
    pg.locator('#tourPlus').click(); pg.wait_for_timeout(300)
    pg.evaluate("() => { const r = document.getElementById('now').getBoundingClientRect(); window.scrollBy(0, r.top + 400); }"); pg.wait_for_timeout(2000)
    ok(pg.evaluate(TUTO) is None and json.loads(pg.evaluate("() => localStorage.getItem('cmg-parcours-v1')")).get('auto') == 0, '« Ne plus afficher » : plus aucune fenêtre toute seule')
    pg.locator('#now .help').click(); pg.wait_for_timeout(600)
    ok((pg.evaluate(TUTO) or {}).get('titre') == 'Une carte, un légume', 'mais « Aide » marche toujours')
    pg.locator('#tourPasser').click(); pg.wait_for_timeout(300)
    pg.evaluate("() => { document.getElementById('settings').open = true; }"); pg.wait_for_timeout(200)
    pg.locator('#guidesAgain').click(); pg.wait_for_timeout(2600)
    ok((pg.evaluate(TUTO) or {}).get('titre') == 'Une carte, un légume', '« Réafficher les tutoriels » remet tout à zéro')
    pg.locator('#tourPasser').click(); pg.wait_for_timeout(300)
    pg.evaluate("() => { const r = document.getElementById('accPlan').getBoundingClientRect(); window.scrollBy(0, r.top - 80); }"); pg.wait_for_timeout(300)
    t.ouvrir(pg, 'accPlan'); pg.wait_for_timeout(1500)
    ok((pg.evaluate(TUTO) or {}).get('titre') == 'Combien de planches ?', 'ouvrir « Mon plan de l’année » : sa fenêtre s’ouvre')
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()

    # ---- 7. premiers pas : cochés automatiquement, masquables
    st = {'onboarded': True, 'profil': 'ferme', 'parcelles': [], 'plantations': []}
    ctx, pg, errs = t.nouveau(cloud=False, scheme='light', w=390, h=844, etat=st, tour_vu=True, parcours_vu=False, attente=2500)
    ok('0 sur 3' in pg.locator('#premiers .prem-n').inner_text(), 'ferme neuve : 0 sur 3')
    pg.evaluate("(p) => window.CMG.appliquer({parcelles: [p], parcelle: p.id})", PARCELLE); pg.wait_for_timeout(500)
    ok('1 sur 3' in pg.locator('#premiers .prem-n').inner_text() and pg.locator('#premiers li.fait').count() == 1, 'une parcelle créée : la première étape se coche toute seule')
    pg.locator('#premiers li').nth(1).locator('button').click(); pg.wait_for_timeout(1200)
    ok(pg.evaluate("() => document.getElementById('accPlan').open"), '« Y aller » ouvre le plan de l’année')
    pg.wait_for_timeout(900)
    ok((pg.evaluate(TUTO) or {}).get('n', '').startswith('Mon plan de l’année'), '… et son tutoriel s’ouvre, on le ferme d’un geste')
    pg.locator('#tourPasser').click(); pg.wait_for_timeout(300)
    pg.evaluate("(p) => window.CMG.appliquer({plantations: [p]})", PLANT); pg.wait_for_timeout(500)
    ok('Bravo' in pg.locator('#premiers h2').inner_text(), 'tout est fait : « Bravo, vous avez fait le tour »')
    pg.locator('#premMasquer').click(); pg.wait_for_timeout(300)
    ok(pg.locator('#premiers').is_hidden(), 'le bloc se masque')
    pg.reload(); pg.wait_for_timeout(2500)
    ok(pg.locator('#premiers').is_hidden(), 'et reste masqué après rechargement')
    ctx.close()
    ctx, pg, errs = t.nouveau(cloud=False, scheme='light', w=390, h=844, etat={'onboarded': True, 'profil': 'debut'}, tour_vu=True, parcours_vu=False, attente=2500)
    pg.locator('#recoList .rcard').first.click(); pg.wait_for_timeout(600)
    ok('1 sur' in pg.locator('#premiers .prem-n').inner_text() and 'Choisir un légume' in pg.locator('#premiers li.fait').inner_text(), 'toucher une carte coche « Choisir un légume »')
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()

    # ---- 8. enregistrer son profil : invitation seulement s’il y a un compte possible et quelque chose à garder
    st = {'onboarded': True, 'profil': 'ferme', 'parcelles': [PARCELLE], 'parcelle': 'p1', 'plantations': [PLANT]}
    ctx, pg, errs = t.nouveau(cloud=False, scheme='light', w=390, h=844, etat=st, tour_vu=True, parcours_vu=False, attente=2500)
    ok(pg.locator('#nudge').count() == 0 or pg.locator('#nudge').is_hidden(), 'sans compte possible (mode local) : aucune invitation')
    ctx.close()
    ctx, pg, errs = t.nouveau(cloud=True, scheme='light', w=390, h=844, etat=st, tour_vu=True, parcours_vu=False, attente=2500)
    ok(pg.locator('#nudge').is_visible() and 'sans internet' in pg.locator('#nudge').inner_text() and pg.locator('#nudgeOui').is_visible(), 'avec un compte possible et un travail à garder : invitation, qui rappelle que l’appli marche sans internet')
    pg.locator('#nudgeNon').click(); pg.wait_for_timeout(200)
    pg.reload(); pg.wait_for_timeout(2500)
    ok(pg.locator('#nudge').count() == 0 or pg.locator('#nudge').is_hidden(), '« Plus tard » : l’invitation ne revient pas tout de suite')
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()
    ctx, pg, errs = t.nouveau(cloud=True, scheme='light', w=390, h=844, etat={'onboarded': True, 'profil': 'debut'}, tour_vu=True, parcours_vu=False, attente=2500)
    ok(pg.locator('#nudge').count() == 0 or pg.locator('#nudge').is_hidden(), 'rien à garder encore : pas d’invitation')
    ctx.close()

    # ---- 9. repères : les titres qui se déplient sont neutres (le vert reste pour agir), chevron partout
    for scheme in ('light', 'dark'):
        ctx, pg, errs = t.nouveau(cloud=False, scheme=scheme, w=390, h=844, etat={'onboarded': True})
        r = pg.evaluate("""() => { const ink = getComputedStyle(document.body).color, acc = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
          const sel = ['details.more > summary', '#settings .set-r', 'details.acc > summary b'];
          return sel.map(s => { const e = document.querySelector(s); return e ? [s, getComputedStyle(e).color === ink] : [s, null]; }).concat([['chevrons', [...document.querySelectorAll('details.acc > summary')].every(s => getComputedStyle(s, '::after').borderRightWidth === '2px')]]); }""")
        ok(all(v for _, v in r), '%s : titres dépliables en encre neutre, chevron sur les accordéons (%s)' % (scheme, r))
        ctx.close()
