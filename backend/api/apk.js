// GET /api/apk — redirects to the current Android build.
// Live behaviour (verified 2026-12-16): 302 -> https://miraj-7ng.pages.dev/download/miraj-1.40.apk
//
// NOTE: this file is the route in isolation, for review. The deployed site runs
// worker/_worker.js (Pages Advanced Mode); Pages does not mix functions/ with _worker.js.
// Keep the two in sync if either changes.

const SITE = 'https://miraj-7ng.pages.dev';

export function apk() {
  return new Response(null, {
    status: 302,
    headers: { location: SITE + '/download/miraj-1.40.apk' },
  });
}

export default {
  async fetch(request) {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method Not Allowed', { status: 405 });
    }
    return apk();
  },
};
