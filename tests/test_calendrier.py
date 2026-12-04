"""Calendrier : ordre et titres des sections, calendrier de plantation d'un légume sur téléphone
(la zone de récolte reste visible), calendrier annuel des plantations (cadre jaune des semaines idéales)."""
ORDRE = ['accPlan', 'accAnnee', 'accFerme', 'accClimat']   # « En savoir plus » (le détail des cultures est dans « Fiche d’un fruit ou d’un légume »t légumes »)
GEO = """() => { const y = document.getElementById('ycal'), s = y.parentElement, h = y.querySelector('.yh'); if (!h) return null;
  const hr = h.getBoundingClientRect(), sr = s.getBoundingClientRect();
  return {dedans: hr.left >= sr.left - .5 && hr.right <= sr.right + .5 && hr.width > 2, sw: s.scrollWidth, cw: s.clientWidth, w: hr.width}; }"""


def tester(t):
    ok, b = t.ok, t.b

    # ---- téléphones de 3 largeurs : tout l'année tient à l'écran, la récolte est toujours visible
    for (w, h) in ((390, 844), (360, 780), (320, 640)):
        ctx, pg, errs = t.nouveau(cloud=False, scheme='dark', w=w, h=h); t.ouvrir(pg, 'accAnnee')
        ids = pg.evaluate("() => [...document.querySelectorAll('#plus > details.acc')].map(d => d.id)")
        if w == 390:
            ok(ids == ORDRE, 'En savoir plus : mon plan de l’année, calendrier annuel, ferme, climat ; la méthode est dans « À propos » en bas de page (%s)' % ids)
            sections = pg.evaluate("() => [...document.querySelectorAll('#now, #fiches, #vendre, #plus')].map(e => e.id)")
            ok(sections == ['now', 'fiches', 'vendre', 'plus'], 'ordre de la page : quoi planter, détails de mes fruits et légumes, où vendre, en savoir plus (%s)' % sections)
            liens = pg.evaluate("() => [...document.querySelectorAll('nav.quick a')].map(a => a.getAttribute('href') + ' ' + a.textContent)")
            ok(liens == ['#now Quoi planter', '#fiches Fruits et légumes', '#vendre Où vendre', '#plus En savoir plus'], 'barre de rubriques : « Fruits et légumes » avant « Où vendre » (%s)' % liens)
        ok(pg.locator('#fiches h2').inner_text() == 'Fiche d’un fruit ou d’un légume', '%d px : section « Fiche d’un fruit ou d’un légumes »' % w)
        ok('Calendrier annuel des plantations' in pg.locator('#accAnnee > summary').inner_text(), '%d px : section « Calendrier annuel des plantations »' % w)
        anciens = [i for i in ('accDetail', 'accVerger', 'accHyp', 'fichesListe', 'ficheStock') if pg.locator('#' + i).count()]
        ok(not anciens and pg.locator('#dCrop').count() == 1 and 'Chiffres de chaque légume' not in pg.content() and 'Un légume ou un fruit en détail' not in pg.content(), '%d px : un seul menu « Légume ou fruit », plus d’ancienne section en double %s' % (w, anciens))
        cultures = t.cultures(pg)
        mauvais = []; nb = 0
        for c in cultures:
            t.fiche(pg, c, 60)
            if nb == 0: ok('sélectionnez une semaine pour voir quand récolter' in pg.locator('#fiche').inner_text() and 'ce qu’elle donne' not in pg.content(), '%d px : texte d’aide « voir quand récolter »' % w)
            if pg.locator('#dAnn').is_hidden(): continue            # arbres fruitiers : autre fiche
            for sem in (0, 7, 15, 26, 40, 51):
                pg.locator('#ycal .yc').nth(sem).evaluate("e => e.click()"); nb += 1
                g = pg.evaluate(GEO)
                if g is None: continue                              # récolte dans plus d'un an : phrase à la place
                if not g['dedans'] or g['sw'] > g['cw'] + 1: mauvais.append((c, sem, g))
        ok(not mauvais, '%d px : zone verte de récolte visible et pas de défilement latéral (%d cas) %s' % (w, nb, mauvais[:1]))
        ok(errs == [], '%d px : aucune erreur dans la page %s' % (w, errs[:1])); ctx.close()

    # ---- tactile : toucher une semaine, glisser le doigt
    ctx, pg, errs = t.nouveau(cloud=False, scheme='dark', touch=True); t.ouvrir(pg, 'accAnnee')
    t.fiche(pg, 'gombo', 200)
    pg.locator('#ycal').scroll_into_view_if_needed(); pg.evaluate("() => window.scrollBy(0, -300)"); pg.wait_for_timeout(200)
    cs = pg.evaluate("() => [...document.querySelectorAll('#ycal .yc')].map(e => { const r = e.getBoundingClientRect(); return [r.left, r.right, r.top, r.bottom]; })")
    y = (cs[0][2] + cs[0][3]) / 2
    sel = lambda: pg.evaluate("() => +document.querySelector('#ycal .yc.sel').dataset.week")
    pg.touchscreen.tap((cs[20][0] + cs[20][1]) / 2, y); pg.wait_for_timeout(300)
    ok(abs(sel() - 20) <= 1, 'toucher une semaine la sélectionne (semaine %d, visée 20)' % sel())
    cdp = ctx.new_cdp_session(pg)
    def doigt(type_, x): cdp.send('Input.dispatchTouchEvent', {'type': type_, 'touchPoints': [{'x': x, 'y': y}] if type_ != 'touchEnd' else []})
    doigt('touchStart', (cs[10][0] + cs[10][1]) / 2)
    for sem in range(11, 36): doigt('touchMove', (cs[sem][0] + cs[sem][1]) / 2); pg.wait_for_timeout(15)
    doigt('touchEnd', 0); pg.wait_for_timeout(300)
    ok(abs(sel() - 35) <= 1, 'glisser le doigt change la semaine (semaine %d, visée 35)' % sel())
    g = pg.evaluate(GEO); ok(g and g['dedans'], 'la récolte reste visible après le glissement')
    ok(pg.evaluate("() => document.documentElement.scrollWidth <= innerWidth + 1"), 'la page ne défile pas sur le côté'); ctx.close()

    # ---- ordinateur, clair et sombre : pastille « récolte », cadre jaune, légende
    for scheme in ('light', 'dark'):
        ctx, pg, errs = t.nouveau(cloud=False, scheme=scheme, w=1280, h=900); t.ouvrir(pg, 'accAnnee')
        t.fiche(pg, 'gombo', 150); pg.locator('#ycal .yc').nth(5).evaluate("e => e.click()"); pg.wait_for_timeout(200)
        ok(pg.locator('#ycal .yh > span').is_visible(), '%s, ordinateur : le mot « récolte » est dans la pastille verte' % scheme)
        cap, carte = pg.locator('#ycap').inner_text(), pg.locator('#chTxt').inner_text()
        ok(cap.startswith('Récolte ') and cap.replace('Récolte ', '') in carte, 'ligne de récolte sous le calendrier = texte de la carte : « %s »' % cap)
        info = pg.evaluate("""() => { const cs = [...document.querySelectorAll('#heat .c.win')];
          return {n: cs.length, ombre: getComputedStyle(cs[0]).boxShadow, avant: getComputedStyle(cs[0], '::before').content,
                  nbest: document.querySelectorAll('#heat .c.best').length, nrang: document.querySelectorAll('#heat .rlabel').length,
                  toutesCadrees: [...document.querySelectorAll('#heat .c.best')].every(e => e.classList.contains('win')),
                  legende: document.getElementById('heatLegend').innerText}; }""")
        ok(info['n'] > 20 and 'inset' in info['ombre'] and info['avant'] in ('none', 'normal'), '%s : %d semaines idéales entourées d’un cadre jaune, plus de tiret' % (scheme, info['n']))
        ok(info['nbest'] == info['nrang'] and info['toutesCadrees'], '%s : un cercle jaune par légume, toujours dans un cadre (%d/%d)' % (scheme, info['nbest'], info['nrang']))
        ok('semaines idéales de chaque culture (cadre jaune)' in info['legende'] and 'meilleure semaine pour planter' in info['legende'], '%s : légende du cadre jaune et du cercle' % scheme)
        intro = pg.locator('#annee .block-head p').inner_text()
        ok('une case par semaine' in intro and len(intro) < 200, '%s : introduction courte du calendrier annuel (le cadre jaune et le rond jaune sont expliqués par la légende)' % scheme)
        pg.locator('#heat .c.win').nth(3).evaluate("e => e.click()"); pg.wait_for_timeout(500)
        ouv = pg.evaluate("() => document.getElementById('dCrop').value")
        ok(ouv == pg.evaluate("() => window.CMG.etat().crop") and ouv != 'gombo' and pg.locator('#dTitle').is_visible(), '%s : toucher une case du calendrier annuel affiche la fiche de cette culture dans le menu (%s)' % (scheme, ouv))
        ok(errs == [], '%s : aucune erreur %s' % (scheme, errs[:1])); ctx.close()

    # ---- les 4 territoires
    for terr in ('guyane', 'guadeloupe', 'martinique', 'reunion'):
        ctx, pg, errs = t.nouveau(cloud=False, scheme='light', q='' if terr == 'guyane' else '?t=%s&test=1' % terr); t.ouvrir(pg, 'accAnnee')
        cultures = t.cultures(pg); mauvais = []
        for c in cultures[::3]:
            t.fiche(pg, c, 50)
            if pg.locator('#dAnn').is_hidden(): continue
            pg.locator('#ycal .yc').nth(26).evaluate("e => e.click()"); g = pg.evaluate(GEO)
            if g is not None and (not g['dedans'] or g['sw'] > g['cw'] + 1): mauvais.append((c, g))
        ok(len(cultures) > 30 and not mauvais and errs == [], '%s : %d cultures, récolte visible sur téléphone, sans erreur %s %s' % (terr, len(cultures), mauvais[:1], errs[:1])); ctx.close()
