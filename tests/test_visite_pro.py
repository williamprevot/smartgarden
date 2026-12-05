"""Visite guidée (nouvel utilisateur, profil existant, déjà vue) et verrou SmartGarden Pro
(déconnecté, gratuit, Pro actif, échu, hors ligne, horloge reculée, fonctions rendues gratuites, essai)."""
import json
from commun import INSTANT_S, PARCOURS_VU

KEY = 'calendrier-maraicher-guyane-v3'
ETAT_TOUR = """() => { const x = document.getElementById('tour'); if (!x || x.hidden) return null;
  const a = x.querySelector('.tour-anneau'), r = a.hidden ? null : a.getBoundingClientRect(), c = x.querySelector('.tour-carte').getBoundingClientRect();
  return {n: document.getElementById('tourN').textContent, titre: document.getElementById('tourT').textContent,
          anneau: r && [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], carte: [Math.round(c.top), Math.round(c.bottom)], H: innerHeight}; }"""


def visite(t):
    ok = t.ok
    # ---- 1. nouvel utilisateur : un seul écran, puis une courte visite, sur téléphone
    ctx, pg, errs = t.nouveau(cloud=False, scheme='dark', w=390, h=844, reduced=True, tour_vu=False, etat=False, attente=2500)
    ok(pg.evaluate("() => !document.getElementById('onboard').hidden") and pg.evaluate(ETAT_TOUR) is None, 'nouvel utilisateur : le guide de départ s’affiche, pas encore la visite')
    pg.locator('#obProfil button[data-v=debut]').click(); pg.wait_for_timeout(250)
    for _ in range(2): pg.locator('#obNext').click(); pg.wait_for_timeout(250)
    pg.wait_for_timeout(1500)
    suite = []
    for _ in range(10):
        s = pg.evaluate(ETAT_TOUR)
        if not s: break
        suite.append(s); pg.locator('#tourSuiv').click(); pg.wait_for_timeout(450)
    ok(len(suite) == 4 and suite[0]['n'] == '1 sur 4' and suite[-1]['n'] == '4 sur 4', 'la visite compte 4 étapes (%d : %s)' % (len(suite), [s['titre'] for s in suite]))
    ok([s['titre'] for s in suite] == ['Un fruit ou un légume', 'Les deux rubriques', 'Vos réponses', 'Vos premiers pas'], 'la visite du niveau « Je démarre » montre dans l’ordre : la fiche, les rubriques, les réponses, les premiers pas')
    mal = [s['titre'] for s in suite if s['carte'][1] > s['H'] or s['carte'][0] < 0 or (s['anneau'] and (s['anneau'][1] < 0 or s['anneau'][0] < 0))]
    ok(not mal, 'chaque étape tient dans l’écran du téléphone, carte et anneau %s' % mal)
    cache = [s['titre'] for s in suite if s['anneau'] and not (s['anneau'][1] + s['anneau'][3] <= s['carte'][0] + 4 or s['anneau'][1] >= s['carte'][1])]
    ok(not cache, 'la carte d’explication ne cache pas l’élément montré %s' % cache)
    ok(pg.evaluate(ETAT_TOUR) is None and pg.evaluate("() => localStorage.getItem('cmg-tour-v1')") == '1', 'visite terminée : fermée et mémorisée')
    pg.wait_for_timeout(600)
    ok(pg.evaluate("() => { const r = document.getElementById('fiches').getBoundingClientRect(); return r.top > -40 && r.top < 260; }"), 'à la fin de la visite on arrive dans « Fruits et légumes » (profil « Je démarre »)')
    pg.reload(); pg.wait_for_timeout(3200)
    ok(pg.evaluate(ETAT_TOUR) is None and pg.locator('.tour-invite').count() == 0, 'après rechargement : ni visite ni invitation')
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()

    # ---- 2. profil existant : invitation, « Non merci », « Revoir la visite », clavier
    st = {'onboarded': True, 'defautSec': 1, 'conduite': 'irrigue', 'surface': 1000}
    ctx, pg, errs = t.nouveau(cloud=False, scheme='dark', w=1100, h=900, reduced=True, tour_vu=False, etat=st, attente=3200)
    ok(pg.locator('.tour-invite').count() == 1 and pg.evaluate(ETAT_TOUR) is None, 'profil existant : une invitation, pas de visite automatique')
    pg.locator('#tiNon').click(); pg.wait_for_timeout(200)
    ok(pg.locator('.tour-invite').count() == 0 and pg.evaluate("() => localStorage.getItem('cmg-tour-v1')") == '1', '« Non merci » ferme l’invitation et s’en souvient')
    pg.evaluate("() => { document.getElementById('settings').open = true; }"); pg.wait_for_timeout(200)
    pg.locator('#tourAgain').click(); pg.wait_for_timeout(700)
    ok((pg.evaluate(ETAT_TOUR) or {}).get('n') == '1 sur 4', '« Revoir la visite guidée » (réglages) relance la visite')
    pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(500); pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(500)
    ok((pg.evaluate(ETAT_TOUR) or {}).get('n') == '3 sur 4', 'flèche droite deux fois : étape 3')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    ok(pg.evaluate(ETAT_TOUR) is None and pg.evaluate("() => getComputedStyle(document.body).overflow") != 'hidden', 'Échap ferme la visite et rend le défilement')
    ok(errs == [], 'aucune erreur %s' % errs[:2]); ctx.close()

    # ---- 3. déjà vue : rien ne s'affiche
    ctx, pg, errs = t.nouveau(cloud=False, scheme='dark', etat=st, tour_vu=True, attente=3200)
    ok(pg.locator('.tour-invite').count() == 0 and pg.evaluate(ETAT_TOUR) is None, 'visite déjà vue : ni invitation ni visite')
    ctx.close()


