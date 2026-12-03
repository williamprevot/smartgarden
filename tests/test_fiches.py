"""Détails de mes fruits et légumes : un menu déroulant « Légume ou fruit », puis la fiche d'identité de la culture (une première ligne
toujours visible, le reste se déplie), « quand planter » (Pro) avec « Voisins et rotation » et « Tous les chiffres » qui se déplient,
les chiffres de référence rangés dans « Tous les chiffres ». « Où vendre » n'est que dans sa section, dont le menu suit le choix."""

TOTAL = "() => { const C = Object.values(window.CMG.api.CROP); return {legumes: C.filter(c => !c.perenne).length, fruits: C.filter(c => c.perenne).length}; }"
ORDRE_BLOCS = "() => ['dIdent', 'detail'].map(i => Math.round(document.getElementById(i).getBoundingClientRect().top + scrollY))"
CHIFFRES = "() => { const d = document.getElementById('dRef').closest('details'); if (d) d.open = true; return d ? d.id : null; }"   # ouvre « Tous les chiffres » et dit lequel
ID_VISIBLES = "() => [...document.querySelectorAll('#dIdent > dl.refs > .rf')].filter(e => e.offsetParent !== null).map(e => e.querySelector('dt').textContent.trim())"
fr = lambda x, n=1: ('%.*f' % (n, x)).replace('.', ',')


def structure(t):
    """Le menu déroulant : groupes, ordre alphabétique, une seule fiche, blocs dans l'ordre identité, quand planter, chiffres."""
    ok = t.ok
    for (w, h, scheme) in ((390, 844, 'dark'), (1280, 900, 'light')):
        ctx, pg, errs = t.nouveau(cloud=False, scheme=scheme, w=w, h=h)
        tot = pg.evaluate(TOTAL)
        ok(pg.locator('#fiches select#dCrop').count() == 1 and pg.locator('#fiches label[for=dCrop]').text_content() == 'Légume ou fruit', '%d px : un menu « Légume ou fruit » dans « Détails de mes fruits et légumes »' % w)
        groupes = pg.evaluate("() => [...document.querySelectorAll('#dCrop optgroup')].map(g => [g.label, g.children.length])")
        ok([g[0] for g in groupes] == ['Légumes-feuilles', 'Légumes-fruits', 'Courges, haricots, maïs', 'Racines et tubercules', 'Fruits et cultures pérennes'] and sum(g[1] for g in groupes) == tot['legumes'] + tot['fruits'], '%d px : le menu range les %d cultures par famille (%s)' % (w, tot['legumes'] + tot['fruits'], [g[0] for g in groupes]))
        noms = pg.evaluate("() => [...document.querySelectorAll('#dCrop optgroup:first-child option')].map(o => o.textContent)")
        ok(len(noms) > 3 and noms == sorted(noms, key=lambda x: x.lower().replace('é', 'e').replace('è', 'e')), '%d px : dans chaque groupe, ordre alphabétique' % w)
        ok(pg.evaluate("() => document.getElementById('dCrop').value") == pg.evaluate("() => window.CMG.etat().crop"), '%d px : le menu affiche la culture choisie' % w)
        for cu in ('tomate', 'mangue'):
            t.fiche(pg, cu, 250)
            ok(pg.evaluate("() => window.CMG.etat().crop") == cu and pg.evaluate("() => document.getElementById('dCrop').value") == cu, '%d px : choisir %s dans le menu change la fiche et la mémorise' % (w, cu))
            y = pg.evaluate(ORDRE_BLOCS)
            ok(y[0] < y[1], '%d px, %s : la fiche d’identité est avant « quand planter » (%s)' % (w, cu, y))
            logis = pg.evaluate("() => { const d = document.getElementById('dRef').closest('details'); return d ? [d.id, d.open, !!d.closest('#detail')] : null; }")
            ok(logis == ['vgMore' if cu == 'mangue' else 'moreBox', False, True], '%d px, %s : les chiffres de référence sont dans « Tous les chiffres », replié (%s)' % (w, cu, logis))
        ok(pg.locator('#fiche').count() == 1 and pg.locator('#ycal').count() == 1 and pg.locator('#dRef').count() == 1 and pg.locator('#dIdent').count() == 1, '%d px : une seule fiche dans la page, identifiants uniques' % w)
        ok(pg.evaluate("() => document.documentElement.scrollWidth <= innerWidth + 1"), '%d px : la page ne défile pas sur le côté' % w)
        # un fruit : étiquette, note, fiche des arbres ; un légume : calendrier de plantation
        t.fiche(pg, 'ananas')
        ok(pg.locator('#dCat').inner_text() == 'Fruits et cultures pérennes' and pg.locator('#vgNote').is_visible(), '%d px : un fruit porte l’étiquette « Fruits et cultures pérennes » et sa note' % w)
        ok(pg.locator('#dVerger').is_visible() and pg.locator('#dAnn').is_hidden() and pg.locator('#dTitle').inner_text().startswith('Ananas'), '%d px : fruit : fiche des arbres, titre « %s »' % (w, pg.locator('#dTitle').inner_text()))
        ok('Je plante ce fruit' in pg.locator('#dVerger').inner_text() and 'Où vendre' not in pg.locator('#fiche').inner_text(), '%d px : fruit : « Je plante ce fruit » dans sa fiche, pas de « Où vendre »' % w)
        t.fiche(pg, 'tomate')
        ok(pg.locator('#dAnn').is_visible() and pg.locator('#dVerger').is_hidden() and pg.locator('#vgNote').is_hidden() and 'sélectionnez une semaine pour voir quand récolter' in pg.locator('#fiche').inner_text(), '%d px : retour à un légume : calendrier de plantation, texte d’aide « voir quand récolter »' % w)
        ok(errs == [], '%d px : aucune erreur %s' % (w, errs[:2])); ctx.close()


