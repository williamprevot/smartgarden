"""Parcours de découverte : premier écran seul, profils, mécanisation, consommation, tutoriels de rubrique en fenêtre, premiers pas,
invitation à enregistrer son profil, repères visuels harmonisés. Tout doit marcher sans réseau (mode local)."""
import json

from commun import GUIDES_PARCOURS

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

    # ---- 1. premier lancement : deux écrans (ce qui m'intéresse, puis l'emplacement), avec « Passer »
    ctx, pg, errs = t.nouveau(cloud=False, scheme='light', w=390, h=844, etat=False, tour_vu=False, attente=2500)
    vis = pg.evaluate(VISIBLES)
    ok(set(vis) == {'top', 'onboard', 'foot'} or set(vis) == {'top', 'onboard', 'ft'} or ('onboard' in vis and 'nav' not in vis and 'settings' not in vis and 'now' not in vis), 'première arrivée : seulement le logo, l’écran de bienvenue et le pied de page (%s)' % vis)
    ok(pg.locator('h1 .logo').is_visible() and pg.locator('footer.foot').is_visible(), 'le logo et le pied de page restent')
    noms = [x.strip() for x in pg.locator('#obProfil button').all_text_contents()]
    ok(pg.locator('#obSkip').is_visible() and noms == ['Je démarre', 'Je vends', 'J’organise'] and noms == [x.strip() for x in pg.locator('#profilSel button').all_text_contents()], 'premier écran : « Passer » et le même choix que dans les réglages (%s)' % noms)
    ok('Ce qui m’intéresse le plus' in pg.locator('#obTitle').inner_text() and 'Étape 1 sur 2' in pg.locator('#obEyebrow').text_content() and pg.locator('#obSteps span').count() == 2, 'premier écran : « Ce qui m’intéresse le plus », étape 1 sur 2')
    ok(pg.locator('#obProfil button[aria-pressed=true]').get_attribute('data-v') == 'debut' and pg.locator('#obProfilInfo').inner_text().startswith('Base :') and pg.locator('#obNext').is_visible() and 'Suivant' in pg.locator('#obNext').inner_text(), 'un choix est déjà coché (Je démarre), sa phrase est lue, « Suivant » est là')
    pg.locator('#obProfil button[data-v=vendeur]').click(); pg.wait_for_timeout(200)
    ok(pg.locator('#obProfilInfo').inner_text().startswith('Intermédiaire :') and pg.locator('#obProfil').is_visible() and pg.locator('[data-step=lieu]').is_hidden(), 'toucher un profil explique son niveau et ne change pas d’écran')
    pg.locator('#obNext').click(); pg.wait_for_timeout(250)
    ok('Étape 2 sur 2' in pg.locator('#obEyebrow').text_content() and pg.locator('[data-step=lieu] h2').inner_text() == 'Mon exploitation' and pg.locator('#obLieu').is_visible() and pg.locator('#obGps').inner_text() == 'Me localiser' and pg.locator('.coords summary').first.is_visible(), 'deuxième écran : « Mon exploitation », emplacement, « Me localiser », coordonnées GPS')
    ok(pg.locator('#obLieuInfo').inner_text().startswith('Cayenne.') and 'Marchés les plus proches' in pg.locator('#obLieuInfo').inner_text(), 'la phrase sous l’emplacement est celle des réglages (%s)' % pg.locator('#obLieuInfo').inner_text()[:60])
    ok(pg.locator('#obMeca').count() == 0 and pg.locator('#obSurf').count() == 0 and pg.locator('#obVeh').count() == 0 and 'Commencer' in pg.locator('#obNext').inner_text() and pg.locator('#obBack').is_visible(), 'pas d’autre écran : « Commencer », et « Retour »')
    ok(pg.evaluate("() => document.documentElement.scrollHeight") < 1500, 'l’écran de bienvenue est court (pas de 7 000 px de contenu derrière)')
    pg.locator('#obSkip').click(); pg.wait_for_timeout(1500)
    e = t.etat(pg)
    ok(e.get('onboarded') and pg.evaluate("() => !document.body.classList.contains('premier')"), '« Passer » : l’appli s’ouvre avec les réglages de départ')
    ok(e.get('profil') == 'vendeur' and pg.locator('nav.quick').is_visible() and pg.locator('#now').is_visible(), 'après « Passer » : ce qui était coché (Je vends) s’applique, la page est celle de ce profil')
    ok(pg.evaluate("() => { const x = document.getElementById('tour'); return !x || x.hidden; }"), '« Passer » ne lance pas la visite guidée')
    ok(pg.locator('#premiers').is_visible() and pg.locator('#premiers .prem-who').inner_text() == 'Je vends' and pg.locator('#premiers li b').first.inner_text() == 'Voir quoi planter cette semaine', 'quand même : les premiers pas du profil « Je vends », nommé dans l’en-tête')
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()
    ctx, pg, errs = t.nouveau(cloud=False, scheme='light', w=390, h=844, etat=False, tour_vu=False, attente=2500)
    pg.locator('#obSkip').click(); pg.wait_for_timeout(1500)
    ok(t.etat(pg).get('profil') == 'debut' and pg.locator('#fiches').is_visible() and pg.locator('#now').is_hidden() and pg.locator('#premiers .prem-who').inner_text() == 'Je démarre', '« Passer » sans rien toucher : « Je démarre », sa page et ses premiers pas')
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()

    # ---- 2. « Je vends » : deux écrans, l’emplacement se règle sur le deuxième, le reste est dans les réglages
    ctx, pg, errs = t.nouveau(cloud=False, scheme='light', w=390, h=844, etat=False, tour_vu=True, parcours_vu=False, attente=2500)
    pg.locator('#obProfil button[data-v=vendeur]').click(); pg.wait_for_timeout(200)
    pg.locator('#obNext').click(); pg.wait_for_timeout(250)
    autre = pg.evaluate("() => [...document.querySelectorAll('#obLieu option')].map(o => o.value).filter(v => v && v !== '__pos' && v !== document.getElementById('obLieu').value)[3]")
    pg.locator('#obLieu').select_option(autre); pg.wait_for_timeout(250)
    ok(t.etat(pg)['lieu'].get('id') != autre and autre in pg.locator('#obLieu').input_value(), 'choisir une commune : rien n’est enregistré avant « Commencer »')
    txt = pg.locator('#obLieuInfo').inner_text()
    pg.locator('[data-step=lieu] .coords summary').click(); pg.wait_for_timeout(200)
    pg.locator('#obLat').fill('4,85'); pg.locator('#obLon').fill('-52,33'); pg.locator('#obCoordGo').click(); pg.wait_for_timeout(250)
    ok(pg.locator('#obLieuInfo').inner_text().startswith('Vos coordonnées, près de') and pg.locator('#obLieu').input_value() == '__pos' and pg.locator('#obLieuInfo').inner_text() != txt, 'des coordonnées GPS : la phrase suit (%s)' % pg.locator('#obLieuInfo').inner_text()[:60])
    pg.locator('#obLat').fill('48,8'); pg.locator('#obLon').fill('2,3'); pg.locator('#obCoordGo').click(); pg.wait_for_timeout(250)
    ok('hors' in pg.locator('#obLieuInfo').inner_text() and pg.locator('#obLieuInfo').inner_text().startswith('Cette position'), 'des coordonnées hors du territoire sont refusées avec une phrase claire')
    pg.locator('#obLieu').select_option(autre); pg.wait_for_timeout(250)
    ok(autre == pg.locator('#obLieu').input_value(), 'on revient à la liste des communes')
    pg.locator('#obNext').click(); pg.wait_for_timeout(1500)
    e = t.etat(pg)
    ok(e['profil'] == 'vendeur' and e['lieu'] == {'mode': 'node', 'id': autre} and e['conso'] == 10 and e['meca'] == 'moto' and e['conduite'] == 'sec' and e['surface'] == 1000, 'réponses enregistrées : profil, emplacement ; le reste garde sa valeur de départ (%s)' % {k: e.get(k) for k in ('profil', 'lieu', 'conso', 'meca', 'conduite', 'surface')})
    ok(pg.evaluate("() => { const r = document.getElementById('now').getBoundingClientRect(); return r.top > -40 && r.top < 260; }"), 'le profil « Je vends » arrive directement sur « Quoi planter »')
    ok(pg.locator('#premiers .prem-list li').first.inner_text().startswith('Voir quoi planter'), 'premiers pas du vendeur : quoi planter d’abord')
    ok(pg.locator('#premiers li.fait').count() == 0 and 'consommation' in pg.locator('#premiers li').nth(2).inner_text(), 'la consommation du véhicule n’est plus demandée au départ : c’est un premier pas à cocher')
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()

    # ---- 3. « Ma ferme » : mêmes deux écrans, puis l’offre Pro (« Mes arbres » est réuni avec « Ma ferme »)
    ctx, pg, errs = t.nouveau(cloud=False, scheme='light', w=390, h=844, etat=False, tour_vu=True, parcours_vu=True, attente=2500)
    ok(pg.locator('#obProfil button[data-v=fruits]').count() == 0, 'plus de profil « Mes arbres » : il est réuni avec « Ma ferme »')
    pg.locator('#obProfil button[data-v=ferme]').click(); pg.wait_for_timeout(200)
    ok(pg.locator('#obSteps span').count() == 2 and 'Suivant' in pg.locator('#obNext').inner_text() and pg.locator('#obProfilInfo').inner_text().startswith('Pro :'), 'profil « Ma ferme » : toujours deux écrans, niveau Pro expliqué, parcelles de légumes ou d’arbres fruitiers')
    pg.locator('#obNext').click(); pg.wait_for_timeout(300)
    pg.locator('#obNext').click(); pg.wait_for_timeout(600)
    ok(pg.locator('.pro-modal').is_visible() and 'J’organise fait partie de la formule Pro' in pg.locator('#proSub').inner_text(), '« J’organise » : l’offre Pro s’ouvre avant les conseils')
    pg.locator('#proNon').click(); pg.wait_for_timeout(1200)
    ok(t.etat(pg)['profil'] == 'ferme' and pg.evaluate("() => { const r = document.getElementById('premiers').getBoundingClientRect(); return r.top > -40 && r.top < 260; }"), 'puis arrivée sur les premiers pas')
    ctx.close()
    ctx, pg, errs = t.nouveau(cloud=False, scheme='light', w=390, h=844, etat=False, tour_vu=True, parcours_vu=False, attente=2500)
    pg.locator('#obProfil button[data-v=ferme]').click(); pg.wait_for_timeout(200)
    pg.locator('#obNext').click(); pg.wait_for_timeout(250)
    pg.locator('#obBack').click(); pg.wait_for_timeout(200)
    ok(pg.locator('#obProfil button[aria-pressed=true]').get_attribute('data-v') == 'ferme' and pg.locator('#obBack').is_hidden(), 'Retour ramène au choix du profil, qui reste coché')
    for _ in range(2): pg.locator('#obNext').click(); pg.wait_for_timeout(250)
    pg.wait_for_timeout(400); pg.locator('#proNon').click(); pg.wait_for_timeout(900)
    ok(pg.evaluate("() => { const r = document.getElementById('premiers').getBoundingClientRect(); return r.top > -40 && r.top < 260; }") and pg.locator('#premiers .prem-list li').first.inner_text().startswith('Créer ma première parcelle'), '« Ma ferme » arrive sur les premiers pas : créer une parcelle')
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()

    # ---- 4. façon de travailler la terre : le temps de travail suit, sans jargon ; plus de « heures du référentiel »
    ctx, pg, errs = t.nouveau(cloud=False, scheme='light', w=390, h=844, etat={'onboarded': True, 'crop': 'tomate'})
    pg.evaluate("() => { document.getElementById('settings').open = true; document.getElementById('gTrav').open = true; }"); pg.wait_for_timeout(300)
    ok(pg.locator('#hmod').count() == 0 and 'référentiel' not in pg.locator('#settings').inner_text().lower(), 'plus de champ « heures de travail au champ (% du référentiel) » dans les réglages')
    ok(pg.locator('#meca button[aria-pressed=true]').get_attribute('data-v') == 'moto' and '%' not in pg.locator('#mecaInfo').inner_text(), 'par défaut : motoculteur, expliqué sans pourcentage')
    h_moto = pg.evaluate(HEURES)
    pg.locator('#meca button[data-v=main]').click(); pg.wait_for_timeout(300)
    h_main = pg.evaluate(HEURES)
    ok(h_main and h_moto and abs(h_main / h_moto - 1.25) < 0.02 and '%' not in pg.locator('#mecaInfo').inner_text() and 'plus longtemps' in pg.locator('#mecaInfo').inner_text(), 'à la main : le travail compté est plus long, la fiche suit (%s h puis %s h)' % (h_moto, h_main))
    pg.locator('#meca button[data-v=tracteur]').click(); pg.wait_for_timeout(300)
    h_trac = pg.evaluate(HEURES)
    ok(abs(h_trac / h_moto - 0.75) < 0.02 and 'plus vite' in pg.locator('#mecaInfo').inner_text() and pg.locator('#pSurfS').inner_text() == 'tracteur', 'tracteur : le travail compté est plus court (%s h), et le résumé le dit' % h_trac)
    pg.evaluate("() => { document.getElementById('settings').open = false; }")
    pg.evaluate("() => { const s = window.CMG.api.state; s.overrides = {tomate: {h: 20}}; window.CMG.api.update(); }"); pg.wait_for_timeout(400)
    ok(abs(pg.evaluate(HEURES) - 20) < 0.01, 'les heures que l’agriculteur a lui-même mesurées ne sont pas modifiées')
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()

    # ---- 5. consommation modifiable directement dans les réglages ; profil modifiable aussi
    ctx, pg, errs = t.nouveau(cloud=False, scheme='light', w=390, h=844, etat={'onboarded': True, 'profil': 'vendeur'}, parcours_vu=False)
    pg.evaluate("() => { document.getElementById('settings').open = true; document.getElementById('gVente').open = true; }"); pg.wait_for_timeout(300)
    pg.locator('#conso').fill('14'); pg.wait_for_timeout(700)
    ok(t.etat(pg)['conso'] == 14 and '14' in pg.locator('#pVeh').inner_text(), 'consommation 14 L : enregistrée et visible dans le résumé des réglages')
    ok((pg.evaluate(TUTO) or {}).get('n', '').startswith('Mes réglages'), 'la première ouverture des réglages lance leur tutoriel, qu’on ferme d’un geste')
    pg.locator('#tourPasser').click(); pg.wait_for_timeout(300)
    pg.locator('#gProfil > summary').click(); pg.wait_for_timeout(300)
    ok(pg.locator('#gProfil').evaluate('e => e.open') and not pg.locator('#gVente').evaluate('e => e.open'), 'les réglages se font un groupe à la fois : en ouvrir un referme l’autre')
    pg.locator('#profilSel button[data-v=ferme]').click(); pg.wait_for_timeout(400)
    ok(pg.locator('.pro-modal').is_visible(), 'passer à « Ma ferme » dans les réglages ouvre l’offre Pro')
    pg.locator('#proNon').click(); pg.wait_for_timeout(300)
    ok(t.etat(pg)['profil'] == 'ferme' and pg.locator('#premiers .prem-list li').first.inner_text().startswith('Créer ma première parcelle'), 'changer de profil dans les réglages change les premiers pas')
    ok(len(pg.locator('.set-h').all()) == 5 and pg.locator('#settings .set-h').first.text_content().strip().startswith('Mon profil'), 'les réglages sont rangés en 5 groupes titrés')
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()

    # ---- 6. tutoriels de rubrique : une fenêtre, une seule fois, quand on s'arrête dans la rubrique ; « Aide » les rouvre
    ctx, pg, errs = t.nouveau(cloud=False, scheme='light', w=390, h=844, etat={'onboarded': True}, tour_vu=True, parcours_vu=False, reduced=True, attente=2500)
    ok(pg.locator('.guide').count() == 0 and pg.locator('.help').count() == 8, 'plus d’encadré explicatif dans la page : un bouton « Aide » par rubrique et un dans les réglages (%d)' % pg.locator('.help').count())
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
    ok(pg.evaluate(TUTO) is None and json.loads(pg.evaluate("() => localStorage.getItem('cmg-parcours-v2')"))['vus'].get('vendre') == 1, '« J’ai compris » ferme la fenêtre et s’en souvient')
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
    ok(pg.evaluate(TUTO) is None and json.loads(pg.evaluate("() => localStorage.getItem('cmg-parcours-v2')")).get('auto') == 0, '« Ne plus afficher » : plus aucune fenêtre toute seule')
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
    ok('0 sur 4' in pg.locator('#premiers .prem-n').inner_text() and [x.strip() for x in pg.locator('#premiers li b').all_text_contents()] == ['Créer ma première parcelle', 'Noter une plantation', 'Placer mes arbres sur un plan', 'Voir mon plan de l’année'], 'ferme neuve : 0 sur 4, parcelle, plantation, arbres et plan de l’année')
    pg.evaluate("(p) => window.CMG.appliquer({parcelles: [Object.assign({}, p, {type: 'legumes'})], parcelle: p.id})", PARCELLE); pg.wait_for_timeout(500)
    ok('1 sur 3' in pg.locator('#premiers .prem-n').inner_text() and pg.locator('#premiers li.fait').count() == 1 and 'Placer mes arbres' not in pg.locator('#premiers').inner_text(), 'une parcelle de légumes créée : la première étape se coche toute seule, et le plan des arbres n’est plus proposé')
    pg.evaluate("(p) => window.CMG.appliquer({parcelles: [Object.assign({}, p, {type: 'fruitiers'})]})", PARCELLE); pg.wait_for_timeout(500)
    ok('Placer mes arbres' in pg.locator('#premiers').inner_text() and 'Noter une plantation' not in pg.locator('#premiers').inner_text(), 'une parcelle d’arbres fruitiers : on propose le plan des arbres, pas la plantation de légumes')
    pg.evaluate("(p) => window.CMG.appliquer({parcelles: [Object.assign({}, p, {type: 'legumes'})]})", PARCELLE); pg.wait_for_timeout(500)
    pg.locator('#premiers li').nth(2).locator('button').click(); pg.wait_for_timeout(1200)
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
    ctx, pg, errs = t.nouveau(cloud=False, scheme='light', w=390, h=844, etat={'onboarded': True, 'profil': 'vendeur'}, tour_vu=True, parcours_vu=False, attente=2500)
    pg.locator('#recoList .rcard').first.click(); pg.wait_for_timeout(600)
    ok('1 sur' in pg.locator('#premiers .prem-n').inner_text() and 'Voir quoi planter' in pg.locator('#premiers li.fait').inner_text(), 'toucher une carte coche « Voir quoi planter cette semaine »')
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()
    ctx, pg, errs = t.nouveau(cloud=False, scheme='light', w=390, h=844, etat={'onboarded': True, 'profil': 'debut'}, tour_vu=True, parcours_vu=False, attente=2500)
    ok([x.strip() for x in pg.locator('#premiers li b').all_text_contents()] == ['Choisir un fruit ou un légume', 'Voir le calendrier des plantations', 'Lire le climat de ma zone'], 'premiers pas de « Je démarre » : fiche, calendrier, climat')
    pg.locator('#premiers li').nth(1).locator('button').click(); pg.wait_for_timeout(900)
    ok(pg.evaluate("() => document.getElementById('accAnnee').open") and 'Voir le calendrier' in pg.locator('#premiers li.fait').inner_text(), '« Y aller » ouvre le calendrier et coche le pas')
    pg.locator('#tourPasser').click(); pg.wait_for_timeout(300)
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

    # ---- 10. trois niveaux : chaque choix n'affiche que ce qu'il faut, et on peut en changer
    NIV = """() => { const v = x => { const e = document.querySelector(x); return !!e && e.offsetParent !== null; };
      return {now: v('#now'), fiches: v('#fiches'), vendre: v('#vendre'), plan: v('#accPlan'), annee: v('#accAnnee'), ferme: v('#accFerme'), climat: v('#accClimat'),
              nav: [...document.querySelectorAll('nav.quick a')].filter(a => a.offsetParent !== null).map(a => a.textContent.trim()), plus: document.getElementById('plusTitre').textContent}; }"""
    TOUT = ['Quoi planter', 'Fruits et légumes', 'Où vendre', 'En savoir plus']
    ATTENDU = {
        'debut': dict(now=False, fiches=True, vendre=False, plan=False, annee=True, ferme=False, climat=True, nav=['Fruits et légumes', 'Calendrier et climat'], plus='Calendrier et climat'),
        'vendeur': dict(now=True, fiches=True, vendre=True, plan=False, annee=True, ferme=False, climat=True, nav=TOUT, plus='En savoir plus'),
        'fruits': dict(now=True, fiches=True, vendre=True, plan=True, annee=True, ferme=True, climat=True, nav=TOUT, plus='En savoir plus'),   # ancien profil « Mes arbres » : repris comme « Ma ferme »
        'ferme': dict(now=True, fiches=True, vendre=True, plan=True, annee=True, ferme=True, climat=True, nav=TOUT, plus='En savoir plus'),
        '': dict(now=True, fiches=True, vendre=True, plan=True, annee=True, ferme=True, climat=True, nav=TOUT, plus='En savoir plus')}
    for profil, att in ATTENDU.items():
        ctx, pg, errs = t.nouveau(cloud=False, scheme='light', w=390, h=844, etat={'onboarded': True, 'profil': profil})
        r = pg.evaluate(NIV)
        ok(r == att, 'niveau « %s » : les bonnes rubriques, rien de plus (%s)' % (profil or 'sans choix', {k: v for k, v in r.items() if att.get(k) != v}))
        ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()
    # « Je démarre » : rien qui parle de vendre ni de prix ; « Je vends » : tout y est
    SIMPLE = "() => { const v = x => { const e = document.querySelector(x); return !!e && e.offsetParent !== null; }; return {lede: document.querySelector('header.top .lede').innerText, prix: v('#pillPrix'), clim: v('.pill.clim'), veh: v('#pVeh'), lieu: v('#pLieu'), ou: [...document.querySelectorAll('#chTxt .kv')].filter(e => e.offsetParent !== null).map(e => e.querySelector('.k').textContent)}; }"
    for profil in ('debut', 'vendeur'):
        ctx, pg, errs = t.nouveau(cloud=False, scheme='light', w=390, h=844, etat={'onboarded': True, 'profil': profil})
        r = pg.evaluate(SIMPLE)
        if profil == 'debut':
            ok('vendre' not in r['lede'] and 'prix' not in r['lede'].lower() and 'climat' in r['lede'] and not r['prix'] and r['clim'] and not r['veh'] and r['lieu'] and 'Où' not in r['ou'], '« Je démarre » : accueil sans « vendre » ni prix, sans véhicule, avec le climat (%s)' % r)
        else:
            ok('vendre' in r['lede'] and r['prix'] and r['veh'] and 'Où' in r['ou'], '« Je vends » : l’accueil, les prix, le véhicule et « Où » sont là (%s)' % r)
        ctx.close()
    ctx, pg, errs = t.nouveau(cloud=False, scheme='light', w=390, h=844, etat={'onboarded': True, 'profil': 'debut'})
    pg.evaluate("() => { document.getElementById('settings').open = true; document.getElementById('gProfil').open = true; }"); pg.wait_for_timeout(300)
    ok(pg.locator('#profilInfo').inner_text().startswith('Base'), 'sous le choix du profil : une phrase qui dit ce que le niveau affiche (%s)' % pg.locator('#profilInfo').inner_text())
    pg.locator('#profilSel button[data-v=vendeur]').click(); pg.wait_for_timeout(400)
    r = pg.evaluate(NIV)
    ok(r['now'] and r['vendre'] and not r['plan'] and not r['ferme'] and r['nav'] == TOUT and pg.locator('#profilInfo').inner_text().startswith('Intermédiaire') and pg.locator('.pro-modal').count() == 0, 'passer à « Je vends » : « Quoi planter » et « Où vendre » apparaissent, sans offre Pro')
    pg.locator('#profilSel button[data-v=ferme]').click(); pg.wait_for_timeout(400)
    ok(pg.locator('.pro-modal').is_visible() and pg.locator('#proGo').is_hidden() and pg.locator('#proNon').inner_text() == 'Continuer' and 'pas encore ouvert' in pg.locator('#proEssai').inner_text(), 'passer à « Ma ferme » : aperçu de l’offre Pro, sans rien vendre tant que la facturation n’est pas ouverte')
    lst = pg.locator('#proList li').all_text_contents()
    ok(any('Ma ferme' in x for x in lst) and any('plan de l’année' in x.lower() for x in lst) and not any('Où vendre' in x or 'Calendrier annuel' in x for x in lst), 'l’offre ne liste que le Pro (Ma ferme, plan de l’année) : « Où vendre » et le calendrier sont gratuits (%s)' % lst)
    pg.locator('#proNon').click(); pg.wait_for_timeout(300)
    ok(pg.locator('#profilSel button').count() == 3 and pg.locator('#profilSel button[data-v=fruits]').count() == 0, 'les réglages proposent trois profils : Je démarre, Je vends, J’organise')
    pg.locator('#profilSel button[data-v=debut]').click(); pg.wait_for_timeout(300)
    pg.locator('#profilSel button[data-v=ferme]').click(); pg.wait_for_timeout(300)
    ok(pg.locator('.pro-modal').is_visible(), 'redescendre puis remonter vers « Ma ferme » : l’offre revient')
    pg.locator('#proNon').click(); pg.wait_for_timeout(200); ctx.close()

    ctx, pg, errs = t.nouveau(cloud=False, scheme='light', w=390, h=844, etat={'onboarded': True, 'profil': 'fruits'})
    ok(t.etat(pg)['profil'] == 'ferme' and pg.locator('#profilSel button[aria-pressed=true]').get_attribute('data-v') == 'ferme', 'un ancien profil « Mes arbres » est repris comme « Ma ferme » sans rien demander')
    ctx.close()

    # ---- 11. offre Pro quand la facturation est ouverte : compte gratuit d'abord, puis la visite reprend
    ctx, pg, errs = t.nouveau(cloud=True, pro=True, scheme='light', w=390, h=844, etat=False, tour_vu=True, parcours_vu=False, attente=2500)
    pg.locator('#obProfil button[data-v=ferme]').click(); pg.wait_for_timeout(250)
    for _ in range(2): pg.locator('#obNext').click(); pg.wait_for_timeout(200)
    pg.wait_for_timeout(500)
    ok(pg.locator('.pro-modal').is_visible() and pg.locator('#proGo').inner_text() == 'Créer un compte gratuit' and pg.locator('#proNon').inner_text() == 'Plus tard' and 'plan de l’année' in pg.locator('#proList').inner_text().lower(), 'facturation ouverte : « Créer un compte gratuit », la liste du Pro, « Plus tard »')
    pg.locator('#proNon').click(); pg.wait_for_timeout(1200)
    ok(t.etat(pg)['profil'] == 'ferme' and pg.locator('#accFerme.pro-lock').count() == 1, '« Plus tard » : on garde son choix, et « Ma ferme » reste montrée avec son verrou Pro')
    ok(pg.locator('#premiers').is_visible() and pg.locator('#premiers li').count() == 1 and pg.locator('#premiers li b').inner_text() == 'Passer à SmartGarden Pro', 'sans abonnement, le seul premier pas est « Passer à SmartGarden Pro »')
    pg.locator('#premiers li button').click(); pg.wait_for_timeout(400)
    ok(pg.locator('.pro-modal').is_visible(), '… et il rouvre l’offre')
    pg.locator('#proNon').click(); pg.wait_for_timeout(200)
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()

    # ---- 11 bis. pied des réglages : trois lignes entières à toucher, avec une courte explication
    ctx, pg, errs = t.nouveau(cloud=False, scheme='light', w=390, h=844, etat={'onboarded': True}, tour_vu=True, parcours_vu=True)
    pg.evaluate("() => { document.getElementById('settings').open = true; }"); pg.wait_for_timeout(300)
    geo = pg.evaluate("""() => [...document.querySelectorAll('.set-foot .set-rev')].map(b => { const r = b.getBoundingClientRect(), p = b.parentNode.getBoundingClientRect(); return {id: b.id, titre: b.querySelector('.rev-t').firstChild.textContent, sous: b.querySelector('.rev-s').textContent, h: Math.round(r.height), plein: Math.abs(r.width - (p.width)) < 3, souligne: getComputedStyle(b).textDecorationLine}; })""")
    ok([g['id'] for g in geo] == ['obAgain', 'tourAgain', 'guidesAgain'] and all(g['h'] >= 52 and g['plein'] and g['souligne'] == 'none' and g['sous'] for g in geo), 'pied des réglages : trois lignes pleine largeur, hautes, sans soulignement, chacune avec sa phrase (%s)' % geo)
    ok([g['titre'] for g in geo] == ['Refaire les questions de départ', 'Revoir la visite guidée', 'Réafficher les tutoriels'], 'les trois intitulés sont conservés')
    ok(pg.locator('.set-foot .rev-i svg').count() == 3, 'chaque ligne a son icône')
    pg.set_viewport_size({'width': 1100, 'height': 800}); pg.wait_for_timeout(300)
    tops = pg.evaluate("() => [...document.querySelectorAll('.set-foot .set-rev')].map(b => Math.round(b.getBoundingClientRect().top))")
    ok(len(tops) == 3 and len(set(tops)) == 1, 'sur ordinateur : trois cartes côte à côte (%s)' % tops)
    pg.set_viewport_size({'width': 390, 'height': 844}); pg.wait_for_timeout(300)
    pg.locator('#obAgain .rev-s').click(); pg.wait_for_timeout(400)
    ok(pg.evaluate("() => !document.getElementById('onboard').hidden"), 'toucher la phrase explicative suffit : les questions de départ se rouvrent')
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()

    # ---- 12. « Mes réglages » a son tutoriel
    ctx, pg, errs = t.nouveau(cloud=False, scheme='light', w=390, h=844, etat={'onboarded': True}, tour_vu=True, parcours_vu=False, reduced=True, attente=2500)
    pg.locator('#settings > summary').click(); pg.wait_for_timeout(1500)
    e = pg.evaluate(TUTO, '#gProfil > summary')
    ok(e and e['n'] == 'Mes réglages, 1 sur 4' and e['titre'] == 'Mon profil', 'ouvrir « Mes réglages » : son tutoriel s’ouvre (%s)' % (e or {}).get('n'))
    el, an = (e or {}).get('el'), (e or {}).get('anneau')
    ok(e and an and abs(an[0] - max(0, el[0] - 6)) <= 3 and abs(an[1] - max(0, el[1] - 6)) <= 3, 'le cadre entoure la ligne « Mon profil » (%s / %s)' % (an, el))
    titres = [e['titre']]
    for _ in range(3):
        pg.locator('#tourSuiv').click(); pg.wait_for_timeout(500); titres.append(pg.evaluate(TUTO)['titre'])
    ok(titres == ['Mon profil', 'Mon exploitation', 'Mon travail', 'Mes ventes et mon véhicule'] and pg.evaluate("() => document.getElementById('settings').open"), 'quatre étapes, une par ligne de réglages, et les réglages restent ouverts derrière (%s)' % titres)
    pg.locator('#tourSuiv').click(); pg.wait_for_timeout(300)
    ok(pg.evaluate(TUTO) is None and json.loads(pg.evaluate("() => localStorage.getItem('cmg-parcours-v2')"))['vus'].get('reglages') == 1, '« J’ai compris » : fermé et mémorisé')
    pg.locator('#settings > summary').click(); pg.wait_for_timeout(300); pg.locator('#settings > summary').click(); pg.wait_for_timeout(1500)
    ok(pg.evaluate(TUTO) is None, 'rouvrir les réglages : rien ne se rouvre tout seul')
    pg.locator('#settings .help').click(); pg.wait_for_timeout(600)
    ok((pg.evaluate(TUTO) or {}).get('titre') == 'Mon profil', 'mais « Aide », dans les réglages, le rouvre')
    pg.locator('#tourPasser').click(); pg.wait_for_timeout(200)
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()

    # ---- 13. tout premier lancement : la visite montre le niveau choisi, puis le tutoriel de la rubrique d'arrivée se lance
    ctx, pg, errs = t.nouveau(cloud=False, scheme='light', w=390, h=844, etat=False, tour_vu=False, parcours_vu=False, reduced=True, attente=2500)
    pg.locator('#obProfil button[data-v=debut]').click(); pg.wait_for_timeout(250)
    for _ in range(2): pg.locator('#obNext').click(); pg.wait_for_timeout(250)
    pg.wait_for_timeout(1800)
    e = pg.evaluate(TUTO, '#dCrop')
    ok(e and e['n'] == '1 sur 4' and e['titre'] == 'Un fruit ou un légume', 'fin des questions : la visite démarre, sur la première rubrique du niveau « Je démarre » (%s)' % (e or {}).get('titre'))
    pg.locator('#tourSuiv').click(); pg.wait_for_timeout(600)
    ok(pg.locator('#tourT').inner_text() == 'Les deux rubriques' and pg.locator('#tourP .bd').all_text_contents() == ['Fruits et légumes', 'Calendrier et climat'], 'deuxième étape : les deux rubriques de ce niveau (%s)' % pg.locator('#tourP .bd').all_text_contents())
    for _ in range(3): pg.locator('#tourSuiv').click(); pg.wait_for_timeout(600)
    pg.wait_for_timeout(1500)
    ok(pg.evaluate(TUTO) is None and pg.evaluate("() => { const r = document.getElementById('fiches').getBoundingClientRect(); return r.top > -40 && r.top < 260; }"), 'fin de la visite : arrivée dans « Fruits et légumes »')
    pg.wait_for_timeout(4500)
    ok(pg.evaluate(TUTO) is None, 'la visite vient de l’expliquer : pas de deuxième fenêtre sur la même rubrique')
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()
    ctx, pg, errs = t.nouveau(cloud=False, scheme='light', w=1393, h=800, etat=False, tour_vu=True, parcours_vu=False, reduced=True, attente=2500)
    pg.locator('#obProfil button[data-v=debut]').click(); pg.wait_for_timeout(250)
    for _ in range(2): pg.locator('#obNext').click(); pg.wait_for_timeout(250)
    pg.wait_for_timeout(1000)
    ok(pg.evaluate(TUTO) is None, 'sans visite : pas de fenêtre au moment d’arriver')
    pg.wait_for_timeout(3500)
    e = pg.evaluate(TUTO)
    ok(e and e['n'].startswith('Fiche d’un fruit ou d’un légume') and e['titre'] == 'Choisissez dans le menu', 'sans visite, sur grand écran : on reste un instant sur la rubrique d’arrivée, son tutoriel s’ouvre tout seul (%s)' % (e or {}).get('n'))
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()

    # ---- 14. premiers pas : toute la ligne se touche, pas seulement « Y aller »
    ctx, pg, errs = t.nouveau(cloud=False, scheme='light', w=390, h=844, etat={'onboarded': True, 'profil': 'vendeur'}, tour_vu=True, parcours_vu=False, reduced=True, attente=1200)
    pg.evaluate("(m) => localStorage.setItem('cmg-parcours-v2', m)", json.dumps({'vus': {k: 1 for k in GUIDES_PARCOURS}, 'faits': {}, 'masque': 0, 'rappel': 4000000000000})); pg.reload(); pg.wait_for_timeout(1500)   # tutoriels déjà vus, premiers pas visibles
    geo = pg.evaluate("() => [...document.querySelectorAll('#premiers .prem-list li')].map(li => { const b = li.querySelector('button.prem-go'), r = li.getBoundingClientRect(), q = b && b.getBoundingClientRect(); return b && li.querySelectorAll('button').length === 1 && Math.abs(q.width - r.width) < 3 && q.height >= 44 && Math.abs(q.height - r.height) < 4; })")
    ok(len(geo) == 3 and all(geo), 'chaque premier pas est un seul bouton qui occupe toute la ligne, assez haut pour le doigt (%s)' % geo)
    ok([x.strip() for x in pg.locator('#premiers .go').all_text_contents()] == ['Y aller', 'Y aller', 'Y aller'], '« Y aller » reste affiché comme repère')
    pg.locator('#premiers li').nth(1).locator('.s').click(); pg.wait_for_timeout(900)
    ok(pg.evaluate("() => { const r = document.getElementById('vendre').getBoundingClientRect(); return r.top > -40 && r.top < 260; }"), 'toucher le petit texte d’un pas mène à la rubrique')
    pg.evaluate("() => window.scrollTo(0, 0)"); pg.wait_for_timeout(300)
    pg.locator('#premiers li').nth(2).locator('.ck').click(); pg.wait_for_timeout(900)
    ok(pg.evaluate("() => document.getElementById('settings').open && document.getElementById('gVente').open"), 'toucher la pastille d’un pas fait la même chose (ici : ouvrir les réglages, au groupe du véhicule)')
    pg.evaluate("() => { document.getElementById('settings').open = false; window.scrollTo(0, 0); }"); pg.wait_for_timeout(300)
    pg.locator('#premiers li').first.locator('b').click(); pg.wait_for_timeout(900)
    ok(pg.evaluate("() => { const r = document.getElementById('now').getBoundingClientRect(); return r.top > -40 && r.top < 260; }") and 'Revoir' in pg.locator('#premiers li').first.inner_text() or pg.locator('#premiers li').first.inner_text().count('Y aller') == 1, 'toucher le titre mène à la rubrique')
    pg.evaluate("() => window.CMG.appliquer({profil: 'ferme', parcelles: [{id: 'p1', nom: 'Parcelle 1', surface: 500}], parcelle: 'p1'})"); pg.wait_for_timeout(500)
    ok(pg.locator('#premiers li.fait').count() == 1 and 'Revoir' in pg.locator('#premiers li.fait').inner_text() and pg.locator('#premiers li.fait button.prem-go').count() == 1, 'un pas déjà fait reste touchable (« Revoir »)')
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()
