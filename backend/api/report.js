// POST /api/report — reader reports about a book.
// Live behaviour (verified 2026-12-16): POST with a non-empty `reason` -> 200 {"ok":true};
// empty reason -> 400 {"ok":false,"error":"reason-required"}; any other method -> 405.
// When the R2 binding `REPORTS` is configured the payload is stored there as
// <timestamp>-<random>.json; without the binding the call still returns ok.
//
// NOTE: reference copy. The deployed site runs worker/_worker.js (Pages Advanced Mode);
// Pages does not mix functions/ with _worker.js. Keep both in sync.

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}

export async function report(request, env) {
  if (request.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });
  let body = {};
  try {
    body = await request.json();
  } catch (e) {}
  const reason = (body && body.reason ? String(body.reason) : '').trim();
  if (!reason) return json({ ok: false, error: 'reason-required' }, 400);
  try {
    if (env && env.REPORTS) {
      const key = Date.now() + '-' + Math.random().toString(36).slice(2, 8);
      await env.REPORTS.put(key, JSON.stringify(Object.assign({}, body, { reason, at: new Date().toISOString() })));
    }
  } catch (e) {}
  return json({ ok: true }, 200);
}

export default { fetch: (request, env) => report(request, env) };