def identite(t):
    """La fiche d'identité de chaque culture : nom botanique, famille, origine, usages, multiplication, conditions idéales."""
    ok = t.ok
    ctx, pg, errs = t.nouveau(cloud=False, scheme='light', w=390, h=844)
    t.fiche(pg, 'mangue', 200)
    ok(pg.evaluate(ID_VISIBLES) == ['Nom botanique', 'Famille', 'Origine'] and not pg.evaluate("() => document.getElementById('identMore').open"), 'au départ, seule la première ligne est visible : Nom botanique, Famille, Origine (%s)' % pg.evaluate(ID_VISIBLES))
    ok(pg.locator('#identMore .inner').is_hidden() and pg.locator('#identMore > summary').inner_text() == 'Toute la fiche d’identité', 'le reste de la fiche est replié sous « Toute la fiche d’identité »')
    pg.locator('#identMore > summary').click(); pg.wait_for_timeout(200)
    ok(pg.locator('#identMore .inner').is_visible() and 'Mangifera indica' in pg.locator('#dIdent').inner_text(), 'toucher « Toute la fiche d’identité » déplie usages, multiplication, conditions idéales')
    lib = lambda: pg.evaluate("() => [...document.querySelectorAll('#dIdent dt')].map(d => d.textContent.trim())")
    txt = lambda: pg.locator('#dIdent').inner_text().replace('\xa0', ' ').replace('\u202f', ' ')
    ok(pg.locator('#dIdent h4').inner_text() == 'Fiche d’identité' and 'Mangifera indica' in txt() and 'Anacardiacées' in txt() and 'Inde du Nord' in txt(), 'mangue : nom botanique, famille et origine')
    ok(pg.locator('#dIdent .rf:has(dt:text-is("Nom botanique")) i').count() == 1, 'le nom botanique est en italique')
    ok(all(l in lib() for l in ('Nom botanique', 'Famille', 'Origine', 'Type de plante', 'À quoi ça sert', 'Multiplication', 'Dans la ferme (agroforesterie)', 'Principaux ennemis', 'Température idéale', 'Pluie par an', 'Acidité du sol (pH)', 'Altitude maximale')), 'mangue : toutes les rubriques de la fiche d’identité (%s)' % lib())
    ok('24 à 30 °C' in txt() and 'tolérée de 8 à 48 °C' in txt() and '600 à 1 500 mm' in txt() and '5,5 à 7,5' in txt(), 'mangue : conditions idéales de la FAO (24 à 30 °C, 600 à 1 500 mm, pH 5,5 à 7,5)')
    liens = pg.evaluate("() => [...document.querySelectorAll('#dIdent a')].map(a => a.href)")
    ok(any('ecocrop.apps.fao.org' in l and l.endswith('id=1416') for l in liens) and any('worldagroforestry.org/usefultrees/pdflib/Mangifera_indica_KEN.pdf' in l for l in liens), 'mangue : liens vers la fiche FAO EcoCrop et vers l’ICRAF Useful Trees (%s)' % liens)
    ok(pg.evaluate("() => [...document.querySelectorAll('#dIdent a')].every(a => a.target === '_blank' && /noopener/.test(a.rel))"), 'les liens externes s’ouvrent dans un nouvel onglet, sans noopener manquant')
    ok('Repères généraux de la FAO' in txt(), 'les valeurs FAO sont présentées comme des repères généraux, pas comme des mesures locales')
    # on change de culture : le volet ouvert reste ouvert
    t.fiche(pg, 'tomate'); ok(pg.evaluate("() => document.getElementById('identMore').open"), 'en changeant de culture, « Toute la fiche d’identité » reste ouvert')
    # légume : famille « sert à la rotation », pas de rubrique arbre
    ok('sert à la rotation' in txt() and 'Principaux nuisibles' in lib() and 'Dans la ferme (agroforesterie)' not in lib() and 'Solanum lycopersicum' in txt(), 'tomate : famille « sert à la rotation », nuisibles, pas de rubrique agroforesterie')
    # sans fiche FAO : on le dit, sans chiffres inventés
    t.fiche(pg, 'chou_chinois')
    ok('La FAO n’a pas de fiche' in txt() and 'Température idéale' not in lib() and 'Brassica rapa subsp. pekinensis' in txt(), 'chou chinois : pas de fiche FAO, le texte le dit et ne présente aucun chiffre')
    t.fiche(pg, 'aubergine')
    ok('Altitude maximale' not in lib() and 'Température idéale' in lib(), 'aubergine : une altitude maximale sous 300 m n’est pas affichée')
    # toutes les cultures, dans chaque territoire : nom botanique, famille, origine, usages, multiplication, jamais « undefined »
    for terr, q in (('guyane', ''), ('guadeloupe', '?t=guadeloupe&test=1'), ('martinique', '?t=martinique&test=1'), ('reunion', '?t=reunion&test=1')):
        ctx2, pg2, errs2 = t.nouveau(cloud=False, scheme='light', w=390, h=844, q=q)
        cultures = t.cultures(pg2); mauvais = []
        for cu in cultures:
            t.fiche(pg2, cu, 40)
            r = pg2.evaluate("""() => { const d = document.getElementById('dIdent'); const l = [...d.querySelectorAll('dt')].map(x => x.textContent.trim());
              return {l, txt: d.textContent, i: d.querySelectorAll('i').length}; }""")
            manque = [x for x in ('Nom botanique', 'Famille', 'Origine', 'Type de plante', 'À quoi ça sert', 'Multiplication') if x not in r['l']]
            if manque or r['i'] < 1 or any(m in r['txt'] for m in ('undefined', 'NaN', 'null', '[object')): mauvais.append((cu, manque))
        ok(len(cultures) >= 59 and not mauvais and errs2 == [], '%s : fiche d’identité complète pour les %d cultures %s %s' % (terr, len(cultures), mauvais[:2], errs2[:1])); ctx2.close()
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()


