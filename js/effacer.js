/* Effacer les données SmartGarden de cet appareil (réglages, ferme, visite guidée, cache Pro).
   Sert au bouton de la page Confidentialité et à celui de « Mon compte ».
   Ne touche à rien d'autre sur le téléphone : seules les clés de SmartGarden sont retirées. */
(function(){
  'use strict';
  const DEBUT = ['calendrier-maraicher-', 'cmg-', 'sb-'];       // sb- : session de connexion Supabase
  window.CMG_EFFACER = function(){
    let n = 0;
    try {
      Object.keys(localStorage).forEach(k => { if (DEBUT.some(d => k.indexOf(d) === 0)) { localStorage.removeItem(k); n++; } });
      Object.keys(sessionStorage).forEach(k => { if (k.indexOf('cmg-') === 0) sessionStorage.removeItem(k); });
    } catch(e){}
    return n;
  };

  // Bouton de la page Confidentialité (en deux temps)
  const b = document.getElementById('effacerLocal'), m = document.getElementById('effacerMsg');
  if (b && m) {
    let pret = false;
    b.addEventListener('click', () => {
      if (!pret) { pret = true; b.textContent = 'Confirmer : tout effacer sur cet appareil'; b.className = 'bt confirm'; return; }
      const n = window.CMG_EFFACER();
      pret = false; b.textContent = 'Effacer les données de cet appareil'; b.className = 'bt';
      m.textContent = n ? 'Fait : les données de cet appareil sont effacées.' : 'Rien à effacer sur cet appareil.';
    });
  }
})();
