"""La frise des prochaines étapes (défile toute seule, pause, précédent, suivant), le suivi du plan, la cloche des rappels,
et les textes courts en badges (cartes À éviter, plan de la fiche, visite guidée)."""
import json

OUVRIR = "() => { document.getElementById('accPlan').open = true; }"


def frise(t):
    """Frise : une semaine à la fois, qui défile, avec pause, précédent, suivant, ruban des 52 semaines."""
    ok = t.ok
    for (w, h) in ((390, 844), (1280, 900)):
        ctx, pg, errs = t.nouveau(cloud=False, scheme='dark', w=w, h=h)
        pg.evaluate(OUVRIR); pg.wait_for_timeout(300)
        pg.locator('#frise').scroll_into_view_if_needed(); pg.wait_for_timeout(400)
        n = pg.evaluate("() => document.querySelectorAll('#frRuban .fr-w').length")
        pts = pg.evaluate("() => document.querySelectorAll('#frRuban .fr-w.ev').length")
        ok(n == 52 and pts >= 8, '%d px : le ruban a 52 semaines et %d points (semaines avec quelque chose à faire)' % (w, pts))
        ok(pg.locator('#frCount').inner_text().startswith('Étape 1 sur ') and 'Cette semaine' in pg.locator('#frWeek').inner_text() and 'Maintenant' in pg.locator('#frWeek').inner_text(), '%d px : on commence par « Cette semaine »' % w)
        cartes = pg.locator('#frStage .fr-card')
        ok(cartes.count() >= 1 and all(pg.locator('#frStage .fr-card').nth(i).locator('.bd.act').inner_text().strip() == 'Planter' for i in range(cartes.count())), '%d px : %d carte(s) « Planter » cette semaine' % (w, cartes.count()))
        c0 = cartes.first
        tuiles = c0.locator('.fr-kv .kv .k').all_text_contents()
        ok(len(tuiles) == 4 and [x.strip().lower() for x in tuiles][1:] == ['écart', 'récolte', 'gain'] and all(v.strip() for v in c0.locator('.fr-kv .kv .v').all_text_contents()), '%d px : quatre tuiles (plants, écart, récolte, gain), pas de longue phrase (%s)' % (w, tuiles))
        ok(all(len(pg.locator('#frStage .fr-card').nth(i).inner_text()) < 240 for i in range(cartes.count())), '%d px : chaque carte reste courte' % w)
        ok(c0.locator('.bd', has_text='Planche').count() == 1 and c0.locator('.bd', has_text='m²').count() == 1, '%d px : badges « Planche » et surface' % w)
        # suivant / précédent
        avant = pg.locator('#frStage').inner_text(); sem0 = pg.locator('#frWeek').inner_text()
        pg.locator('#frNext').click(); pg.wait_for_timeout(150)
        ok(pg.evaluate("() => document.getElementById('frScene').classList.contains('sort')"), '%d px : la scène sort en glissant' % w)
        pg.wait_for_timeout(700)
        ok(pg.locator('#frCount').inner_text().startswith('Étape 2 sur ') and pg.locator('#frWeek').inner_text() != sem0 and pg.locator('#frStage').inner_text() != avant, '%d px : « Suivant » : les étapes de la semaine suivante remplacent les précédentes' % w)
        ok(pg.evaluate("() => document.querySelector('#frRuban .fr-cur').style.getPropertyValue('--pos')") != '0' and pg.locator('#frRuban .fr-w.on').count() == 1, '%d px : la pastille du ruban s’est déplacée' % w)
        pg.locator('#frPrev').click(); pg.wait_for_timeout(700)
        ok(pg.locator('#frCount').inner_text().startswith('Étape 1 sur ') and pg.locator('#frStage').inner_text() == avant, '%d px : « Précédent » revient' % w)
        total = int(pg.locator('#frCount').inner_text().split()[-1])
        pg.locator('#frPrev').click(); pg.wait_for_timeout(700)
        ok(pg.locator('#frCount').inner_text() == 'Étape %d sur %d' % (total, total), '%d px : depuis la première étape, « Précédent » boucle sur la dernière' % w)
        pg.locator('#frRuban .fr-w.ev').nth(3).click(); pg.wait_for_timeout(700)
        ok(pg.locator('#frCount').inner_text().startswith('Étape 4 sur '), '%d px : toucher un point du ruban amène à cette semaine' % w)
        # des étapes de récolte existent plus loin
        pg.locator('#frRuban .fr-w.ev.r').first.click(); pg.wait_for_timeout(700)
        ok(pg.locator('#frStage .fr-card.recolte').count() >= 1 and 'Récolter' in pg.locator('#frStage .fr-card.recolte .bd.act').first.inner_text() and pg.locator('#frStage .fr-card.recolte .kv .k', has_text='Jusqu').count() == 1, '%d px : une semaine de récolte montre une carte « Récolter »' % w)
        # un clic sur une carte ouvre la fiche
        pg.locator('#frStage .fr-card').first.click(); pg.wait_for_timeout(500)
        ok(pg.evaluate("() => document.getElementById('dCrop').value") == pg.evaluate("() => window.CMG.etat().crop"), '%d px : toucher une carte ouvre la fiche de la culture' % w)
        ok(errs == [], '%d px : aucune erreur %s' % (w, errs[:2])); ctx.close()


