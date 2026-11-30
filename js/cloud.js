/* Comptes et sauvegarde en ligne (Supabase).
   - Connexion par e-mail et mot de passe.
   - Réglages, parcelles et plantations de chaque agriculteur sauvegardés dans sa partie privée.
   - Archives (climat, carburant, El Niño, mercuriales) lues dans la table « archives ». */
(function(){
  'use strict';
  const cfg = window.CMG_CONFIG || {};
  const $ = s => document.querySelector(s);
  const configure = cfg.supabaseUrl && !/VOTRE/.test(cfg.supabaseUrl) && cfg.supabaseAnonKey && !/VOTRE/.test(cfg.supabaseAnonKey);
  if (!configure || !window.supabase || !window.CMG) return; // mode local : pas de comptes

  const sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
  const REGLAGES = ['lieu','conso','fuel','trips','place','usure','conduite','surface','vendu','basse','mo','taux','pression','metric','scenario','cats','crop','vcrop','planches','planMode','parcelle','overrides','onboarded'];
  let user = null, applying = false, timer = null, supprime = false;

  /* ----- Archives partagées ----- */
  sb.from('archives').select('cle, contenu').then(({data, error}) => {
    if (error || !data || !data.length) return;
    window.CMG.archives(Object.fromEntries(data.map(r => [r.cle, r.contenu])));
  });

  /* ----- Interface du compte ----- */
  const btn = $('#compteBtn'), box = $('#compte');
  btn.hidden = false;
  btn.addEventListener('click', () => { box.hidden = !box.hidden; if (!box.hidden) { box.scrollIntoView({block:'start'}); (user ? $('#cLogout') : $('#cEmail')).focus({preventScroll:true}); } });
  const msg = (t, err) => { const m = $('#cMsg'); m.textContent = t; m.className = 'msg' + (err ? ' err' : ''); };
  function render(){
    btn.textContent = user ? 'Mon compte' : 'Se connecter';
    $('#compteOut').hidden = !!user; $('#compteIn').hidden = !user;
    if (user) $('#cQui').textContent = user.email + ({google:' (compte Google)', apple:' (compte Apple)'}[user.app_metadata && user.app_metadata.provider] || '');
    const note = document.querySelector('#carnet > .note');
    if (note) note.textContent = user ? 'Votre carnet est sauvegardé dans votre compte. Les rendements notés servent, de façon anonyme, à améliorer le modèle pour tous.'
                                      : 'Vos notes restent sur cet appareil. Créez un compte gratuit pour les sauvegarder et les retrouver sur tous vos appareils.';
  }
  const lire = () => ({email: $('#cEmail').value.trim(), password: $('#cMdp').value});
  $('#compteForm').addEventListener('submit', async e => {
    e.preventDefault(); garderChoix(); const {email, password} = lire();
    if (!password) return msg('Entrez votre mot de passe.', true);
    msg('Connexion…');
    const {error} = await sb.auth.signInWithPassword({email, password});
    if (error) msg(error.message.includes('Invalid') ? 'E-mail ou mot de passe incorrect.' : 'Connexion impossible : ' + error.message, true); else { msg(''); box.hidden = true; }
  });
  /* Connexion en un clic avec Google ou Apple. Le choix « nouvelles » est gardé le temps de l'aller-retour chez Google ou Apple. */
  const garderChoix = () => { try { localStorage.setItem('sg-nouvelles', $('#cNews').checked ? '1' : '0'); } catch(e){} };
  const oauth = async (provider) => {
    garderChoix(); msg(`Ouverture de ${provider==='google' ? 'Google' : 'Apple'}, un instant.`);
    const {error} = await sb.auth.signInWithOAuth({provider, options:{redirectTo: location.origin + location.pathname}});
    if (error) msg('Connexion impossible : ' + error.message, true);
  };
  $('#cGoogle').addEventListener('click', () => oauth('google'));
  $('#cApple').addEventListener('click', () => oauth('apple'));
  async function choixNouvelles(v){
    if (!user) return;
    const {error} = await sb.from('profils').upsert({user_id: user.id, nouvelles: v, nouvelles_maj: new Date().toISOString()});
    if (!error) $('#cNews2').checked = v;
  }
  $('#cNews2').addEventListener('change', e => choixNouvelles(e.target.checked));
  $('#cSignup').addEventListener('click', async () => {
    garderChoix();
    const {email, password} = lire();
    if (!email || password.length < 8) return msg('Entrez votre e-mail et un mot de passe de 8 caractères minimum.', true);
    msg('Création du compte…');
    const {data, error} = await sb.auth.signUp({email, password, options:{emailRedirectTo: location.origin + location.pathname}});
    if (error) return msg('Création impossible : ' + error.message, true);
    msg(data.session ? 'Compte créé, vous êtes connecté.' : 'Compte créé. Ouvrez le lien reçu par e-mail pour l’activer, puis connectez-vous.');
  });
  $('#cOubli').addEventListener('click', async () => {
    const {email} = lire(); if (!email) return msg('Entrez d’abord votre e-mail.', true);
    const {error} = await sb.auth.resetPasswordForEmail(email, {redirectTo: location.origin + location.pathname});
    msg(error ? 'Envoi impossible : ' + error.message : 'Un lien pour choisir un nouveau mot de passe vous a été envoyé.', !!error);
  });
  $('#pwdForm').addEventListener('submit', async e => {
    e.preventDefault(); const {error} = await sb.auth.updateUser({password: $('#cMdp2').value});
    $('#cMsg2').textContent = error ? 'Échec : ' + error.message : 'Mot de passe enregistré.';
    if (!error) setTimeout(() => { $('#compteNewPwd').hidden = true; render(); }, 1200);
  });
  $('#cLogout').addEventListener('click', async () => { await sb.auth.signOut(); box.hidden = true; });

  /* Suppression du compte : en deux temps, sans boîte de dialogue du navigateur */
  const supprBtn = $('#cSupprBtn'), supprMsg = (t, err) => { const m = $('#cMsg3'); m.textContent = t; m.className = 'msg' + (err ? ' err' : ''); };
  const supprReset = () => { supprBtn.disabled = false; supprBtn.dataset.ok = ''; supprBtn.textContent = 'Supprimer définitivement'; };
  supprBtn.addEventListener('click', async () => {
    if (supprBtn.dataset.ok !== '1') { supprBtn.dataset.ok = '1'; supprBtn.textContent = 'Confirmer : tout effacer'; return supprMsg('Action définitive. Touchez à nouveau pour confirmer.', true); }
    supprBtn.disabled = true; supprMsg('Suppression en cours…');
    supprime = true; clearTimeout(timer);
    const {error} = await sb.rpc('supprimer_mon_compte');
    if (error) { supprime = false; supprReset(); return supprMsg('Suppression impossible : ' + error.message + '. Écrivez-nous (adresse sur la page Confidentialité).', true); }
    await sb.auth.signOut();
    supprReset(); supprMsg(''); $('#cSuppr').open = false;
    box.hidden = false; msg('Votre compte et ses données ont été supprimés.');
    supprime = false;
  });

  /* ----- Synchronisation ----- */
  const mergeById = (local, distant) => { const m = new Map((local||[]).map(x => [x.id, x])); (distant||[]).forEach(r => m.set(r.id, r.data)); return [...m.values()]; };
  async function tirer(){
    const [p, pa, pl] = await Promise.all([
      sb.from('profils').select('reglages, nouvelles').eq('user_id', user.id).maybeSingle(),
      sb.from('parcelles').select('id, data'),
      sb.from('plantations').select('id, data')
    ]);
    if (p.error || pa.error || pl.error) { $('#cSave').textContent = 'Lecture du compte impossible pour le moment.'; return; }
    const local = window.CMG.etat(), suite = {};
    if (p.data && p.data.reglages) Object.assign(suite, p.data.reglages);
    $('#cNews2').checked = !!(p.data && p.data.nouvelles);
    let choix = null; try { choix = localStorage.getItem('sg-nouvelles'); localStorage.removeItem('sg-nouvelles'); } catch(e){}
    if (choix === '1' && !(p.data && p.data.nouvelles)) choixNouvelles(true);
    suite.parcelles = mergeById(local.parcelles, pa.data);
    suite.plantations = mergeById(local.plantations, pl.data);
    applying = true; window.CMG.appliquer(suite); applying = false;
    pousser();
  }
  function pousser(){ clearTimeout(timer); timer = setTimeout(envoyer, 1500); }
  async function envoyer(){
    if (!user || supprime) return;
    const st = window.CMG.etat(), reglages = {};
    REGLAGES.forEach(k => { if (st[k] !== undefined) reglages[k] = st[k]; });
    const now = new Date().toISOString(), uid = user.id;
    const r1 = await sb.from('profils').upsert({user_id: uid, reglages, maj: now});
    const rows = (arr) => (arr||[]).map(x => ({user_id: uid, id: x.id, data: x, maj: now}));
    const r2 = st.parcelles.length ? await sb.from('parcelles').upsert(rows(st.parcelles), {onConflict: 'user_id,id'}) : {};
    const r3 = st.plantations.length ? await sb.from('plantations').upsert(rows(st.plantations), {onConflict: 'user_id,id'}) : {};
    for (const [table, list] of [['parcelles', st.parcelles], ['plantations', st.plantations]]) {
      const {data} = await sb.from(table).select('id');
      const gone = (data||[]).map(r => r.id).filter(id => !list.some(x => x.id === id));
      if (gone.length) await sb.from(table).delete().eq('user_id', uid).in('id', gone);
    }
    const err = r1.error || r2.error || r3.error;
    $('#cSave').textContent = err ? 'Sauvegarde impossible pour le moment : vos données restent sur cet appareil.' : 'Sauvegardé à ' + new Date().toLocaleTimeString('fr-FR', {hour:'2-digit', minute:'2-digit'}) + '.';
  }
  window.addEventListener('cmg:save', () => { if (user && !applying) pousser(); });

  sb.auth.onAuthStateChange((event, session) => {
    user = session ? session.user : null; render();
    if (event === 'PASSWORD_RECOVERY') { box.hidden = false; $('#compteOut').hidden = true; $('#compteIn').hidden = true; $('#compteNewPwd').hidden = false; }
    if (user && (event === 'SIGNED_IN' || event === 'INITIAL_SESSION')) tirer();
  });
  render();
})();
