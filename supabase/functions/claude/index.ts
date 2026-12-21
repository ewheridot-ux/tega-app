// Calls Claude for the app's AI features (OKR coach, gym coach, quotes…). The API key never leaves the server.
const KEY = Deno.env.get('ANTHROPIC_API_KEY') ?? '';
const MODEL = Deno.env.get('CLAUDE_MODEL') ?? 'claude-sonnet-5-5';
const QUICK = Deno.env.get('CLAUDE_MODEL_QUICK') ?? 'claude-haiku-4-5-20251001';
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
// b438: only a signed-in player (or the server's own key, for the daily check) may spend AI calls — the public app key alone is refused
const SURL = Deno.env.get('SUPABASE_URL') ?? '', SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '', ANON = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
async function allowed(req: Request) {
  const t = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!t) return false;
  if (SERVICE && t === SERVICE) return true;
  const r = await fetch(SURL + '/auth/v1/user', { headers: { apikey: ANON || SERVICE, Authorization: 'Bearer ' + t } }).catch(() => null);
  if (!r || !r.ok) return false;
  const u = await r.json().catch(() => null);
  return !!(u && u.id);
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    if (!(await allowed(req))) return new Response(JSON.stringify({ error: 'Sign in to use Tega’s AI.' }), { status: 401, headers: { ...cors, 'Content-Type': 'application/json' } });
    const { prompt, tier, json, image, web } = await req.json();
    const content = image && image.data ? [{ type: 'image', source: { type: 'base64', media_type: image.media_type || 'image/jpeg', data: image.data } }, { type: 'text', text: prompt }] : prompt;
    if (!prompt || typeof prompt !== 'string') return new Response(JSON.stringify({ error: 'no prompt' }), { status: 400, headers: { ...cors, 'Content-Type': 'application/json' } });
    // web: true lets Claude search the internet (prices, product picks, current info) — Anthropic's own web search tool
    const tools = web ? [{ type: 'web_search_20250305', name: 'web_search', max_uses: 4 }] : undefined;
    const messages: any[] = [{ role: 'user', content }];
    let j: any = null, blocks: any[] = []; const usage = { searches: 0, in: 0, out: 0 };
    for (let turn = 0; turn < 4; turn++) {
      const r = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'x-api-key': KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
        body: JSON.stringify({ model: tier === 'quick' ? QUICK : MODEL, max_tokens: json ? 8192 : 4096, system: json ? 'Reply with only valid JSON. No prose, no code fences.' : undefined, tools, messages }),
      });
      j = await r.json();
      if (!r.ok) return new Response(JSON.stringify({ error: j?.error?.message || 'claude error' }), { status: 502, headers: { ...cors, 'Content-Type': 'application/json' } });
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
    return new Response(JSON.stringify(out), { headers: { ...cors, 'Content-Type': 'application/json' } });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...cors, 'Content-Type': 'application/json' } });
  }
});