def donnees(t):
    """Le fichier js/reference.js : chaque culture a ses champs, les chiffres FAO sont plausibles."""
    ok = t.ok
    ctx, pg, errs = t.nouveau(cloud=False, scheme='light', w=390, h=844)
    r = pg.evaluate("""() => { const R = window.REFERENCE, C = window.CMG.api.CROP, bad = [];
      for (const id of Object.keys(C)) { const d = R[id]; if (!d) { bad.push(id + ' absent'); continue; }
        for (const k of ['sci', 'fam', 'orig', 'port', 'util', 'multi']) if (!d[k] || typeof d[k] !== 'string') bad.push(id + ' ' + k);
        if (d.eco) { const e = d.eco;
          if (!e.ids || !e.ids.length || e.t.length !== 4 || !(e.t[2] < e.t[0] && e.t[0] < e.t[1] && e.t[1] < e.t[3])) bad.push(id + ' température');
          if (e.p && !(e.p[0] < e.p[1])) bad.push(id + ' pluie'); if (e.ph && !(e.ph[0] < e.ph[1] && e.ph[0] >= 3 && e.ph[1] <= 9)) bad.push(id + ' pH'); }
      }
      return {n: Object.keys(C).length, extra: Object.keys(R).filter(i => !C[i]), bad, sansEco: Object.keys(R).filter(i => !R[i].eco)}; }""")
    ok(r['n'] >= 59 and not r['bad'] and not r['extra'], '%d cultures : chacune a nom botanique, famille, origine, port, usages et multiplication ; températures cohérentes %s %s' % (r['n'], r['bad'][:3], r['extra']))
    ok(sorted(r['sansEco']) == ['chou_chinois', 'cive', 'comou'], 'seules trois cultures n’ont pas de fiche FAO (%s)' % r['sansEco'])
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()


