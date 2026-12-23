/* Cloudflare Worker: passes speech requests from the Bab Tounsi page to Tapra and back.
   It keeps nothing. The key comes from the phone with each request. */
const PAGE = 'https://ibrahim12ahmed12-dev.github.io';
export default {
  async fetch(req) {
    const head = { 'access-control-allow-origin': PAGE, 'access-control-allow-headers': 'authorization', 'access-control-allow-methods': 'POST', 'access-control-expose-headers': 'x-tapra-balance-tnd', vary: 'origin' };
    if (req.headers.get('origin') !== PAGE) return new Response('Not for this page', { status: 403 });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...head, 'access-control-max-age': '86400' } });
    if (req.method !== 'POST') return new Response('Only POST', { status: 405, headers: head });
    const r = await fetch('https://api.tapra.tn/v1/audio/speech', { method: 'POST', headers: { authorization: req.headers.get('authorization') || '', 'content-type': req.headers.get('content-type') || '' }, body: req.body });
    const out = new Headers(head);
    for (const k of ['content-type', 'x-tapra-balance-tnd', 'retry-after']) if (r.headers.get(k)) out.set(k, r.headers.get(k));
    return new Response(r.body, { status: r.status, headers: out });
  }
};
