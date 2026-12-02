"""Pied de page : un lien « À propos » (Méthode, Sources, Mise à jour) à côté de Confidentialité et Supprimer mon compte ; Mon plan de l'année dans « En savoir plus » ; cartes d'identité en flux."""

LIENS = "() => [...document.querySelectorAll('footer.foot .ft-links a')].filter(a => !a.hidden).map(a => a.textContent.trim())"
OUVERT = "() => document.getElementById('infoDlg').open"
DEDANS = "(id) => { const c = document.querySelector('#infoDlg .info-body').getBoundingClientRect(), r = document.getElementById(id).getBoundingClientRect(); return {haut: Math.round(r.top - c.top), bas: Math.round(r.top - c.bottom)}; }"


def pied(t):
    """Lien « À propos » du pied de page, fenêtre, sections, fermeture ; en clair et sombre, sur téléphone et ordinateur."""
    ok = t.ok
    for (w, h, scheme) in ((390, 844, 'dark'), (1280, 900, 'light')):
        ctx, pg, errs = t.nouveau(cloud=False, scheme=scheme, w=w, h=h)
        ok(pg.evaluate(LIENS) == ['À propos', 'Confidentialité', 'Supprimer mon compte'], '%d px : le pied de page a À propos, Confidentialité, Supprimer mon compte (%s)' % (w, pg.evaluate(LIENS)))
        ok(pg.locator('#accData').count() == 0 and pg.locator('#plus details.acc').count() == 4, '%d px : « Méthode, sources et mises à jour » n’est plus dans « En savoir plus »' % w)
        ok(not pg.evaluate(OUVERT) and pg.locator('#infoDlg').is_hidden(), '%d px : la fenêtre est fermée au départ' % w)
        pg.locator('#ftApropos').scroll_into_view_if_needed(); pg.locator('#ftApropos').click(); pg.wait_for_timeout(350)
        ok(pg.evaluate(OUVERT) and pg.locator('#infoDlg').is_visible() and pg.locator('#infoT').inner_text() == 'À propos', '%d px : « À propos » ouvre la fenêtre' % w)
        ok(pg.evaluate("() => document.querySelector('#infoDlg .info-body').scrollTop") == 0, '%d px : la fenêtre s’ouvre tout en haut' % w)
        ok(pg.evaluate("() => [...document.querySelectorAll('#infoDlg .info-nav a')].map(a => a.textContent)") == ['Méthode', 'Sources', 'Mise à jour'], '%d px : trois raccourcis en haut : Méthode, Sources, Mise à jour' % w)
        for sec, titre, attendu in (('infoMethode', 'Méthode', ('Étapes du calcul', 'Limites')), ('infoSources', 'Sources', ('Mercuriales', 'mercuriales')), ('infoMaj', 'Mise à jour', ('Mise à jour automatique', 'Carburant'))):
            pg.locator('#infoDlg .info-nav a[data-info=%s]' % sec).click(); pg.wait_for_timeout(300)
            d = pg.evaluate(DEDANS, sec)
            ok(-2 <= d['haut'] <= 30, '%d px : le raccourci « %s » amène à la section (à %d px du haut)' % (w, titre, d['haut']))
            txt = pg.locator('#' + sec).inner_text()
            ok(pg.locator('#' + sec + ' h3.info-h').inner_text() == titre and len(txt) > 150 and any(a in txt for a in attendu), '%d px : la section « %s » est remplie' % (w, titre))
            ok(pg.evaluate("() => document.documentElement.scrollWidth <= innerWidth + 1") and pg.evaluate("() => { const r = document.getElementById('infoDlg').getBoundingClientRect(); return r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 && r.bottom <= innerHeight + 1; }"), '%d px : la fenêtre tient dans l’écran, sans défilement latéral' % w)
        pg.locator('#infoClose').click(); pg.wait_for_timeout(200)
        ok(not pg.evaluate(OUVERT), '%d px : « Fermer » referme la fenêtre' % w)
        # Échap, retour du focus
        pg.locator('#ftApropos').click(); pg.wait_for_timeout(250); pg.keyboard.press('Escape'); pg.wait_for_timeout(250)
        ok(not pg.evaluate(OUVERT), '%d px : Échap referme la fenêtre' % w)
        ok(pg.evaluate("() => document.activeElement && document.activeElement.id") == 'ftApropos', '%d px : le focus revient sur le lien « À propos »' % w)
        # les trois sections existent, dans l'ordre Méthode, Sources, Mise à jour ; les données dynamiques sont remplies
        pg.locator('#ftApropos').click(); pg.wait_for_timeout(300)
        ordre = pg.evaluate("() => [...document.querySelectorAll('#infoDlg .info-body > section')].map(s => s.id)")
        ok(ordre == ['infoMethode', 'infoSources', 'infoMaj'], '%d px : ordre Méthode, Sources, Mise à jour (%s)' % (w, ordre))
        ok(len(pg.locator('#dataStatus').inner_text()) > 20 and pg.locator('#archive li').count() >= 1 and pg.locator('#fuelBox .fuelgrid').count() == 1, '%d px : état des données, archives et carburant sont affichés' % w)
        ok('undefined' not in pg.locator('#infoDlg').inner_text() and 'NaN' not in pg.locator('#infoDlg').inner_text(), '%d px : aucun « undefined » ni « NaN » dans la fenêtre' % w)
        pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
        # depuis « D'où viennent ces chiffres » de la fiche
        pg.evaluate("() => { document.getElementById('moreBox').open = true; document.getElementById('fSources').open = true; }")
        pg.locator('#fSources a[data-info]').click(); pg.wait_for_timeout(300)
        ok(pg.evaluate(OUVERT) and -2 <= pg.evaluate(DEDANS, 'infoMethode')['haut'] <= 30, '%d px : « Voir la méthode de calcul et toutes les sources » ouvre la fenêtre sur la méthode' % w)
        pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
        # Confidentialité et Supprimer mon compte fonctionnent toujours
        ok(pg.locator('#ftConf').get_attribute('href') == 'confidentialite.html' and pg.locator('#ftSuppr').get_attribute('href') == 'confidentialite.html#suppression', '%d px : Confidentialité et Supprimer mon compte pointent toujours vers leur page' % w)
        ok(errs == [], '%d px : aucune erreur %s' % (w, errs[:2])); ctx.close()