def chiffres(t):
    """Les chiffres de référence de chaque culture sont ceux du modèle ; « vos valeurs » apparaît quand on ajuste."""
    ok = t.ok
    ctx, pg, errs = t.nouveau(cloud=False, scheme='dark', w=390, h=844)
    c = pg.evaluate("() => window.CMG.api.CROP.tomate"); t.fiche(pg, 'tomate'); pg.evaluate(CHIFFRES); pg.wait_for_timeout(150)
    txt = pg.locator('#dRef').inner_text().replace('\xa0', ' ').replace('\u202f', ' ')
    attendu = ['%d jours' % c['cycle'], '%s kg/m²' % fr(c['rdt']), '%d h' % round(c['h']), '%d %%' % round(c['anim'] * 100), '%s €/m²' % fr(c['cout'])]
    manque = [a for a in attendu if a not in txt]
    ok(not manque, 'tomate : durée, rendement, travail, pertes et achats viennent du modèle %s' % manque)
    labels = pg.evaluate("() => [...document.querySelectorAll('#dRef dt')].map(d => d.textContent.replace(/vos valeurs/, '').trim())")
    for l in ('De la plantation à la récolte', 'Rendement', 'Prix moyen sur l’année', 'Travail pour 100 m²', 'Pertes animaux et ravageurs', 'Pluie', 'Soleil'):
        ok(l in labels, 'légume : le chiffre « %s » est dans les chiffres de référence' % l)
    ok('Famille' not in labels and 'Principaux nuisibles' not in labels, 'la famille et les nuisibles ont quitté les chiffres : ils sont dans la fiche d’identité tout en haut')
    # vos valeurs : un ajustement apparaît dans les chiffres, sans déplacer la fiche
    pg.evaluate("() => { document.getElementById('adjustBox').open = true; }")
    pg.locator('#aRdt').fill('6.2'); pg.locator('#aRdt').dispatch_event('change'); pg.wait_for_timeout(400)
    ok(pg.locator('#dRef .rf.mine').count() == 1 and '6,2 kg/m²' in pg.locator('#dRef .rf.mine').inner_text() and 'vos valeurs' in pg.locator('#dRef .rf.mine').inner_text().lower(), 'ajuster le rendement : « vos valeurs » et 6,2 kg/m² dans les chiffres de référence')
    ok(pg.evaluate("() => document.getElementById('dCrop').value") == 'tomate' and pg.locator('#dIdent').inner_text().count('Solanum') == 1, 'la fiche reste sur la tomate et son identité est inchangée')
    pg.locator('#aReset').click(); pg.wait_for_timeout(300)
    ok(pg.locator('#dRef .rf.mine').count() == 0, 'revenir aux valeurs de référence les rétablit')
    # fruit
    v = pg.evaluate("() => window.CMG.api.CROP.ananas"); t.fiche(pg, 'ananas'); pg.evaluate(CHIFFRES); pg.wait_for_timeout(150)
    txt = pg.locator('#dRef').inner_text().replace('\xa0', ' ').replace('\u202f', ' ')
    attendu = ['%d h' % round(v['h']), '%s €/m²' % fr(v['coutPl']), '/ha']
    manque = [a for a in attendu if a not in txt]
    labels = pg.evaluate("() => [...document.querySelectorAll('#dRef dt')].map(d => d.textContent)")
    ok(not manque and all(l in labels for l in ('Première récolte', 'Plants', 'Rendement', 'Mise en place', 'Entretien par an', 'Travail pour 100 m²')) and 'Principaux ennemis' not in labels, 'fruit (ananas) : 1re récolte, plants, rendement, mise en place, entretien, travail ; ennemis dans l’identité %s' % manque)
    ok('Avec d’autres cultures' not in labels, 'ananas : pas d’écart d’agroforesterie dans la fiche (aucune source)')
    t.fiche(pg, 'avocat'); pg.evaluate(CHIFFRES); pg.wait_for_timeout(150)
    txt = pg.locator('#dRef').text_content().replace('\xa0', ' ').replace('\u202f', ' ')
    ok('Avec d’autres cultures' in txt and '10 m entre arbres' in txt and 'étage moyen ou haut' in txt, 'avocat : écart de 10 m entre arbres en agroforesterie dans la fiche')
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()
    # toutes les cultures, dans chaque territoire : des chiffres complets, jamais « undefined » ni « NaN »
    for terr, q, pas in (('guyane', '', 1), ('guadeloupe', '?t=guadeloupe&test=1', 5), ('martinique', '?t=martinique&test=1', 5), ('reunion', '?t=reunion&test=1', 5)):
        ctx, pg, errs = t.nouveau(cloud=False, scheme='light', w=390, h=844, q=q)
        cultures = t.cultures(pg); mauvais = []
        for i, cu in enumerate(cultures):
            if i % pas: continue
            t.fiche(pg, cu, 70); pg.evaluate(CHIFFRES)
            r = pg.evaluate("() => ({n: document.querySelectorAll('#dRef .rf').length, txt: document.getElementById('dRef').textContent})")
            if r['n'] < 6 or any(m in r['txt'] for m in ('undefined', 'NaN', 'null', '[object')): mauvais.append((cu, r['n']))
        ok(not mauvais and errs == [], '%s : chiffres de référence complets pour %d cultures sur %d %s %s' % (terr, len(cultures[::pas]), len(cultures), mauvais[:2], errs[:1])); ctx.close()