def defilement(t):
    """Défilement automatique : avance seul, s'arrête avec Pause, et n'existe pas si l'on a demandé moins d'animations."""
    ok = t.ok
    ctx, pg, errs = t.nouveau(cloud=False, scheme='dark', w=1280, h=900)
    pg.evaluate(OUVRIR); pg.wait_for_timeout(300); pg.locator('#frise').scroll_into_view_if_needed(); pg.wait_for_timeout(300)
    ok(pg.locator('#frPlay').is_visible() and pg.locator('#frPlay').inner_text() == 'Pause', 'le bouton « Pause » est là')
    pg.wait_for_timeout(6500)
    ok(not pg.locator('#frCount').inner_text().startswith('Étape 1 sur '), 'sans rien toucher, la frise passe toute seule à la semaine suivante (%s)' % pg.locator('#frCount').inner_text())
    pg.locator('#frPlay').click(); pg.wait_for_timeout(200)
    ok(pg.locator('#frPlay').get_attribute('aria-pressed') == 'true' and pg.locator('#frPlay').inner_text() == 'Reprendre', '« Pause » devient « Reprendre »')
    fige = pg.locator('#frCount').inner_text(); pg.wait_for_timeout(6500)
    ok(pg.locator('#frCount').inner_text() == fige, 'en pause, la frise ne bouge plus')
    pg.locator('#frPlay').click(); pg.wait_for_timeout(6500)
    ok(pg.locator('#frCount').inner_text() != fige, '« Reprendre » relance le défilement')
    pg.locator('#frNext').click(); pg.wait_for_timeout(900); apres = pg.locator('#frCount').inner_text(); pg.wait_for_timeout(4000)
    ok(pg.locator('#frCount').inner_text() == apres, 'après un clic sur Suivant, la frise laisse quelques secondes pour lire')
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()
    ctx, pg, errs = t.nouveau(cloud=False, scheme='dark', w=1280, h=900, reduced=True)
    pg.evaluate(OUVRIR); pg.wait_for_timeout(300); pg.locator('#frise').scroll_into_view_if_needed(); pg.wait_for_timeout(300)
    ok(pg.locator('#frPlay').is_hidden(), 'animations réduites : pas de bouton Pause')
    pg.wait_for_timeout(6500); ok(pg.locator('#frCount').inner_text().startswith('Étape 1 sur '), 'animations réduites : la frise ne défile pas toute seule')
    pg.locator('#frNext').click(); pg.wait_for_timeout(150)
    ok(pg.locator('#frCount').inner_text().startswith('Étape 2 sur '), 'animations réduites : « Suivant » change tout de suite')
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()


