(function(){
  const T = window.__sb = {calls: [], tables: {profils: [], parcelles: [], plantations: [], arbres: [], archives: [], abonnements: []}, session: null, cbs: []};
  try { const sv = JSON.parse(sessionStorage.getItem('__sb') || 'null'); if (sv){ T.tables = sv.tables; T.session = sv.session; } } catch(e){}
  const persist = () => { try { sessionStorage.setItem('__sb', JSON.stringify({tables: T.tables, session: T.session})); } catch(e){} };
  const keyOf = (t, r) => t === 'profils' ? r.user_id : r.user_id + '|' + r.id;
  function builder(table){
    const q = {filters: [], op: 'select'};
    const api = {
      select(){ return api; }, eq(k, v){ q.filters.push(['eq', k, v]); return api; }, in(k, v){ q.filters.push(['in', k, v]); return api; },
      upsert(rows, o){ q.op = 'upsert'; q.rows = Array.isArray(rows) ? rows : [rows]; return api; }, delete(){ q.op = 'delete'; return api; },
      maybeSingle(){ return run(true); }, then(a, b){ return run(false).then(a, b); }
    };
    async function run(single){
      const rows = T.tables[table] || [];
      const ok = r => q.filters.every(([t, k, v]) => t === 'eq' ? (r[k] === v || (r.data && r.data[k] === v)) : v.includes(r[k]));
      if (q.op === 'upsert'){ T.calls.push({fn: 'upsert', table, rows: JSON.parse(JSON.stringify(q.rows))}); q.rows.forEach(r => { const i = rows.findIndex(x => keyOf(table, x) === keyOf(table, r)); if (i >= 0) rows[i] = r; else rows.push(r); }); persist(); return {data: null, error: null}; }
      if (q.op === 'delete'){ T.calls.push({fn: 'delete', table, filters: q.filters}); T.tables[table] = rows.filter(r => !ok(r)); persist(); return {data: null, error: null}; }
      const out = rows.filter(ok); return {data: single ? (out[0] || null) : out, error: null};
    }
    return api;
  }
  const emit = (ev) => { persist(); T.cbs.forEach(cb => cb(ev, T.session)); };
  window.supabase = {createClient: () => ({
    from: builder,
    rpc: async (n) => { T.calls.push({fn: 'rpc', n}); if (n === 'supprimer_mon_compte'){ T.tables = {profils: [], parcelles: [], plantations: [], arbres: [], archives: [], abonnements: []}; } return {error: null}; },
    functions: {invoke: async () => ({data: {}, error: null})},
    auth: {
      onAuthStateChange(cb){ T.cbs.push(cb); setTimeout(() => cb('INITIAL_SESSION', T.session), 0); return {data: {subscription: {unsubscribe(){}}}}; },
      async signInWithPassword({email, password}){ T.calls.push({fn: 'signInWithPassword', email}); T.session = {user: {id: 'u1', email}}; emit('SIGNED_IN'); return {error: null}; },
      async signUp(o){ T.calls.push({fn: 'signUp', email: o.email, redirect: o.options.emailRedirectTo}); return {data: {session: null}, error: null}; },
      async signInWithOAuth(o){ T.calls.push({fn: 'oauth', provider: o.provider, redirectTo: o.options && o.options.redirectTo}); return {data: {}, error: null}; },
      async signInWithOtp(o){ T.calls.push({fn: 'otp', email: o.email, redirectTo: o.options && o.options.emailRedirectTo}); return {error: null}; },
      async signOut(o){ T.calls.push({fn: 'signOut', o}); T.session = null; emit('SIGNED_OUT'); return {error: null}; },
      async resetPasswordForEmail(){ return {error: null}; }, async updateUser(){ return {error: null}; }
    }
  })};
})();
