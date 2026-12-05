"""Ma ferme : parcours complet, rubrique unique, intitulés, mode hors connexion, verrou Pro."""
import json
from commun import PARCOURS_VU
KEY = 'calendrier-maraicher-guyane-v3'
OLD = {'onboarded': True, 'parcelles': [{'id': 'p1', 'nom': 'Haut', 'surface': 800, 'basse': 20}, {'id': 'p2', 'nom': 'Bas', 'surface': 1200, 'basse': 60}],
       'parcelle': 'p1', 'surface': 800, 'basse': 20,
       'plantations': [{'id': 'l1', 'parcelle': 'p2', 'culture': 'tomate', 'date': '2026-10-01', 'surface': 300, 'predRdt': 2.0, 'recolteDate': '2027-01-10', 'ventes': []}],
       'arbres': []}


def login(pg):
    pg.locator('#compteBtn').click(); pg.fill('#cEmail', 'agri@example.com'); pg.fill('#cMdp', 'motdepasse1'); pg.locator('#cLogin').click(); pg.wait_for_timeout(600)


def parcours(t):
    """Compte, parcelles, plantation associée, vente, récolte, arbres en grille, plan, bilan, synchronisation, territoires séparés."""
    ok = t.ok
    ctx, pg, errs = t.nouveau(scheme='light')
    login(pg)
    # ---------- Carnet : plantation associée, détails, vente, récolte ----------
    pg.evaluate("() => { document.getElementById('accFerme').open = true; }"); pg.wait_for_timeout(400)
    ok(pg.locator('#fOnglets button').count() == 5 and pg.locator('#accCarnet').count() == 0, 'une seule rubrique avec 5 onglets, plus de carnet séparé')
    ok(pg.locator('#fOnglets button[aria-pressed=true]').get_attribute('data-v') == 'parc', 'sans parcelle : on ouvre sur Parcelles')
    pg.fill('#fpNom', 'Parcelle du bas'); pg.fill('#fpSurf', '1000'); pg.locator('#fParcAdd button[type=submit]').click(); pg.wait_for_timeout(500)
    ok(t.etat(pg)['parcelles'][0]['nom'] == 'Parcelle du bas' and t.etat(pg)['parcelle'] == t.etat(pg)['parcelles'][0]['id'], 'la première parcelle sert aux calculs')
    pg.locator('#fOnglets [data-v=cult]').click(); pg.wait_for_timeout(300)
    ass = pg.evaluate("() => [...document.querySelectorAll('#plAssoc option')].slice(0,40).map(o=>o.value).join(',')"); t.info('options association:', ass[:200])
    pg.select_option('#plCult', 'tomate'); pg.evaluate("() => { document.getElementById('plPlus').open = true; }")
    pg.select_option('#plAssoc', 'laitue'); pg.wait_for_timeout(150)
    t.info('info association:', pg.locator('#plAssocInfo').inner_text())
    pg.fill('#plPart', '30'); pg.fill('#plR', '100'); pg.fill('#plP', '45'); pg.select_option('#plOrient', 'ns'); pg.select_option('#plExpo', 'plein')
    pg.fill('#plSurf', '1000'); pg.locator('#plForm button[type=submit]').click(); pg.wait_for_timeout(700)
    st = t.etat(pg); pl = st['plantations']
    ok(len(pl) == 2 and pl[0].get('assoc') and pl[0]['assoc'] == pl[1]['assoc'], 'association : 2 lignes reliées (%s)' % [(x['culture'], x['surface']) for x in pl])
    ok(sorted(x['surface'] for x in pl) == [300, 700], 'surfaces 700 m² et 300 m²')
    ok(pl[0].get('ecart') == {'r':100,'p':45} and pl[0].get('orient') == 'ns' and pl[0].get('expo') == 'plein', 'écartement, orientation et soleil enregistrés')
    t.info('message:', pg.locator('#plMsg').inner_text()[:240])
    txt = pg.locator('#plList').inner_text(); ok('Associé à' in txt and 'plein soleil' in txt and '100 cm entre les rangs' in txt, 'la liste montre association, écartement et soleil')
    # vente avec date : sur la première plantation de la liste
    d = pg.locator('#plList > li').first; d.locator('summary', has_text='Noter une vente').click()
    d.locator('[data-in=vkg]').fill('50'); d.locator('[data-in=vprix]').fill('3.2'); d.locator('[data-in=vdate]').fill('2026-11-20'); d.locator('[data-act=vente]').click(); pg.wait_for_timeout(700)
    v = [x for x in t.etat(pg)['plantations'] if x.get('ventes')][0]['ventes'][0]
    ok(v['date'] == '2026-11-20' and v.get('predPrix', 0) > 0, 'vente avec date et prix annoncé par l’appli : %s' % v)
    t.info('comparaison:', pg.locator('#carnetPrix').inner_text()[:300])
    ok('annonçait' in pg.locator('#carnetPrix').inner_text(), 'comparaison des prix affichée')
    ok('Mes ventes (1)' in pg.locator('#plList').inner_text(), 'liste des ventes avec suppression')
    d = pg.locator('#plList > li').first; d.locator('summary', has_text='Noter la récolte').click()
    d.locator('[data-in=kg]').fill('420'); d.locator('[data-in=kfin]').fill('2026-12-01'); d.locator('[data-act=rec]').click(); pg.wait_for_timeout(600)
    ok('kg par m²' in pg.locator('#plList').inner_text(), 'rendement final en kg par m² : ' + [l for l in pg.locator('#plList').inner_text().split('\n') if 'kg par m' in l][0][:90])
    # ---------- Ma ferme ----------
    pg.locator('#fOnglets [data-v=parc]').click(); pg.wait_for_timeout(400)
    card = pg.locator('.f-card').first
    if not pg.evaluate("() => document.querySelector('.f-card').open"): card.locator('> summary').click()
    card.locator('[data-k=lat]').fill('4,9372'); card.locator('[data-k=lng]').fill('-52,3260'); card.locator('[data-f=centre-save]').click(); pg.wait_for_timeout(300)
    card = pg.locator('.f-card').first
    card.locator('[data-k=long]').fill('60'); card.locator('[data-k=larg]').fill('40'); card.locator('[data-k=cap]').fill('90'); card.locator('[data-f=rect-save]').click(); pg.wait_for_timeout(300)
    s = pg.locator('.f-card').first.inner_text(); ok('Surface mesurée' in s and '2 400' in s.replace(' ',' ').replace('\xa0',' '), 'rectangle 60 × 40 : ' + [l for l in s.split('\n') if 'mesurée' in l][0][:120])
    pg.locator('[data-f=surf-use]').click(); pg.wait_for_timeout(500)
    ok(t.etat(pg)['parcelles'][0]['surface'] == 2400, 'la surface mesurée peut être adoptée')
    pg.locator('#fOnglets [data-v=arb]').click(); pg.wait_for_timeout(300)
    espopts = pg.evaluate("() => [...document.querySelectorAll('#fEsp option')].map(o=>o.value+':'+o.textContent).slice(0,60)"); t.info('espèces:', espopts[:12])
    pg.select_option('#fEsp', 'manguier') if pg.evaluate("() => !!document.querySelector('#fEsp option[value=manguier]')") else pg.select_option('#fEsp', index=0)
    esp = pg.evaluate("() => document.getElementById('fEsp').value"); t.info('espèce choisie:', esp)
    pg.select_option('#fParcSel', index=1); pg.fill('#fAnnee', '2019'); pg.select_option('#fMode', 'rang')
    pg.locator('[data-f=add-gps]').click(); pg.wait_for_timeout(400)
    ok(pg.input_value('#fLat') != '' and pg.input_value('#fLng') != '', 'Ici, ma position remplit latitude et longitude : %s, %s' % (pg.input_value('#fLat'), pg.input_value('#fLng')))
    pg.fill('#fNbR', '5'); pg.fill('#fEcR', '8'); pg.fill('#fNbL', '3'); pg.fill('#fEcL', '8'); pg.fill('#fCap', '90'); pg.fill('#fH', '4'); pg.fill('#fT', '20'); pg.fill('#fRa', '5')
    ok('15 arbres' in pg.locator('#fGrInfo').inner_text(), 'aperçu : ' + pg.locator('#fGrInfo').inner_text())
    pg.locator('#fArbForm button[type=submit]').click(); pg.wait_for_timeout(400)
    A = t.etat(pg)['arbres']; ok(len(A) == 15, '15 arbres ajoutés en grille (%d)' % len(A))
    ok(len(set((a['lat'], a['lng']) for a in A)) == 15, 'positions toutes différentes')
    # écart sur le rang de 8 m vers l'est : 8 m ≈ 0,0000735° de longitude
    dl = abs(A[1]['lng'] - A[0]['lng']) * 111320 * 0.9963; ok(7.5 < dl < 8.5, 'écart de %.2f m entre deux arbres du rang' % dl)
    # fiche d'un arbre : récolte
    pg.locator('.f-grp summary').first.click(); pg.locator('.f-grp [data-f=edit]').first.click(); pg.wait_for_timeout(300)
    fe = pg.locator('.f-edit'); fe.locator('[data-k=pan]').fill('2025'); fe.locator('[data-k=pkg]').fill('45'); fe.locator('[data-f=prod-add]').click(); pg.wait_for_timeout(300)
    ok('45' in pg.locator('.f-edit').inner_text(), 'récolte de l’arbre notée')
    fe = pg.locator('.f-edit'); fe.locator('[data-k=h]').fill('4.6'); fe.locator('[data-k=groupe]').check(); fe.locator('[data-f=arb-save]').click(); pg.wait_for_timeout(300)
    A = t.etat(pg)['arbres']; ok(all(a.get('hauteur') == 4.6 for a in A) and len(A[0].get('hist', [])) >= 1, 'mesures appliquées à tout le groupe, historique gardé (hist=%d)' % len(A[0].get('hist', [])))
    ok('Enregistré pour 15' in pg.locator('.f-edit [data-m]').inner_text(), 'message conservé après enregistrement')
    # plan
    pg.locator('#fOnglets [data-v=plan]').click(); pg.wait_for_timeout(500)
    n = pg.evaluate("() => document.querySelectorAll('#fSvg .f-arbre').length"); poly = pg.evaluate("() => document.querySelectorAll('#fSvg polygon.f-parc').length")
    ok(n == 15 and poly == 1, 'plan : 15 arbres et 1 parcelle dessinés (%d, %d)' % (n, poly))
    pg.locator('#fSvg').scroll_into_view_if_needed(); bb = pg.locator('#fSvg .f-arbre').nth(7).bounding_box()
    pg.mouse.click(bb['x'] + bb['width']/2, bb['y'] + bb['height']/2); pg.wait_for_timeout(300)
    ok('Planté en 2019' in pg.locator('#fSel').inner_text(), 'toucher un arbre affiche sa fiche : ' + pg.locator('#fSel').inner_text()[:80].replace('\n',' '))
    pg.select_option('#fCoul', 'age'); pg.wait_for_timeout(200); ok(pg.locator('#fLeg .f-sw').count() == 6, 'légende âge : 6 entrées')
    pg.select_option('#fCoul', 'espece'); pg.wait_for_timeout(200); t.info('légende espèce:', pg.locator('#fLeg').inner_text().replace('\n', ' | '))
    pg.select_option('#fCoul', 'recolte'); pg.wait_for_timeout(200)
    # zoom
    k0 = pg.evaluate("() => window.FERME.ui.vue.k"); pg.locator('[data-f=zoom][data-v="1.4"]').click(); pg.wait_for_timeout(200); k1 = pg.evaluate("() => window.FERME.ui.vue.k")
    ok(abs(k1/k0 - 1.4) < .01, 'zoom + : échelle ×1,4'); pg.locator('[data-f=fit]').click()
    # rendement
    pg.locator('#fOnglets [data-v=rdt]').click(); pg.wait_for_timeout(500)
    t.info('barres:', pg.locator('.f-brow').count(), '| points:', pg.locator('#fChart .f-pt2').count(), '| lignes tableau:', pg.locator('#fRdt .f-tab tbody tr').count())
    ok(pg.locator('#fChart svg').count() == 1, 'graphique âge / récolte présent')
    ok(pg.locator('#fChart .f-pt2').count() == 1, 'un point : la récolte notée')
    t.info('texte rendement:', pg.locator('#fRdt').inner_text()[:420].replace('\n',' | '))
    # ---------- Synchronisation ----------
    pg.wait_for_timeout(2500)
    up = t.calls(pg, 'upsert'); ar = [c for c in up if c['table'] == 'arbres']
    ok(ar and len(ar[-1]['rows']) == 15 and ar[-1]['rows'][0]['data']['terr'] == 'guyane', 'les 15 arbres sont envoyés au compte avec leur territoire')
    pr = [c for c in up if c['table'] == 'profils'][-1]['rows'][0]; ok('guyane' in pr['reglages']['t'] and pr['reglages']['partage'] is True, 'réglages rangés par territoire, partage anonyme par défaut')
    pg.locator('#compteBtn').click(); pg.locator('#cPartage').uncheck(); pg.wait_for_timeout(2600)
    pr = [c for c in t.calls(pg, 'upsert') if c['table'] == 'profils'][-1]['rows'][0]; ok(pr['reglages']['partage'] is False, 'refuser le partage anonyme est enregistré')
    # ---------- Autre territoire : rien ne se mélange ----------
    pg.goto(t.BASE + '?t=guadeloupe&test=1'); pg.wait_for_timeout(2500)
    st = t.etat(pg); ok(len(st['arbres']) == 0 and len(st['parcelles']) == 0, 'Guadeloupe : on ne reprend ni les arbres ni les parcelles de la Guyane')
    pg.evaluate("() => { document.getElementById('accFerme').open = true; }"); pg.locator('#fOnglets [data-v=parc]').click(); pg.fill('#fpNom', 'Jardin GP'); pg.fill('#fpSurf', '500'); pg.locator('#fParcAdd button[type=submit]').click(); pg.wait_for_timeout(2800)
    T = pg.evaluate("() => window.__sb.tables"); terrs = sorted(set((r['data'].get('terr')) for r in T['parcelles']))
    ok(terrs == ['guadeloupe', 'guyane'], 'le compte garde les parcelles des deux territoires : %s' % terrs)
    ok(len([r for r in T['arbres']]) == 15, 'les 15 arbres de la Guyane n’ont pas été effacés')
    ok(sorted(T['profils'][0]['reglages']['t'].keys()) == ['guadeloupe', 'guyane'], 'réglages des deux territoires conservés')
    ok(errs == [], 'aucune erreur dans la page %s' % errs[:2]); ctx.close()