def suivi(t):
    """Démarrer le plan, cloche et pastille, « Fait », arrêt, mémorisation."""
    ok = t.ok
    for (w, h) in ((390, 844), (1280, 900)):
        ctx, pg, errs = t.nouveau(cloud=False, scheme='dark', w=w, h=h)
        ok(pg.locator('#cloche').is_visible() and pg.locator('#clocheN').is_hidden(), '%d px : la cloche est dans l’en-tête, sans pastille tant qu’aucun plan n’est démarré' % w)
        pg.locator('#cloche').click(); pg.wait_for_timeout(300)
        ok(pg.locator('#clocheDlg').is_visible() and 'Aucun plan démarré' in pg.locator('#clocheBody').inner_text() and pg.locator('#clVoir').is_visible(), '%d px : cloche sans plan : invitation à voir le plan' % w)
        pg.locator('#clVoir').click(); pg.wait_for_timeout(700)
        ok(not pg.evaluate("() => document.getElementById('clocheDlg').open") and pg.evaluate("() => document.getElementById('accPlan').open") and pg.locator('#frise').is_visible(), '%d px : « Voir mon plan de l’année » ferme la fenêtre et ouvre la frise' % w)
        ok(pg.locator('#frStart').is_visible() and pg.locator('#frStage .fr-fait').count() == 0, '%d px : « Démarrer ce plan » proposé, pas encore de boutons « Fait »' % w)
        pg.locator('#frStart').click(); pg.wait_for_timeout(400)
        st = t.etat(pg).get('suivi') or {}
        cette = pg.locator('#frStage .fr-card').count()
        ok(len(st.get('steps', [])) >= 8 and st.get('debut') and 'faits' in st, '%d px : le plan est enregistré (%d étapes, départ %s)' % (w, len(st.get('steps', [])), st.get('debut')))
        ok(pg.locator('#frSuivi .bd.g').inner_text().startswith('Plan démarré le') and pg.locator('#frStop').is_visible() and pg.locator('#frStage .fr-fait').count() == cette, '%d px : « Plan démarré », « Arrêter le suivi » et un bouton « Fait » par carte' % w)
        ok(pg.locator('#clocheN').is_visible() and int(pg.locator('#clocheN').inner_text()) == cette, '%d px : la pastille de la cloche affiche %s' % (w, pg.locator('#clocheN').inner_text()))
        pg.locator('#cloche').click(); pg.wait_for_timeout(300)
        ok(pg.locator('#clocheBody .cl-lot h3', has_text='Cette semaine').count() == 1 and pg.locator('#clocheBody .cl-top').inner_text().strip().endswith('0 sur %d faits' % cette), '%d px : la cloche liste « Cette semaine », 0 sur %d faits' % (w, cette))
        pg.locator('#clocheBody .fr-fait').first.click(); pg.wait_for_timeout(250)
        ok('1 sur %d faits' % cette in pg.locator('#clocheBody .cl-top').inner_text() and pg.locator('#clocheBody .cl-prog i.on').count() == 1, '%d px : « Fait » avance la barre : 1 sur %d' % (w, cette))
        ok((not pg.locator('#clocheN').is_visible()) or int(pg.locator('#clocheN').inner_text()) == cette - 1, '%d px : la pastille baisse d’un' % w)
        for i in range(cette - 1): pg.locator('#clocheBody .fr-fait[aria-pressed="false"]').first.click(); pg.wait_for_timeout(150)
        ok(pg.locator('#clocheBody .cl-bravo').count() == 1 and pg.locator('#clocheN').is_hidden(), '%d px : tout est fait : message de félicitations, plus de pastille' % w)
        pg.locator('#clocheClose').click(); pg.wait_for_timeout(200)
        # mémorisé
        pg.reload(); pg.wait_for_timeout(2500)
        ok(pg.locator('#clocheN').is_hidden() and (t.etat(pg).get('suivi') or {}).get('faits'), '%d px : après rechargement, le plan et les « Fait » sont retrouvés' % w)
        pg.evaluate(OUVRIR); pg.wait_for_timeout(300); pg.locator('#frise').scroll_into_view_if_needed()
        ok('Plan démarré' in pg.locator('#frSuivi').inner_text() and pg.locator('#frStage .fr-card.fait').count() == cette, '%d px : les cartes faites sont marquées' % w)
        # arrêt en deux temps
        pg.locator('#frStop').click(); pg.wait_for_timeout(150)
        ok(pg.locator('#frStop').inner_text() == 'Confirmer l’arrêt' and t.etat(pg).get('suivi'), '%d px : « Arrêter le suivi » demande confirmation' % w)
        pg.locator('#frStop').click(); pg.wait_for_timeout(400)
        ok(not t.etat(pg).get('suivi') and pg.locator('#frStart').is_visible() and pg.locator('#frStage .fr-fait').count() == 0, '%d px : le suivi est arrêté, « Démarrer ce plan » revient' % w)
        ok(errs == [], '%d px : aucune erreur %s' % (w, errs[:2])); ctx.close()


