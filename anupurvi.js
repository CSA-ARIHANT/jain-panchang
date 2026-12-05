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

  /* हिंदी (देवनागरी) अंक */
  function hn(n) { return String(n).replace(/\d/g, function (d) { return '०१२३४५६७८९'.charAt(+d); }); }

  var st = el('style');
  st.textContent = '.anu{font-family:"Mukta","Noto Sans Devanagari",sans-serif}.anu-page{position:relative;margin:12px 0;padding:7px;border-radius:18px;border:3px solid #B8860B;background:repeating-linear-gradient(45deg,#7B1E3A 0 7px,#9C2F4C 7px 14px)}.anu-page[hidden]{display:none}.anu-inner{border:3px double #B8860B;border-radius:11px;background:#FFF9EA;color:#4A1024;padding:18px 12px 12px;text-align:center}.anu-corner{position:absolute;width:30px;height:30px;line-height:30px;border-radius:50%;background:#B8860B;color:#FFF9EA;text-align:center;font-size:20px}.anu-corner.tl{left:-4px;top:-4px}.anu-corner.tr{right:-4px;top:-4px}.anu-corner.bl{left:-4px;bottom:-4px}.anu-corner.br{right:-4px;bottom:-4px}.anu-title{font-family:"Tiro Devanagari Hindi",serif;font-size:1.7rem;color:#7B1E3A}.anu-sub{font-weight:700;color:#8A6508;margin-bottom:8px}.anu-tbl{width:100%;border-collapse:collapse;table-layout:fixed;border:2px solid #B8860B}.anu-tbl td{text-align:center;border:1px solid #D4AF4A;padding:7px 0;font-size:1.6rem;font-weight:700;color:#4A1024}.anu-tbl tr{cursor:pointer}.anu-tbl tr.done td{background:#2E7D4F;color:#fff}.anu-tbl tr.on td{box-shadow:inset 0 0 0 3px #7B1E3A}.anu-no{margin-top:6px;font-size:.85rem;color:#8A6508}.anu .row select{margin:0;min-width:0}' +
    '.anu-pada{list-style:none;padding:0;margin:10px 0}.anu-pada li{display:flex;gap:10px;border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:6px 0;color:var(--ink);font-size:1.1rem}.anu-pada b{color:var(--accent)}.anu-key{line-height:1.7;margin-top:10px;font-size:.95rem}.anu-count{font-size:1.3rem;font-weight:700;color:var(--accent);margin:6px 0}';
  document.head.appendChild(st);

  /* ---------- जाप ---------- */
  var at = 0, done = {}, rounds = 0, pg = 0;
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
    count.textContent = (n === 120 ? '✅ चक्र पूरा! ' : '') + 'गिने: ' + hn(n) + ' / ' + hn(120) + ' · पूरे चक्र: ' + hn(rounds);
    info.textContent = 'कोष्ठक ' + hn(Math.floor(at / 6) + 1) + ' / ' + hn(20) + ' · पंक्ति ' + hn(at % 6 + 1) + ' / ' + hn(6) + ' : ' + ALL[at].map(hn).join(' ') + (done[at] ? ' (गिन लिया)' : '');
    list.textContent = '';
    ALL[at].forEach(function (v) { var li = el('li'); li.appendChild(el('b', '', hn(v))); li.appendChild(el('span', '', PADA[v - 1])); list.appendChild(li); });
    [].forEach.call(host.querySelectorAll('.anu-tbl tr'), function (tr, i) { tr.className = (done[i] ? 'done' : '') + (i === at ? ' on' : ''); tr.setAttribute('aria-pressed', done[i] ? 'true' : 'false'); });
  }
  function go(n) { at = (n + 120) % 120; pg = Math.floor(at / 6); save(); paint(); showPage(); }
  function turn(n) { pg = (n + 20) % 20; showPage(); }
  function showPage() { sheets.forEach(function (x, i) { x.hidden = i !== pg; }); pick.value = String(pg); }

  /* ---------- 20 पृष्ठ: हर पृष्ठ पर एक कोष्ठक ---------- */
  var s = el('section', 'card fx anu'); host.appendChild(s);
  s.appendChild(el('h2', '', '📖 आनुपूर्वी के 20 पृष्ठ'));
  s.appendChild(el('div', 'muted', 'जो पंक्ति गिन ली, उसे छूकर चुनें (हरी हो जाएगी)। दोबारा छूने पर निशान हट जाता है।'));
  var book = el('div', 'anu-book'); book.setAttribute('data-noswipe', ''); s.appendChild(book);
  var sheets = [];
  for (var t = 0; t < 20; t++) {
    var sheet = el('div', 'anu-page'), inner = el('div', 'anu-inner'); sheet.appendChild(inner); book.appendChild(sheet); sheets.push(sheet);
    ['tl', 'tr', 'bl', 'br'].forEach(function (c) { var f = el('span', 'anu-corner ' + c, '❁'); f.setAttribute('aria-hidden', 'true'); sheet.appendChild(f); });
    inner.appendChild(el('div', 'anu-title', '॥ आनुपूर्वी ॥'));
    inner.appendChild(el('div', 'anu-sub', 'कोष्ठक ' + hn(t + 1)));
    var tb = el('table', 'anu-tbl'); inner.appendChild(tb);
    ALL.slice(t * 6, t * 6 + 6).forEach(function (r, i) {
      var tr = el('tr'); r.forEach(function (n) { tr.appendChild(el('td', '', hn(n))); }); tb.appendChild(tr);
      var idx = t * 6 + i; tr.tabIndex = 0; tr.setAttribute('role', 'button');
      function toggle() { if (done[idx]) delete done[idx]; else done[idx] = true; go(idx); }
      tr.addEventListener('click', toggle);
      tr.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    });
    var key = el('div', 'anu-key'); PADA.forEach(function (p, i) { key.appendChild(el('div', '', hn(i + 1) + '  ' + p)); }); inner.appendChild(key);
    inner.appendChild(el('div', 'anu-no', '— पृष्ठ ' + hn(t + 1) + ' / ' + hn(20) + ' —'));
  }
  var nav = el('div', 'row'); s.appendChild(nav);
  var prev = el('button', 'b', '‹ पिछला पृष्ठ'), pick = el('select'), next = el('button', 'b', 'अगला पृष्ठ ›');
  prev.type = next.type = 'button'; pick.setAttribute('aria-label', 'पृष्ठ चुनें');
  for (var n = 0; n < 20; n++) { var o = el('option', '', 'पृष्ठ ' + hn(n + 1)); o.value = n; pick.appendChild(o); }
  nav.appendChild(prev); nav.appendChild(pick); nav.appendChild(next);
  prev.addEventListener('click', function () { turn(pg - 1); });
  next.addEventListener('click', function () { turn(pg + 1); });
  pick.addEventListener('change', function () { turn(+pick.value); });
  var sx = 0, sy = 0;
  book.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  book.addEventListener('touchend', function (e) {
    var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6) turn(pg + (dx < 0 ? 1 : -1));
  }, { passive: true });

  pg = Math.floor(at / 6); paint(); showPage();
})();