def rubrique(t):
    """Anciennes données, fiches de parcelle, bouton « Je plante », onglets sur petit écran."""
    ok = t.ok
    # ---- 1. données d'une version précédente, sans compte
    ctx = t.contexte(init=["localStorage.setItem('cmg-tour-v1','1');", PARCOURS_VU, "if(!localStorage.getItem('%s')) localStorage.setItem('%s', %s);" % (KEY, KEY, json.dumps(json.dumps(OLD)))], routes=t.routes_locales())
    pg, errs = t.page(ctx); pg.goto(t.BASE); pg.wait_for_timeout(1500)
    ok(len(t.etat(pg)['parcelles']) == 2 and len(t.etat(pg)['plantations']) == 1, 'données d’avant retrouvées : 2 parcelles, 1 plantation')
    pg.evaluate("() => { document.getElementById('accFerme').open = true; }"); pg.wait_for_timeout(500)
    ok(pg.locator('#fOnglets button[aria-pressed=true]').get_attribute('data-v') == 'cult', 'cultures déjà notées mais rien de placé : on ouvre sur Cultures')
    ok('Tomate sur « Bas »' in pg.locator('#plList').inner_text(), 'ancienne plantation visible dans Cultures')
    ok(pg.locator('#plForm').is_visible() and not pg.locator('#plNoParc').is_visible(), 'formulaire de plantation visible (il y a des parcelles)')
    # verger : renvoi vers l'onglet Arbres
    pg.select_option('#plCult', 'citron'); pg.wait_for_timeout(150); ok(pg.locator('#plArbreInfo').is_visible(), 'verger choisi : rappel « onglet Arbres »')
    pe = pg.locator('#plEcartInfo').text_content().replace('\xa0', ' ')
    ok('cet arbre : 6 m entre les rangs × 5 m sur le rang en verger' in pe and pg.locator('#plR').get_attribute('placeholder') == 'conseillé 600' and pg.locator('#plP').get_attribute('placeholder') == 'conseillé 500', 'plantation d’un citron : repère d’écart en mètres et cases pré-remplies en cm (%s)' % pe[:110])
    pg.select_option('#plCult', 'tomate'); pg.wait_for_timeout(100); ok(not pg.locator('#plArbreInfo').is_visible(), 'légume : rappel caché')
    pg.locator('#plArbreInfo [data-f=onglet]').evaluate("e => e.click()") if False else None
    # ---- 2. fiche de parcelle
    pg.locator('#fOnglets [data-v=parc]').click(); pg.wait_for_timeout(300)
    cards = pg.locator('.f-card'); ok(cards.count() == 2, 'les 2 parcelles dans une seule liste')
    ok('utilisée pour les calculs' in cards.nth(0).locator('> summary').inner_text(), 'la parcelle utilisée porte son badge')
    c1 = cards.nth(1); c1.locator('> summary').click()
    c1.locator('[data-k=nom]').fill('Bas-fond'); c1.locator('[data-k=surf]').fill('1500')
    c1.locator('[data-k=basse]').evaluate("e => { e.value = 80; e.dispatchEvent(new Event('input', {bubbles: true})); }")
    ok('80 %' in c1.inner_text(), 'curseur : la valeur affichée suit')
    ok('Dernière culture : Tomate' in c1.inner_text(), 'dernière culture rappelée')
    c1.locator('[data-f=parc-save]').click(); pg.wait_for_timeout(400)
    P = t.etat(pg)['parcelles'][1]; ok(P['nom'] == 'Bas-fond' and P['surface'] == 1500 and P['basse'] == 80, 'nom, surface et terre basse enregistrés : %s' % {k: P[k] for k in ('nom','surface','basse')})
    ok(t.etat(pg)['parcelle'] == 'p1', 'la parcelle utilisée n’a pas changé')
    c1 = pg.locator('.f-card').nth(1); c1.locator('[data-f=usep]').click(); pg.wait_for_timeout(400)
    ok(t.etat(pg)['parcelle'] == 'p2' and t.etat(pg)['surface'] == 1500 and t.etat(pg)['basse'] == 80, 'utiliser pour les calculs : surface et terre basse reprises')
    ok('utilisée pour les calculs' in pg.locator('.f-card').nth(1).locator('> summary').inner_text(), 'le badge a suivi')
    # arbre rattaché puis parcelle supprimée : l'arbre reste, la plantation part
    pg.evaluate("() => { const s = window.CMG.api.state; s.arbres.push({id:'a1', espece:'citron', parcelle:'p2', plante:2022, prod:[], lat:4.9, lng:-52.3}); window.CMG.api.update(); }"); pg.wait_for_timeout(300)
    c1 = pg.locator('.f-card').nth(1)
    if not pg.evaluate("() => document.querySelectorAll('.f-card')[1].open"): c1.locator('> summary').click()
    ok('1 arbre sont' in c1.inner_text() or 'Son arbre' in c1.inner_text() or '1 arbre' in c1.inner_text(), 'la suppression annonce que les arbres sont gardés')
    c1.locator('[data-f=delp]').click(); pg.wait_for_timeout(150); ok('Confirmer' in c1.locator('[data-f=delp]').inner_text(), 'suppression : confirmation demandée')
    c1.locator('[data-f=delp]').click(); pg.wait_for_timeout(500)
    S = t.etat(pg); ok(len(S['parcelles']) == 1 and len(S['plantations']) == 0 and S['parcelle'] == '' and S['arbres'][0]['parcelle'] == '', 'parcelle supprimée : plantations parties, arbre gardé sans parcelle, plus de parcelle utilisée')
    # ---- 3. « Je plante » depuis Quoi planter
    pg.evaluate("() => { window.scrollTo(0, 0); }")
    ok(pg.evaluate("() => !!document.getElementById('jePlante')"), 'bouton Je plante présent')
    pg.evaluate("() => { document.getElementById('accFerme').open = false; document.getElementById('jePlante').click(); }"); pg.wait_for_timeout(600)
    ok(pg.evaluate("() => document.getElementById('accFerme').open"), 'Je plante ouvre Ma ferme')
    ok(pg.locator('#fOnglets button[aria-pressed=true]').get_attribute('data-v') == 'cult', 'sur l’onglet Cultures')
    ok(pg.input_value('#plSurf') != '', 'surface préremplie : %s' % pg.input_value('#plSurf'))
    ok(errs == [], 'aucune erreur dans la page %s' % errs[:2]); ctx.close()
    # ---- 4. sans aucune parcelle : Je plante mène aux parcelles
    ctx, pg, errs = t.nouveau(cloud=False, attente=1500)
    pg.evaluate("() => document.getElementById('jePlante').click()"); pg.wait_for_timeout(600)
    ok(pg.locator('#fOnglets button[aria-pressed=true]').get_attribute('data-v') == 'parc', 'aucune parcelle : Je plante mène à Parcelles')
    pg.locator('#fOnglets [data-v=cult]').click(); pg.wait_for_timeout(200)
    ok(pg.locator('#plNoParc').is_visible() and pg.locator('#plForm').is_visible(), 'Cultures sans parcelle : invitation à en déclarer une, mais le formulaire reste utilisable')
    ok(pg.locator('#plParc').input_value() == '__autre' and pg.locator('#plLieu').is_visible(), 'sans parcelle : « Autre emplacement » est choisi, avec le champ du nom')
    pg.locator('#plLieu').fill('Jardin de ma mère'); pg.locator('#plCult').select_option('laitue'); pg.locator('#plSurf').fill('40'); pg.locator('#plForm button[type=submit]').click(); pg.wait_for_timeout(500)
    et = t.etat(pg)
    ok(len(et['parcelles']) == 1 and et['parcelles'][0]['nom'] == 'Jardin de ma mère' and et['parcelles'][0]['surface'] == 40 and len(et['plantations']) == 1 and et['plantations'][0]['parcelle'] == et['parcelles'][0]['id'], 'planter sur un autre emplacement le déclare comme parcelle (40 m²) et note la plantation %s' % [x['nom'] for x in et['parcelles']])
    ok('Jardin de ma mère' in pg.locator('#plMsg').inner_text() and 'plan plus tard' in pg.locator('#plMsg').inner_text(), 'le message explique que l’emplacement est ajouté aux parcelles')
    ok(pg.locator('#plParc option').count() == 2 and pg.locator('#plParc option').nth(1).get_attribute('value') == '__autre', 'la liste propose la nouvelle parcelle, puis « Autre emplacement »')
    pg.locator('#plParc').select_option('__autre'); pg.locator('#plLieu').fill('jardin de ma mère'); pg.locator('#plSurf').fill('10'); pg.locator('#plForm button[type=submit]').click(); pg.wait_for_timeout(400)
    ok(len(t.etat(pg)['parcelles']) == 1 and len(t.etat(pg)['plantations']) == 2, 'un nom déjà connu (majuscules ou non) reprend la même parcelle, sans doublon')
    pg.locator('#plParc').select_option('__autre'); pg.locator('#plLieu').fill(''); pg.locator('#plSurf').fill(''); pg.locator('#plForm button[type=submit]').click(); pg.wait_for_timeout(300)
    ok('surface' in pg.locator('#plMsg').inner_text().lower() and len(t.etat(pg)['plantations']) == 2, 'autre emplacement sans surface : on demande la surface')
    ok(pg.locator('#plNoParc').is_hidden(), 'une fois la parcelle créée, l’invitation à en déclarer une disparaît')
    pg.locator('#fOnglets [data-v=parc]').click(); pg.wait_for_timeout(200)
    ok(pg.locator('#fOnglets button[aria-pressed=true]').get_attribute('data-v') == 'parc', 'l’onglet Parcelles montre la parcelle créée en plantant')
    ok(errs == [], 'aucune erreur dans la page %s' % errs[:2]); ctx.close()
    # ---- 5. 5 onglets sur 390 px : tous visibles, sans débordement
    for scheme, w in (('light', 360), ('dark', 360), ('light', 320), ('light', 390)):
        ctx, pg, errs = t.nouveau(scheme=scheme, w=w, h=800)
        pg.evaluate("() => { document.getElementById('accFerme').open = true; }"); pg.wait_for_timeout(400)
        r = pg.evaluate("() => { const s = document.getElementById('fOnglets'), bs = [...s.querySelectorAll('button')]; return {sw: s.scrollWidth, cw: s.clientWidth, rows: new Set(bs.map(b => Math.round(b.getBoundingClientRect().top))).size}; }")
        ok(r['rows'] == 1 and r['sw'] <= r['cw'] + 1, 'onglets sur une ligne, sans défilement à %d px (%s) : %s' % (w, scheme, r))
    ctx.close()