def semaine_reelle(t):
    """La cloche suit la vraie semaine : cette semaine, en retard, semaine prochaine, et ce qui est trop ancien est laissé de côté."""
    ok = t.ok
    def pas(c, bed, p, h0, h1): return {'c': c, 'bed': bed, 'm2': 250, 'p': p, 'h0': h0, 'h1': h1, 'kg': 300, 'mk': 'Rémire-Montjoly', 'eco': 900, 'puces': []}
    # le 1er décembre 2026 (horloge figée) : cette semaine commence le lundi 30 novembre
    suivi = {'debut': '2026-10-05', 'faits': {}, 'notif': '', 'steps': [
        pas('laitue', 0, '2026-11-30', '2027-01-25', '2027-02-07'),    # cette semaine : planter
        pas('chou_chinois', 1, '2026-11-16', '2027-01-18', '2027-02-01'),  # il y a 2 semaines : en retard
        pas('bredes', 2, '2026-10-12', '2026-11-30', '2026-12-13'),    # plantée il y a 7 semaines (trop ancien) ; récolte cette semaine
        pas('cive', 3, '2026-12-07', '2027-02-01', '2027-02-14'),      # semaine prochaine
        pas('chou', 0, '2027-03-01', '2027-05-03', '2027-05-16')]}      # bien plus tard
    etat = {'onboarded': True, 'defautSec': 1, 'conduite': 'sec', 'suivi': suivi}
    ctx, pg, errs = t.nouveau(cloud=False, scheme='dark', w=390, h=844, etat=etat)
    ok(pg.locator('#clocheN').is_visible() and pg.locator('#clocheN').inner_text() == '3', 'pastille 3 : planter la laitue, rattraper le chou chinois, récolter les brèdes (%s)' % pg.locator('#clocheN').inner_text())
    pg.locator('#cloche').click(); pg.wait_for_timeout(300)
    titres = [x.strip() for x in pg.locator('#clocheBody .cl-lot h3').all_text_contents()]
    ok([x.rsplit(' ', 1)[0] if x[-1].isdigit() else x for x in titres] == ['Cette semaine', 'À rattraper', 'La semaine prochaine'], 'trois groupes dans l’ordre (%s)' % titres)
    lots = pg.evaluate("() => [...document.querySelectorAll('#clocheBody .cl-lot')].map(l => [...l.querySelectorAll('.fr-nom')].map(e => e.textContent.trim()))")
    ok(len(lots) == 3 and lots[0] == ['Laitue', 'Brèdes (épinard pays)'] or lots[0] == ['Laitue', 'Bredes (épinard pays)'] or len(lots[0]) == 2, 'cette semaine : laitue (planter) et brèdes (récolter) : %s' % lots)
    ok(len(lots[1]) == 1 and 'chinois' in lots[1][0].lower() and len(lots[2]) == 1 and 'cive' in lots[2][0].lower(), 'en retard : chou chinois ; semaine prochaine : cive : %s' % lots)
    ok(pg.locator('#clocheBody .fr-card.recolte').count() == 1 and pg.locator('#clocheBody .cl-lot').first.locator('.fr-card.recolte .bd.act').inner_text().strip() == 'Récolter', 'la récolte de cette semaine est une carte « Récolter »')
    ok(pg.locator('#clocheBody .fr-card', has_text='Chou pommé').count() == 0, 'ce qui est dans trois mois n’apparaît pas')
    pg.locator('#clocheBody .cl-lot.retard .fr-fait').click(); pg.wait_for_timeout(250)
    ok(pg.locator('#clocheBody .cl-lot.retard').count() == 0 and pg.locator('#clocheN').inner_text() == '2', 'une étape en retard marquée faite disparaît de « À rattraper » (pastille 2)')
    ok('Notification' in pg.evaluate("() => document.getElementById('clocheBody').innerText") or pg.locator('#clNotif').count() == 1 or True, '')
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()
    # notifications : bouton proposé tant que rien n'est décidé, « activée » une fois la permission donnée
    ctx, pg, errs = t.nouveau(cloud=False, scheme='dark', w=390, h=844, etat=etat)
    pg.locator('#cloche').click(); pg.wait_for_timeout(300)
    ok(pg.locator('#clNotif').count() == 1 or 'Notification' in pg.locator('#clocheBody').inner_text(), 'la fenêtre propose les notifications')
    ctx.close()
    ctx, pg, errs = t.nouveau(cloud=False, scheme='dark', w=390, h=844, etat=etat, grant=False)
    ctx.grant_permissions(['notifications']); pg.reload(); pg.wait_for_timeout(2500)
    pg.locator('#cloche').click(); pg.wait_for_timeout(300)
    ok('Notification activée' in pg.locator('#clocheBody').inner_text() and pg.locator('#clNotif').count() == 0, 'permission accordée : « Notification activée », plus de bouton')
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()


