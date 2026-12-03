"""Ma ferme, relevé des coins d'une parcelle : le cas d'une surface absurde (1 m² au lieu de 250 m²), un bon relevé,
les contrôles de précision et de déplacement, le GPS qui ne bouge pas."""

ETAT = {'onboarded': True, 'parcelles': [{'id': 'p1', 'nom': 'Maison', 'surface': 250, 'basse': 20}], 'parcelle': 'p1', 'surface': 250, 'basse': 20, 'plantations': [], 'arbres': []}
# les cinq coins relevés par un utilisateur chez lui : les points 3 et 4 sont à 1 ou 2 m du point précédent, le dernier revient au départ
COINS_ABSURDES = [(4.918596, -52.267944), (4.918628, -52.267929), (4.918638, -52.26793), (4.918621, -52.267934), (4.918596, -52.267943)]
# une parcelle de 10 m sur 25 m (250 m²) : 1 m vaut environ 0,000009 degré
COINS_BONS = [(4.918600, -52.268000), (4.918600, -52.267775), (4.918690, -52.267775), (4.918690, -52.268000)]


def ouvrir(pg):
    pg.evaluate("() => { document.getElementById('accFerme').open = true; }"); pg.wait_for_timeout(400)
    if not pg.evaluate("() => document.querySelector('.f-card').open"): pg.locator('.f-card').first.locator('> summary').click()
    ensure(pg)


def ensure(pg):
    pg.evaluate("() => { const d = document.querySelector('.f-card details.act'); if (d) d.open = true; }")


def ajouter(pg, la, lo):
    c = pg.locator('.f-card').first
    c.locator('[data-k=clat]').fill(str(la)); c.locator('[data-k=clng]').fill(str(lo)); c.locator('[data-f=coin-add]').click(); pg.wait_for_timeout(150)
    ensure(pg)


def message(pg): return pg.locator('.f-card [data-m]').first.inner_text()
def coins(pg): return pg.evaluate("() => window.CMG.etat().parcelles[0].coins || []")


def absurde(t):
    """Le cas de l'utilisateur : des coins qui se confondent donnent « 1 m² » : l'appli le dit et ne propose pas de le prendre."""
    ok = t.ok
    ctx, pg, errs = t.nouveau(cloud=False, scheme='dark', etat=ETAT); ouvrir(pg)
    msgs = []
    for la, lo in COINS_ABSURDES:
        ajouter(pg, la, lo); msgs.append(message(pg))
    ok(len(coins(pg)) == 3, 'cinq touches, mais seuls les coins à plus de 2 m du précédent sont gardés : %d coins' % len(coins(pg)))
    ok(any('pas changé de place' in m for m in msgs), 'un coin à 1 m du précédent est refusé avec « vous n’avez pas changé de place » (%s)' % msgs[2][:80])
    alerte = pg.locator('.f-alerte')
    ok(alerte.count() == 1 and 'contre 250 m² notés' in alerte.inner_text() and 'Cela ne ressemble pas à votre parcelle' in alerte.inner_text(), 'une alerte compare la surface du plan à la surface notée')
    ok(pg.locator('[data-f=surf-use]').count() == 0, 'aucun bouton « Prendre … m² » n’est proposé pour une surface absurde')
    ok(pg.locator('.f-alerte [data-f=coin-clear]').count() == 1, 'le bouton « Retirer ces coins » est proposé dans l’alerte')
    ok('environ 0 m²' not in alerte.inner_text(), 'jamais « environ 0 m² »')
    liste = pg.locator('.f-coins').inner_text()
    ok('à 4 m du coin 1' in liste and 'à 4 m du coin 2' in liste, 'la liste des coins indique la distance au coin précédent (%s)' % liste.replace('\n', ' | ')[:120])
    ok(pg.evaluate("() => window.CMG.etat().parcelles[0].surface") == 250, 'la surface notée (250 m²) n’est pas modifiée')
    pg.locator('.f-alerte [data-f=coin-clear]').click(); pg.wait_for_timeout(250)
    ok(coins(pg) == [] and pg.locator('.f-alerte').count() == 0, '« Retirer ces coins » efface le relevé et l’alerte')
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()