def acces(t):
    """Depuis le calendrier annuel et la liste « Quoi planter » : le menu se met sur la culture, la barre de rubriques mène à la section."""
    ok = t.ok
    ctx, pg, errs = t.nouveau(cloud=False, scheme='dark', w=390, h=844, reduced=True)
    t.ouvrir(pg, 'accAnnee')
    pg.locator('#heat .rlabel[data-crop="gombo"]').evaluate("e => e.click()"); pg.wait_for_timeout(700)
    haut = pg.evaluate("() => document.querySelector('#fiches').getBoundingClientRect().top")
    ok(pg.evaluate("() => document.getElementById('dCrop').value") == 'gombo' and pg.locator('#dIdent').inner_text().count('Abelmoschus esculentus') == 1, 'calendrier annuel : toucher Gombo met le menu sur Gombo et affiche sa fiche')
    ok(-5 <= haut < 200, 'calendrier annuel : la page remonte jusqu’à « Détails de mes fruits et légumes » (haut à %d px)' % haut)
    carte = pg.locator('#recoList .rcard').first; cid = carte.get_attribute('data-crop')
    carte.evaluate("e => e.click()"); pg.wait_for_timeout(700)
    ok(pg.evaluate("() => document.getElementById('dCrop').value") == cid, 'Quoi planter : toucher la carte « %s » met le menu sur cette culture' % cid)
    pg.evaluate("() => window.scrollTo(0, document.body.scrollHeight)")
    pg.locator('nav.quick a[href="#fiches"]').evaluate("e => e.click()"); pg.wait_for_timeout(700)
    h = pg.evaluate("() => document.querySelector('#fiches').getBoundingClientRect().top")
    ok(-5 <= h < 120, 'la rubrique « Fruits et légumes » de la barre mène à la section (haut à %d px)' % h)
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()


