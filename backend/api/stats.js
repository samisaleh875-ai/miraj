// GET /api/stats?key=<STATS_KEY> — protected stats endpoint.
// Live behaviour (verified 2026-12-16): no key or a wrong key -> 403 {"error":"forbidden"}.
// The expected key comes from the STATS_KEY environment variable, never from the source;
// when the variable is unset every request is refused.
//
// NOTE: reference copy. The deployed site runs worker/_worker.js (Pages Advanced Mode);
// Pages does not mix functions/ with _worker.js. Keep both in sync.

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}

export function stats(request, env) {
  const url = new URL(request.url);
  const key = url.searchParams.get('key') || '';
  const want = (env && env.STATS_KEY) || '';
  if (!want || key !== want) return json({ error: 'forbidden' }, 403);
  return json({ ok: true }, 200);
}

export default { fetch: (request, env) => stats(request, env) };