def bon_releve(t):
    """Quatre coins d'une parcelle de 10 m sur 25 m : environ 250 m², pas d'alerte, message de chaque coin conservé."""
    ok = t.ok
    ctx, pg, errs = t.nouveau(cloud=False, scheme='light', etat=ETAT); ouvrir(pg)
    ajouter(pg, *COINS_BONS[0]); ok('Coin 1 ajouté' in message(pg), 'premier coin : « %s »' % message(pg)[:60])
    ajouter(pg, *COINS_BONS[1]); ok('Coin 2 ajouté' in message(pg) and 'à 25 m du coin précédent' in message(pg), 'deuxième coin : « %s »' % message(pg)[:70])
    ajouter(pg, *COINS_BONS[2]); ajouter(pg, *COINS_BONS[3])
    ok(len(coins(pg)) == 4 and pg.locator('.f-alerte').count() == 0, 'quatre coins gardés, pas d’alerte')
    liste = pg.locator('.f-coins li').all_text_contents()
    ok(len(liste) == 4 and all(l.replace('\xa0', ' ').startswith('Coin %d' % (i + 1)) for i, l in enumerate(liste)), 'la liste numérote les coins dans l’ordre d’ajout : %s' % [l[:8] for l in liste])
    txt = pg.locator('.f-card').first.inner_text().replace('\xa0', ' ')
    ok('Surface mesurée sur le plan : environ 2' in txt or 'comme la surface notée' in txt, 'la surface mesurée est proche de 250 m² (%s)' % txt[txt.find('Surface mesurée'):][:90].replace('\n', ' '))
    ok(pg.locator('[data-f=surf-use]').count() == 0 or int(pg.locator('[data-f=surf-use]').first.get_attribute('data-v')) in range(235, 266), 'si « Prendre … m² » est proposé, le chiffre est proche de 250')
    pg.locator('#fOnglets [data-v=plan]').click(); pg.wait_for_timeout(500)
    num = pg.evaluate("() => [...document.querySelectorAll('#fSvg .f-coin text')].map(e => e.textContent)")
    ok(num == ['1', '2', '3', '4'], 'le plan affiche les numéros 1 à 4 sur les coins (%s)' % num)
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()


def gps(t):
    """GPS du téléphone : un coin précis est pris, un point trop imprécis ou qui n'a pas bougé est refusé."""
    ok = t.ok
    ctx, pg, errs = t.nouveau(cloud=False, scheme='dark', etat=ETAT); ouvrir(pg)

    def prendre(lat, lng, prec, attente):
        ctx.set_geolocation({'latitude': lat, 'longitude': lng, 'accuracy': prec}); ensure(pg)
        pg.locator('.f-card').first.locator('[data-f=coin-gps]').click(); pg.wait_for_timeout(attente)
        return message(pg)

    m = prendre(4.9372, -52.3260, 3, 900)
    ok('Coin 1 ajouté' in m and 'précision 3 m' in m, 'GPS précis (3 m) : « %s »' % m[:70])
    m = prendre(4.93721, -52.32601, 3, 900)
    ok('pas changé de place' in m and len(coins(pg)) == 1, 'même place : le coin est refusé (%s)' % m[:70])
    m = prendre(4.93729, -52.3260, 3, 900)
    ok('Coin 2 ajouté' in m and len(coins(pg)) == 2, 'dix mètres plus loin : le coin est ajouté (%s)' % m[:70])
    m = prendre(4.93738, -52.3260, 40, 16800)
    ok('pas assez précis' in m and len(coins(pg)) == 2, 'GPS à 40 m près : le coin est refusé, avec le conseil de sortir à l’air libre')
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()


def tester(t):
    for f in (absurde, bon_releve, gps):
        print('  -- ' + (f.__doc__ or f.__name__).strip().split('\n')[0], flush=True)
        f(t)