def territoires(t):
    """Dans chaque territoire, la fenêtre s'ouvre et n'affiche que ce qui vaut pour lui."""
    ok = t.ok
    for terr, q in (('guyane', ''), ('guadeloupe', '?t=guadeloupe&test=1'), ('martinique', '?t=martinique&test=1'), ('reunion', '?t=reunion&test=1')):
        ctx, pg, errs = t.nouveau(cloud=False, scheme='light', w=390, h=844, q=q)
        pg.locator('#ftApropos').scroll_into_view_if_needed(); pg.locator('#ftApropos').click(); pg.wait_for_timeout(300)
        pg.locator('#infoDlg .info-nav a[data-info=infoSources]').click(); pg.wait_for_timeout(300)
        vis = pg.evaluate("() => [...document.querySelectorAll('#infoSources li')].filter(li => li.offsetParent !== null).map(li => li.textContent.trim())")
        ok(pg.evaluate(OUVERT) and len(vis) >= 3 and all(v for v in vis), '%s : %d sources visibles %s' % (terr, len(vis), errs[:1]))
        if terr != 'guyane': ok(all('Cayenne-Rochambeau' not in v for v in vis), '%s : pas de source propre à la Guyane' % terr)
        ok(errs == [], '%s : aucune erreur %s' % (terr, errs[:2])); ctx.close()


