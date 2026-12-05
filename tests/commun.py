"""Outils communs aux tests de navigateur : serveur local, navigateur, horloge figée, vérifications.

Rien à configurer : le dossier du projet est servi tel quel sur un port libre, et l'horloge de la page
est figée sur le mardi 1er décembre 2026 (heure de Cayenne), pour que les résultats ne changent pas avec la date.
Variable facultative : CHROME_PATH (chemin d'un Chrome ou Chromium déjà installé, sinon celui de Playwright).
"""
import functools, http.server, json, os, re, socketserver, threading
from pathlib import Path

DOSSIER = Path(__file__).resolve().parent
RACINE = DOSSIER.parent
INSTANT = '2026-12-01T12:00:00-03:00'        # midi à Cayenne
INSTANT_S = 1796137200                         # le même instant, en secondes (époque Unix)
MOCK = (DOSSIER / 'mock_supabase.js').read_text(encoding='utf-8')
CFG = "window.CMG_CONFIG={supabaseUrl:'https://test.supabase.co',supabaseAnonKey:'anon-test',auth:{google:true,apple:true},pro:{actif:false}};"
CFG_PRO = CFG.replace('actif:false', 'actif:true')
# Configuration « d'origine » (sans Supabase, tout ouvert) : les tests hors comptes n'utilisent JAMAIS votre vrai js/config.js,
# pour ne pas changer de résultat le jour où vous y mettez vos vraies clés.
CFG_ORIGINE = "window.CMG_CONFIG={supabaseUrl:'VOTRE_URL_SUPABASE',supabaseAnonKey:'VOTRE_CLE_ANON_SUPABASE',auth:{google:false,apple:false},pro:{actif:false,prix:{mois:'5,99 €',an:'49 €'},essaiJours:14,graceJours:14,gratuit:[],achatDansTWA:false}};"
CLES_PROFIL = ['calendrier-maraicher-guyane-v3', 'calendrier-maraicher-guadeloupe-v1', 'calendrier-maraicher-martinique-v1', 'calendrier-maraicher-reunion-v1']


def _sans_sri(route):
    rep = route.fetch()
    route.fulfill(response=rep, body=re.sub(r'\sintegrity="[^"]*"', '', rep.text()))


