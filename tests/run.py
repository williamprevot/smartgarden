"""Lance tous les tests du projet.

    python tests/run.py                  tout (vérifications du code, modèle de calcul, tests Chrome)
    python tests/run.py calendrier       une ou plusieurs suites seulement (voir SUITES ci-dessous)
    python tests/run.py --detail         affiche aussi les détails utiles pour comprendre un échec
    python tests/run.py --rapide         sans le modèle de calcul (le plus long, une minute)
    python tests/run.py --maj-modele     réécrit les références du modèle (quand VOUS le changez exprès)

Prérequis : Python 3, Node 18+, et  pip install playwright  puis  playwright install chromium
(ou CHROME_PATH=/chemin/vers/chrome pour utiliser un Chrome déjà installé).
Le code de sortie est 0 si tout passe, 1 sinon : c'est ce que lit GitHub Actions.
"""
import importlib, os, subprocess, sys, time
from pathlib import Path

DOSSIER = Path(__file__).resolve().parent
sys.path.insert(0, str(DOSSIER))
SUITES_NODE = {'statique': ['statique.js'], 'webhook': ['webhook.js'], 'modele': ['modele.js', 'verifier']}
SUITES_CHROME = ['calendrier', 'fiches', 'etapes', 'pied', 'parcelle', 'ferme', 'comptes', 'visite_pro', 'parcours', 'territoires', 'securite']
TOUTES = list(SUITES_NODE) + SUITES_CHROME


def main():
    args = sys.argv[1:]
    detail = '--detail' in args
    if '--maj-modele' in args:
        sys.exit(subprocess.call(['node', str(DOSSIER / 'modele.js'), 'maj']))
    choix = [a for a in args if not a.startswith('--')]
    for c in choix:
        if c not in TOUTES: sys.exit('Suite inconnue : %s. Suites : %s' % (c, ', '.join(TOUTES)))
    suites = choix or [s for s in TOUTES if not ('--rapide' in args and s == 'modele')]
    echecs, debut = [], time.time()

    for s in [s for s in suites if s in SUITES_NODE]:
        print('\n== %s ==' % s, flush=True)
        code = subprocess.call(['node'] + [str(DOSSIER / SUITES_NODE[s][0])] + SUITES_NODE[s][1:])
        if code: echecs.append(s)

    chrome = [s for s in suites if s in SUITES_CHROME]
    if chrome:
        from playwright.sync_api import sync_playwright
        from commun import Banc
        with sync_playwright() as p:
            kw = {'args': ['--no-sandbox']}
            if os.environ.get('CHROME_PATH'): kw['executable_path'] = os.environ['CHROME_PATH']
            nav = p.chromium.launch(**kw)
            banc = Banc(nav, detail)
            for s in chrome:
                print('\n== %s ==' % s, flush=True)
                banc.suite = s
                for essai in (1, 2):
                    debut_suite = len(banc.resultats)
                    try:
                        importlib.import_module('test_' + s).tester(banc)
                    except Exception as e:                   # une exception = un test qui n'a pas pu aller au bout
                        import traceback; traceback.print_exc()
                        banc.ok(False, 'la suite %s s\'est arrêtée sur une erreur : %s' % (s, str(e)[:200]))
                    rate = any(not r[1] for r in banc.resultats[debut_suite:])
                    if rate and essai == 1 and os.environ.get('CI'):
                        # sur les machines lentes de GitHub, un test peut être en retard : un second essai, signalé
                        print('\n  (suite %s en échec : second essai, car on est sur GitHub)\n' % s, flush=True)
                        del banc.resultats[debut_suite:]; continue
                    if rate: echecs.append(s)
                    elif essai == 2: print('  ATTENTION : la suite %s n\'a réussi qu\'au second essai (test instable)' % s, flush=True)
                    break
            nav.close(); banc.fermer()
        n = len(banc.resultats); mauvais = [r for r in banc.resultats if not r[1]]
        print('\nTests Chrome : %d vérifications, %d échec(s)' % (n, len(mauvais)))
        for suite, _, msg in mauvais: print('  ÉCHEC [%s] %s' % (suite, msg))

    print('\n' + ('TOUT PASSE' if not echecs else 'ÉCHEC dans : ' + ', '.join(sorted(set(echecs)))) + '  (%.0f s)' % (time.time() - debut))
    sys.exit(1 if echecs else 0)


if __name__ == '__main__':
    main()
