/* आनुपूर्वी: नवकार मंत्र के पाँच पदों के 120 क्रम (20 कोष्ठक × 6 पंक्ति), जाप और गिनी हुई पंक्तियों का निशान (फ़ोन में सहेजा जाता है)। */
(function () {
  'use strict';
  var P = window.PJ, host = document.getElementById('p-anu');
  if (!P || !host) return;
  var PADA = ['णमो अरिहंताणं', 'णमो सिद्धाणं', 'णमो आयरियाणं', 'णमो उवज्झायाणं', 'णमो लोए सव्वसाहूणं'], KEY = 'pjAnu', DKEY = 'pjAnuDone';
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  /* सभी क्रम, दाएँ से पढ़कर घटते क्रम में: 12345, 21345, 13245, 31245, 23145, 32145, 12435 … */
  var ALL = (function perms(a) {
    if (a.length < 2) return [a];
    var out = [];
    a.forEach(function (x, i) { perms(a.slice(0, i).concat(a.slice(i + 1))).forEach(function (r) { out.push([x].concat(r)); }); });
    return out;
  })([1, 2, 3, 4, 5]).sort(function (a, b) { return b.slice().reverse().join('') - a.slice().reverse().join(''); });

  var st = el('style');
  st.textContent = '.anu-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px;margin:10px 0}.anu-grid table{width:100%;border-collapse:collapse;text-align:center;background:var(--surface)}.anu-grid caption{font-weight:700;color:var(--accent);padding:4px}.anu-grid td{border:1px solid var(--line);padding:6px 0;color:var(--ink);font-size:1.1rem}.anu-grid tr{cursor:pointer}.anu-grid tr.done td{background:#2E7D4F;color:#fff;font-weight:700}.anu-grid tr.on td{box-shadow:inset 0 0 0 3px var(--accent)}' +
    '.anu-pada{list-style:none;padding:0;margin:10px 0}.anu-pada li{display:flex;gap:10px;border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:6px 0;color:var(--ink);font-size:1.1rem}.anu-pada b{color:var(--accent)}.anu-key{color:var(--muted);line-height:1.8}.anu-count{font-size:1.3rem;font-weight:700;color:var(--accent);margin:6px 0}';
  document.head.appendChild(st);

  /* ---------- जाप ---------- */
  var at = 0, done = {}, rounds = 0;
  try {
    at = Math.max(0, Math.min(119, parseInt(localStorage.getItem(KEY), 10) || 0));
    var saved = JSON.parse(localStorage.getItem(DKEY) || 'null');
    if (saved) { (saved.done || []).forEach(function (i) { if (i >= 0 && i < 120) done[i] = true; }); rounds = +saved.rounds || 0; }
  } catch (e) {}
  function save() { try { localStorage.setItem(KEY, String(at)); localStorage.setItem(DKEY, JSON.stringify({ done: Object.keys(done).map(Number), rounds: rounds })); } catch (e) {} }
  var j = el('section', 'card fx anu'); host.appendChild(j);
  j.appendChild(el('h2', '', '🔢 आनुपूर्वी जाप'));
  var count = el('div', 'anu-count'), info = el('div', 'muted'), list = el('ol', 'anu-pada'); count.setAttribute('aria-live', 'polite');
  j.appendChild(count); j.appendChild(info); j.appendChild(list);
  var row = el('div', 'row'); j.appendChild(row);
  function btn(label, cls, fn) { var b = el('button', cls, label); b.type = 'button'; b.addEventListener('click', fn); row.appendChild(b); return b; }
  btn('‹ पिछला', 'b', function () { go(at - 1); });
  btn('✓ गिन लिया, अगला', 'b pri', function () {
    done[at] = true;
    for (var i = 1; i <= 120 && done[(at + i) % 120]; i++);
    go(i <= 120 ? at + i : at);
  });
  var armed = false, reset = btn('नया चक्र', 'b', function () {
    var n = Object.keys(done).length;
    if (n && n < 120 && !armed) { armed = true; reset.textContent = 'निशान मिटाएँ?'; setTimeout(function () { armed = false; reset.textContent = 'नया चक्र'; }, 4000); return; }
    if (n === 120) rounds++;
    armed = false; reset.textContent = 'नया चक्र'; done = {}; go(0);
  });
  function paint() {
    var n = Object.keys(done).length;
    count.textContent = (n === 120 ? '✅ चक्र पूरा! ' : '') + 'गिने: ' + n + ' / 120 · पूरे चक्र: ' + rounds;
    info.textContent = 'कोष्ठक ' + (Math.floor(at / 6) + 1) + ' / 20 · पंक्ति ' + (at % 6 + 1) + ' / 6 : ' + ALL[at].join(' ') + (done[at] ? ' (गिन लिया)' : '');
    list.textContent = '';
    ALL[at].forEach(function (v) { var li = el('li'); li.appendChild(el('b', '', v)); li.appendChild(el('span', '', PADA[v - 1])); list.appendChild(li); });
    [].forEach.call(host.querySelectorAll('.anu-grid tr'), function (tr, i) { tr.className = (done[i] ? 'done' : '') + (i === at ? ' on' : ''); tr.setAttribute('aria-pressed', done[i] ? 'true' : 'false'); });
  }
  function go(n) { at = (n + 120) % 120; save(); paint(); }

  /* ---------- सभी कोष्ठक ---------- */
  var s = el('section', 'card fx anu'); host.appendChild(s);
  s.appendChild(el('h2', '', 'सभी 20 कोष्ठक'));
  var key = el('div', 'anu-key'); PADA.forEach(function (p, i) { key.appendChild(el('div', '', (i + 1) + ' = ' + p)); }); s.appendChild(key);
  s.appendChild(el('div', 'muted', 'जो पंक्ति गिन ली, उसे छूकर चुनें (हरी हो जाएगी)। दोबारा छूने पर निशान हट जाता है।'));
  var grid = el('div', 'anu-grid'); s.appendChild(grid);
  for (var t = 0; t < 20; t++) {
    var tb = el('table'); tb.appendChild(el('caption', '', 'कोष्ठक ' + (t + 1))); grid.appendChild(tb);
    ALL.slice(t * 6, t * 6 + 6).forEach(function (r, i) {
      var tr = el('tr'); r.forEach(function (n) { tr.appendChild(el('td', '', n)); }); tb.appendChild(tr);
      var idx = t * 6 + i; tr.tabIndex = 0; tr.setAttribute('role', 'button');
      function toggle() { if (done[idx]) delete done[idx]; else done[idx] = true; go(idx); }
      tr.addEventListener('click', toggle);
      tr.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    });
  }

  paint();
})();
