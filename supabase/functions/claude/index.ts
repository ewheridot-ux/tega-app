// Calls Claude for the app's AI features (OKR coach, gym coach, quotes…). The API key never leaves the server.
const KEY = Deno.env.get('ANTHROPIC_API_KEY') ?? '';
const MODEL = Deno.env.get('CLAUDE_MODEL') ?? 'claude-sonnet-5-5';
const QUICK = Deno.env.get('CLAUDE_MODEL_QUICK') ?? 'claude-haiku-4-5-20251001';
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
// b438: only a signed-in player (or the server's own key, for the daily check) may spend AI calls — the public app key alone is refused
const SURL = Deno.env.get('SUPABASE_URL') ?? '', SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '', ANON = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
// b443: each player gets AI_DAILY_CAP uses a day (UTC), counted in the database. AI_UNCAPPED = account ids with no cap (yours), comma-separated.
const CAP = Math.max(0, Number(Deno.env.get('AI_DAILY_CAP') ?? '40') || 0), FREE = (Deno.env.get('AI_UNCAPPED') ?? '').split(',').map((x) => x.trim()).filter(Boolean);
const MAX_PROMPT = 60000, MAX_IMAGE = 7_000_000;
const rpc = (fn: string, body: unknown) => fetch(SURL + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: SERVICE, Authorization: 'Bearer ' + SERVICE, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
const say = (o: unknown, status: number) => new Response(JSON.stringify(o), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
async function who(req: Request): Promise<string> {   // 'server', a player's id, or '' for nobody
  const t = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!t) return '';
  if (SERVICE && t === SERVICE) return 'server';
  const r = await fetch(SURL + '/auth/v1/user', { headers: { apikey: ANON || SERVICE, Authorization: 'Bearer ' + t } }).catch(() => null);
  if (!r || !r.ok) return '';
  const u = await r.json().catch(() => null);
  return (u && u.id) || '';
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  let counted = '', done = false; const usage = { searches: 0, in: 0, out: 0 };
  try {
    const uid = await who(req);
    if (!uid) return say({ error: 'Sign in to use Tega’s AI.' }, 401);
    const { prompt, tier, json, image, web } = await req.json();
    const content = image && image.data ? [{ type: 'image', source: { type: 'base64', media_type: image.media_type || 'image/jpeg', data: image.data } }, { type: 'text', text: prompt }] : prompt;
    if (!prompt || typeof prompt !== 'string') return say({ error: 'no prompt' }, 400);
    if (prompt.length > MAX_PROMPT || (image && String(image.data || '').length > MAX_IMAGE)) return say({ error: 'That’s too long for Tega to read.' }, 413);
    if (uid !== 'server' && !FREE.includes(uid)) {
      const t = await rpc('ai_take', { uid, cap: CAP }).then((r) => r.ok ? r.json() : null).catch(() => null);
      if (t === null) return say({ error: 'Tega can’t think right now. Try again in a bit.' }, 503);   // the count can't be checked: don't spend
      if (t !== true) return say({ error: 'That’s all Tega can think about today. Ask again tomorrow.', capped: true, cap: CAP }, 429);
      counted = uid;
    }
    // web: true lets Claude search the internet (prices, product picks, current info) — Anthropic's own web search tool
    const tools = web ? [{ type: 'web_search_20250305', name: 'web_search', max_uses: 4 }] : undefined;
    const messages: any[] = [{ role: 'user', content }];
    let j: any = null, blocks: any[] = [];
    for (let turn = 0; turn < 4; turn++) {
      const r = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'x-api-key': KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
        body: JSON.stringify({ model: tier === 'quick' ? QUICK : MODEL, max_tokens: json ? 8192 : 4096, system: json ? 'Reply with only valid JSON. No prose, no code fences.' : undefined, tools, messages }),
      });
      j = await r.json();
      if (!r.ok) { console.error('claude', r.status, j?.error?.message); return say({ error: uid === 'server' ? (j?.error?.message || 'claude error') : 'Tega can’t think right now. Try again in a bit.' }, 502); }   // the reason goes to the log and the daily check, not to players
      blocks = blocks.concat(j.content || []);
      const u = j.usage || {}; usage.in += (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0); usage.out += u.output_tokens || 0; usage.searches += (u.server_tool_use && u.server_tool_use.web_search_requests) || 0;
      if (j.stop_reason !== 'pause_turn') break;
      messages.push({ role: 'assistant', content: j.content });   // a long search paused — let it finish
    }
    // the answer is the text after the last search result (earlier text is "let me look that up")
    let last = -1; blocks.forEach((c: any, i: number) => { if (c.type === 'web_search_tool_result') last = i; });
    const text = blocks.slice(last + 1).filter((c: any) => c.type === 'text').map((c: any) => c.text).join('');
    const sources = blocks.filter((c: any) => c.type === 'web_search_tool_result' && Array.isArray(c.content)).flatMap((c: any) => c.content.map((x: any) => ({ title: x.title, url: x.url }))).slice(0, 8);
    let out: any = { text };
    if (json) { const m = text.match(/[\[{][\s\S]*[\]}]/); try { out = { json: JSON.parse(m ? m[0] : text) }; } catch { out = { json: null, text }; } }
    if (web) out.sources = sources;
    out.usage = { ...usage, model: tier === 'quick' ? QUICK : MODEL };   // the app keeps a running monthly cost so search can stop at your cap
    done = true;
    return new Response(JSON.stringify(out), { headers: { ...cors, 'Content-Type': 'application/json' } });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...cors, 'Content-Type': 'application/json' } });
  } finally {
    if (counted) await rpc('ai_done', { uid: counted, ok: done, tin: usage.in, tout: usage.out, s: usage.searches }).catch(() => null);
  }
});