def plan(t):
    """Mon plan de l'année est le premier volet de « En savoir plus » ; il s'ouvre, se remplit et ne déborde pas."""
    ok = t.ok
    for (w, h, scheme) in ((390, 844, 'dark'), (1280, 900, 'light')):
        ctx, pg, errs = t.nouveau(cloud=False, scheme=scheme, w=w, h=h)
        ids = pg.evaluate("() => [...document.querySelectorAll('#plus > details.acc')].map(d => d.id)")
        ok(ids[0] == 'accPlan' and pg.locator('#planAn').count() == 1 and pg.evaluate("() => !!document.getElementById('planAn').closest('#plus')") and 'Mon plan de l’année' in pg.locator('#accPlan > summary').inner_text(), '%d px : « Mon plan de l’année » est le premier volet de « En savoir plus » (%s)' % (w, ids))
        ok(pg.locator('#planAn').is_hidden(), '%d px : il est fermé au départ' % w)
        pg.locator('#accPlan > summary').scroll_into_view_if_needed(); pg.locator('#accPlan > summary').click(); pg.wait_for_timeout(500)
        ok(pg.locator('#planAn').is_visible() and pg.locator('#paGantt').is_visible() and pg.locator('#paGantt > *').count() > 0 and len(pg.locator('#paSum').inner_text()) > 10, '%d px : ouvert, le plan affiche sa synthèse et son diagramme' % w)
        ok(pg.evaluate("() => document.documentElement.scrollWidth <= innerWidth + 1"), '%d px : pas de défilement latéral' % w)
        ok(pg.locator('nav.quick a').count() == 4 and pg.locator('nav.quick a[href="#planAn"]').count() == 0, '%d px : la barre de rubriques n’a plus « Mon plan »' % w)
        ok(errs == [], '%d px : aucune erreur %s' % (w, errs[:2])); ctx.close()


def cartes(t):
    """Fiche d'identité : la première ligne (3 cartes côte à côte), le reste se déplie et ses cartes se suivent."""
    ok = t.ok
    for (w, h) in ((1280, 900), (390, 844)):
        ctx, pg, errs = t.nouveau(cloud=False, scheme='dark', w=w, h=h)
        t.fiche(pg, 'bredes', 200)
        r1 = pg.evaluate("() => [...document.querySelectorAll('#dIdent > dl.refs > .rf')].map(e => { const b = e.getBoundingClientRect(); return [Math.round(b.top), Math.round(b.left), Math.round(b.width)]; })")
        if w == 1280: ok(len(r1) == 3 and len(set(x[0] for x in r1)) == 1, '%d px : la première ligne a 3 cartes côte à côte (%s)' % (w, r1))
        else: ok(len(r1) == 3 and len(set(x[0] for x in r1)) <= 2, '%d px : la première ligne : 3 cartes, sur 1 ou 2 lignes (%s)' % (w, r1))
        pg.locator('#identMore > summary').click(); pg.wait_for_timeout(250)
        r = pg.evaluate("""() => [...document.querySelectorAll('#identMore .inner > dl.refs:first-child .rf')].map(e => { const b = e.getBoundingClientRect(); return [Math.round(b.top), Math.round(b.left), Math.round(b.width)]; })""")
        lignes = sorted(set(x[0] for x in r))
        ok(len(r) >= 4 and len(lignes) < len(r), '%d px : une fois ouvert, %d cartes sur %d lignes : elles se suivent au lieu de s’empiler' % (w, len(r), len(lignes)))
        ok(pg.evaluate("() => document.documentElement.scrollWidth <= innerWidth + 1") and pg.evaluate("() => [...document.querySelectorAll('#dIdent .rf')].every(e => e.getBoundingClientRect().right <= document.getElementById('dIdent').getBoundingClientRect().right + 1)"), '%d px : aucune carte ne dépasse' % w)
        ok(errs == [], '%d px : aucune erreur %s' % (w, errs[:2])); ctx.close()


def tester(t):
    for f in (pied, territoires, plan, cartes):
        print('  -- ' + (f.__doc__ or f.__name__).strip().split('\n')[0], flush=True)
        f(t)