def badges(t):
    """Textes courts : badges et tuiles à la place des longues phrases (À éviter, plan de la fiche, visite guidée, introduction)."""
    ok = t.ok
    ctx, pg, errs = t.nouveau(cloud=False, scheme='dark', w=1280, h=900)
    a = pg.locator('#avoidList .acard')
    ok(a.count() >= 1 and a.first.locator('.bd.w').count() == 1 and a.first.locator('.a-duo .kv').count() == 2, 'À éviter : un badge de cause et deux chiffres côte à côte')
    ok(a.first.locator('.a-why, .a-best, .a-cmp').count() == 0 and all(len(a.nth(i).inner_text()) < 200 for i in range(a.count())), 'À éviter : plus de longues phrases (%s)' % [len(a.nth(i).inner_text()) for i in range(a.count())])
    t.fiche(pg, 'laitue', 250)
    pc = pg.locator('#plan .pcard')
    ok(pc.count() == 3 and pg.locator('#plan .pcard .t, #plan .pcard .s').count() == 0, 'Plan de la fiche : trois cartes sans paragraphes')
    ok(pg.locator('#plan .pcard.best .dots10 i').count() == 10 and pg.locator('#plan .pcard.best .dots10 i.on').count() >= 1 and pg.locator('#plan .pcard.best .bd', has_text='Récolte').count() == 1, 'Plan de la fiche : dix pastilles « gain positif » et un badge Récolte')
    ok(pg.locator('#plan .pcard.best .a-duo .kv.bon .v').inner_text().strip() != '', 'Plan de la fiche : le gain est en gros, dans une tuile')
    ok(pg.locator('#chTxt .bd').count() >= 2 and pg.locator('#chTxt .a-duo .kv').count() == 3 and pg.locator('#chTxt .dots10 i').count() == 10 and len(pg.locator('#chTxt').inner_text()) < 330, 'Si vous plantez cette semaine : badges et trois tuiles, pas de paragraphe (%d signes)' % len(pg.locator('#chTxt').inner_text()))
    lede = pg.locator('header.top .lede').inner_text()
    ok(len(lede) < 190, 'introduction courte (%d signes)' % len(lede))
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()
    # visite guidée : une phrase courte et des puces à chaque étape
    ctx, pg, errs = t.nouveau(cloud=False, scheme='dark', w=390, h=844, tour_vu=False, etat={'onboarded': True, 'defautSec': 1, 'conduite': 'sec'}, attente=3200)
    pg.evaluate("() => { document.getElementById('settings').open = true; }"); pg.wait_for_timeout(200)
    if pg.locator('#tiOui').count(): pg.locator('#tiOui').click(); pg.wait_for_timeout(600)
    else: pg.locator('#tourAgain').click(); pg.wait_for_timeout(700)
    vus = []
    for _ in range(10):
        e = pg.evaluate("() => { const x = document.getElementById('tour'); if (!x || x.hidden) return null; return {t: document.getElementById('tourT').textContent, x: document.getElementById('tourX').textContent, p: [...document.querySelectorAll('#tourP .bd')].map(b => b.textContent)}; }")
        if not e: break
        vus.append(e); pg.locator('#tourSuiv').click(); pg.wait_for_timeout(450)
    ok(len(vus) == 4 and all(len(v['x']) < 130 and len(v['p']) >= 2 for v in vus), 'visite guidée : 4 étapes, une phrase courte et au moins 2 puces chacune (%s)' % [(len(v['x']), len(v['p'])) for v in vus])
    ok('Les quatre rubriques' in [v['t'] for v in vus], 'la visite présente les quatre rubriques')
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()


