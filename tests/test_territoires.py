"""Les 4 territoires (Guyane, Guadeloupe, Martinique, Réunion) : démarrage, visite guidée, pied de page,
calendrier annuel, « et avec une autre façon de cultiver ? » pour les 3 façons."""
import json

TERRITOIRES = [('guyane', ''), ('guadeloupe', '?t=guadeloupe&test=1'), ('martinique', '?t=martinique&test=1'), ('reunion', '?t=reunion&test=1')]


def tester(t):
    ok = t.ok
    for terr, q in TERRITOIRES:
        ctx, pg, errs = t.nouveau(cloud=False, scheme='dark', q=q, tour_vu=False, etat=False, attente=2500)
        guide = pg.evaluate("() => !document.getElementById('onboard').hidden")
        pg.locator('#obProfil button[data-v=debut]').click(); pg.wait_for_timeout(250)
        for _ in range(2):
            if pg.locator('#obNext').is_visible(): pg.locator('#obNext').click(); pg.wait_for_timeout(250)
        pg.wait_for_timeout(2200)
        visite = pg.evaluate("() => { const x = document.getElementById('tour'); return x && !x.hidden ? document.getElementById('tourN').textContent + ' ' + document.getElementById('tourT').textContent : null; }")
        if visite: pg.locator('#tourPasser').click(); pg.wait_for_timeout(300)
        t.ouvrir(pg, 'accAnnee', 'moreBox')
        info = pg.evaluate("""() => ({logo: document.querySelector('h1 .logo').complete && document.querySelector('h1 .logo').naturalWidth > 0,
           h1: document.querySelector('h1').innerText.trim(), pied: document.getElementById('ftNom').textContent, grille: [...document.querySelectorAll('#ftGrid dt')].length,
           cadres: document.querySelectorAll('#heat .c.win').length, lignes: document.querySelectorAll('#heat .rlabel').length, reco: document.querySelectorAll('#recoList .rcard').length})""")
        ok(guide and (visite or '').startswith('1 sur 4'), '%s : guide de départ puis visite guidée (%s)' % (terr, visite))
        ok(info['logo'] and info['h1'] == 'SmartGarden', '%s : logo et titre' % terr)
        ok(terr.capitalize().replace('Reunion', 'Réunion') in info['pied'] or terr in info['pied'].lower() or 'Réunion' in info['pied'], '%s : le pied de page porte le nom du territoire (%s)' % (terr, info['pied']))
        ok(info['grille'] >= 3 and info['lignes'] > 30 and info['cadres'] > 100 and info['reco'] == 3, '%s : sources de données, %d lignes au calendrier annuel, %d semaines idéales encadrées, 3 cartes' % (terr, info['lignes'], info['cadres']))
        pg.evaluate("() => { const r = document.querySelector('#heat .rlabel[data-crop=\"tomate\"]'); if (r) r.click(); }"); pg.wait_for_timeout(1500)
        fac = pg.evaluate("() => { const e = document.getElementById('dFacons'); return e ? e.innerText : ''; }")
        ok('autre façon de cultiver' in fac and 'Sans arrosage' in fac, '%s : « Et avec une autre façon de cultiver ? » pour la tomate' % terr)
        ok(errs == [], '%s : aucune erreur %s' % (terr, errs[:2])); ctx.close()

    # ---- les 3 façons de cultiver (Guyane)
    for cond in ('sec', 'irrigue', 'abri'):
        etat = {'onboarded': True, 'defautSec': 1, 'conduite': cond, 'surface': 1000, 'crop': 'tomate'}
        ctx, pg, errs = t.nouveau(cloud=False, scheme='dark', w=1100, h=900, etat=etat, attente=3500)
        t.ouvrir(pg, 'accAnnee', 'moreBox')
        pg.evaluate("() => { document.querySelector('#heat .rlabel[data-crop=\"tomate\"]').click(); }"); pg.wait_for_timeout(1500)
        fac = pg.evaluate("() => document.getElementById('dFacons').innerText")
        ok(fac.count('€') >= 3 and 'votre choix' in fac, '%s : tableau des façons de cultiver, la vôtre est repérée' % cond)
        ok(pg.evaluate("() => document.querySelectorAll('#heat .c.win').length") > 100, '%s : cadres jaunes présents' % cond)
        ok(errs == [], '%s : aucune erreur %s' % (cond, errs[:2])); ctx.close()

    # ---- pied de page, clair et sombre
    for scheme in ('dark', 'light'):
        ctx, pg, errs = t.nouveau(cloud=False, scheme=scheme, scale=2, etat={'onboarded': True, 'defautSec': 1, 'conduite': 'sec', 'surface': 3000, 'conso': 18}, attente=3000)
        txt = pg.evaluate("() => document.querySelector('footer.foot').innerText")
        ok('SmartGarden' in txt and 'Confidentialité' in txt and 'Supprimer mon compte' in txt, '%s : pied de page complet' % scheme)
        pos = pg.evaluate("() => { const f = document.querySelector('footer.foot').innerText; return [f.indexOf('Confidentialité'), f.indexOf('Supprimer mon compte'), f.indexOf('©')]; }")
        ok(pos[0] >= 0 and pos[1] >= 0 and (pos[2] < 0 or max(pos[0], pos[1]) < pos[2]), '%s : Confidentialité et Supprimer mon compte avant le copyright' % scheme)
        ok(errs == [], '%s : aucune erreur %s' % (scheme, errs[:2])); ctx.close()
