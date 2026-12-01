"""Calendrier : ordre et titres des sections, calendrier de plantation d'un légume sur téléphone
(la zone de récolte reste visible), calendrier annuel des plantations (cadre jaune des semaines idéales)."""
ORDRE = ['accDetail', 'accAnnee', 'accVerger', 'accFerme', 'accClimat', 'accHyp', 'accData']
GEO = """() => { const y = document.getElementById('ycal'), s = y.parentElement, h = y.querySelector('.yh'); if (!h) return null;
  const hr = h.getBoundingClientRect(), sr = s.getBoundingClientRect();
  return {dedans: hr.left >= sr.left - .5 && hr.right <= sr.right + .5 && hr.width > 2, sw: s.scrollWidth, cw: s.clientWidth, w: hr.width}; }"""


def tester(t):
    ok, b = t.ok, t.b

    # ---- téléphones de 3 largeurs : tout l'année tient à l'écran, la récolte est toujours visible
    for (w, h) in ((390, 844), (360, 780), (320, 640)):
        ctx, pg, errs = t.nouveau(cloud=False, scheme='dark', w=w, h=h); t.ouvrir(pg, 'accDetail', 'accAnnee')
        ids = pg.evaluate("() => [...document.querySelectorAll('#plus > details.acc')].map(d => d.id)")
        if w == 390: ok(ids[:7] == ORDRE, 'ordre des sections : détail, calendrier annuel, verger, ferme… (%s)' % ids[:3])
        ok('Planter un légume ou un fruit en détail' in pg.locator('#accDetail > summary').inner_text(), '%d px : section « Planter un légume ou un fruit en détail »' % w)
        ok('Calendrier annuel des plantations' in pg.locator('#accAnnee > summary').inner_text(), '%d px : section « Calendrier annuel des plantations »' % w)
        ok('sélectionnez une semaine pour voir quand récolter' in pg.locator('#accDetail').inner_text() and 'ce qu’elle donne' not in pg.content(), '%d px : texte d’aide « voir quand récolter »' % w)
        cultures = pg.evaluate("() => [...document.querySelectorAll('#dCrop option')].map(o => o.value)")
        mauvais = []; nb = 0
        for c in cultures:
            pg.select_option('#dCrop', c); pg.wait_for_timeout(60)
            if pg.locator('#dAnn').is_hidden(): continue            # arbres fruitiers : autre fiche
            for sem in (0, 7, 15, 26, 40, 51):
                pg.locator('#ycal .yc').nth(sem).evaluate("e => e.click()"); nb += 1
                g = pg.evaluate(GEO)
                if g is None: continue                              # récolte dans plus d'un an : phrase à la place
                if not g['dedans'] or g['sw'] > g['cw'] + 1: mauvais.append((c, sem, g))
        ok(not mauvais, '%d px : zone verte de récolte visible et pas de défilement latéral (%d cas) %s' % (w, nb, mauvais[:1]))
        ok(errs == [], '%d px : aucune erreur dans la page %s' % (w, errs[:1])); ctx.close()

    # ---- tactile : toucher une semaine, glisser le doigt
    ctx, pg, errs = t.nouveau(cloud=False, scheme='dark', touch=True); t.ouvrir(pg, 'accDetail', 'accAnnee')
    pg.select_option('#dCrop', 'gombo'); pg.wait_for_timeout(200)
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
        ctx, pg, errs = t.nouveau(cloud=False, scheme=scheme, w=1280, h=900); t.ouvrir(pg, 'accDetail', 'accAnnee')
        pg.select_option('#dCrop', 'gombo'); pg.wait_for_timeout(150); pg.locator('#ycal .yc').nth(5).evaluate("e => e.click()"); pg.wait_for_timeout(200)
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
        ok('Cadre jaune' in pg.locator('#annee .block-head p').inner_text(), '%s : introduction du calendrier annuel à jour' % scheme)
        pg.locator('#heat .c.win').nth(3).evaluate("e => e.click()"); pg.wait_for_timeout(500)
        ok(pg.locator('#accDetail').evaluate("e => e.open"), '%s : toucher une case du calendrier annuel ouvre le détail, juste au-dessus' % scheme)
        ok(errs == [], '%s : aucune erreur %s' % (scheme, errs[:1])); ctx.close()

    # ---- les 4 territoires
    for terr in ('guyane', 'guadeloupe', 'martinique', 'reunion'):
        ctx, pg, errs = t.nouveau(cloud=False, scheme='light', q='' if terr == 'guyane' else '?t=%s&test=1' % terr); t.ouvrir(pg, 'accDetail', 'accAnnee')
        cultures = pg.evaluate("() => [...document.querySelectorAll('#dCrop option')].map(o => o.value)"); mauvais = []
        for c in cultures[::3]:
            pg.select_option('#dCrop', c); pg.wait_for_timeout(50)
            if pg.locator('#dAnn').is_hidden(): continue
            pg.locator('#ycal .yc').nth(26).evaluate("e => e.click()"); g = pg.evaluate(GEO)
            if g is not None and (not g['dedans'] or g['sw'] > g['cw'] + 1): mauvais.append((c, g))
        ok(len(cultures) > 30 and not mauvais and errs == [], '%s : %d cultures, récolte visible sur téléphone, sans erreur %s %s' % (terr, len(cultures), mauvais[:1], errs[:1])); ctx.close()