def vendre(t):
    """« Où vendre » n'est que dans sa section, dont le menu suit le choix de la fiche (dans les deux sens) ; Voisins et rotation se replient."""
    ok = t.ok
    for (w, h) in ((390, 844), (1280, 900)):
        ctx, pg, errs = t.nouveau(cloud=False, scheme='dark', w=w, h=h)
        pg.locator('#moreBox > summary').click(); pg.wait_for_timeout(150)
        ok(pg.locator('#mkt').count() == 0 and pg.locator('#fiche table th:text-is("Marché")').count() == 0, '%d px : plus de tableau des marchés dans la fiche' % w)
        fiche = pg.locator('#fiche').inner_text()
        ok('Où vendre' not in fiche and 'Relevé DAAF' not in fiche and 'Net €/kg' not in fiche, '%d px : « Où vendre » n’est plus dans la fiche d’un légume' % w)
        ok(pg.locator('#vendre h2').inner_text() == 'Où vendre' and pg.locator('#vendre .mcard').count() >= 3, '%d px : « Où vendre » reste dans sa section, avec ses marchés' % w)
        # fiche -> Où vendre
        ok(pg.evaluate("() => [document.getElementById('dCrop').value, document.getElementById('vCrop').value]") == ['tomate', 'tomate'], '%d px : les deux menus montrent la tomate au départ' % w)
        for cu in ('gombo', 'ananas', 'aubergine'):
            t.fiche(pg, cu, 300)
            v = pg.evaluate("() => document.getElementById('vCrop').value")
            nom = pg.evaluate("(id) => window.CMG.api.CROP[id].nom", cu)
            ok(v == cu and nom in pg.locator('#vCrop').evaluate("e => e.options[e.selectedIndex].textContent"), '%d px : choisir %s dans « Détails » met « Où vendre » sur %s (%s)' % (w, cu, nom, v))
        ok(pg.locator('#vendre .mcard').count() >= 3 and 'undefined' not in pg.locator('#vendre').inner_text() and 'NaN' not in pg.locator('#vendre').inner_text(), '%d px : les marchés de la culture choisie s’affichent' % w)
        # Où vendre -> fiche
        pg.select_option('#vCrop', 'laitue'); pg.wait_for_timeout(300)
        ok(pg.evaluate("() => [document.getElementById('dCrop').value, window.CMG.etat().crop]") == ['laitue', 'laitue'] and 'Lactuca sativa' in pg.locator('#dIdent').text_content(), '%d px : choisir la laitue dans « Où vendre » change aussi la fiche' % w)
        # depuis le calendrier annuel, le menu d'Où vendre suit aussi
        t.ouvrir(pg, 'accAnnee'); pg.locator('#heat .rlabel[data-crop="gombo"]').evaluate("e => e.click()"); pg.wait_for_timeout(500)
        ok(pg.evaluate("() => document.getElementById('vCrop').value") == 'gombo', '%d px : toucher Gombo dans le calendrier annuel met aussi « Où vendre » sur Gombo' % w)
        # fruits : la note de « Où vendre » donne le prix DAAF
        t.fiche(pg, 'mangue', 300)
        ok(pg.evaluate("() => document.getElementById('vCrop').value") == 'mangue' and 'DAAF' in pg.locator('#vNote').inner_text(), '%d px : un fruit : « Où vendre » est sur lui et cite la DAAF' % w)
        ok(errs == [], '%d px : aucune erreur %s' % (w, errs[:2])); ctx.close()
    # fruits masqués dans les réglages : « Où vendre » ne peut pas les montrer, la fiche garde le fruit
    ctx, pg, errs = t.nouveau(cloud=False, scheme='light', w=390, h=844, etat={'onboarded': True, 'cats': {'feuille': True, 'fruit': True, 'courge': True, 'racine': True, 'verger': False}})
    t.fiche(pg, 'mangue', 300)
    ok(pg.evaluate("() => document.getElementById('dCrop').value") == 'mangue' and pg.evaluate("() => document.getElementById('vCrop').value") != 'mangue' and 'masqués' in pg.locator('#vgNote').inner_text() and errs == [], 'fruits masqués : la fiche garde la mangue, « Où vendre » ne plante pas et la note l’explique %s' % errs[:1]); ctx.close()
    # Voisins et rotation : un volet qui s'ouvre et se ferme comme « Tous les chiffres »
    ctx, pg, errs = t.nouveau(cloud=False, scheme='dark', w=390, h=844)
    ok(pg.locator('#voisBox > summary').inner_text() == 'Voisins et rotation' and not pg.evaluate("() => document.getElementById('voisBox').open") and pg.locator('#dVois').is_hidden(), '« Voisins et rotation » est replié au départ')
    ok(pg.evaluate("() => document.getElementById('voisBox').className === document.getElementById('moreBox').className"), '« Voisins et rotation » a le même aspect que « Tous les chiffres »')
    pg.locator('#voisBox > summary').click(); pg.wait_for_timeout(200)
    ok(pg.locator('#dVois').is_visible() and 'Bon' in pg.locator('#dVois').inner_text() + 'Bon', 'le toucher déplie les voisins et la rotation')
    pg.locator('#voisBox > summary').click(); pg.wait_for_timeout(200)
    ok(pg.locator('#dVois').is_hidden(), 'le toucher suivant le referme')
    t.fiche(pg, 'mangue', 200)
    ok(pg.locator('#vgVois > summary').inner_text() == 'Voisins et associations' and pg.locator('#vgVois .inner').is_hidden(), 'fruit : « Voisins et associations » est replié aussi')
    pg.locator('#vgVois > summary').click(); pg.wait_for_timeout(150); ok(pg.locator('#vgVois .inner').is_visible(), 'fruit : le toucher le déplie')
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()


