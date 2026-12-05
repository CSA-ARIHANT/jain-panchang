/* गोचर फलादेश (चंद्र/सूर्य और अन्य ग्रहों की आज की स्थिति), कुंडली मिलान (अष्टकूट 36 गुण),
   सहेजे हुए लोग और SQL। kundali.js के बाद जुड़ता है; "जन्म कुंडली" पेज (p-bday) पर दिखता है।
   सारी गणना और डेटा फ़ोन में ही रहता है (localStorage)। SQL के लिए sql.js पहली बार इंटरनेट से आता है। */
(function () {
  'use strict';
  var P = window.PJ, host = document.getElementById('p-bday');
  if (!P || !host || !P.kd || !P.kdForm) return;
  var K = P.kd, FM = P.kdForm, O = P.out, IST = 330 * 60000, NSPAN = 360 / 27, KEY = 'pjPeople', DAY = 864e5;
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function rashi(l) { return Math.floor(l / 30) % 12; }
  function nakOf(l) { return Math.floor(l / NSPAN) % 27; }
  function dmy(ms) { var t = new Date(ms + IST); return pad(t.getUTCDate()) + '-' + pad(t.getUTCMonth() + 1) + '-' + t.getUTCFullYear(); }
  function inIndiaish(lat, lon) { return isFinite(lat) && isFinite(lon) && lat >= -60 && lat <= 70 && lon >= -180 && lon <= 180; }

  /* ================= लोग (सहेजा हुआ डेटा) ================= */
  function valid(p) {
    return p && typeof p.name === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p.date) && /^\d{2}:\d{2}$/.test(p.time) &&
      inIndiaish(+p.lat, +p.lon) && (p.sex === 'M' || p.sex === 'F') && typeof p.id === 'string';
  }
  function load() { try { var a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a.filter(valid) : []; } catch (e) { return []; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(people)); } catch (e) {} }
  var people = load(), cache = {};
  function toInp(p) {
    var d = p.date.split('-'), t = p.time.split(':');
    return { name: p.name, y: +d[0], m: +d[1], d: +d[2], h: +t[0], mi: +t[1], place: p.place, lat: +p.lat, lon: +p.lon };
  }
  function kOf(p) { var k = [p.id, p.date, p.time, p.lat, p.lon].join('|'); if (!cache[k]) cache[k] = K.compute(toInp(p)); return cache[k]; }
  function byId(id) { return people.filter(function (p) { return p.id === id; })[0]; }

  /* ================= गोचर के नियम (चंद्र राशि से भाव) ================= */
  var FAV = { su: [3, 6, 10, 11], mo: [1, 3, 6, 7, 10, 11], ma: [3, 6, 11], me: [2, 4, 6, 8, 10, 11], ju: [2, 5, 7, 9, 11], ve: [1, 2, 3, 4, 5, 8, 9, 11, 12], sa: [3, 6, 11], ra: [3, 6, 10, 11], ke: [3, 6, 10, 11] };
  var TXT = {
    su: ['अधिकारियों से सहयोग, आत्मबल और मान बढ़ता है।', 'थकान और अधिकारियों से मतभेद संभव; अहंकार से बचें।'],
    ma: ['साहस, परिश्रम और ज़मीन-जायदाद के कामों में सफलता।', 'जल्दबाज़ी और क्रोध से हानि; वाहन और आग से सावधानी।'],
    me: ['व्यापार, पढ़ाई और बातचीत में लाभ।', 'लेन-देन और अनुबंध पर हस्ताक्षर पढ़कर ही करें।'],
    ju: ['धर्म, ज्ञान, परिवार और धन में वृद्धि; शुभ कार्य के योग।', 'उन्नति की गति धीमी; बड़ों की सलाह मानें, दान और स्वाध्याय बढ़ाएँ।'],
    ve: ['सुख-सुविधा, संबंधों और कला में अनुकूलता।', 'खर्च बढ़ सकता है; संबंधों में संयम रखें।'],
    sa: ['परिश्रम का फल और कर्म-क्षेत्र में स्थिरता।', 'देरी और ज़िम्मेदारी का बोझ; धैर्य, अनुशासन और सेवा से राहत।'],
    ra: ['अप्रत्याशित अवसर और प्रतियोगिता में सफलता।', 'भ्रम और अनचाहे बदलाव; बड़े निर्णय सोचकर लें, ठगी से सावधान।'],
    ke: ['आध्यात्मिक रुचि और विरोध की शांति।', 'मन में अलगाव-सा भाव; ध्यान और साधना सहायक।']
  };
  var MOON = [
    'मन प्रसन्न, स्फूर्ति अच्छी; नए काम की शुरुआत के लिए अच्छा दिन।', 'खर्च और वाणी पर संयम रखें; बहस से बचें।', 'साहस और उत्साह; छोटी यात्रा और अपनों से मेल।',
    'मन कुछ बेचैन; घर और वाहन के काम सोच-समझकर करें।', 'निर्णय में जल्दबाज़ी न करें; पढ़ाई और संतान के विषय में धैर्य रखें।', 'रुके काम निपटते हैं; विरोध पर विजय।',
    'साथी और मित्रों से सहयोग; सम्मान और सुख।', 'चंद्राष्टम: नया या बड़ा निर्णय टालें; क्रोध और वाहन में सावधानी; सामायिक या जाप से मन शांत रखें।', 'काम में बाधा लग सकती है; धैर्य रखें; सामायिक / प्रतिक्रमण / महामंत्र जाप से संतुलन रखें।',
    'काम-धंधे में सफलता और मान-सम्मान।', 'लाभ और इच्छा-पूर्ति का योग; मित्रों से प्रसन्नता।', 'खर्च बढ़ सकता है; नींद और थकान का ध्यान रखें।'
  ];
  var TARA = [['परम मित्र', 1], ['जन्म', 2], ['संपत', 1], ['विपत', 0], ['क्षेम', 1], ['प्रत्यरि', 0], ['साधक', 1], ['नैधन', 0], ['मित्र', 1]];
  var ORDER = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa', 'ra', 'ke'];
  var GNAME = {}; K.GR.forEach(function (g) { GNAME[g[0]] = g[1]; });
  var DISC = 'यह पारंपरिक ज्योतिष पर आधारित सामान्य संकेत है, निश्चित भविष्यवाणी नहीं। जैन दर्शन में अपने कर्म और पुरुषार्थ ही दिशा तय करते हैं। विवाह, स्वास्थ्य या धन के निर्णय केवल इसके आधार पर न लें।';

  function house(r, moonR) { return ((r - moonR + 12) % 12) + 1; }
  function taraOf(tn, jn) { var c = ((tn - jn + 27) % 27) + 1; return TARA[c % 9]; }
  function gochar(p, ms) {
    var k = kOf(p), pos = K.positions(ms), mr = rashi(k.lon.mo), jn = nakOf(k.lon.mo), rows = [];
    ORDER.forEach(function (g) {
      var r = rashi(pos[g]), h = house(r, mr), fav = FAV[g].indexOf(h) >= 0;
      rows.push({ g: g, r: r, h: h, fav: fav });
    });
    var sa = rows[6], sade = null;
    if (sa.h === 12) sade = 'साढ़ेसाती: पहला चरण (शनि चंद्र राशि से 12वें)';
    else if (sa.h === 1) sade = 'साढ़ेसाती: दूसरा चरण (शनि चंद्र राशि पर)';
    else if (sa.h === 2) sade = 'साढ़ेसाती: अंतिम चरण (शनि चंद्र राशि से 2रे)';
    else if (sa.h === 4) sade = 'शनि की छोटी ढैया (चंद्र राशि से 4था)';
    else if (sa.h === 8) sade = 'शनि की ढैया / अष्टम शनि (चंद्र राशि से 8वाँ)';
    return { k: k, pos: pos, mr: mr, jn: jn, rows: rows, tara: taraOf(nakOf(pos.mo), jn), sade: sade, favCount: rows.filter(function (x) { return x.fav; }).length };
  }
  function gochTextLines(p, G, ms) {
    var L = ['🪐 गोचर फल: ' + p.name + ' (' + dmy(ms) + ')', 'चंद्र राशि: ' + P.RASHI[G.mr] + ' · नक्षत्र: ' + P.NAK[G.jn], ''];
    G.rows.forEach(function (x) { L.push((x.fav ? '✅ ' : '⚠️ ') + GNAME[x.g] + ': ' + P.RASHI[x.r] + ' (' + x.h + 'वाँ भाव)'); });
    if (G.sade) L.push('', '⚠️ ' + G.sade);
    L.push('', 'आज का चंद्र: ' + MOON[G.rows[1].h - 1], '', DISC, 'जैन पंचांग');
    return L.join('\n');
  }
  function shareText(text) {
    if (navigator.share) navigator.share({ text: text }).catch(function () {});
    else window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank');
  }

  /* ================= अष्टकूट मिलान ================= */
  var VARNA = [2, 1, 0, 3, 2, 1, 0, 3, 2, 1, 0, 3];
  var VASH = [[2, 1, 1, .5, 1], [1, 2, .5, 0, 1], [1, .5, 2, 1, 1], [0, 0, 0, 2, 0], [1, 1, 1, 0, 2]];
  function vashya(l) {
    var r = rashi(l), d = l % 30;
    if (r === 0 || r === 1) return 0;
    if (r === 2 || r === 5 || r === 6 || r === 10) return 1;
    if (r === 3 || r === 11) return 2;
    if (r === 4) return 3;
    if (r === 7) return 4;
    if (r === 8) return d < 15 ? 1 : 0;
    return d < 15 ? 0 : 2; /* मकर */
  }
  var YONI = [0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 13, 11, 12, 0, 12, 7, 1];
  var YM = [
    [4, 2, 2, 3, 2, 2, 2, 1, 0, 1, 3, 3, 1, 2], [2, 4, 3, 3, 2, 2, 2, 2, 3, 1, 2, 3, 0, 2], [2, 3, 4, 2, 1, 2, 1, 3, 3, 1, 2, 0, 1, 2],
    [3, 3, 2, 4, 2, 1, 1, 1, 1, 2, 2, 2, 0, 0], [2, 2, 1, 2, 4, 2, 1, 2, 2, 1, 0, 2, 1, 1], [2, 2, 2, 1, 2, 4, 0, 2, 2, 1, 3, 3, 1, 1],
    [2, 2, 1, 1, 1, 0, 4, 2, 2, 2, 2, 2, 1, 2], [1, 2, 3, 1, 2, 2, 2, 4, 3, 0, 3, 2, 1, 2], [0, 3, 3, 1, 2, 2, 2, 3, 4, 1, 2, 2, 1, 2],
    [1, 1, 1, 2, 1, 1, 2, 0, 1, 4, 1, 1, 2, 1], [3, 2, 2, 2, 0, 3, 2, 3, 2, 1, 4, 2, 1, 2], [3, 3, 0, 2, 2, 3, 2, 2, 2, 1, 2, 4, 3, 2],
    [1, 0, 1, 0, 1, 1, 1, 1, 1, 2, 1, 3, 4, 2], [2, 2, 2, 0, 1, 1, 2, 2, 2, 1, 2, 2, 2, 4]
  ];
  var LORDK = ['ma', 've', 'me', 'mo', 'su', 'me', 've', 'ma', 'ju', 'sa', 'sa', 'ju'];
  var FR = { su: 'mo ma ju', mo: 'su me', ma: 'su mo ju', me: 'su ve', ju: 'su mo ma', ve: 'me sa', sa: 'me ve' };
  var EN = { su: 've sa', mo: '', ma: 'me', me: 'mo', ju: 'me ve', ve: 'su mo', sa: 'su mo ma' };
  function rel(a, b) { if (a === b || FR[a].indexOf(b) >= 0) return 1; if (EN[a].indexOf(b) >= 0) return -1; return 0; }
  function maitri(a, b) {
    if (a === b) return 5;
    var x = rel(a, b), y = rel(b, a), s = x + y;
    if (x === 1 && y === 1) return 5;
    if (s === 1) return 4; /* मित्र + सम */
    if (x === 0 && y === 0) return 3;
    if (x === 1 && y === -1 || x === -1 && y === 1) return 1;
    if (s === -1) return .5; /* सम + शत्रु */
    return 0;
  }
  var GANA = []; [0, 4, 6, 7, 12, 14, 16, 21, 26].forEach(function (i) { GANA[i] = 0; }); [1, 3, 5, 10, 11, 19, 20, 24, 25].forEach(function (i) { GANA[i] = 1; }); [2, 8, 9, 13, 15, 17, 18, 22, 23].forEach(function (i) { GANA[i] = 2; });
  var GN = ['देव', 'मनुष्य', 'राक्षस'], GSC = [[6, 6, 1], [5, 6, 0], [0, 0, 6]]; /* [वर गण][वधू गण] */
  var NADI = [0, 1, 2, 2, 1, 0], NN = ['आदि', 'मध्य', 'अंत्य'];
  function nadi(n) { return NADI[n % 6]; }
  function manglik(k) {
    var m = rashi(k.lon.ma), BAD = [1, 4, 7, 8, 12];
    return { lagna: BAD.indexOf(house(m, rashi(k.lagna))) >= 0, chandra: BAD.indexOf(house(m, rashi(k.lon.mo))) >= 0 };
  }
  function match(boy, girl) {
    var b = boy.lon.mo, g = girl.lon.mo, br = rashi(b), gr = rashi(g), bn = nakOf(b), gn = nakOf(g), out = [];
    out.push(['वर्ण', VARNA[br] >= VARNA[gr] ? 1 : 0, 1, 'कार्य-स्तर और अहं का तालमेल']);
    out.push(['वश्य', VASH[vashya(b)][vashya(g)], 2, 'आपसी आकर्षण और सामंजस्य']);
    var t1 = TARA[(((bn - gn + 27) % 27) + 1) % 9][1], t2 = TARA[(((gn - bn + 27) % 27) + 1) % 9][1];
    out.push(['तारा', (t1 ? 1.5 : 0) + (t2 ? 1.5 : 0), 3, 'भाग्य और स्वास्थ्य का तालमेल']);
    out.push(['योनि', YM[YONI[bn]][YONI[gn]], 4, 'स्वभाव और शारीरिक अनुकूलता']);
    out.push(['ग्रह मैत्री', maitri(LORDK[br], LORDK[gr]), 5, 'मानसिक तालमेल और मित्रता']);
    out.push(['गण', GSC[GANA[bn]][GANA[gn]], 6, 'स्वभाव: ' + GN[GANA[bn]] + ' (वर) / ' + GN[GANA[gn]] + ' (वधू)']);
    var d = ((br - gr + 12) % 12) + 1, bad = [2, 12, 5, 9, 6, 8].indexOf(d) >= 0 && [2, 12, 5, 9, 6, 8].indexOf(((gr - br + 12) % 12) + 1) >= 0;
    out.push(['भकूट', bad ? 0 : 7, 7, 'परिवार का सुख और आपसी प्रेम']);
    out.push(['नाड़ी', nadi(bn) === nadi(gn) ? 0 : 8, 8, 'नाड़ी: ' + NN[nadi(bn)] + ' (वर) / ' + NN[nadi(gn)] + ' (वधू)']);
    var tot = out.reduce(function (s, x) { return s + x[1]; }, 0), notes = [];
    if (out[7][1] === 0) notes.push('नाड़ी दोष: दोनों की नाड़ी एक है। इसके परिहार के नियम भी हैं, जानकार से पूछें।');
    if (out[6][1] === 0) notes.push('भकूट दोष: चंद्र राशियाँ 2-12, 5-9 या 6-8 में हैं।');
    if (out[5][1] <= 1) notes.push('गण भेद: स्वभाव में अंतर रह सकता है; आपसी समझ और संवाद ज़रूरी।');
    var mb = manglik(boy), mg = manglik(girl), fb = mb.lagna || mb.chandra, fg = mg.lagna || mg.chandra;
    var mtxt = (fb === fg) ? (fb ? 'दोनों मांगलिक हैं: परस्पर संतुलित माना जाता है।' : 'दोनों में से कोई मांगलिक नहीं।') : 'एक मांगलिक और एक अमांगलिक: पारंपरिक रूप से मंगल दोष का परिहार देखा जाता है।';
    notes.push(mtxt);
    var verdict = tot >= 33 ? 'उत्तम मिलान' : tot >= 25 ? 'अच्छा मिलान' : tot >= 18 ? 'मध्यम (स्वीकार्य) मिलान' : 'कमज़ोर मिलान';
    return { rows: out, total: tot, verdict: verdict, notes: notes, mb: mb, mg: mg };
  }

  /* ================= स्क्रीन ================= */
  var st = el('style');
  st.textContent = '.gc label{display:block;font-size:.85rem;color:var(--muted);margin:6px 0 2px}.gc input,.gc select,.gc textarea{width:100%;font:inherit;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:0 0 6px;box-sizing:border-box}' +
    '.gc textarea{font-family:ui-monospace,Menlo,monospace;font-size:.85rem;min-height:92px}.gc-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}.gc-tabs button{flex:1 1 auto;font:inherit;font-weight:600;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:999px;padding:8px 12px}' +
    '.gc-tabs button[aria-selected=true]{background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}.gc .err{color:var(--bad);font-weight:700;margin:6px 0}.gc .hint{color:var(--muted);font-size:.85rem;margin:6px 0}' +
    '.gc-row{border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:8px 0}.gc-row.ok{background:var(--good-bg)}.gc-row.no{background:var(--bad-bg)}.gc-row.mid{background:var(--mid-bg)}.gc-row b{display:block}' +
    '.gc-tbl{width:100%;border-collapse:collapse;margin:8px 0;font-size:.9rem}.gc-tbl th,.gc-tbl td{border-bottom:1px solid var(--line);padding:6px 4px;text-align:left;vertical-align:top}.gc-wrap{overflow-x:auto}.gc-big{font-size:1.6rem;font-weight:700;color:var(--accent);margin:4px 0}' +
    '.gc-chips{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0}.gc-chips button{font:inherit;font-size:.8rem;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:999px;padding:5px 10px}.gc .b{margin:6px 6px 6px 0}.gc-pers{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap}';
  document.head.appendChild(st);

  var card = FM.card; card.classList.add('gc');
  var tabs = el('div', 'gc-tabs'); tabs.setAttribute('role', 'tablist'); card.appendChild(tabs);
  var panes = {}, btns = {};
  [['k', '🪐 कुंडली'], ['g', '🔮 गोचर'], ['m', '💞 मिलान'], ['p', '👥 लोग'], ['q', '🗄️ SQL']].forEach(function (t) {
    var b = el('button', '', t[1]); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', 'false'); tabs.appendChild(b);
    var pn = t[0] === 'k' ? FM.pane : el('div'); pn.hidden = true; card.appendChild(pn); panes[t[0]] = pn; btns[t[0]] = b;
    b.addEventListener('click', function () { show(t[0]); });
  });
  function show(k) {
    Object.keys(panes).forEach(function (x) { panes[x].hidden = x !== k; btns[x].setAttribute('aria-selected', x === k ? 'true' : 'false'); });
    if (k === 'm') refreshM();
  }

  /* फ़ॉर्म का विवरण सहेजें (नाम हो तभी); वही व्यक्ति दोबारा हो तो अद्यतन */
  function remember(f) {
    var p = f.person; if (!p.name) return null;
    var old = people.filter(function (x) { return x.name === p.name && x.date === p.date && x.time === p.time; })[0];
    p.id = old ? old.id : 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
    if (old) people[people.indexOf(old)] = p; else people.push(p);
    save(); renderList(); fillWho(p.id); refreshM(); return p;
  }
  function fillWho(sel) {
    var s = FM.who; clear(s);
    var o = el('option', '', '➕ नया विवरण'); o.value = ''; s.appendChild(o);
    people.forEach(function (p) { var x = el('option', '', (p.sex === 'M' ? '👨 ' : '👩 ') + p.name + ' (' + p.date.split('-').reverse().join('-') + ')'); x.value = p.id; s.appendChild(x); });
    s.value = sel && byId(sel) ? sel : '';
  }
  FM.who.addEventListener('change', function () { var p = byId(FM.who.value); if (p) FM.fill(p); });
  FM.saveBtn.addEventListener('click', function () {
    var f = FM.read(); if (!f) return;
    if (!remember(f)) { FM.error('सहेजने के लिए नाम लिखें।'); return; }
    FM.saveBtn.textContent = '✅ सहेज लिया'; setTimeout(function () { FM.saveBtn.textContent = '💾 यह विवरण सहेजें'; }, 2000);
  });
  FM.goBtn.addEventListener('click', function () { FM.make(remember); });

  function personSelect(label, parent, pref) {
    parent.appendChild(el('label', '', label));
    var s = el('select'); s.setAttribute('aria-label', label); parent.appendChild(s); s.fill = function () {
      var keep = s.value; clear(s);
      if (!people.length) { var o = el('option', '', '— पहले ऊपर विवरण सहेजें —'); o.value = ''; s.appendChild(o); return; }
      people.filter(function (p) { return !s.sex || p.sex === s.sex; }).forEach(function (p) { var o = el('option', '', (p.sex === 'M' ? '👨 ' : '👩 ') + p.name + ' (' + p.date.split('-').reverse().join('-') + ')'); o.value = p.id; s.appendChild(o); });
      var want = keep && byId(keep) ? keep : (pref && pref() ? pref().id : people[0].id); s.value = want; if (s.selectedIndex < 0) s.selectedIndex = 0;
    }; return s;
  }

  /* ---- गोचर फल ---- */
  var gp = panes.g;
  function opt(parent, label, node, list) {
    parent.appendChild(el('label', '', label)); parent.appendChild(node); node.setAttribute('aria-label', label);
    (list || []).forEach(function (x) { var o = el('option', '', x[1]); o.value = x[0]; node.appendChild(o); }); return node;
  }
  var gDate = el('input'); gDate.type = 'date'; gDate.min = '1900-01-01'; gDate.max = '2050-12-31';
  opt(gp, 'किस दिन का गोचर (खाली = आज)', gDate);
  var gDays = opt(gp, 'आगे के कितने दिन', el('select'), [['7', '7 दिन'], ['15', '15 दिन'], ['30', '30 दिन']]);
  var gGo = el('button', 'b pri', 'गोचर फल देखें'); gGo.type = 'button'; gp.appendChild(gGo);
  var gErr = el('div', 'err'); gErr.setAttribute('role', 'alert'); gp.appendChild(gErr); var gOut = el('div'); gp.appendChild(gOut);
  [gDate, gDays].forEach(function (n) { n.addEventListener('change', function () { clear(gOut); }); });
  function baseMs() {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(gDate.value);
    return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], 12, 0) - IST : Date.now();
  }
  function rowBox(ok, title, body) { var r = el('div', 'gc-row ' + (ok === 1 ? 'ok' : ok === 0 ? 'no' : 'mid')); r.appendChild(el('b', '', title)); r.appendChild(el('div', '', body)); return r; }
  function tbl(head, rows) {
    var w = el('div', 'gc-wrap'), t = el('table', 'gc-tbl'), tr = el('tr'); head.forEach(function (h) { tr.appendChild(el('th', '', h)); }); t.appendChild(tr);
    rows.forEach(function (r) { var x = el('tr'); r.forEach(function (c) { x.appendChild(el('td', '', c)); }); t.appendChild(x); }); w.appendChild(t); return w;
  }
  gGo.addEventListener('click', function () {
    clear(gOut); gErr.textContent = '';
    var f = FM.read(); if (!f) return;
    var p = remember(f) || f.person; p.id = p.id || 'tmp'; p.name = p.name || '—';
    var from = 'चंद्र', days = +gDays.value;
    try {
      var ms = baseMs(), G = gochar(p, ms), mo = G.rows[1], su = G.rows[0];
      gOut.appendChild(el('div', 'gc-big', p.name));
      gOut.appendChild(el('div', 'hint', 'चंद्र राशि ' + P.RASHI[G.mr] + ' · जन्म नक्षत्र ' + P.NAK[G.jn] + ' · गोचर की तारीख ' + dmy(ms)));
      gOut.appendChild(rowBox(G.favCount >= 6 ? 1 : G.favCount >= 4 ? 2 : 0, 'कुल गोचर: ' + G.favCount + ' / 9 ग्रह अनुकूल', G.favCount >= 6 ? 'समय सामान्यतः अनुकूल है।' : G.favCount >= 4 ? 'मिला-जुला समय; सोच-समझकर चलें।' : 'धैर्य और संयम का समय; जाप, सामायिक और स्वाध्याय बढ़ाएँ।'));
      if (G.sade) gOut.appendChild(rowBox(0, G.sade, 'शनि का यह चरण परिश्रम, धैर्य और अनुशासन सिखाता है। सेवा, दान और नियमित जाप से मन स्थिर रहता है।'));
      gOut.appendChild(el('h3', '', '🌙 चंद्र गोचर (आज का दिन)'));
      gOut.appendChild(rowBox(mo.fav ? 1 : 0, P.RASHI[mo.r] + ' राशि में चंद्र · ' + from + ' से ' + mo.h + 'वाँ भाव', MOON[mo.h - 1]));
      gOut.appendChild(rowBox(G.tara[1], 'तारा बल: ' + G.tara[0] + ' तारा', G.tara[1] === 1 ? 'शुभ तारा; सामान्य कामों के लिए अनुकूल।' : G.tara[1] === 2 ? 'जन्म तारा; मध्यम फल, बड़े निर्णय सोचकर लें।' : 'अशुभ तारा; नए या बड़े काम टालना और जाप-स्वाध्याय करना अच्छा।'));
      var rows = [], i, t0 = Math.floor((ms + IST) / DAY) * DAY - IST + 12 * 36e5;
      for (i = 0; i < days; i++) {
        var tm = i === 0 ? ms : t0 + i * DAY, lm = K.positions(tm).mo, h = house(rashi(lm), G.mr), tt = taraOf(nakOf(lm), G.jn), d = new Date(tm + IST);
        rows.push([pad(d.getUTCDate()) + '-' + pad(d.getUTCMonth() + 1) + ' ' + P.VARA[d.getUTCDay()].replace('वार', ''), P.RASHI[rashi(lm)], h + 'वाँ', tt[0], FAV.mo.indexOf(h) >= 0 && tt[1] !== 0 ? '✅ शुभ' : FAV.mo.indexOf(h) >= 0 || tt[1] !== 0 ? '➖ मध्यम' : '⚠️ संभलें']);
      }
      gOut.appendChild(el('h3', '', 'अगले ' + days + ' दिन (पहली पंक्ति अभी की, आगे की दोपहर 12 बजे की स्थिति)'));
      gOut.appendChild(tbl(['दिन', 'चंद्र राशि', 'भाव', 'तारा', 'फल'], rows));
      gOut.appendChild(el('h3', '', '☀️ सूर्य गोचर (इस माह)'));
      gOut.appendChild(rowBox(su.fav ? 1 : 0, P.RASHI[su.r] + ' राशि में सूर्य · ' + from + ' से ' + su.h + 'वाँ भाव', TXT.su[su.fav ? 0 : 1]));
      gOut.appendChild(el('h3', '', '🪐 अन्य ग्रहों का गोचर'));
      G.rows.forEach(function (x) {
        if (x.g === 'su' || x.g === 'mo') return;
        gOut.appendChild(rowBox(x.fav ? 1 : 0, GNAME[x.g] + ': ' + P.RASHI[x.r] + ' · ' + x.h + 'वाँ भाव · ' + (x.fav ? 'अनुकूल' : 'सावधानी'), TXT[x.g][x.fav ? 0 : 1]));
      });
      gOut.appendChild(el('div', 'hint', 'नियम: जन्म की चंद्र राशि से ग्रह किस भाव में हैं, उसी के आधार पर शुभ-अशुभ देखा गया है (पारंपरिक गोचर)। ' + DISC));
      var tr = [['ग्रह', 'राशि', 'भाव', 'स्थिति', 'फल']];
      G.rows.forEach(function (x) { tr.push([GNAME[x.g], P.RASHI[x.r], x.h + 'वाँ', x.fav ? 'अनुकूल' : 'सावधानी', x.g === 'mo' ? MOON[x.h - 1] : TXT[x.g][x.fav ? 0 : 1]]); });
      var blocks = [{ p: p.name + ' · ' + 'चंद्र राशि ' + P.RASHI[G.mr] + ' · जन्म नक्षत्र ' + P.NAK[G.jn] + ' · तारीख ' + dmy(ms), b: true },
        { p: 'कुल गोचर: ' + G.favCount + ' / 9 ग्रह अनुकूल · तारा: ' + G.tara[0] }];
      if (G.sade) blocks.push({ p: G.sade, b: true });
      blocks.push({ h: 'ग्रह गोचर' }, { cols: [130, 140, 90, 150, 570], rows: tr }, { h: 'अगले ' + days + ' दिन' }, { cols: [250, 230, 130, 250, 220], rows: [['दिन', 'चंद्र राशि', 'भाव', 'तारा', 'फल']].concat(rows.map(function (r) { return r.map(function (v) { return v.replace(/^[^ऀ-ॿ0-9]+/, ''); }); })) }, { p: DISC });
      var holder = el('div'); gOut.appendChild(holder);
      O.fontsReady().then(function () { O.exportBar(holder, O.docPages('गोचर फल', blocks), 'gochar'); });
      var sh = el('button', 'b', 'WhatsApp पर टेक्स्ट'); sh.type = 'button'; gOut.appendChild(sh);
      sh.addEventListener('click', function () { shareText(gochTextLines(p, G, ms)); });
    } catch (e) { gErr.textContent = 'गोचर नहीं बन पाया। ऐप दोबारा खोलकर कोशिश करें।'; }
  });

  /* ---- कुंडली मिलान ---- */
  var mp = panes.m; mp.appendChild(el('div', 'hint', 'ऊपर वर का विवरण भरकर "सहेजें" दबाएँ, फिर वधू का। उसके बाद यहाँ दोनों चुनें।'));
  var mBoy = personSelect('वर (लड़का)', mp, function () { return people.filter(function (p) { return p.sex === 'M'; })[0]; });
  var mGirl = personSelect('वधू (लड़की)', mp, function () { return people.filter(function (p) { return p.sex === 'F'; })[0]; });
  var mGo = el('button', 'b pri', 'मिलान करें'); mGo.type = 'button'; mp.appendChild(mGo);
  var mErr = el('div', 'err'); mErr.setAttribute('role', 'alert'); mp.appendChild(mErr); var mOut = el('div'); mp.appendChild(mOut);
  mBoy.sex = 'M'; mGirl.sex = 'F';
  function refreshM() { mBoy.fill(); mGirl.fill(); }
  mGo.addEventListener('click', function () {
    clear(mOut); mErr.textContent = '';
    var a = byId(mBoy.value), b = byId(mGirl.value);
    if (!a || !b) { mErr.textContent = 'दोनों के जन्म-विवरण ऊपर भरकर सहेजें।'; return; }
    if (a.id === b.id) { mErr.textContent = 'वर और वधू में अलग-अलग व्यक्ति चुनें।'; return; }
    try {
      var R = match(kOf(a), kOf(b));
      mOut.appendChild(el('div', 'gc-big', R.total + ' / 36 गुण'));
      mOut.appendChild(rowBox(R.total >= 25 ? 1 : R.total >= 18 ? 2 : 0, R.verdict, a.name + ' (चंद्र राशि ' + P.RASHI[rashi(kOf(a).lon.mo)] + ', ' + P.NAK[nakOf(kOf(a).lon.mo)] + ') और ' + b.name + ' (चंद्र राशि ' + P.RASHI[rashi(kOf(b).lon.mo)] + ', ' + P.NAK[nakOf(kOf(b).lon.mo)] + ')'));
      mOut.appendChild(tbl(['कूट', 'गुण', 'अधिकतम', 'अर्थ'], R.rows.map(function (x) { return [x[0], String(x[1]), String(x[2]), x[3]]; })));
      R.notes.forEach(function (n) { mOut.appendChild(rowBox(2, 'ध्यान दें', n)); });
      mOut.appendChild(rowBox(2, 'मंगल दोष की जाँच', a.name + ': ' + (R.mb.lagna ? 'लग्न से मांगलिक' : 'लग्न से नहीं') + ', ' + (R.mb.chandra ? 'चंद्र से मांगलिक' : 'चंद्र से नहीं') + '\n' + b.name + ': ' + (R.mg.lagna ? 'लग्न से मांगलिक' : 'लग्न से नहीं') + ', ' + (R.mg.chandra ? 'चंद्र से मांगलिक' : 'चंद्र से नहीं')));
      mOut.lastChild.lastChild.style.whiteSpace = 'pre-line';
      mOut.appendChild(el('div', 'hint', '18 से कम गुण कमज़ोर, 18–24 मध्यम, 25–32 अच्छा और 33+ उत्तम माने जाते हैं। जैन परंपरा में गुण-मिलान से अधिक महत्त्व धर्म-संस्कार, स्वभाव और परिवार की सहमति का है। ' + DISC));
      var blocks = [{ p: a.name + ' (वर) और ' + b.name + ' (वधू)', b: true }, { p: R.total + ' / 36 गुण · ' + R.verdict, b: true },
        { h: 'अष्टकूट' }, { cols: [200, 100, 140, 640], rows: [['कूट', 'गुण', 'अधिकतम', 'अर्थ']].concat(R.rows.map(function (x) { return [x[0], String(x[1]), String(x[2]), x[3]]; })) }, { h: 'ध्यान दें' }];
      R.notes.forEach(function (n) { blocks.push({ p: '• ' + n }); });
      [[a, R.mb], [b, R.mg]].forEach(function (x) { blocks.push({ p: x[0].name + ': लग्न से ' + (x[1].lagna ? 'मांगलिक' : 'नहीं') + ', चंद्र से ' + (x[1].chandra ? 'मांगलिक' : 'नहीं') }); });
      blocks.push({ p: DISC });
      var holder = el('div'); mOut.appendChild(holder);
      O.fontsReady().then(function () { O.exportBar(holder, O.docPages('कुंडली मिलान', blocks), 'kundali-milan'); });
      var sh = el('button', 'b', 'WhatsApp पर टेक्स्ट'); sh.type = 'button'; mOut.appendChild(sh);
      sh.addEventListener('click', function () {
        shareText(['💞 कुंडली मिलान', a.name + ' (वर) + ' + b.name + ' (वधू)', R.total + ' / 36 गुण · ' + R.verdict, ''].concat(R.rows.map(function (x) { return x[0] + ': ' + x[1] + '/' + x[2]; })).concat(['', DISC, 'जैन पंचांग']).join('\n'));
      });
    } catch (e) { mErr.textContent = 'मिलान नहीं हो पाया। ऐप दोबारा खोलकर कोशिश करें।'; }
  });

  /* ---- लोग ---- */
  var pp = panes.p;
  pp.appendChild(el('h3', '', 'सहेजे हुए लोग')); var list = el('div'); pp.appendChild(list);
  function renderList() {
    clear(list);
    if (!people.length) list.appendChild(el('div', 'hint', 'अभी कोई नहीं जुड़ा।'));
    people.forEach(function (p) {
      var r = el('div', 'gc-row'), h = el('div', 'gc-pers'), tx = el('div');
      tx.appendChild(el('b', '', (p.sex === 'M' ? '👨 ' : '👩 ') + p.name)); tx.appendChild(el('div', 'hint', p.date.split('-').reverse().join('-') + ' · ' + p.time + ' · ' + p.place));
      var bg = el('button', 'b', '🪐 गोचर'), bd = el('button', 'b', '🗑️ हटाएँ'); bg.type = bd.type = 'button';
      bg.addEventListener('click', function () { FM.fill(p); fillWho(p.id); show('g'); gGo.click(); });
      var armed = false; bd.addEventListener('click', function () {
        if (!armed) { armed = true; bd.textContent = 'पक्का हटाएँ?'; setTimeout(function () { armed = false; bd.textContent = '🗑️ हटाएँ'; }, 4000); return; }
        people = people.filter(function (x) { return x.id !== p.id; }); save(); renderList(); fillWho(); refreshM();
      });
      h.appendChild(tx); var bw = el('div'); bw.appendChild(bg); bw.appendChild(bd); h.appendChild(bw); r.appendChild(h); list.appendChild(r);
    });
  }

  /* ---- SQL (sql.js; सारा डेटा फ़ोन में) ---- */
  var qp = panes.q, SQLJS = 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/', sqlLoad = null;
  qp.appendChild(el('div', 'hint', 'आपके सहेजे हुए लोग एक तालिका "people" में हैं। कॉलम: id, name, sex (M/F), dob, tob, place, lat, lon, moon_rashi, nakshatra, lagna। SELECT के अलावा INSERT, UPDATE और DELETE भी चलते हैं; बदलाव ऐप में सहेज लिए जाते हैं। पहली बार sql.js के लिए इंटरनेट चाहिए।'));
  var qBox = el('textarea'); qBox.value = 'SELECT name, moon_rashi, nakshatra FROM people ORDER BY name;'; qBox.setAttribute('aria-label', 'SQL'); qBox.spellcheck = false; qBox.setAttribute('autocapitalize', 'off'); qp.appendChild(qBox);
  var chips = el('div', 'gc-chips'); qp.appendChild(chips);
  [['सब लोग', 'SELECT * FROM people;'], ['एक राशि के लोग', "SELECT name, nakshatra FROM people WHERE moon_rashi = 'कर्क';"], ['राशि के अनुसार गिनती', 'SELECT moon_rashi, COUNT(*) AS gina FROM people GROUP BY moon_rashi;'], ['नाम बदलें', "UPDATE people SET name = 'नया नाम' WHERE id = '';"]].forEach(function (c) {
    var b = el('button', '', c[0]); b.type = 'button'; b.addEventListener('click', function () { qBox.value = c[1]; }); chips.appendChild(b);
  });
  var qGo = el('button', 'b pri', '▶ चलाएँ'); qGo.type = 'button'; qp.appendChild(qGo);
  var qErr = el('div', 'err'); qErr.setAttribute('role', 'alert'); qp.appendChild(qErr); var qOut = el('div'); qp.appendChild(qOut);
  function loadSql() {
    if (window.initSqlJs) return Promise.resolve();
    if (sqlLoad) return sqlLoad;
    sqlLoad = new Promise(function (ok, no) {
      var s = el('script'); s.src = SQLJS + 'sql-wasm.js'; s.crossOrigin = 'anonymous'; s.onload = ok; s.onerror = function () { s.remove(); sqlLoad = null; no(); }; document.head.appendChild(s);
    }); return sqlLoad;
  }
  function buildDb(SQL) {
    var db = new SQL.Database();
    db.run('CREATE TABLE people (id TEXT PRIMARY KEY, name TEXT, sex TEXT, dob TEXT, tob TEXT, place TEXT, lat REAL, lon REAL, moon_rashi TEXT, nakshatra TEXT, lagna TEXT)');
    var ins = db.prepare('INSERT INTO people VALUES (?,?,?,?,?,?,?,?,?,?,?)');
    people.forEach(function (p) {
      var k = null; try { k = kOf(p); } catch (e) {}
      ins.run([p.id, p.name, p.sex, p.date, p.time, p.place, +p.lat, +p.lon, k ? P.RASHI[rashi(k.lon.mo)] : null, k ? P.NAK[nakOf(k.lon.mo)] : null, k ? P.RASHI[rashi(k.lagna)] : null]);
    });
    ins.free(); return db;
  }
  function syncBack(db) {
    var r = db.exec('SELECT id, name, sex, dob, tob, place, lat, lon FROM people'), next = [];
    if (r.length) r[0].values.forEach(function (v) {
      var p = { id: String(v[0]), name: String(v[1] == null ? '' : v[1]).slice(0, 40), sex: v[2], date: String(v[3]), time: String(v[4]), place: String(v[5] == null ? '' : v[5]), lat: +v[6], lon: +v[7] };
      if (p.name && valid(p)) next.push(p);
    });
    people = next; save(); renderList(); fillWho(); refreshM();
  }
  qGo.addEventListener('click', function () {
    clear(qOut); qErr.textContent = '';
    var sql = qBox.value.trim(); if (!sql) { qErr.textContent = 'SQL लिखें।'; return; }
    qGo.disabled = true; qErr.textContent = 'चल रहा है…';
    loadSql().then(function () { return window.initSqlJs({ locateFile: function (f) { return SQLJS + f; } }); }).then(function (SQL) {
      var db = buildDb(SQL), res, changed = false;
      try {
        res = db.exec(sql); changed = /(^|;)\s*(insert|update|delete|replace|drop|alter|create)\b/i.test(sql);
        if (changed) syncBack(db);
      } finally { db.close(); }
      qErr.textContent = '';
      if (!res.length) { qOut.appendChild(el('div', 'hint', changed ? '✅ हो गया; बदलाव सहेज लिए गए।' : 'कोई पंक्ति नहीं मिली।')); return; }
      res.forEach(function (r) { qOut.appendChild(tbl(r.columns, r.values.map(function (row) { return row.map(function (c) { return c == null ? '—' : String(c); }); }))); });
      if (changed) qOut.appendChild(el('div', 'hint', '✅ बदलाव सहेज लिए गए।'));
    }).catch(function (e) {
      qErr.textContent = e && e.message ? 'SQL त्रुटि: ' + e.message : 'sql.js नहीं खुला। इंटरनेट जाँचकर दोबारा कोशिश करें।';
    }).then(function () { qGo.disabled = false; });
  });

  FM.onStale.push(function () { clear(gOut); gErr.textContent = ''; });
  fillWho(); renderList(); refreshM(); show('k');
})();
