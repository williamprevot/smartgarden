/* Comptes et sauvegarde en ligne (Supabase).
   - Connexion par Google, par Apple (si activés dans js/config.js), par e-mail et mot de passe, ou par lien reçu par e-mail.
   - Réglages, parcelles, plantations et arbres de chaque agriculteur sauvegardés dans sa partie privée,
     séparément pour chaque territoire (Guyane, Guadeloupe, Martinique, La Réunion).
   - Archives (climat, carburant, El Niño, mercuriales) lues dans la table « archives ». */
(function(){
  'use strict';
  const cfg = window.CMG_CONFIG || {};
  const $ = s => document.querySelector(s);
  const configure = cfg.supabaseUrl && !/VOTRE/.test(cfg.supabaseUrl) && cfg.supabaseAnonKey && !/VOTRE/.test(cfg.supabaseAnonKey);
  if (!configure || !window.supabase || !window.CMG) return; // mode local : pas de comptes

  const sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
  const PRO = window.PRO || {a: () => true, utilisateur(){}, brancher(){}, abonnementPayantEnCours: () => false};
  PRO.brancher(sb);
  const TERR = window.CMG.territoire || 'guyane';
  const AUTH = cfg.auth || {};
  const REGLAGES = ['lieu','conso','fuel','profil','meca','hmod','trips','place','usure','conduite','surface','vendu','basse','mo','taux','pression','metric','scenario','cats','crop','vcrop','planches','planMode','suivi','parcelle','overrides','onboarded'];
  const TABLES = ['parcelles', 'plantations', 'arbres'];
  const FACULTATIVES = ['arbres'];       // base pas encore mise à jour (supabase/ferme.sql) : le reste continue de fonctionner
  const terrDe = r => (r && r.data && r.data.terr) || 'guyane';
  let user = null, applying = false, timer = null, supprime = false, veutSuppr = false;
  try { veutSuppr = sessionStorage.getItem('cmg-veut-suppr') === '1'; } catch(e){}

  /* ----- Archives partagées ----- */
  sb.from('archives').select('cle, contenu').then(({data, error}) => {
    if (error || !data || !data.length) return;
    window.CMG.archives(Object.fromEntries(data.map(r => [r.cle, r.contenu])));
  });

  /* ----- Interface du compte ----- */
  const btn = $('#compteBtn'), box = $('#compte');
  btn.hidden = false;
  const msg = (t, err) => { const m = $('#cMsg'); m.textContent = t; m.className = 'msg' + (err ? ' err' : ''); };
  function ouvrirCompte(suppr){
    box.hidden = false;
    veutSuppr = !!suppr && !user;
    try { sessionStorage.setItem('cmg-veut-suppr', veutSuppr ? '1' : ''); } catch(e){}
    $('#cSupprIntro').hidden = !veutSuppr;
    if (suppr && user) { const d = $('#cSuppr'); d.open = true; d.scrollIntoView({block:'center'}); }
    else { box.scrollIntoView({block:'start'}); (user ? $('#cLogout') : $('#cEmail')).focus({preventScroll:true}); }
  }
  btn.addEventListener('click', () => { if (box.hidden) ouvrirCompte(false); else box.hidden = true; });
  // Pied de page : « Supprimer mon compte » ouvre la suppression dans l'appli (sans réseau ou sans JavaScript, le lien mène à la page Confidentialité)
  const ftS = $('#ftSuppr'); if (ftS) ftS.addEventListener('click', e => { e.preventDefault(); ouvrirCompte(true); });

  function render(){
    btn.textContent = user ? 'Mon compte' : 'Se connecter';
    $('#compteOut').hidden = !!user; $('#compteIn').hidden = !user;
    $('#cOauth').hidden = !(AUTH.google || AUTH.apple); $('#cGoogle').hidden = !AUTH.google; $('#cApple').hidden = !AUTH.apple;
    if (user) { $('#cQui').textContent = user.email || 'votre compte'; $('#cSupprIntro').hidden = true; }
    $('#cPartage').checked = window.CMG.etat().partage !== false;
    const note = document.querySelector('#ferme > .note');
    if (note) note.textContent = user && PRO.a('sync') ? 'Votre ferme est sauvegardée dans votre compte : parcelles, cultures, arbres, récoltes et ventes. Les rendements, les prix et les mesures notés servent, de façon anonyme et regroupée, à améliorer le modèle pour tous (vous pouvez le refuser dans Mon compte).'
                                      : user ? 'Vos notes restent sur cet appareil. La sauvegarde en ligne est comprise dans SmartGarden Pro.'
                                      : 'Vos notes restent sur cet appareil. Créez un compte gratuit pour les sauvegarder et les retrouver sur tous vos appareils.';
  }

  /* Adresse de retour après une connexion : la page actuelle (avec son territoire), sans les restes de la connexion */
  const retour = () => { const u = new URL(location.href); ['code', 'error', 'error_code', 'error_description'].forEach(k => u.searchParams.delete(k)); return u.origin + u.pathname + u.search; };
  const lire = () => ({email: $('#cEmail').value.trim(), password: $('#cMdp').value});

  async function oauth(provider){
    const nom = provider === 'google' ? 'Google' : 'Apple';
    msg('Ouverture de ' + nom + '…');
    const {error} = await sb.auth.signInWithOAuth({provider, options: {redirectTo: retour()}});
    if (error) msg('Connexion avec ' + nom + ' impossible : ' + error.message, true);
  }
  $('#cGoogle').addEventListener('click', () => oauth('google'));
  $('#cApple').addEventListener('click', () => oauth('apple'));

  // Retour d'une connexion refusée ou ratée : on le dit, au lieu de laisser la page muette
  (function(){
    const q = new URLSearchParams(location.hash.replace(/^#/, '') + '&' + location.search.replace(/^\?/, ''));
    const d = q.get('error_description'); if (!d) return;
    ouvrirCompte(false); msg('La connexion n’a pas abouti : ' + d.replace(/\+/g, ' '), true);
    try { history.replaceState(null, '', retour()); } catch(e){}
  })();

  $('#compteForm').addEventListener('submit', async e => {
    e.preventDefault(); const {email, password} = lire();
    if (!password) return msg('Entrez votre mot de passe.', true);
    msg('Connexion…');
    const venaitSupprimer = veutSuppr; // la connexion elle-même peut déjà avoir ouvert la suppression
    const {error} = await sb.auth.signInWithPassword({email, password});
    if (error) msg(error.message.includes('Invalid') ? 'E-mail ou mot de passe incorrect.' : 'Connexion impossible : ' + error.message, true); else { msg(''); if (!venaitSupprimer) box.hidden = true; }
  });
  $('#cSignup').addEventListener('click', async () => {
    const {email, password} = lire();
    if (!email || password.length < 8) return msg('Entrez votre e-mail et un mot de passe de 8 caractères minimum.', true);
    msg('Création du compte…');
    const {data, error} = await sb.auth.signUp({email, password, options:{emailRedirectTo: retour()}});
    if (error) return msg('Création impossible : ' + error.message, true);
    msg(data.session ? 'Compte créé, vous êtes connecté.' : 'Compte créé. Ouvrez le lien reçu par e-mail pour l’activer, puis connectez-vous.');
  });
  $('#cLien').addEventListener('click', async () => {
    const {email} = lire(); if (!email) return msg('Entrez d’abord votre e-mail.', true);
    msg('Envoi du lien…');
    const {error} = await sb.auth.signInWithOtp({email, options:{emailRedirectTo: retour()}});
    msg(error ? 'Envoi impossible : ' + error.message : 'Un lien de connexion vient de vous être envoyé. Ouvrez-le depuis ce téléphone pour entrer dans votre compte. Si c’est la première fois, votre compte est créé en même temps.', !!error);
  });
  $('#cOubli').addEventListener('click', async () => {
    const {email} = lire(); if (!email) return msg('Entrez d’abord votre e-mail.', true);
    const {error} = await sb.auth.resetPasswordForEmail(email, {redirectTo: retour()});
    msg(error ? 'Envoi impossible : ' + error.message : 'Un lien pour choisir un nouveau mot de passe vous a été envoyé.', !!error);
  });
  $('#pwdForm').addEventListener('submit', async e => {
    e.preventDefault(); const {error} = await sb.auth.updateUser({password: $('#cMdp2').value});
    $('#cMsg2').textContent = error ? 'Échec : ' + error.message : 'Mot de passe enregistré.';
    if (!error) setTimeout(() => { $('#compteNewPwd').hidden = true; render(); }, 1200);
  });
  $('#cLogout').addEventListener('click', async () => { await sb.auth.signOut(); box.hidden = true; });
  $('#cPartage').addEventListener('change', e => { window.CMG.appliquer({partage: e.target.checked}); });

  /* Suppression du compte : en deux temps, sans boîte de dialogue du navigateur */
  const supprBtn = $('#cSupprBtn'), supprMsg = (t, err) => { const m = $('#cMsg3'); m.textContent = t; m.className = 'msg' + (err ? ' err' : ''); };
  const supprReset = () => { supprBtn.disabled = false; supprBtn.dataset.ok = ''; supprBtn.textContent = 'Supprimer définitivement'; };
  supprBtn.addEventListener('click', async () => {
    const payant = PRO.abonnementPayantEnCours();   // abonnement Stripe en cours : la suppression le résilie aussi, sans nouveau prélèvement
    if (supprBtn.dataset.ok !== '1') { supprBtn.dataset.ok = '1'; supprBtn.textContent = 'Confirmer : tout effacer'; return supprMsg(payant ? 'Action définitive. Votre abonnement sera résilié en même temps, sans nouveau prélèvement. Touchez à nouveau pour confirmer.' : 'Action définitive. Touchez à nouveau pour confirmer.', true); }
    supprBtn.disabled = true; supprMsg('Suppression en cours…');
    supprime = true; clearTimeout(timer);
    let error;
    if (payant) {
      const r = await sb.functions.invoke('delete-account'); error = r.error || (r.data && r.data.erreur ? {message: r.data.erreur} : null);
      if (r.error && r.error.context && r.error.context.json) { try { const j = await r.error.context.json(); if (j && j.erreur) error = {message: j.erreur}; } catch(e){} }
    } else ({error} = await sb.rpc('supprimer_mon_compte'));
    if (error) { supprime = false; supprReset(); return supprMsg('Suppression impossible : ' + String(error.message).replace(/[.\s]*$/, '.') + ' Écrivez-nous (adresse sur la page Confidentialité).', true); }
    await sb.auth.signOut();
    supprReset(); supprMsg(''); $('#cSuppr').open = false;
    box.hidden = false; msg('Votre compte et ses données ont été supprimés de nos serveurs. Ce qui est enregistré sur cet appareil y reste, sauf si vous l’effacez aussi.');
    supprime = false;
  });
  // Effacer ce qui est enregistré sur l'appareil (en deux temps, comme la suppression du compte)
  $('#cEffaceLocal').addEventListener('click', async e => {
    const b = e.currentTarget;
    if (b.dataset.ok !== '1') { b.dataset.ok = '1'; b.textContent = 'Confirmer : effacer cet appareil'; return; }
    supprime = true; clearTimeout(timer);
    try { await sb.auth.signOut({scope: 'local'}); } catch(err){}
    if (window.CMG_EFFACER) window.CMG_EFFACER();
    location.reload();
  });

  /* ----- Synchronisation ----- */
  const mergeById = (local, distant) => { const m = new Map((local||[]).map(x => [x.id, x])); (distant||[]).forEach(r => m.set(r.id, r.data)); return [...m.values()]; };
  async function tirer(){
    const rep = await Promise.all([sb.from('profils').select('reglages').eq('user_id', user.id).maybeSingle()].concat(TABLES.map(t => sb.from(t).select('id, data'))));
    const p = rep[0], tabs = rep.slice(1);
    if (p.error || tabs.some((r, i) => r.error && !FACULTATIVES.includes(TABLES[i]))) { $('#cSave').textContent = 'Lecture du compte impossible pour le moment.'; return; }
    const local = window.CMG.etat(), suite = {}, rg = p.data && p.data.reglages;
    if (rg) {
      // réglages rangés par territoire (rg.t) ; l'ancien format sans territoire est celui de la Guyane
      Object.assign(suite, rg.t ? (rg.t[TERR] || {}) : (TERR === 'guyane' ? Object.assign({}, rg) : {}));
      delete suite.t; delete suite.partage;
      if (rg.partage !== undefined) suite.partage = rg.partage;
    }
    TABLES.forEach((t, i) => { suite[t] = mergeById(local[t], (tabs[i].data || []).filter(r => terrDe(r) === TERR)); });
    applying = true; window.CMG.appliquer(suite); applying = false; render();
    pousser();
  }
  function pousser(){ clearTimeout(timer); timer = setTimeout(envoyer, 1500); }
  async function envoyer(){
    if (!user || supprime) return;
    if (!PRO.a('sync')) { $('#cSave').textContent = 'La sauvegarde en ligne est comprise dans SmartGarden Pro. Vos données restent sur cet appareil.'; return; }
    const st = window.CMG.etat(), loc = {};
    REGLAGES.forEach(k => { if (st[k] !== undefined) loc[k] = st[k]; });
    const now = new Date().toISOString(), uid = user.id;
    // on garde les réglages des autres territoires : on ne remplace que celui de cette page
    const ex = await sb.from('profils').select('reglages').eq('user_id', uid).maybeSingle();
    const avant = (ex.data && ex.data.reglages) || {}, t = Object.assign({}, avant.t || (Object.keys(avant).length ? {guyane: avant} : {}));
    if (!avant.t && t.guyane) { delete t.guyane.partage; }
    t[TERR] = loc;
    const r1 = await sb.from('profils').upsert({user_id: uid, reglages: {t, partage: st.partage !== false}, maj: now});
    let err = r1.error;
    for (const table of TABLES) {
      const list = st[table] || [], opt = FACULTATIVES.includes(table);
      const rows = list.map(x => ({user_id: uid, id: x.id, data: Object.assign({}, x, {terr: TERR}), maj: now}));
      const r = rows.length ? await sb.from(table).upsert(rows, {onConflict: 'user_id,id'}) : {};
      if (r.error && !opt) err = err || r.error;
      const {data, error} = await sb.from(table).select('id, data');
      if (error) { if (!opt) err = err || error; continue; }
      const gone = (data || []).filter(r2 => terrDe(r2) === TERR && !list.some(x => x.id === r2.id)).map(r2 => r2.id);
      if (gone.length) await sb.from(table).delete().eq('user_id', uid).in('id', gone);
    }
    $('#cSave').textContent = err ? 'Sauvegarde impossible pour le moment : vos données restent sur cet appareil.' : 'Sauvegardé à ' + new Date().toLocaleTimeString('fr-FR', {hour:'2-digit', minute:'2-digit'}) + '.';
  }
  window.addEventListener('cmg:save', () => { if (user && !applying) pousser(); });
  window.addEventListener('pro:change', () => { render(); if (user && PRO.a('sync')) pousser(); }); // Pro obtenu : la sauvegarde rattrape tout

  sb.auth.onAuthStateChange((event, session) => {
    user = session ? session.user : null; PRO.utilisateur(user); render();
    if (event === 'PASSWORD_RECOVERY') { box.hidden = false; $('#compteOut').hidden = true; $('#compteIn').hidden = true; $('#compteNewPwd').hidden = false; }
    if (user && (event === 'SIGNED_IN' || event === 'INITIAL_SESSION')) {
      tirer();
      if (veutSuppr) ouvrirCompte(true); // la personne venait pour supprimer son compte : on l'amène directement au bon endroit
    }
  });
  render();
})();