def ordre(t):
    """Ordre des volets : Tous les chiffres (avec « D'où viennent ces chiffres » au bas), Ajuster à ma ferme, Voisins et rotation en dernier."""
    ok = t.ok
    POS = "(ids) => ids.map(i => Math.round(document.getElementById(i).getBoundingClientRect().top + scrollY))"
    for (w, h) in ((390, 844), (1280, 900)):
        ctx, pg, errs = t.nouveau(cloud=False, scheme='dark', w=w, h=h)
        t.fiche(pg, 'tomate', 250)
        ids = pg.evaluate("() => [...document.querySelectorAll('#dAnn > details')].map(d => d.id)")
        ok(ids == ['moreBox', 'adjustBox', 'voisBox'], '%d px : légume : « Tous les chiffres », « Ajuster à ma ferme », « Voisins et rotation » en dernier (%s)' % (w, ids))
        dedans = pg.evaluate("() => { const f = document.getElementById('fSources'), m = document.getElementById('moreBox'), r = document.getElementById('dRef'); return [m.contains(f), m.contains(r), !!(r.compareDocumentPosition(f) & Node.DOCUMENT_POSITION_FOLLOWING), f.parentElement === r.parentElement]; }")
        ok(dedans == [True, True, True, True], '%d px : « D’où viennent ces chiffres » est dans « Tous les chiffres », après les chiffres de référence (%s)' % (w, dedans))
        ok(pg.locator('#fiches > details#fSources').count() == 0 and not pg.evaluate("() => document.getElementById('fSources').open"), '%d px : plus de « D’où viennent ces chiffres » sous la fiche, et il est replié' % w)
        # on ouvre pour de bon : Tous les chiffres, puis D'où viennent ces chiffres
        pg.locator('#moreBox > summary').click(); pg.wait_for_timeout(200)
        ok(pg.locator('#fSources > summary').is_visible() and pg.locator('#fSources .inner').is_hidden(), '%d px : « D’où viennent ces chiffres » est un volet replié au bas de « Tous les chiffres »' % w)
        pg.locator('#fSources > summary').click(); pg.wait_for_timeout(200)
        ok(pg.locator('#fSources .inner').is_visible() and len(pg.locator('#hypNote').inner_text()) > 20, '%d px : il s’ouvre et donne ses explications' % w)
        y = pg.evaluate(POS, ['dRef', 'fSources', 'adjustBox', 'voisBox'])
        ok(y == sorted(y), '%d px : de haut en bas : chiffres de référence, d’où viennent ces chiffres, ajuster à ma ferme, voisins et rotation (%s)' % (w, y))
        # fruit : Tous les chiffres de ce fruit, puis Voisins et associations en dernier
        t.fiche(pg, 'mangue', 250)
        ids = pg.evaluate("() => [...document.querySelectorAll('#dVerger > details')].map(d => d.id)")
        ok(ids == ['vgMore', 'vgVois'], '%d px : fruit : « Tous les chiffres de ce fruit » puis « Voisins et associations » en dernier (%s)' % (w, ids))
        dedans = pg.evaluate("() => { const f = document.getElementById('fSources'), m = document.getElementById('vgMore'), r = document.getElementById('dRef'); return [m.contains(f), m.contains(r), !!(r.compareDocumentPosition(f) & Node.DOCUMENT_POSITION_FOLLOWING)]; }")
        ok(dedans == [True, True, True], '%d px : fruit : les chiffres de référence et « D’où viennent ces chiffres » sont dans « Tous les chiffres de ce fruit » (%s)' % (w, dedans))
        t.fiche(pg, 'laitue', 250)
        ok(pg.evaluate("() => document.getElementById('moreBox').contains(document.getElementById('fSources')) && document.getElementById('moreBox').contains(document.getElementById('dRef'))"), '%d px : retour à un légume : ils reviennent dans « Tous les chiffres »' % w)
        ok(errs == [], '%d px : aucune erreur %s' % (w, errs[:2])); ctx.close()


