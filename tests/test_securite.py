"""Sécurité dans le navigateur : la politique (CSP) est réellement appliquée, et du texte piégé saisi par une personne
(nom de parcelle, d'arbre, de marché, message d'erreur dans l'adresse) ne s'exécute jamais et ne crée aucun élément."""

PIEGE = '"><img src=x onerror="window.__xss=1"><script>window.__xss=2</script>'
PIEGE_SVG = "'><svg onload=\"window.__xss=3\">"


def csp_appliquee(t):
    ok = t.ok
    ctx, pg, errs = t.nouveau(cloud=False)
    au_chargement = list(errs)              # ce que l'appli elle-même a produit, avant que le test glisse du code piégé
    pg.evaluate("""() => { window.__violations = []; document.addEventListener('securitypolicyviolation', e => window.__violations.push(e.violatedDirective)); }""")
    pg.evaluate("""() => { const s = document.createElement('script'); s.textContent = 'window.__csp = 1'; document.body.appendChild(s); }""")
    pg.wait_for_timeout(200)
    ok(pg.evaluate("() => window.__csp") is None, 'un script glissé dans la page est refusé par la politique de sécurité')
    ok('script-src-elem' in pg.evaluate("() => window.__violations") or 'script-src' in pg.evaluate("() => window.__violations"), 'le navigateur signale la violation (script-src)')
    pg.evaluate("""() => { const d = document.createElement('div'); d.innerHTML = '<img src="x" onerror="window.__csp2 = 1">'; document.body.appendChild(d); }""")
    pg.wait_for_timeout(300)
    ok(pg.evaluate("() => window.__csp2") is None, 'un gestionnaire onerror injecté ne s\'exécute pas')
    pg.evaluate("""() => { const f = document.createElement('iframe'); f.src = 'https://example.org/'; document.body.appendChild(f); }""")
    pg.wait_for_timeout(300)
    ok('frame-src' in pg.evaluate("() => window.__violations") or 'default-src' in pg.evaluate("() => window.__violations"), 'un cadre vers un autre site est refusé')
    ok(not au_chargement, 'l\'appli se charge sans erreur ni violation de la politique de sécurité (%s)' % au_chargement[:2])
    ctx.close()


def texte_piege(t):
    ok = t.ok
    etat = {'onboarded': True, 'profil': 'ferme',
            'parcelles': [{'id': 'p1', 'nom': PIEGE, 'surface': 500, 'basse': 20, 'genre': 'mixte'}, {'id': 'p2', 'nom': PIEGE_SVG, 'surface': 300, 'basse': 30}],
            'parcelle': 'p1', 'surface': 500, 'basse': 20,
            'plantations': [{'id': 'l1', 'parcelle': 'p1', 'culture': 'tomate', 'date': '2026-10-01', 'surface': 300, 'predRdt': 2.0, 'recolteDate': '2027-01-10',
                             'note': PIEGE, 'lieu': PIEGE, 'marche': PIEGE, 'ventes': [{'date': '2026-12-01', 'kg': 20, 'prix': 2.5, 'marche': PIEGE, 'lieu': PIEGE, 'note': PIEGE}]}],
            'arbres': [{'id': 'a1', 'espece': 'autre', 'nom': PIEGE, 'parcelle': 'p1', 'plante': 2019, 'etat': PIEGE, 'prod': [{'annee': 2025, 'kg': 30}], 'x': 3, 'y': 4},
                       {'id': 'a2', 'espece': 'autre', 'nom': PIEGE_SVG, 'parcelle': 'p2', 'plante': 2020, 'prod': [], 'x': 5, 'y': 6}]}
    ctx, pg, errs = t.nouveau(cloud=False, etat=etat, attente=2200)
    pg.evaluate("() => { document.querySelectorAll('details').forEach(d => d.open = true); }"); pg.wait_for_timeout(500)
    for onglet in ['parc', 'cult', 'arb', 'plan', 'bilan']:
        b = pg.locator('#fOnglets [data-v=%s]' % onglet)
        if b.count(): b.click(); pg.wait_for_timeout(350)
        pg.evaluate("() => { document.querySelectorAll('details').forEach(d => d.open = true); }"); pg.wait_for_timeout(200)
    pg.wait_for_timeout(500)
    ok(pg.evaluate("() => window.__xss") is None, 'rien ne s\'exécute (window.__xss non défini)')
    n = pg.evaluate("() => document.querySelectorAll('img[src=\"x\"], [onerror], [onload], body script:not([src])').length")
    ok(n == 0, 'aucun élément piégé n\'a été créé dans la page (%d)' % n)
    visible = pg.evaluate("() => document.body.innerText")
    ok('<img src=x' in visible, 'le texte piégé est affiché tel quel, comme du simple texte')
    # même chose, ouvert depuis le menu « parcelle » et les listes de la rubrique Cultures
    ok(not [e for e in errs if 'PAGEERR' in e], 'aucune erreur de page (%s)' % errs[:2])
    ctx.close()


def adresse_piegee(t):
    ok = t.ok
    mal = '%3Cimg%20src%3Dx%20onerror%3Dwindow.__xss%3D4%3E'
    ctx, pg, errs = t.nouveau(cloud=True, q='#error_description=' + mal, attente=2000)
    ok(pg.evaluate("() => window.__xss") is None, 'un message d\'erreur piégé dans l\'adresse ne s\'exécute pas')
    ok(pg.evaluate("() => document.querySelectorAll('img[src=\"x\"]').length") == 0, 'et ne crée aucun élément')
    msg = pg.locator('#cMsg').inner_text() if pg.locator('#cMsg').count() else ''
    ok('<img' in msg, 'il est affiché comme du texte : %s' % msg[:80])
    ctx.close()


def en_tetes_et_pages(t):
    ok = t.ok
    for page in ['cgv.html', 'confidentialite.html', 'mentions-legales.html']:
        ctx = t.contexte(routes=t.routes_locales())
        pg, errs = t.page(ctx)
        pg.goto(t.BASE.replace('index.html', page)); pg.wait_for_timeout(500)
        ok(not [e for e in errs if 'PAGEERR' in e or 'Refused' in e], '%s s\'ouvre sans violation de la politique (%s)' % (page, errs[:1]))
        if page == 'confidentialite.html':
            ok(pg.locator('#effacerLocal').count() == 1, 'le bouton « effacer les données de cet appareil » est là')
            pg.evaluate("() => localStorage.setItem('cmg-test', '1')")
            pg.locator('#effacerLocal').click(); pg.locator('#effacerLocal').click(); pg.wait_for_timeout(200)
            ok(pg.evaluate("() => localStorage.getItem('cmg-test')") is None and 'Fait' in pg.locator('#effacerMsg').inner_text(), 'le bouton fonctionne sans script en ligne (confirmation en deux temps)')
        ctx.close()


def tester(t):
    for f in (csp_appliquee, texte_piege, adresse_piegee, en_tetes_et_pages):
        print('  -- %s' % f.__name__, flush=True)
        f(t)