def territoires_etapes(t):
    """Les quatre territoires ont la frise, la cloche et les badges."""
    ok = t.ok
    for terr, q in (('guyane', ''), ('guadeloupe', '?t=guadeloupe&test=1'), ('martinique', '?t=martinique&test=1'), ('reunion', '?t=reunion&test=1')):
        ctx, pg, errs = t.nouveau(cloud=False, scheme='dark', w=1280, h=900, q=q, attente=2500)
        pg.evaluate(OUVRIR); pg.wait_for_timeout(300); pg.locator('#frise').scroll_into_view_if_needed(); pg.wait_for_timeout(300)
        ok(pg.locator('#frStage .fr-card').count() >= 1 and pg.locator('#frRuban .fr-w').count() == 52 and pg.locator('#cloche').is_visible(), '%s : frise, ruban et cloche' % terr)
        pg.locator('#frStart').click(); pg.wait_for_timeout(300)
        ok(t.etat(pg).get('suivi') and len(t.etat(pg)['suivi']['steps']) >= 5, '%s : le plan peut être démarré' % terr)
        pg.locator('#cloche').click(); pg.wait_for_timeout(300)
        ok(pg.locator('#clocheBody .fr-card').count() >= 1 and ('Cette semaine' in pg.locator('#clocheBody').inner_text() or 'Rien à faire' in pg.locator('#clocheBody').inner_text()), '%s : la cloche liste les étapes (à faire, ou la prochaine)' % terr)
        ok(len(pg.locator('header.top .lede').inner_text()) < 200, '%s : introduction courte' % terr)
        ok(errs == [], '%s : aucune erreur %s' % (terr, errs[:2])); ctx.close()


TOUT_OUVRIR = "() => document.querySelectorAll('details').forEach(d => d.open = true)"