# ---------------------------------------------------------------- Pro
CFG_ON = "window.CMG_CONFIG={supabaseUrl:'https://faux.supabase.co',supabaseAnonKey:'faux',pro:{actif:true,prix:{vendeur:{mois:'2,99 €',an:'29 €'},pro:{mois:'5,99 €',an:'49 €'}},essaiJours:30,graceJours:14,gratuit:%s,payant:%s,achatDansTWA:false}};"
FAUX = """
window.__calls = [];
window.supabase = {createClient: () => { const SC = window.__SC || {}, calls = window.__calls;
  const chain = table => { let op = 'select';
    const res = single => { if (table === 'abonnements') return SC.aboError ? {data: null, error: {message: 'offline'}} : {data: SC.abo || null, error: null};
                            if (op === 'upsert' || op === 'delete') return {data: null, error: null}; return {data: single ? null : [], error: null}; };
    const c = {select(){return c}, eq(){return c}, in(){return c}, delete(){op = 'delete'; calls.push([table, 'delete']); return c}, upsert(){op = 'upsert'; calls.push([table, 'upsert']); return c},
               maybeSingle(){return Promise.resolve(res(true))}, then(a, b){return Promise.resolve(res(false)).then(a, b)}}; return c; };
  return {auth: {onAuthStateChange(cb){ setTimeout(() => cb('INITIAL_SESSION', SC.user ? {user: SC.user} : null), 0); return {data: {subscription: {}}}; },
                 getSession: async () => ({data: {session: SC.user ? {access_token: 't'} : null}}), signOut: async () => {}},
          from: chain, rpc: async () => ({error: null}),
          functions: {invoke: async (nom, o) => { calls.push(['fn', nom, o && o.body && o.body.plan, o && o.body && o.body.offre]); return {data: {url: '#stripe-' + nom}, error: null}; }}}; }};
"""
LECTURE = """() => ({
  cartes: document.querySelectorAll('#recoList .rcard').length, btnPlus: (document.querySelector('#recoMoreBtn') || {}).textContent, btnVisible: !document.querySelector('#recoMoreBtn').hidden,
  verrous: [...document.querySelectorAll('.pro-lock')].map(e => e.id).sort(), gates: document.querySelectorAll('.pro-gate').length,
  estPro: window.PRO && PRO.estPro(), actif: window.PRO && PRO.actif, compteBloc: !document.querySelector('#proCompte').hidden, statut: document.querySelector('#proStatut').textContent })"""
