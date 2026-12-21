// POST /api/report — reader reports about a book.
// Reports are accepted only when the REPORTS R2 binding is configured and the
// write succeeds. Never return success for an unpersisted report.

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}

export async function report(request, env) {
  if (request.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });
  if (!(request.headers.get('content-type') || '').toLowerCase().includes('application/json')) {
    return json({ ok: false, error: 'json-required' }, 415);
  }
  const declaredLength = Number(request.headers.get('content-length') || 0);
  if (declaredLength > 16384) return json({ ok: false, error: 'payload-too-large' }, 413);

  let raw;
  try {
    raw = await request.text();
  } catch (e) {
    return json({ ok: false, error: 'invalid-body' }, 400);
  }
  if (new TextEncoder().encode(raw).length > 16384) return json({ ok: false, error: 'payload-too-large' }, 413);

  let body;
  try {
    body = JSON.parse(raw);
  } catch (e) {
    return json({ ok: false, error: 'invalid-json' }, 400);
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return json({ ok: false, error: 'invalid-payload' }, 400);
  }

  const reason = typeof body.reason === 'string' ? body.reason.trim() : '';
  if (!reason) return json({ ok: false, error: 'reason-required' }, 400);
  if (reason.length > 1000) return json({ ok: false, error: 'reason-too-long' }, 400);
  if (!env || !env.REPORTS || typeof env.REPORTS.put !== 'function') {
    return json({ ok: false, error: 'report-storage-unavailable' }, 503);
  }

  const clean = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : '';
  const report = {
    title: clean(body.title, 200),
    book_id: clean(body.book_id || body.id, 120),
    reason,
    contact: clean(body.contact, 200),
    link: clean(body.link, 2048),
    at: new Date().toISOString(),
  };
  try {
    const key = Date.now() + '-' + crypto.randomUUID();
    await env.REPORTS.put(key, JSON.stringify(report), {
      httpMetadata: { contentType: 'application/json; charset=utf-8' },
    });
  } catch (e) {
    return json({ ok: false, error: 'report-storage-failed' }, 503);
  }
  return json({ ok: true }, 200);
}

export default { fetch: (request, env) => report(request, env) };