def intitules(t):
    """Intitulés des champs, conseils d'écartement par espèce, effacement des données locales."""
    ok = t.ok
    ctx, pg, errs = t.nouveau()
    pg.evaluate("() => { document.getElementById('accFerme').open = true; }"); pg.wait_for_timeout(300)
    pg.locator('#fOnglets [data-v=arb]').click(); pg.wait_for_timeout(300)
    pg.select_option('#fEsp', 'citron'); pg.select_option('#fMode', 'rang'); pg.wait_for_timeout(200)
    t1 = pg.locator('label.f-lab:has(#fEcR) span').inner_text(); t2 = pg.locator('label.f-lab:has(#fEcL) span').inner_text()
    ok('conseillé 5' in t1 and 'conseillé 6' in t2, 'conseil d’écart suit l’espèce : %s | %s' % (t1, t2))
    ei = pg.locator('#fEcartInfo').text_content().replace('\xa0', ' ')
    ok('6 m entre les rangs × 5 m sur le rang en verger' in ei and '2,5 m entre arbres, étage bas' in ei and 'Chambre d’agriculture de la Guyane' in ei, 'repère d’écart du citron : verger et agroforesterie, avec la source (%s)' % ei[:150])
    pg.select_option('#fEsp', 'avocat'); pg.wait_for_timeout(150)
    ei = pg.locator('#fEcartInfo').text_content().replace('\xa0', ' ')
    ok('8 m entre les rangs × 8 m sur le rang en verger' in ei and '10 m entre arbres, étage moyen ou haut' in ei, 'repère d’écart de l’avocat (%s)' % ei[:150])
    pg.select_option('#fEsp', 'goyave'); pg.wait_for_timeout(150)
    ei = pg.locator('#fEcartInfo').text_content()
    ok('en verger' in ei and 'agroforesterie' not in ei, 'goyave : repère de verger seulement, rien d’inventé pour l’agroforesterie (%s)' % ei[:100])
    pg.select_option('#fEsp', 'autre'); pg.wait_for_timeout(150)
    ok(pg.locator('#fEcartInfo').text_content() == '', '« Autre arbre » : pas de repère')
    pg.select_option('#fEsp', 'ananas'); pg.wait_for_timeout(150)
    ok('conseillé 0,3' in pg.locator('label.f-lab:has(#fEcR) span').inner_text(), 'puis suit le changement vers l’ananas')
    n = pg.evaluate("() => document.querySelectorAll('#fArbForm input:not([hidden]):not([type=checkbox])').length"); w = pg.evaluate("() => document.querySelectorAll('#fArbForm label.f-lab input').length")
    ok(w >= 8, 'les champs numériques ont tous un intitulé visible (%d)' % w)
    # détails de plantation
    pg.evaluate("() => { document.getElementById('accFerme').open = true; window.CMG.api.state.parcelles.push({id:'t1', nom:'Test', surface:500, basse:30}); window.CMG.api.update(); window.FERME.ouvrir('cult'); document.getElementById('plPlus').open = true; }"); pg.wait_for_timeout(200)
    ok(pg.locator('#plPlus label.f-lab').count() == 3, 'plantation : 3 champs avec intitulé (part, entre rangs, sur le rang)')
    # page confidentialité : bouton d'effacement local à deux touches
    pg.evaluate("() => localStorage.setItem('calendrier-maraicher-guyane-v3', '{\"x\":1}')")
    pg.goto(t.BASE.replace('index.html','confidentialite.html')); pg.wait_for_timeout(300)
    pg.locator('#effacerLocal').click(); ok('Confirmer' in pg.locator('#effacerLocal').inner_text(), 'effacement local : demande de confirmation')
    pg.locator('#effacerLocal').click(); pg.wait_for_timeout(100)
    ok('effacées' in pg.locator('#effacerMsg').inner_text(), 'message : ' + pg.locator('#effacerMsg').inner_text())
    ok(pg.evaluate("() => Object.keys(localStorage).filter(k => k.indexOf('calendrier-maraicher-') === 0).length") == 0, 'les clés SmartGarden ont disparu du téléphone')
    ok(errs == [], 'aucune erreur dans la page %s' % errs[:2]); ctx.close()