class _Serveur(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


GUIDES_PARCOURS = ['now', 'fiches', 'vendre', 'planAn', 'annee', 'ferme', 'climat', 'reglages']   # les rubriques qui ont un tutoriel (js/parcours.js)


PARCOURS_VU = "localStorage.setItem('cmg-parcours-v2', '%s');" % json.dumps({'vus': {k: 1 for k in GUIDES_PARCOURS}, 'faits': {}, 'masque': 1, 'rappel': 4000000000000})


class Banc:
    """Ce qui est passé à chaque suite : navigateur, adresse de l'appli, vérifications."""

    def __init__(self, navigateur, detail=False):
        socketserver.ThreadingTCPServer.allow_reuse_address = True
        self.srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(_Serveur, directory=str(RACINE)))
        threading.Thread(target=self.srv.serve_forever, daemon=True).start()
        self.b = navigateur
        self.detail = detail
        self.BASE = 'http://127.0.0.1:%d/index.html' % self.srv.server_address[1]
        self.suite = ''
        self.resultats = []                   # (suite, réussi, message)

    def fermer(self): self.srv.shutdown(); self.srv.server_close()

    # ---- vérifications
    def ok(self, cond, msg):
        cond = bool(cond)
        self.resultats.append((self.suite, cond, msg))
        print(('  OK     ' if cond else '  ÉCHEC  ') + msg, flush=True)
        return cond

    def info(self, *a):
        if self.detail: print('         ' + ' '.join(str(x) for x in a), flush=True)

    # ---- navigateur
    def contexte(self, w=390, h=844, scheme='light', touch=False, scale=None, reduced=False, init=None, routes=None, sans_sri=True):
        """Contexte propre : horloge figée, fuseau de Cayenne, pas de service worker."""
        kw = dict(viewport={'width': w, 'height': h}, service_workers='block', timezone_id='America/Cayenne', locale='en-US', color_scheme=scheme)  # langue fixée : mêmes résultats sur toutes les machines
        if touch: kw['has_touch'] = True
        if scale: kw['device_scale_factor'] = scale
        if reduced: kw['reduced_motion'] = 'reduce'
        ctx = self.b.new_context(**kw)
        ctx.clock.install(time=INSTANT)
        # Le vrai script Supabase est verrouillé par une empreinte (SRI) : le faux script des tests en a une autre, on la retire de la page servie.
        # (sans_sri=False garde la page telle quelle, pour les tests qui vérifient l'empreinte)
        if sans_sri: ctx.route('**/index.html*', _sans_sri)
        for js in (init or []): ctx.add_init_script(js)
        for motif, rep in (routes or {}).items(): ctx.route(motif, rep)
        return ctx

    def page(self, ctx):
        pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)[:200]))
        pg.on('console', lambda m: errs.append('CONSOLE ' + m.text[:200]) if m.type == 'error' and 'Failed to load resource' not in m.text and 'fonts' not in m.text else None)
        ctx.clock.resume()                    # l'horloge part de l'instant figé puis avance normalement
        return pg, errs

    def nouveau(self, cloud=True, q='', scheme='light', w=390, h=844, grant=True, pro=False, touch=False, scale=None, reduced=False, etat=None, tour_vu=True, attente=1800, parcours_vu=None):  # etat : profil de départ (None = déjà configuré, False = première visite) ; parcours_vu : petits guides de rubrique déjà lus et « premiers pas » masqués (par défaut comme tour_vu)
        """Ouvre l'appli avec un profil déjà configuré. cloud=True : faux Supabase (comptes) ; False : mode local."""
        init = []
        if tour_vu: init.append("localStorage.setItem('cmg-tour-v1','1');")
        if tour_vu if parcours_vu is None else parcours_vu:
            init.append("localStorage.setItem('cmg-parcours-v2', %s);" % json.dumps(json.dumps({'vus': {k: 1 for k in GUIDES_PARCOURS}, 'faits': {}, 'masque': 1, 'rappel': 4000000000000})))
        if etat is not False:                 # etat=False : première visite, aucun profil enregistré
            profil = json.dumps(json.dumps(etat if etat is not None else {'onboarded': True}))
            init.append("(()=>{%s.forEach(x=>{if(!localStorage.getItem(x))localStorage.setItem(x,%s)});})();" % (json.dumps(CLES_PROFIL), profil))
        routes = {}
        if cloud:
            routes['**/@supabase/supabase-js@**'] = lambda r: r.fulfill(status=200, content_type='application/javascript', body=MOCK)
            routes['**/js/config.js'] = lambda r: r.fulfill(status=200, content_type='application/javascript', body=CFG_PRO if pro else CFG)
        else:
            routes.update(self.routes_locales())
        ctx = self.contexte(w=w, h=h, scheme=scheme, touch=touch, scale=scale, reduced=reduced, init=init, routes=routes)
        if grant:
            ctx.set_geolocation({'latitude': 4.9372, 'longitude': -52.3260, 'accuracy': 8}); ctx.grant_permissions(['geolocation'])
        pg, errs = self.page(ctx)
        pg.goto(self.BASE + q); pg.wait_for_timeout(attente)
        return ctx, pg, errs

    def routes_locales(self):
        """Pas de Supabase et configuration d'origine."""
        return {'**/@supabase/supabase-js@**': lambda r: r.abort(),
                '**/js/config.js': lambda r: r.fulfill(status=200, content_type='application/javascript', body=CFG_ORIGINE)}

    def calls(self, pg, fn=None):
        c = pg.evaluate("() => window.__sb.calls")
        return [x for x in c if fn is None or x['fn'] == fn]

    def etat(self, pg): return pg.evaluate("() => window.CMG.etat()")

    def ouvrir(self, pg, *ids):
        pg.evaluate("(ids) => ids.forEach(i => { const d = document.getElementById(i); if (d) d.open = true; })", list(ids)); pg.wait_for_timeout(400)

    def cultures(self, pg):
        """Identifiants de toutes les cultures du menu « Légume ou fruit » de « Fiche d’un fruit ou d’un légume », dans l'ordre du menu."""
        return pg.evaluate("() => [...document.querySelectorAll('#dCrop option')].map(o => o.value)")

    def fiche(self, pg, culture, attente=120):
        """Affiche la fiche d'une culture comme la personne : on la choisit dans le menu déroulant « Légume ou fruit »."""
        pg.select_option('#dCrop', culture)
        pg.wait_for_timeout(attente)
