"""Verrouille le script Supabase de index.html : version exacte + empreinte SRI recalculée sur le fichier réel.

Usage : python outils/verrouiller_supabase.py 2.120.0
(à lancer sur votre ordinateur, avec Internet ; ne demande aucun module à installer)

Pourquoi : le script Supabase vient d'un serveur public (jsDelivr). Avec une empreinte (« integrity »), le navigateur
refuse le fichier s'il a été modifié par quelqu'un d'autre : un pirate ne peut pas y glisser du code qui volerait les connexions.
Après un changement de version, relancez les tests (python tests/run.py) et publiez."""
import base64, hashlib, re, sys, urllib.request
from pathlib import Path

INDEX = Path(__file__).resolve().parent.parent / 'index.html'


def main():
    if len(sys.argv) != 2 or not re.fullmatch(r'\d+\.\d+\.\d+', sys.argv[1]):
        sys.exit('Donnez une version exacte, par exemple : python outils/verrouiller_supabase.py 2.120.0')
    version = sys.argv[1]
    url = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@%s/dist/umd/supabase.js' % version
    octets = urllib.request.urlopen(url, timeout=30).read()
    if len(octets) < 50000: sys.exit('Fichier trop petit (%d octets) : version inexistante ?' % len(octets))
    sri = 'sha256-' + base64.b64encode(hashlib.sha256(octets).digest()).decode()
    html = INDEX.read_text(encoding='utf-8')
    balise = ('<script src="%s" integrity="%s" crossorigin="anonymous" referrerpolicy="no-referrer" defer></script>' % (url, sri))
    nouveau, n = re.subn(r'<script src="https://cdn\.jsdelivr\.net/npm/@supabase/supabase-js@[^"]+"[^>]*></script>', balise, html)
    if n != 1: sys.exit('Balise Supabase introuvable dans index.html (%d trouvées).' % n)
    INDEX.write_text(nouveau, encoding='utf-8')
    print('index.html mis à jour : supabase-js %s, %s (%d octets)' % (version, sri, len(octets)))


if __name__ == '__main__':
    main()
