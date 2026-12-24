/* عدّاد موحّد: زوار + تحميلات جنب بعض في الفوتر — لكل موقع مفتاحه.
   القواعد: مفيش رقم كاذب (لو الطلب فشل → «—»)، الزائر مرة في اليوم،
   التحميل بيتعدّ عند الدوس على ملف APK بس، والوكلاء (?internal=1) مايتعدّوش. */
(function () {
  'use strict';
  var me = document.currentScript;
  var key = (me && me.getAttribute('data-site')) || '';
  if (!key) return;
  var W = 'https://sami-counters.samisaleh875.workers.dev';
  var BOT = /bot|crawl|spider|headless|puppeteer|playwright|selenium|phantom|lighthouse|pagespeed|pingdom|uptime|curl|wget|python|axios|node-fetch|go-http|okhttp|preview|facebookexternalhit|slackbot|telegrambot/i;
  var internal = /[?&](internal|me|owner)=1/.test(location.search) || navigator.webdriver;
  function day() { try { return new Date(Date.now() + 7200000).toISOString().slice(0, 10); } catch (e) { return ''; } }
  function num(n) { try { return Number(n || 0).toLocaleString('en-US'); } catch (e) { return String(n); } }
  var wrap = document.createElement('span');
  wrap.className = 'sami-counts';
  wrap.style.cssText = 'display:none;font-size:13px;opacity:.85;margin:0 .35rem;white-space:nowrap';
  wrap.innerHTML = '<span class="sc-v">—</span> زائر · <span class="sc-d">—</span> تحميل';
  var vEl, dEl;
  function mount() {
    vEl = wrap.querySelector('.sc-v'); dEl = wrap.querySelector('.sc-d');
    var f = document.querySelector('footer');
    var host = document.querySelector('[data-sami-counters]') || f;
    if (host) host.appendChild(wrap); else document.body.appendChild(wrap);
    read();
    if (!internal && !BOT.test(navigator.userAgent)) pingOnce();
  }
  function read() {
    var u = W + '/api/count?site=' + encodeURIComponent(key) + '&r=' + Date.now();
    fetch(u, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j) return;
      var v = (j.total != null ? j.total : (j.views != null ? j.views : null));
      var d = (j.dlTotal != null ? j.dlTotal : (j.downloads != null ? j.downloads : (j.dl != null ? j.dl : null)));
      if (v == null) return;
      vEl.textContent = num(v);
      dEl.textContent = (d == null ? '—' : num(d));
      wrap.style.display = 'inline-block';
    }).catch(function () { /* فشل = «—» ومخفي، مفيش صفر كاذب */ });
  }
  function pingOnce() {
    var k = 'sc_hit_v1', t = day();
    try { if (localStorage.getItem(k) === t) return; localStorage.setItem(k, t); } catch (e) {}
    fetch(W + '/api/count?site=' + encodeURIComponent(key) + '&hit=1', { mode: 'cors', cache: 'no-store' }).catch(function () {});
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    if (!/\.apk(\?|#|$)/i.test(a.getAttribute('href') || '')) return;
    if (internal || BOT.test(navigator.userAgent)) return;
    fetch(W + '/api/count?site=' + encodeURIComponent(key) + '&hit=1&type=download', { mode: 'cors', cache: 'no-store' }).catch(function () {});
  }, true);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
