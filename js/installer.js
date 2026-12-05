/* Bouton « Installer l'appli »
   - Android et ordinateur (Chrome, Edge…) : ouvre l'invite d'installation du navigateur.
   - iPhone et iPad : affiche comment l'ajouter à l'écran d'accueil (Apple ne propose pas d'invite).
   - Caché quand l'appli est déjà installée ou ouverte depuis le Play Store. */
(function(){
  'use strict';
  // Mode hors connexion : enregistrer le service worker (ici et non dans la page, pour que la politique de sécurité interdise tout script en ligne)
  if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  const btn = document.getElementById('installBtn'), aide = document.getElementById('installAide');
  if (!btn || !aide) return;
  const installee = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true || document.referrer.startsWith('android-app://');
  if (installee) return;

  let invite = null;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios) btn.hidden = false;

  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); invite = e; btn.hidden = false; });
  window.addEventListener('appinstalled', () => { invite = null; btn.hidden = true; aide.hidden = true; });

  btn.addEventListener('click', async () => {
    if (invite) {
      invite.prompt();
      const choix = await invite.userChoice.catch(() => null);
      invite = null;
      if (choix && choix.outcome === 'accepted') btn.hidden = true;
      return;
    }
    if (ios) {
      aide.textContent = 'Sur iPhone ou iPad : touchez le bouton Partager (le carré avec une flèche vers le haut), puis « Sur l’écran d’accueil ».';
      aide.hidden = !aide.hidden;
    }
  });
})();
