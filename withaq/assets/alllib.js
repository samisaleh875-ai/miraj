/* وِثاق — المكتبة الموحّدة: مختارات وِثاق (data.js) + المكتبة العالمية (library.js).
   كل عنوان بيوصف نفسه: القناة، الدولة، اللغة، السنة، المدة، التصنيف. */
(function () {
  'use strict';

  /* الدولة -> [الاسم بالعربي، المنطقة] */
  var COUNTRY = {
    US: ['الولايات المتحدة', 'أمريكا الشمالية'],
    CA: ['كندا', 'أمريكا الشمالية'],
    GB: ['المملكة المتحدة', 'أوروبا'],
    DE: ['ألمانيا', 'أوروبا'],
    FR: ['فرنسا', 'أوروبا'],
    EU: ['مؤسسات أوروبية', 'أوروبا'],
    TR: ['تركيا', 'الشرق الأوسط'],
    QA: ['قطر', 'الشرق الأوسط'],
    AE: ['الإمارات', 'الشرق الأوسط'],
    AU: ['أستراليا', 'أوقيانوسيا']
  };
  var LANG = {
    ar: 'العربية', en: 'الإنجليزية', es: 'الإسبانية', fr: 'الفرنسية',
    tr: 'التركية', pt: 'البرتغالية', id: 'الإندونيسية', de: 'الألمانية',
    ur: 'الأردية', ru: 'الروسية'
  };
  /* القناة -> [الدولة، اللغة]: من هوية القناة نفسها، مش تخمين لكل فيلم */
  var CHMAP = {
    'DW Documentary': ['DE', 'en'],
    'الجزيرة الوثائقية': ['QA', 'ar'],
    'ناشونال جيوغرافيك أبوظبي': ['AE', 'ar'],
    'وثائقية دي دبليو': ['DE', 'ar'],
    'NASA': ['US', 'en'],
    'National Geographic': ['US', 'en'],
    'فرانس 24': ['FR', 'ar'],
    'ESA': ['EU', 'en'],
    'Nat Geo Abu Dhabi': ['AE', 'en'],
    'NOVA PBS': ['US', 'en'],
    'FRONTLINE PBS': ['US', 'en'],
    'Science Channel': ['US', 'en']
  };

  var CATS = window.WITHAQ_CATS || [];
  var DOCS = window.WITHAQ_DOCS || [];
  var LIB = window.WQ_LIB || null;

  var all = [], seen = {};

  function push(it) {
    if (!it.yt || seen[it.yt]) return;
    seen[it.yt] = 1;
    all.push(it);
  }

  DOCS.forEach(function (d) {
    var m = CHMAP[d.src] || [];
    push({
      id: d.id, yt: d.yt, title: d.title, desc: d.desc || '',
      mins: d.mins, src: d.src, country: m[0] || '', lang: m[1] || '',
      year: 0, cat: d.cat, lib: false
    });
  });

  if (LIB && LIB.d) {
    LIB.d.forEach(function (r) {
      push({
        id: 'yt:' + r[0], yt: r[0], title: r[1], desc: '',
        mins: r[2], src: r[3], country: r[4] || '', lang: r[5] || '',
        year: r[6] || 0, cat: r[7] || 'world', lib: true
      });
    });
  }

  var byId = {};
  all.forEach(function (it) { byId[it.id] = it; });

  window.WQ_ALL = all;
  window.WQ_BYID = function (id) { return byId[id] || null; };
  window.WQ_COUNTRY = function (c) { return COUNTRY[c] ? COUNTRY[c][0] : ''; };
  window.WQ_REGION = function (c) { return COUNTRY[c] ? COUNTRY[c][1] : ''; };
  window.WQ_LANGNAME = function (l) { return LANG[l] || l; };
  window.WQ_COUNTRIES = COUNTRY;
  window.WQ_LANGS = LANG;
  window.WQ_CATNAME = function (slug) {
    for (var i = 0; i < CATS.length; i++) if (CATS[i].slug === slug) return CATS[i].name;
    return slug;
  };
  window.WQ_CATICON = function (slug) {
    for (var i = 0; i < CATS.length; i++) if (CATS[i].slug === slug) return CATS[i].icon;
    return '🎬';
  };
  window.WQ_THUMB = function (it, small) {
    return 'https://i.ytimg.com/vi/' + it.yt + '/' + (small ? 'mqdefault' : 'hqdefault') + '.jpg';
  };
  window.WQ_LINK = function (it) {
    return it.lib ? ('library.html?v=' + encodeURIComponent(it.yt)) : ('documentary.html?id=' + encodeURIComponent(it.id));
  };
})();