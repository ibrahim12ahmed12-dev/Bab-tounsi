/* Cloudflare Worker for Bab Tounsi. Two jobs:
   1. POST /      passes speech requests to Tapra and back, keeping nothing. The key comes from the phone with each request.
   2. /memory     holds one locked box per person so their devices share a memory. The page encrypts it before sending, with
                  a key that never comes here, so what is stored can't be read. Needs a D1 database bound as DB. */
const PAGE = 'https://ibrahim12ahmed12-dev.github.io';
export default {
  async fetch(req, env) {
    const head = { 'access-control-allow-origin': PAGE, 'access-control-allow-headers': 'authorization, content-type', 'access-control-allow-methods': 'GET, POST, PUT', 'access-control-expose-headers': 'x-tapra-balance-tnd', vary: 'origin' };
    if (req.headers.get('origin') !== PAGE) return new Response('Not for this page', { status: 403 });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...head, 'access-control-max-age': '86400' } });
    if (new URL(req.url).pathname === '/memory') return memory(req, env, head);
    if (req.method !== 'POST') return new Response('Only POST', { status: 405, headers: head });
    const r = await fetch('https://api.tapra.tn/v1/audio/speech', { method: 'POST', headers: { authorization: req.headers.get('authorization') || '', 'content-type': req.headers.get('content-type') || '' }, body: req.body });
    const out = new Headers(head);
    for (const k of ['content-type', 'x-tapra-balance-tnd', 'retry-after']) if (r.headers.get(k)) out.set(k, r.headers.get(k));
    return new Response(r.body, { status: r.status, headers: out });
  }
};
async function memory(req, env, head) {
  const say = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...head, 'content-type': 'application/json', 'cache-control': 'no-store' } });
  const id = (req.headers.get('authorization') || '').replace('Box ', '');
  if (!/^[0-9a-f]{64}$/.test(id)) return say({ error: 'id' }, 400);
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS box (id TEXT PRIMARY KEY, v INTEGER NOT NULL, body TEXT NOT NULL, at INTEGER NOT NULL)').run();
  if (req.method === 'GET') {
    const r = await env.DB.prepare('SELECT v, body FROM box WHERE id = ?').bind(id).first();
    return say(r || { v: 0, body: '' });
  }
  if (req.method !== 'PUT') return say({ error: 'method' }, 405);
  const t = await req.text();
  if (t.length > 400000) return say({ error: 'size' }, 413);
  let o; try { o = JSON.parse(t); } catch { return say({ error: 'json' }, 400); }
  if (!Number.isInteger(o.v) || typeof o.body !== 'string') return say({ error: 'shape' }, 400);
  /* saved only if nobody else saved in between; otherwise the page fetches, merges and tries again */
  const q = o.v === 0
    ? env.DB.prepare('INSERT INTO box (id, v, body, at) SELECT ?, 1, ?, ? WHERE (SELECT COUNT(*) FROM box) < 200 ON CONFLICT(id) DO NOTHING').bind(id, o.body, Date.now())
    : env.DB.prepare('UPDATE box SET v = v + 1, body = ?, at = ? WHERE id = ? AND v = ?').bind(o.body, Date.now(), id, o.v);
  const r = await q.run();
  return r.meta.changes ? say({ v: o.v + 1 }) : say({ error: 'newer' }, 409);
}