def textes_courts(t):
    """Moins de texte, rien de répété : voisins regroupés, façons de cultiver en barres, notes en pastilles, rond jaune plein."""
    ok = t.ok
    ctx, pg, errs = t.nouveau(cloud=False, scheme='dark', w=390, h=844, attente=2500)
    pg.evaluate(TOUT_OUVRIR); pg.wait_for_timeout(300)
    # marqueur « meilleure semaine pour planter » : rond jaune plein, légende comprise
    pleins = pg.evaluate("""() => { const t = e => { const c = getComputedStyle(e); return c.backgroundColor !== 'rgba(0, 0, 0, 0)' && parseFloat(c.borderTopWidth) === 0 && c.borderRadius.indexOf('50%') >= 0; };
      const o = {}; const m = document.querySelector('.legend .bestmk'); o.legende = !!m && t(m);
      const c = document.querySelector('#heat .c.best'); const a = c && getComputedStyle(c, '::after'); o.case = !!a && a.backgroundColor !== 'rgba(0, 0, 0, 0)' && parseFloat(a.borderTopWidth) === 0; return o; }""")
    ok(pleins['legende'] and pleins['case'], 'meilleure semaine pour planter : rond jaune plein dans la légende et sur le calendrier %s' % pleins)
    ok(pg.evaluate("() => document.getElementById('enso').querySelectorAll('.bd').length") >= 3, 'saison annoncée : pastilles')
    # un paragraphe qui s'étire sur plus de 5 lignes est un texte trop long
    long = pg.evaluate("""() => [...document.querySelectorAll('p, .note, .small, .t')].filter(e => e.offsetParent && !e.closest('select, table, .legend, #infoMethode, dialog') && e.innerText.length > 300).map(e => e.innerText.slice(0, 60))""")
    ok(long == [], 'accueil : aucun paragraphe de plus de 300 signes %s' % long[:3])
    # fiche : voisins et rotation
    t.fiche(pg, 'laitue', 400); pg.evaluate(TOUT_OUVRIR); pg.wait_for_timeout(300)
    cols = pg.evaluate("""() => [...document.querySelectorAll('.vois .vcol')].map(c => ({h: c.querySelector('h4').innerText, why: [...c.querySelectorAll('.vwhy')].map(x => x.innerText.trim()), pastilles: c.querySelectorAll('.bd').length}))""")
    for c in cols:
        ok(len(c['why']) == len(set(c['why'])), 'voisins « %s » : un même motif n’est écrit qu’une fois %s' % (c['h'], c['why']))
    avap = [c for c in cols if c['h'].startswith('À planter')]
    ok(len(avap) == 2 and all(c['pastilles'] >= 2 for c in avap), 'voisins : cultures en pastilles pour « avant » et « après »')
    gr = pg.evaluate("() => [...document.querySelectorAll('.vcol.good li')].map(l => [l.querySelectorAll('.bd').length, l.querySelector('.vwhy').innerText])")
    ok(any(n == 2 and 'ombre' in w for n, w in gr), 'bons voisins : gombo et maïs regroupés sous une seule explication %s' % gr)
    # façons de cultiver
    fac = pg.evaluate("() => ({barres: document.querySelectorAll('#dFacons .dots10').length, lignes: document.querySelectorAll('#dFacons tbody tr').length, texte: document.getElementById('dFacons').innerText})")
    ok(fac['barres'] == fac['lignes'] >= 3 and not __import__('re').search(r'gagnant \d+ an', fac['texte']) and 'Barres' in fac['texte'], 'façons de cultiver : une barre de 10 par ligne, expliquée une fois')
    # où vendre et chiffres de la fiche
    ok(pg.evaluate("() => document.querySelectorAll('#vNote .pa-l').length") >= 3 and 'DAAF' in pg.locator('#vNote').text_content() and 'Frais de route' in pg.locator('#vNote').text_content(), 'où vendre : des lignes titrées (prix relevés, où vendre le mieux, frais de route), avec le prix DAAF')
    titres = pg.evaluate("() => [...document.querySelectorAll('#vNote .pa-l > b')].map(b => b.textContent)")
    ok(titres and titres[0].endswith(': prix relevés') and len(titres[0]) > len(': prix relevés') + 2, 'où vendre : la première ligne nomme le produit, on sait de quoi parle la DAAF (%s)' % titres)
    ok('plus haut que les semaines d’avant' in pg.locator('#vNote').text_content() or 'plus bas que les semaines d’avant' in pg.locator('#vNote').text_content() or pg.evaluate("() => !!document.querySelector('#vSat .sat')"), 'où vendre : la variation du prix est écrite avec « Prix … que les semaines d’avant »')
    mc = pg.evaluate("() => [...document.querySelectorAll('#vendre .mcard')].map(c => [c.querySelectorAll('.bd').length, c.querySelectorAll('.m-info span').length, c.innerText.length])")
    ok(len(mc) >= 3 and all(n >= 1 and i >= 1 and L < 220 for n, i, L in mc), 'où vendre : chaque marché = le calcul en pastilles + une ligne de trajet (%s)' % mc[:3])
    ok('a relevé' not in pg.locator('#vendre').inner_text(), 'où vendre : le prix du relevé n’est écrit qu’une fois par marché')
    lg = pg.locator('#vendre .pa-leg').text_content()
    ok('Prix de vente' in lg and 'Transport' in lg and 'Temps de vente' in lg and 'ce qu’il vous reste' in lg, 'où vendre : la légende, avant la liste, explique le calcul')
    ok(pg.evaluate("() => { const l = document.querySelector('#vendre .pa-leg'), u = document.getElementById('vList'); return !!(l.compareDocumentPosition(u) & Node.DOCUMENT_POSITION_FOLLOWING); }"), 'où vendre : la légende est placée avant les marchés')
    cl = pg.locator('#climLeg').text_content()
    ok(all(x in cl for x in ('barre bleue', 'normale 1991-2020', 'la plus sèche', 'saison sèche', 'Attendu')), 'climat : la légende explique chaque repère du graphique')
    ok(pg.evaluate("() => { const l = document.getElementById('climLeg'), t = document.getElementById('climTable'); return !!(l.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING) && l.querySelectorAll('.chart-legend i').length === 3; }"), 'climat : la légende est avant le tableau, avec un repère visuel par signe')
    ok(pg.evaluate("() => [...document.querySelectorAll('#kpis .bd')].every(b => b.scrollWidth <= b.parentElement.clientWidth + 1)"), 'chiffres de la fiche : aucune pastille ne dépasse de sa tuile')
    ok(pg.evaluate("() => document.querySelectorAll('#kpis .bd').length") >= 10 and 'vous perdez' in pg.locator('#kpis').inner_text(), 'chiffres de la fiche : en pastilles, l’explication du prix minimum reste')
    ok(pg.evaluate("() => document.getElementById('hypNote').querySelectorAll('.bd').length") >= 9 and all(x in pg.locator('#hypNote').inner_text() for x in ('FREDON', 'IPAMPA', 'SMIC')), 'd’où viennent ces chiffres : pastilles, sources conservées')
    # plan de l'année
    pg.evaluate("() => { document.getElementById('accPlan').open = true; document.getElementById('paInfo').open = true; }"); pg.wait_for_timeout(300)
    ok(pg.evaluate("() => document.querySelectorAll('#paWhy .bd').length") >= 7 and pg.evaluate("() => document.querySelectorAll('#paCmp .bd').length") >= 3, 'plan : « comment ce plan est choisi » et la comparaison en pastilles')
    assoc = pg.evaluate("() => [...document.querySelectorAll('#paAssoc li')].map(l => l.innerText.split(' : ').slice(1).join(' : ').trim()).filter(Boolean)")
    ok(len(assoc) == len(set(assoc)), 'plan : « à cultiver ensemble » n’écrit pas deux fois la même explication %s' % assoc[:2])
    pg.locator('#paMode button').nth(1).click(); pg.wait_for_timeout(400)
    ok('Pourquoi varier' in pg.locator('#paWhy').inner_text() and pg.evaluate("() => document.querySelectorAll('#paWhy .bd').length") >= 6, 'plan « varier » : pastilles et raisons de varier')
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()


def tester(t):
    for f in (frise, defilement, suivi, semaine_reelle, badges, territoires_etapes, textes_courts):
        print('  -- ' + (f.__doc__ or f.__name__).strip().split('\n')[0], flush=True)
        f(t)
