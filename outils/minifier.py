"""Construit une copie allégée du site dans dist/ (JS et CSS minifiés avec esbuild). Les sources restent lisibles et ne sont jamais modifiées.

Usage : python outils/minifier.py            (esbuild doit être installé : npm i -g esbuild, ou npx esbuild)
Mettre en ligne le dossier dist/ à la place de la racine. Les tests, outils et notes ne sont pas copiés."""
import os, shutil, subprocess, sys
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
DIST = RACINE / 'dist'
COPIER = ['index.html', 'cgv.html', 'confidentialite.html', 'mentions-legales.html', 'manifest.webmanifest', 'robots.txt', 'sw.js', '_headers', 'LICENSE', 'img', 'data']


def esbuild():
    for c in (shutil.which('esbuild'), '/opt/npm-tools/node_modules/.bin/esbuild'):
        if c and os.path.exists(c): return [c]
    return ['npx', '--no-install', 'esbuild']


def main():
    if DIST.exists(): shutil.rmtree(DIST)
    DIST.mkdir()
    for nom in COPIER:
        src = RACINE / nom
        if not src.exists(): continue
        (shutil.copytree if src.is_dir() else shutil.copy2)(src, DIST / nom)
    (DIST / 'js').mkdir(); (DIST / 'js' / 'territoires').mkdir(); (DIST / 'css').mkdir()
    fichiers = [(f, 'js/' + f.name) for f in sorted((RACINE / 'js').glob('*.js'))] + \
               [(f, 'js/territoires/' + f.name) for f in sorted((RACINE / 'js' / 'territoires').glob('*.js'))] + \
               [(RACINE / 'css' / 'styles.css', 'css/styles.css'), (RACINE / 'sw.js', 'sw.js')]
    avant = apres = 0
    for src, rel in fichiers:
        sortie = DIST / rel
        r = subprocess.run(esbuild() + [str(src), '--minify', '--legal-comments=none', '--charset=utf8', '--outfile=' + str(sortie), '--log-level=warning'], capture_output=True, text=True)
        if r.returncode: sys.exit('esbuild a échoué sur %s : %s' % (rel, r.stderr[:300]))
        avant += src.stat().st_size; apres += sortie.stat().st_size
    print('dist/ construit : %d fichiers JS/CSS, %d octets -> %d octets (%.0f %%)' % (len(fichiers), avant, apres, 100 * apres / avant))


if __name__ == '__main__':
    main()