def hors_connexion(t):
    """Sans Supabase : pas de bouton Se connecter, Ma ferme reste utilisable (stockage local)."""
    ok = t.ok
    # configuration d'origine : aucun placeholder remplacé
    ctx, pg, errs = t.nouveau(cloud=False, attente=1500)
    ok(not pg.locator('#compteBtn').is_visible(), 'config d’origine : bouton Se connecter caché (pas de Supabase)')
    ok(pg.locator('#accFerme').count() == 1 and pg.locator('#ferme').count() == 1, 'Ma ferme présent')
    pg.evaluate("() => { document.getElementById('accFerme').open = true; }"); pg.wait_for_timeout(400)
    ok(pg.locator('#fOnglets').is_visible(), 'Ma ferme utilisable hors connexion (stockage local)')
    ok(errs == [], 'aucune erreur dans la page %s' % errs[:2]); ctx.close()


def type_parcelle(t):
    """Une parcelle porte des légumes, des arbres fruitiers ou les deux (« Mes arbres » est réuni avec « Ma ferme »)."""
    ok = t.ok
    ctx, pg, errs = t.nouveau(cloud=False, w=390, h=844, etat={'onboarded': True, 'profil': 'ferme', 'parcelles': [{'id': 'v0', 'nom': 'Ancienne', 'surface': 300, 'basse': 20}], 'plantations': []})
    pg.evaluate("() => { document.getElementById('accFerme').open = true; }"); pg.wait_for_timeout(400)
    pg.locator('#fOnglets [data-v=parc]').click(); pg.wait_for_timeout(300)
    card = pg.locator('.f-card').first
    ok('Légumes et arbres' in card.locator('> summary').inner_text(), 'une ancienne parcelle sans type compte pour « légumes et arbres »')
    noms = [x.strip() for x in pg.locator('#fpType button').all_text_contents()]
    ok(noms == ['Légumes', 'Arbres fruitiers', 'Légumes et arbres'] and pg.locator('#fpType button[aria-pressed=true]').get_attribute('data-v') == 'legumes', 'la création propose trois choix, « Légumes » coché au départ (%s)' % noms)
    pg.locator('#fpType button[data-v=fruitiers]').click(); pg.wait_for_timeout(150)
    ok(pg.locator('#fpType button[aria-pressed=true]').get_attribute('data-v') == 'fruitiers', 'on peut choisir « Arbres fruitiers »')
    pg.fill('#fpNom', 'Verger du haut'); pg.fill('#fpSurf', '800'); pg.locator('#fParcAdd button[type=submit]').click(); pg.wait_for_timeout(500)
    P = t.etat(pg)['parcelles']
    ok(len(P) == 2 and P[1]['type'] == 'fruitiers' and P[1]['nom'] == 'Verger du haut', 'la parcelle créée garde son type (%s)' % [x.get('type') for x in P])
    ok(pg.locator('.f-card').nth(1).locator('> summary .gen').inner_text() == 'Arbres fruitiers', 'le résumé de la parcelle dit ce qu’elle porte')
    c2 = pg.locator('.f-card').nth(1)
    if not pg.evaluate("() => document.querySelectorAll('.f-card')[1].open"): c2.locator('> summary').click()
    c2.locator('[data-f=ptype-set][data-v=legumes]').click(); pg.wait_for_timeout(400)
    ok(t.etat(pg)['parcelles'][1]['type'] == 'legumes' and pg.locator('.f-card').nth(1).locator('> summary .gen').inner_text() == 'Légumes', 'on peut changer le type d’une parcelle ensuite')
    ok(errs == [], 'aucune erreur dans la page %s' % errs[:2]); ctx.close()


