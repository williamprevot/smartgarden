"""Comptes : connexion Google, Apple, lien par e-mail, mot de passe, suppression du compte et liens du pied de page.
Supabase est remplacé par un faux (mock_supabase.js) : aucun vrai compte ni appel réseau."""


def tester(t):
    ok = t.ok
    # ---- 1. connexion
    ctx, pg, errs = t.nouveau()
    ok(pg.locator('#compteBtn').is_visible(), 'bouton Se connecter visible')
    pg.locator('#compteBtn').click(); pg.wait_for_timeout(200)
    ok(pg.locator('#cGoogle').is_visible() and pg.locator('#cApple').is_visible(), 'boutons Google et Apple visibles')
    pg.locator('#cGoogle').click(); pg.wait_for_timeout(200)
    o = t.calls(pg, 'oauth'); ok(o and o[0]['provider'] == 'google' and o[0]['redirectTo'].endswith('/index.html'), 'Google appelle signInWithOAuth, retour ' + (o[0]['redirectTo'] if o else '?'))
    pg.locator('#cApple').click(); pg.wait_for_timeout(200)
    o = t.calls(pg, 'oauth'); ok(len(o) == 2 and o[1]['provider'] == 'apple', 'Apple appelle signInWithOAuth')
    pg.fill('#cEmail', 'agri@example.com'); pg.locator('#cLien').click(); pg.wait_for_timeout(200)
    o = t.calls(pg, 'otp'); ok(o and o[0]['email'] == 'agri@example.com', 'lien de connexion par e-mail envoyé')
    ok('lien de connexion' in pg.locator('#cMsg').inner_text(), 'message du lien affiché')
    ok(errs == [], 'aucune erreur dans la page %s' % errs[:2]); ctx.close()

    # ---- 2. pied de page « Supprimer mon compte », déconnecté puis connecté
    ctx, pg, errs = t.nouveau()
    pg.locator('#ftSuppr').scroll_into_view_if_needed(); pg.locator('#ftSuppr').click(); pg.wait_for_timeout(300)
    ok(pg.url.endswith('index.html'), 'le lien du pied de page ne quitte pas l’appli : ' + pg.url[-30:])
    ok(not pg.locator('#compte').is_hidden() and pg.locator('#cSupprIntro').is_visible(), 'compte ouvert avec le message « connectez-vous d’abord »')
    pg.fill('#cEmail', 'agri@example.com'); pg.fill('#cMdp', 'motdepasse1'); pg.locator('#cLogin').click(); pg.wait_for_timeout(600)
    ok(pg.evaluate("() => document.getElementById('cSuppr').open"), 'après connexion, la suppression est ouverte')
    pg.locator('#cSupprBtn').click(); pg.wait_for_timeout(150)
    ok('Confirmer' in pg.locator('#cSupprBtn').inner_text(), 'première touche : demande de confirmation')
    pg.locator('#cSupprBtn').click(); pg.wait_for_timeout(500)
    ok(len(t.calls(pg, 'rpc')) == 1 and t.calls(pg, 'rpc')[0]['n'] == 'supprimer_mon_compte', 'la fonction supprimer_mon_compte est appelée')
    ok('supprimés' in pg.locator('#cMsg').inner_text(), 'message « supprimés » : ' + pg.locator('#cMsg').inner_text()[:60])
    ok(errs == [], 'aucune erreur dans la page %s' % errs[:2]); ctx.close()

    # ---- 3. pied de page sans Supabase (mode local)
    ctx, pg, errs = t.nouveau(cloud=False)
    pg.locator('#ftSuppr').scroll_into_view_if_needed(); pg.locator('#ftSuppr').click(); pg.wait_for_timeout(500)
    ok(pg.url.endswith('confidentialite.html#suppression'), 'mode local : le lien mène à la page Confidentialité : ' + pg.url[-32:])
    pg.goto(t.BASE); pg.wait_for_timeout(800)
    pg.locator('#ftConf').scroll_into_view_if_needed(); pg.locator('#ftConf').click(); pg.wait_for_timeout(400)
    ok(pg.url.endswith('confidentialite.html'), 'le lien Confidentialité ouvre la page')
    ctx.close()
