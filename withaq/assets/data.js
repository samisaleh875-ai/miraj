/* وِثاق — قاعدة المحتوى. كل الوثائقيات من قنوات يوتيوب رسمية، وتُعرض عبر مشغّل يوتيوب الرسمي. */
window.WITHAQ_CATS = [
  {slug:'history',  name:'التاريخ والحضارات',      icon:'🏛️', blurb:'حضارات قامت ودول سقطت، وقصص صنعت وجه العالم.'},
  {slug:'wars',     name:'الحروب العالمية',        icon:'⚔️', blurb:'معارك غيّرت مجرى التاريخ، من الجبهات إلى دوائر القرار.'},
  {slug:'science',  name:'العلوم والمعرفة',        icon:'🔬', blurb:'أسئلة كبرى وإجابات مدهشة من مختبرات العلم وملفاته.'},
  {slug:'nature',   name:'الطبيعة والحياة البرية', icon:'🌿', blurb:'كائنات وأماكن من أطراف الأرض كما لم ترها من قبل.'},
  {slug:'space',    name:'الفضاء والتكنولوجيا',    icon:'🚀', blurb:'من أعماق الكون إلى ثورة الذكاء الاصطناعي.'},
  {slug:'world',    name:'العالم والسياسة',        icon:'🌍', blurb:'ملفات ساخنة وقصص نفوذ تُروى بالوثائق والشهادات.'},
  {slug:'society',  name:'المجتمع وقضايا العصر',   icon:'👥', blurb:'قضايا تمسّ حياة الناس اليومية في كل مكان.'},
  {slug:'people',   name:'الشخصيات والسيرة',       icon:'👤', blurb:'حيوات صنعت أثرها: علماء وقادة ورموز.'},
  {slug:'health',   name:'الصحة والطب',           icon:'🩺', blurb:'ما يقوله العلم عن جسدنا وعقلنا، من القلب إلى الصحة النفسية.'},
  {slug:'economy',  name:'الاقتصاد والمال',        icon:'💰', blurb:'أموال ونفوذ وأسواق: كيف يعمل الاقتصاد ومن يحرّكه.'}
];

/* cat = slug من الأعلى، mins = المدة بالدقائق، src = القناة الرسمية */
window.WITHAQ_DOCS = [];
;

window.WITHAQ_SRC_URL = function(d){ return 'https://www.youtube.com/watch?v=' + d.yt; };
window.WITHAQ_THUMB = function(d){ return 'https://i.ytimg.com/vi/' + d.yt + '/hqdefault.jpg'; };
window.WITHAQ_CAT = function(slug){ return window.WITHAQ_CATS.find(function(c){return c.slug===slug;}); };
window.WITHAQ_DUR = function(d){ return d.mins >= 60 ? (Math.floor(d.mins/60) + ' ساعة' + (d.mins%60 ? ' و' + (d.mins%60) + ' د' : '')) : d.mins + ' دقيقة'; };