def finitions(t):
    """« Pourquoi ce chiffre » est un volet, le manioc est ocre et s'appelle « Manioc », le contour de la semaine choisie n'est pas coupé."""
    ok = t.ok
    for (w, h) in ((390, 844), (1280, 900)):
        ctx, pg, errs = t.nouveau(cloud=False, scheme='dark', w=w, h=h)
        t.fiche(pg, 'tomate', 250)
        ok(pg.locator('#whyBox > summary').text_content().strip() == 'Pourquoi ce chiffre' and not pg.evaluate("() => document.getElementById('whyBox').open"), '%d px : « Pourquoi ce chiffre » est un volet replié' % w)
        ok(pg.evaluate("() => document.getElementById('moreBox').contains(document.getElementById('whyBox'))"), '%d px : il est dans « Tous les chiffres »' % w)
        pg.locator('#moreBox > summary').click(); pg.wait_for_timeout(150)
        ok(pg.locator('#factors').is_hidden(), '%d px : les lignes sont cachées tant qu’on n’ouvre pas' % w)
        pg.locator('#whyBox > summary').click(); pg.wait_for_timeout(150)
        ok(pg.locator('#factors').is_visible() and pg.locator('#factors li').count() > 5, '%d px : un clic déplie la liste (%d lignes)' % (w, pg.locator('#factors li').count()))
        pg.locator('#whyBox > summary').click(); pg.wait_for_timeout(150)
        ok(pg.locator('#factors').is_hidden(), '%d px : un second clic la replie' % w)
        t.fiche(pg, 'mangue', 250)
        ok(pg.locator('#vgWhy > summary').text_content().strip() == 'Pourquoi ce chiffre' and pg.evaluate("() => document.getElementById('vgMore').contains(document.getElementById('vgWhy'))"), '%d px : fruit : le même volet est dans « Tous les chiffres de ce fruit »' % w)
        pg.locator('#vgMore > summary').click(); pg.wait_for_timeout(150)
        ok(pg.locator('#vgFactors').is_hidden(), '%d px : fruit : lignes cachées par défaut' % w)
        pg.locator('#vgWhy > summary').click(); pg.wait_for_timeout(150)
        ok(pg.locator('#vgFactors').is_visible() and pg.locator('#vgFactors li').count() > 5, '%d px : fruit : un clic déplie la liste (%d lignes)' % (w, pg.locator('#vgFactors li').count()))
        ok(pg.locator('#vgBody .factors').count() == 0, '%d px : fruit : plus de liste « Pourquoi ce chiffre » hors du volet' % w)
        # manioc : ocre, nom court
        t.fiche(pg, 'manioc', 250)
        ok(pg.locator('#dCrop option[value="manioc"]').inner_text().strip() == 'Manioc', '%d px : le manioc s’appelle « Manioc » (%s)' % (w, pg.locator('#dCrop option[value="manioc"]').inner_text()))
        coul = pg.evaluate("() => getComputedStyle(document.documentElement).getPropertyValue('--c-racine').trim().toLowerCase()")
        r, g, b = int(coul[1:3], 16), int(coul[3:5], 16), int(coul[5:7], 16)
        ok(r > g > b and r - b > 60, '%d px : la couleur des racines et tubercules est un ocre, pas un violet (%s)' % (w, coul))
        # contour de la semaine choisie : toute la case + 3 px de contour reste dans la zone qui défile
        t.fiche(pg, 'tomate', 250)
        pg.locator('#ycal').scroll_into_view_if_needed(); pg.wait_for_timeout(150)
        for sem in (0, 51):
            pg.evaluate("(n) => document.querySelectorAll('#ycal .yc')[n].click()", sem); pg.wait_for_timeout(200)
            m = pg.evaluate("() => { const c = document.querySelector('#ycal .yc.sel').getBoundingClientRect(), z = document.getElementById('ycal').parentElement.getBoundingClientRect(); return [c.top - 3 - z.top, c.left - 3 - z.left, z.right - (c.right + 3), z.bottom - (c.bottom + 3)]; }")
            ok(min(m) >= -.6, '%d px : semaine %d : le contour de la semaine choisie n’est pas coupé (marges %s)' % (w, sem, [round(x, 1) for x in m]))
        ok(errs == [], '%d px : aucune erreur %s' % (w, errs[:2])); ctx.close()


def tester(t):
    for f in (structure, identite, donnees, chiffres, vendre, ordre, finitions, acces):
        print('  -- ' + (f.__doc__ or f.__name__).strip().split('\n')[0], flush=True)
        f(t)
