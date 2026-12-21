// b438: Delete account (App Store 5.1.1(v)). Removes the signed-in player's photos & clips, their kept history,
// then the account itself — which removes every app document (docs rows cascade). Needs { confirm: 'DELETE' }.
const SURL = Deno.env.get('SUPABASE_URL') ?? '';
const SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const ANON = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const out = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const admin = { apikey: SERVICE, Authorization: 'Bearer ' + SERVICE };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const t = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
    const u = t ? await fetch(SURL + '/auth/v1/user', { headers: { apikey: ANON || SERVICE, Authorization: 'Bearer ' + t } }).then(r => r.ok ? r.json() : null) : null;
    const uid = u && u.id;
    if (!uid) return out({ ok: false, error: 'Sign in first.' }, 401);
    const body = await req.json().catch(() => ({}));
    if (body.confirm !== 'DELETE') return out({ ok: false, error: 'Not confirmed.' }, 400);
    // 1. photos & clips this player uploaded
    const names: string[] = await fetch(SURL + '/rest/v1/rpc/owned_blobs', { method: 'POST', headers: { ...admin, 'Content-Type': 'application/json' }, body: JSON.stringify({ uid }) }).then(r => r.ok ? r.json() : []);
    for (let i = 0; i < names.length; i += 100) {
      const r = await fetch(SURL + '/storage/v1/object/blobs', { method: 'DELETE', headers: { ...admin, 'Content-Type': 'application/json' }, body: JSON.stringify({ prefixes: names.slice(i, i + 100) }) });
      if (!r.ok) return out({ ok: false, error: 'Could not remove photos. Nothing else was deleted; try again.' }, 502);
    }
    // 2. kept copies of their save (no foreign key, so removed by hand)
    const h = await fetch(SURL + '/rest/v1/docs_history?user_id=eq.' + uid, { method: 'DELETE', headers: { ...admin, Prefer: 'return=minimal' } });
    if (!h.ok) return out({ ok: false, error: 'Could not remove saved history; try again.' }, 502);
    // 3. the account: its app documents go with it (docs.user_id … on delete cascade)
    const d = await fetch(SURL + '/auth/v1/admin/users/' + uid, { method: 'DELETE', headers: admin });
    if (!d.ok) return out({ ok: false, error: 'Could not remove the account; try again.' }, 502);
    return out({ ok: true, removed: { blobs: names.length } });
  } catch (e) {
    return out({ ok: false, error: String((e as Error)?.message || e) }, 500);
  }
});