MODALE = "() => { const m = document.querySelector('.pro-modal'); return !!m && !m.hidden; }"
ANCIEN_PAYANT = "['liste_complete','tri_concurrence','alertes','marches','calendrier_annee','detail_culture']"   # par défaut ces fonctions sont gratuites ; les premiers tests les remettent en Pro pour vérifier tous les verrous
FONCTIONS = {'accAnnee', 'accFerme', 'accPlan', 'detail', 'vendre'}   # « detail » : la fiche détaillée d'une culture (les chiffres de référence restent gratuits)


def futur(jours): return INSTANT_S + jours * 86400
def iso(s): import time; return time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime(s))


def pro(t):
    ok = t.ok

    def scen(sc, gratuit='[]', cache=None, payant=ANCIEN_PAYANT):
        init = ["localStorage.setItem('cmg-tour-v1','1');", PARCOURS_VU,
                "localStorage.setItem('%s', JSON.stringify(%s)); window.__SC = %s;" % (KEY, json.dumps({'onboarded': True, 'defautSec': 1, 'conduite': 'irrigue', 'surface': 1000}), json.dumps(sc))]
        if cache: init.append("localStorage.setItem('cmg-pro-v1', JSON.stringify(%s));" % json.dumps(cache))
        init.append(FAUX)
        ctx = t.contexte(w=1100, h=1000, init=init, routes={'**/js/config.js': lambda r: r.fulfill(body=CFG_ON % (gratuit, payant), content_type='application/javascript'),
                                                           '**/cdn.jsdelivr.net/**': lambda r: r.fulfill(body='', content_type='application/javascript')})
        pg, errs = t.page(ctx); pg.goto(t.BASE); pg.wait_for_timeout(2500)
        r = pg.evaluate(LECTURE); r['erreurs'] = errs
        return ctx, pg, r

    U = {'id': 'u1', 'email': 'ag@exemple.fr'}
    # ---- 1. déconnecté, facturation active
    ctx, pg, r = scen({'user': None})
    ok(r['cartes'] == 3 and r['btnVisible'] and (r['btnPlus'] or '').startswith('Voir les ') and (r['btnPlus'] or '').endswith(' autres légumes avec Je vends'), 'déconnecté : 3 cartes et bouton « Voir les N autres légumes avec Je vends » (%s)' % r['btnPlus'])
    ok(FONCTIONS <= set(r['verrous']) and r['gates'] >= 6 and not r['estPro'] and r['actif'], 'déconnecté : les fonctions Pro sont verrouillées (%s)' % [v for v in r['verrous'] if v])
    ok(not r['compteBloc'], 'déconnecté : pas de bloc abonnement')
    ok(pg.evaluate("() => !document.getElementById('cAvantages').hidden && document.querySelectorAll('#cAvantages span').length === 3"), 'facturation ouverte : le panneau de compte résume les avantages en trois pastilles (premier mois offert, sans carte, suppression à tout moment)')
    t.fiche(pg, 'tomate'); pg.wait_for_timeout(200)
    ref = pg.evaluate("() => ({identite: document.querySelectorAll('#dIdent > dl.refs > .rf').length, visible: document.getElementById('dIdent').offsetParent !== null, chiffresCaches: document.getElementById('dRef').offsetParent === null, verrou: document.getElementById('detail').classList.contains('pro-lock'), porte: !!document.querySelector('#detail > .pro-gate'), calendrierCache: getComputedStyle(document.getElementById('dAnn')).display === 'none'})")
    ok(ref['identite'] == 3 and ref['visible'] and ref['verrou'] and ref['porte'] and ref['calendrierCache'] and ref['chiffresCaches'], 'déconnecté : la fiche d’identité de la tomate est visible ; « quand planter » et « Tous les chiffres » (dont les chiffres de référence) sont derrière la porte Pro (%s)' % ref)
    pg.locator('#recoMoreBtn').click(); pg.wait_for_timeout(300)
    m = pg.evaluate("() => ({ouvert: !document.querySelector('.pro-modal').hidden, bouton: document.querySelector('#proGo').textContent, essai: document.querySelector('#proEssai').textContent, liste: document.querySelectorAll('#proList li').length})")
    ok(m['ouvert'] and m['bouton'] == 'Créer un compte gratuit' and 'premier mois' in m['essai'] and m['liste'] >= 5, 'fenêtre des formules : « Créer un compte gratuit », premier mois offert, %d avantages' % m['liste'])
    pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
    ok(not pg.evaluate(MODALE), 'Échap ferme la fenêtre Pro')
    pg.locator('#tri button[data-v=prix]').click(); pg.wait_for_timeout(200)
    ok(pg.evaluate(MODALE) and pg.evaluate("() => (JSON.parse(localStorage.getItem('%s')).tri || 'gain')" % KEY) == 'gain', 'le tri « concurrence » ouvre la fenêtre Pro et ne change pas le tri')
    ok(r['erreurs'] == [], 'aucune erreur %s' % r['erreurs'][:2]); ctx.close()

    # ---- 2. connecté, sans abonnement (gratuit)
    ctx, pg, r = scen({'user': U, 'abo': None})
    ok(r['compteBloc'] and r['statut'] == 'Vous utilisez la version gratuite.' and not r['estPro'] and FONCTIONS <= set(r['verrous']), 'connecté sans abonnement : version gratuite, fonctions verrouillées')
    pg.locator('#recoMoreBtn').click(); pg.wait_for_timeout(300)
    ok(pg.locator('#proGo').text_content() == 'Choisir Je vends' and pg.locator('#proOffres [aria-checked=true]').get_attribute('data-offre') == 'vendeur', 'la liste complète ouvre la formule « Je vends » : « Choisir Je vends »')
    pg.locator('#proGo').click(); pg.wait_for_timeout(400)
    appels = pg.evaluate("() => window.__calls")
    ok(appels == [['fn', 'create-checkout', 'an', 'vendeur']], '« Choisir Je vends » appelle le paiement (create-checkout, formule annuelle, offre vendeur) : %s' % appels)
    pg.evaluate("() => { window.__calls.length = 0; }"); pg.locator('#proOffres [data-offre=pro]').click(); pg.wait_for_timeout(200)
    ok(pg.locator('#proGo').text_content() == 'Passer à Pro' and 'Tout ce qui est dans « Je vends »' in pg.locator('#proList').inner_text() and '49 €' in pg.locator('#proPlans').inner_text(), 'choisir « J’organise (Pro) » : bouton « Passer à Pro », liste du Pro, prix du Pro')
    pg.locator('#proPlans [data-plan=mois]').click(); pg.locator('#proGo').click(); pg.wait_for_timeout(400)
    ok(pg.evaluate("() => window.__calls") == [['fn', 'create-checkout', 'mois', 'pro']], 'Pro mensuel appelle create-checkout avec l’offre pro : %s' % pg.evaluate("() => window.__calls"))
    ok('carte bancaire' in pg.locator('#proPaie').inner_text() and 'Apple Pay' in pg.locator('#proPaie').inner_text() and 'Google Pay' in pg.locator('#proPaie').inner_text() and 'PayPal' in pg.locator('#proPaie').inner_text(), 'la fenêtre dit quels moyens de paiement sont proposés (carte, Apple Pay, Google Pay, PayPal)'); ctx.close()

    # ---- 3. Pro actif (carte bancaire)
    ab = {'statut': 'active', 'plan': 'mois', 'periode_fin': iso(futur(20)), 'annule_en_fin_de_periode': False, 'source': 'stripe'}
    ctx, pg, r = scen({'user': U, 'abo': ab})
    ok(r['estPro'] and r['verrous'] == [] and r['gates'] == 0 and 'SmartGarden Pro mensuel' in r['statut'], 'Pro actif : plus aucun verrou (%s)' % r['statut'])
    pg.locator('#recoMoreBtn').click(); pg.wait_for_timeout(300)
    ok(pg.locator('#recoList .rcard').count() == 6 and not pg.evaluate(MODALE), '« Voir plus » montre 6 cartes sans fenêtre Pro'); ctx.close()

    # ---- 4. Pro échu depuis 10 jours
    ctx, pg, r = scen({'user': U, 'abo': dict(ab, periode_fin=iso(futur(-10)))})
    ok(not r['estPro'] and r['cartes'] == 3 and FONCTIONS <= set(r['verrous']), 'Pro échu depuis 10 jours : retour à la version gratuite'); ctx.close()

    # ---- 5, 6, 7. hors ligne
    base = dict(ab, uid='u1')
    ctx, pg, r = scen({'user': U, 'aboError': True}, cache=dict(base, verifie_le=int(futur(-5) * 1000)))
    ok(r['estPro'] and r['verrous'] == [], 'hors ligne, dernière vérification il y a 5 jours (grâce de 14 jours) : Pro gardé'); ctx.close()
    ctx, pg, r = scen({'user': U, 'aboError': True}, cache=dict(base, verifie_le=int(futur(-20) * 1000)))
    ok(not r['estPro'] and FONCTIONS <= set(r['verrous']), 'hors ligne, dernière vérification il y a 20 jours : verrouillé'); ctx.close()
    ctx, pg, r = scen({'user': U, 'aboError': True}, cache=dict(base, verifie_le=int(futur(3) * 1000)))
    ok(not r['estPro'], 'horloge reculée (vérification « dans le futur ») : verrouillé'); ctx.close()

    # ---- 8. fonctions rendues gratuites par la configuration
    ctx, pg, r = scen({'user': None}, gratuit="['carnet','verger']")
    ok('accFerme' in r['verrous'], 'config « gratuit: [verger] » : Ma ferme reste verrouillée')
    t.fiche(pg, 'ananas'); verrou = lambda: pg.evaluate("() => document.getElementById('detail').classList.contains('pro-lock')")
    ok(not verrou(), 'config « gratuit: [verger] » : la fiche détaillée d’un fruit s’ouvre')
    t.fiche(pg, 'tomate'); ok(verrou(), 'config « gratuit: [verger] » : la fiche détaillée d’un légume reste verrouillée')
    ctx.close()

    # ---- 9. essais et formules
    ctx, pg, r = scen({'user': U, 'abo': dict(ab, source='essai', plan=None)})
    ok(r['estPro'] and r['statut'].startswith('Essai gratuit de SmartGarden Pro'), 'ancien essai Pro (sans mention de formule) : Pro actif (%s)' % r['statut'][:60]); ctx.close()
    vend = {'statut': 'trialing', 'plan': None, 'offre': 'vendeur', 'periode_fin': iso(futur(20)), 'annule_en_fin_de_periode': False, 'source': 'essai'}
    ctx, pg, r = scen({'user': U, 'abo': vend})
    ok(not r['estPro'] and r['statut'].startswith('Premier mois offert, formule Je vends') and {'accFerme', 'accPlan'} <= set(r['verrous']) and not ({'accAnnee', 'vendre'} & set(r['verrous'])), 'premier mois offert (« Je vends ») : « Où vendre » et le calendrier ouverts, Ma ferme et le plan de l’année restent Pro (%s)' % r['verrous'])
    pg.locator('#recoMoreBtn').click(); pg.wait_for_timeout(300)
    ok(pg.locator('.pro-modal').is_hidden() and pg.locator('#recoList .rcard').count() == 6, 'premier mois offert : « Voir plus » montre 6 cartes sans fenêtre')
    pg.evaluate("() => PRO.ouvrir('ferme')"); pg.wait_for_timeout(300)
    ok(pg.locator('#proOffres [aria-checked=true]').get_attribute('data-offre') == 'pro' and pg.locator('#proGo').text_content() == 'Passer à Pro' and 'premier mois' in pg.locator('#proEssai').inner_text() + pg.locator('#proOv').inner_text(), 'Ma ferme ouvre la formule Pro, « Passer à Pro » ; la formule « Je vends » rappelle le premier mois offert'); ctx.close()
    ctx, pg, r = scen({'user': U, 'abo': dict(vend, periode_fin=iso(futur(-10)))})
    ok(not r['estPro'] and 'premier mois offert est terminé' in r['statut'] and r['cartes'] == 3 and FONCTIONS <= set(r['verrous']), 'premier mois terminé : retour au gratuit, avec un message clair (%s)' % r['statut'][:70]); ctx.close()
    abv = {'statut': 'active', 'plan': 'an', 'offre': 'vendeur', 'periode_fin': iso(futur(100)), 'annule_en_fin_de_periode': False, 'source': 'stripe'}
    ctx, pg, r = scen({'user': U, 'abo': abv})
    ok('La formule Je vends annuelle. Renouvelée le' in r['statut'] and {'accFerme', 'accPlan'} <= set(r['verrous']) and 'vendre' not in r['verrous'], 'abonné « Je vends » : formule annuelle, Pro toujours verrouillé (%s)' % r['statut'])
    pg.evaluate("() => PRO.ouvrir('ferme')"); pg.wait_for_timeout(300)
    ok(pg.locator('#proGo').text_content() == 'Gérer mon abonnement' and pg.locator('#proPlans').is_hidden() and 'changer de formule' in pg.locator('#proEssai').inner_text(), 'abonné « Je vends » devant Pro : on l’envoie vers « Gérer mon abonnement » (changement de formule dans le portail)')
    pg.locator('#proGo').click()
    try: pg.wait_for_function("() => (window.__calls || []).some(c => c[0] === 'fn' && c[1] === 'billing-portal')", timeout=8000)   # attend l'appel, pas un délai fixe (le test était instable)
    except Exception: pass
    ok(pg.evaluate("() => window.__calls")[-1][:2] == ['fn', 'billing-portal'], 'le portail de facturation s’ouvre (%s)' % pg.evaluate("() => JSON.stringify(window.__calls.slice(-4))"))
    pg.evaluate("() => { window.__calls.length = 0; }"); pg.locator('.pro-x').click(); pg.wait_for_timeout(200)
    pg.locator('#ftSuppr').scroll_into_view_if_needed(); pg.locator('#ftSuppr').click(); pg.wait_for_timeout(500)
    pg.locator('#cSupprBtn').click(); pg.wait_for_timeout(200)
    ok('résilié en même temps' in pg.locator('#cMsg3').inner_text() and 'sans nouveau prélèvement' in pg.locator('#cMsg3').inner_text(), 'supprimer son compte avec un abonnement : l’appli prévient qu’il est résilié en même temps, sans nouveau prélèvement')
    pg.locator('#cSupprBtn').click(); pg.wait_for_timeout(600)
    ok(['fn', 'delete-account'] in [c[:2] for c in pg.evaluate("() => window.__calls")] and 'supprimés' in pg.locator('#cMsg').inner_text(), 'confirmé : la fonction delete-account (résiliation puis suppression) est appelée, et le compte est supprimé')
    ctx.close()

    # ---- 10. réglage d'origine : « Je démarre » gratuit sans compte ; « Je vends » et Pro derrière un abonnement
    ctx, pg, r = scen({'user': U, 'abo': None}, payant='[]')
    ok({'accFerme', 'accPlan', 'vendre'} <= set(r['verrous']) and not ({'accAnnee', 'detail'} & set(r['verrous'])), 'gratuit d’origine : le calendrier annuel et la fiche d’un légume restent ouverts ; « Où vendre », Ma ferme et le plan de l’année demandent une formule (%s)' % r['verrous'])
    ok((r['btnPlus'] or '').endswith('avec Je vends'), 'gratuit d’origine : la liste complète est dans « Je vends »')
    t.fiche(pg, 'ananas'); pg.wait_for_timeout(200)
    ok(pg.evaluate("() => document.getElementById('detail').classList.contains('pro-lock')"), 'gratuit d’origine : le détail d’un arbre fruitier reste Pro')
    ctx.close()
    ctx, pg, r = scen({'user': U, 'abo': None}, payant="['calendrier_annee']")
    ok('accAnnee' in r['verrous'], 'config « payant: [calendrier_annee] » : le calendrier annuel passe dans « Je vends »'); ctx.close()
    ctx, pg, r = scen({'user': U, 'abo': vend}, payant='[]', gratuit="['marches']")
    ok('vendre' not in r['verrous'], 'config « gratuit: [marches] » : « Où vendre » est ouvert à tous'); ctx.close()


def tester(t):
    for f in (visite, pro):
        print('  -- ' + f.__doc__ if f.__doc__ else '  -- ' + f.__name__, flush=True)
        f(t)