def verrou_pro(t):
    """Facturation active et pas d'abonnement : Ma ferme est verrouillée."""
    ok = t.ok
    ctx, pg, errs = t.nouveau(pro=True)
    ok(pg.evaluate("() => document.getElementById('accFerme').classList.contains('pro-lock')"), 'version gratuite avec facturation : Ma ferme verrouillée')
    pg.evaluate("() => document.getElementById('jePlante').click()"); pg.wait_for_timeout(600)
    r = pg.evaluate("() => ({open: document.getElementById('accFerme').open, tabs: document.getElementById('fOnglets').getBoundingClientRect().height, gate: !!document.querySelector('#accFerme .pro-gate'), gateVis: (() => { const g = document.querySelector('#accFerme .pro-gate'); return !!g && g.getBoundingClientRect().height > 0; })()})")
    t.info('', r)
    ok(r['tabs'] == 0 or not r['open'] or r['gateVis'], 'les onglets ne sont pas utilisables sans Pro (invitation à passer Pro visible : %s)' % r['gateVis'])
    pg.locator('#accFerme').scroll_into_view_if_needed()
    ok(errs == [], 'aucune erreur dans la page %s' % errs[:2]); ctx.close()


def tester(t):
    for f in (parcours, rubrique, intitules, hors_connexion, type_parcelle, verrou_pro):
        print('  -- ' + f.__doc__.split('.')[0], flush=True)
        f(t)
