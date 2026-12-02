/* जैन पंचांग: अतिरिक्त सुविधाएँ
   जाप माला, तप डायरी, सूत्र, क्षमापना कार्ड, जैन जन्म-तिथि, कैलेंडर में जोड़ें, ऐप इंस्टॉल और भाषा।
   index.html के window.PJ से पंचांग का डेटा लेती है। */
(function () {
  'use strict';
  var P = window.PJ;
  if (!P) return;

  /* ---------- सहायक ---------- */
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function lsGet(k, def) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function key(y, m, d) { return y + '-' + pad(m) + '-' + pad(d); }
  function todayParts() { return P.panchangDay(Date.now()); }
  function todayKey() { var p = todayParts(); return key(p.y, p.m, p.d); }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }

  /* ---------- भाषा ---------- */
  var DICT = {
    'होम': ['હોમ', 'Home'], 'पच्चक्खाण': ['પચ્ચક્ખાણ', 'Pachchakkhan'], 'चौघड़िया': ['ચોઘડિયા', 'Choghadiya'],
    'मुहूर्त': ['મુહૂર્ત', 'Muhurat'], 'पक्खी': ['પક્ખી', 'Pakkhi'], 'अन्य': ['અન્ય', 'More'],
    'कल्याणक': ['કલ્યાણક', 'Kalyanak'], 'जैन पर्व': ['જૈન પર્વ', 'Jain Parv'], 'दीपावली पूजन': ['દીપાવલી પૂજન', 'Diwali Pujan'],
    'त्यौहार': ['તહેવાર', 'Festivals'], 'अवकाश': ['રજા', 'Holidays'], 'पंचांग विवरण': ['પંચાંગ વિગત', 'Panchang Details'],
    'फीडबैक': ['ફીડબેક', 'Feedback'], 'जाप': ['જાપ', 'Jap'], 'तप डायरी': ['તપ ડાયરી', 'Tap Diary'], 'सूत्र': ['સૂત્ર', 'Sutras'],
    'क्षमापना कार्ड': ['ક્ષમાપના કાર્ડ', 'Kshamapana Card'], 'जन्म तिथि': ['જન્મ તિથિ', 'Birth Tithi'],
    'आज का जैन पंचांग': ['આજનું જૈન પંચાંગ', "Today's Jain Panchang"], 'नक्षत्र': ['નક્ષત્ર', 'Nakshatra'],
    'सूर्योदय': ['સૂર્યોદય', 'Sunrise'], 'सूर्यास्त': ['સૂર્યાસ્ત', 'Sunset'], 'दिनमान': ['દિનમાન', 'Day length'],
    'रात्रिमान': ['રાત્રિમાન', 'Night length'], 'अगला सूर्योदय': ['આગલો સૂર્યોદય', 'Next sunrise'],
    'आज और अभी': ['આજે અને અત્યારે', 'Today & Now'], 'मासिक कैलेंडर': ['માસિક કેલેન્ડર', 'Monthly Calendar'],
    'पंचांग शेयर करें': ['પંચાંગ શેર કરો', 'Share Panchang'], 'आज का विशेष :': ['આજનું વિશેષ :', 'Special today :'],
    'आगामी प्रमुख आयोजन': ['આગામી મુખ્ય કાર્યક્રમો', 'Upcoming Events'], 'आज': ['આજે', 'Today'],
    'सुधार / फीडबैक': ['સુધારો / ફીડબેક', 'Corrections / Feedback'], 'जैन पंचांग': ['જૈન પંચાંગ', 'Jain Panchang'],
    'आचार-विचार, त्याग और साधना का कालदर्शक': ['આચાર-વિચાર, ત્યાગ અને સાધનાનું કાળદર્શક', 'A calendar of conduct, renunciation and sadhana'],
    'श्री अरिहंत विकास समिति': ['શ્રી અરિહંત વિકાસ સમિતિ', 'Shri Arihant Vikas Samiti'],
    'ठीक है 🙏': ['બરાબર 🙏', 'OK 🙏'], 'पक्खी पर्व निकट है': ['પક્ખી પર્વ નજીક છે', 'Pakkhi is near'],
    'कल पक्खी पर्व है': ['કાલે પક્ખી પર્વ છે', 'Pakkhi is tomorrow'], 'आज पक्खी पर्व है': ['આજે પક્ખી પર્વ છે', 'Pakkhi is today'],
    'पक्खी प्रतिक्रमण करने की प्रेरणा लें': ['પક્ખી પ્રતિક્રમણ કરવાની પ્રેરણા લો', 'Be inspired to do Pakkhi Pratikraman'],
    'आज पक्खी प्रतिक्रमण अवश्य करें': ['આજે પક્ખી પ્રતિક્રમણ અવશ્ય કરો', 'Do Pakkhi Pratikraman today'],
    'सोने से पूर्व पाँच नवकार सूत्र का जाप करें': ['સૂતા પહેલાં પાંચ નવકાર સૂત્રનો જાપ કરો', 'Chant five Navkar sutras before sleeping'],
    'उठने के पश्चात माता-पिता / बड़ों के चरण स्पर्श करें': ['ઊઠ્યા પછી માતા-પિતા / વડીલોના ચરણસ્પર્શ કરો', 'After waking up, touch the feet of parents and elders'],
    'आज की प्रेरणा': ['આજની પ્રેરણા', "Today's Inspiration"], 'आज का सुविचार': ['આજનો સુવિચાર', 'Thought of the day'],
    '📤 WhatsApp पर शेयर करें': ['📤 WhatsApp પર શેર કરો', '📤 Share on WhatsApp'],
    'हरी सब्ज़ी (लीलोत्तरी) का त्याग करें': ['લીલોતરીનો ત્યાગ કરો', 'Avoid green vegetables today'],
    'चौविहार: भोजन सूर्यास्त से पहले करें': ['ચોવિહાર: ભોજન સૂર્યાસ્ત પહેલાં કરો', 'Chauvihar: finish dinner before sunset'],
    'शांत मन से दिन का समापन करें': ['શાંત મનથી દિવસ પૂર્ણ કરો', 'End the day with a calm mind'],
    'दर्शन, पूजा और जाप का दिन': ['દર્શન, પૂજા અને જાપનો દિવસ', 'A day for darshan, puja and jap'],
    'पहले से तैयारी रखें': ['પહેલાંથી તૈયારી રાખો', 'Prepare in advance'],
    'शुभकामनाएँ और आशीर्वाद दें': ['શુભકામનાઓ અને આશીર્વાદ આપો', 'Send wishes and blessings'],
    'सूर्योदय के 48 मिनट बाद': ['સૂર્યોદયના 48 મિનિટ પછી', '48 minutes after sunrise'],
    /* नई सुविधाएँ */
        '🌿 तप डायरी': ['🌿 તપ ડાયરી', '🌿 Tap Diary'], 'उपवास': ['ઉપવાસ', 'Upvas'], 'आयंबिल': ['આયંબિલ', 'Ayambil'],
    'एकासना': ['એકાસણું', 'Ekasana'], 'बियासना': ['બિયાસણું', 'Biyasana'], 'नवकारशी': ['નવકારશી', 'Navkarshi'],
    'चौविहार': ['ચોવિહાર', 'Chauvihar'], 'सामायिक': ['સામાયિક', 'Samayik'], 'प्रतिक्रमण': ['પ્રતિક્રમણ', 'Pratikraman'],
    'पूजा / दर्शन': ['પૂજા / દર્શન', 'Puja / Darshan'], 'स्वाध्याय': ['સ્વાધ્યાય', 'Swadhyay'],
    'लगातार दिन': ['સતત દિવસ', 'Day streak'], 'इस माह का हिसाब': ['આ મહિનાનો હિસાબ', "This month's tally"],
    '📜 सूत्र': ['📜 સૂત્ર', '📜 Sutras'], 'जाप करें': ['જાપ કરો', 'Chant'],
    '💌 क्षमापना कार्ड': ['💌 ક્ષમાપના કાર્ડ', '💌 Kshamapana Card'], 'आपका नाम': ['તમારું નામ', 'Your name'],
    'कार्ड बनाएँ': ['કાર્ડ બનાવો', 'Create card'], 'शेयर करें': ['શેર કરો', 'Share'], 'डाउनलोड': ['ડાઉનલોડ', 'Download'],
    '🎂 जैन जन्म-तिथि': ['🎂 જૈન જન્મ-તિથિ', '🎂 Jain Birth-Tithi'], 'नाम': ['નામ', 'Name'], 'सहेजें': ['સાચવો', 'Save'],
    'हटाएँ': ['હટાવો', 'Remove'], '📆 कैलेंडर में जोड़ें': ['📆 કેલેન્ડરમાં ઉમેરો', '📆 Add to calendar'],
    'नवकार जाप / माला': ['નવકાર જાપ / માળા', 'Navkar Jap / Mala'], 'नवकार जाप': ['નવકાર જાપ', 'Navkar Jap'], 'आज की गिनती': ['આજની ગણતરી', "Today's count"], 'आज की माला': ['આજની માળા', "Today's malas"], 'कुल गिनती': ['કુલ ગણતરી', 'Total count'], '📲 होम स्क्रीन पर ऐप जोड़ें': ['📲 હોમ સ્ક્રીન પર એપ ઉમેરો', '📲 Add app to home screen']
  };
  var lang = 'hi';
  try { lang = localStorage.getItem('pjLang') || 'hi'; } catch (e) {}
  function t(s) {
    if (lang === 'hi') return s;
    var d = DICT[s];
    return d ? d[lang === 'gu' ? 0 : 1] : s;
  }
  window.PJ_T = t;
  var REV = null;
  function rev() {
    if (REV) return REV;
    REV = {};
    Object.keys(DICT).forEach(function (k) { REV[DICT[k][0]] = k; REV[DICT[k][1]] = k; });
    return REV;
  }
  function applyLang() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = w.nextNode())) list.push(n);
    var R = rev();
    list.forEach(function (n) {
      var raw = n.nodeValue, tx = raw.trim();
      if (!tx || n.parentNode.closest('script,style,textarea,select,option,.nolang')) return;
      var hi = DICT[tx] ? tx : R[tx];                 /* आज का मूल हिंदी रूप */
      if (!hi) return;
      var out = t(hi);
      if (out !== tx) n.nodeValue = raw.replace(tx, out);
    });
    document.documentElement.lang = lang === 'hi' ? 'hi' : lang === 'gu' ? 'gu' : 'en';
  }
  window.PJ_apply = applyLang;
  window.PJ_after = function () { if (lang !== 'hi') applyLang(); };
  function setLang(l) {
    lang = l; try { localStorage.setItem('pjLang', l); } catch (e) {}
    markLang(); buildAll(); applyLang();
  }
  function markLang() {
    var bs = $('langBox').querySelectorAll('button'), i;
    for (i = 0; i < bs.length; i++) bs[i].setAttribute('aria-pressed', bs[i].getAttribute('data-lang') === lang ? 'true' : 'false');
  }

  /* ---------- CSS ---------- */
  var css = '' +
    '.util{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 8px;flex-wrap:wrap}' +
    '.lang{display:inline-flex;border:1px solid var(--card-ln,var(--line));border-radius:999px;overflow:hidden;background:var(--surface)}' +
    '.lang button{border:0;background:transparent;color:var(--ink);font:inherit;font-size:.85rem;padding:6px 12px}' +
    '.lang button[aria-pressed="true"]{background:var(--accent);color:var(--accent-ink,#fff);font-weight:700}' +
    '.inst{border:1px solid var(--card-ln,var(--line));border-radius:999px;padding:6px 14px;font:inherit;font-size:.85rem;font-weight:700;color:var(--accent);background:var(--surface)}' +
    '.inst[hidden]{display:none}' +
    '.fx h2{margin:0 0 10px}' +
    '.fx select,.fx input[type=text],.fx input[type=date],.fx textarea{width:100%;font:inherit;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:0 0 8px;box-sizing:border-box}' +
    '.fx .row{display:flex;gap:8px;flex-wrap:wrap}.fx .row>*{flex:1 1 auto}' +
    '.fx button.b{border:1px solid var(--card-ln,var(--line));border-radius:14px;padding:10px 14px;font:inherit;font-weight:700;color:var(--accent);background:var(--surface)}' +
    '.fx button.b.pri{background:var(--accent);color:var(--accent-ink,#fff);border-color:transparent}' +
    '.fx .muted{color:var(--muted);font-size:.9rem}' +
    /* जाप */
    '.jp-wrap{display:flex;flex-direction:column;align-items:center;gap:12px;margin:6px 0 10px}' +
    '.jp-btn{position:relative;width:min(250px,70vw);aspect-ratio:1;border-radius:50%;border:0;color:#fff;font:inherit;display:flex;flex-direction:column;align-items:center;justify-content:center;touch-action:manipulation;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;background:conic-gradient(#F2A21B calc(var(--p,0)*1%),rgba(120,90,200,.25) 0);box-shadow:0 10px 30px rgba(86,52,170,.3)}' +
    '.jp-btn::before{content:"";position:absolute;inset:14px;border-radius:50%;background:linear-gradient(160deg,#7A50E2,#4B2AA8)}' +
    '.jp-btn:active::before{filter:brightness(1.15)}' +
    '.jp-btn span,.jp-btn small{position:relative}' +
    '.jp-btn span{font-size:3.4rem;font-weight:700;line-height:1}.jp-btn small{opacity:.85;margin-top:4px}' +
    '.jp-stats{display:flex;gap:18px;flex-wrap:wrap;justify-content:center;color:var(--ink)}.jp-stats b{font-size:1.2rem;color:var(--accent)}' +
    /* तप */
    '.chips{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}' +
    '.chip{border:1px solid var(--card-ln,var(--line));border-radius:999px;padding:8px 14px;font:inherit;color:var(--ink);background:var(--surface)}' +
    '.chip[aria-pressed="true"]{background:var(--accent);color:var(--accent-ink,#fff);border-color:transparent;font-weight:700}' +
    '.dnav{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:4px 0 8px}.dnav button{width:40px;height:40px;border-radius:12px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font-size:1.2rem}' +
    '.mgrid{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-top:8px}' +
    '.mgrid .h{text-align:center;font-size:.75rem;color:var(--muted)}' +
    '.mgrid button{min-height:42px;border:1px solid transparent;border-radius:10px;background:transparent;color:var(--ink);font:inherit;font-size:.9rem;display:flex;flex-direction:column;align-items:center;justify-content:center}' +
    '.mgrid button i{font-style:normal;font-size:.6rem;color:var(--accent);line-height:1}' +
    '.mgrid button.on{background:var(--now-bg,rgba(106,63,208,.12))}.mgrid button.sel{border-color:var(--accent)}' +
    '.stat{display:flex;justify-content:space-between;padding:6px 0;border-top:1px solid var(--line)}' +
    /* सूत्र */
    '.sutra details{border-top:1px solid var(--line);padding:6px 0}.sutra summary{font-weight:700;padding:8px 0;color:var(--ink)}' +
    '.sutra .tx{white-space:pre-line;line-height:1.9;font-family:var(--f-display);color:var(--ink)}' +
    '.sutra .ar{white-space:pre-line;color:var(--muted);margin-top:8px;font-size:.92rem}' +
    /* कार्ड */
    '.wish canvas{width:100%;height:auto;border-radius:16px;margin-top:8px;background:#eee}' +
    /* जन्म तिथि */
    '.bd-item{border-top:1px solid var(--line);padding:10px 0}.bd-item b{color:var(--ink)}';
  var st = el('style'); st.id = 'features-css'; st.textContent = css; document.head.appendChild(st);

  /* ---------- 4. तप डायरी ---------- */
  var TAPS = [['upvas', 'उपवास'], ['ayambil', 'आयंबिल'], ['ekasana', 'एकासना'], ['biyasana', 'बियासना'], ['navkarshi', 'नवकारशी'],
    ['chauvihar', 'चौविहार'], ['samayik', 'सामायिक'], ['pratikraman', 'प्रतिक्रमण'], ['pooja', 'पूजा / दर्शन'], ['swadhyay', 'स्वाध्याय']];
  var tapLog = lsGet('pjTap', {});
  var tapView = null;
  function buildTap() {
    var box = $('p-tap'); clear(box);
    var tp = todayParts(); if (!tapView) tapView = { y: tp.y, m: tp.m, sel: key(tp.y, tp.m, tp.d) };
    var c = el('section', 'card fx'); box.appendChild(c);
    c.appendChild(el('h2', '', t('🌿 तप डायरी')));
    var nav = el('div', 'dnav'), pv = el('button', '', '‹'), lab = el('b'), nx = el('button', '', '›');
    pv.type = nx.type = 'button'; nav.appendChild(pv); nav.appendChild(lab); nav.appendChild(nx); c.appendChild(nav);
    var chips = el('div', 'chips'); c.appendChild(chips);
    var grid = el('div', 'mgrid'); c.appendChild(grid);
    var stats = el('div'); c.appendChild(stats);
    function shiftDay(n) {
      var p = tapView.sel.split('-'), dd = P.ymd(+p[0], +p[1], +p[2] + n);
      tapView.sel = key(dd.y, dd.m, dd.d); tapView.y = dd.y; tapView.m = dd.m; paint();
    }
    pv.addEventListener('click', function () { shiftDay(-1); });
    nx.addEventListener('click', function () { shiftDay(1); });
    function streak() {
      var n = 0, p = todayParts(), dd = { y: p.y, m: p.m, d: p.d };
      if (!(tapLog[key(dd.y, dd.m, dd.d)] || []).length) dd = P.ymd(dd.y, dd.m, dd.d - 1);
      while ((tapLog[key(dd.y, dd.m, dd.d)] || []).length) { n++; dd = P.ymd(dd.y, dd.m, dd.d - 1); }
      return n;
    }
    function paint() {
      var p = tapView.sel.split('-');
      lab.textContent = (+p[2]) + ' ' + P.MONTHS[+p[1] - 1] + ' ' + p[0];
      clear(chips);
      var cur = tapLog[tapView.sel] || [];
      TAPS.forEach(function (x) {
        var ch = el('button', 'chip', t(x[1])); ch.type = 'button'; ch.setAttribute('aria-pressed', cur.indexOf(x[0]) >= 0);
        ch.addEventListener('click', function () {
          var a = tapLog[tapView.sel] || [], i = a.indexOf(x[0]);
          if (i >= 0) a.splice(i, 1); else a.push(x[0]);
          if (a.length) tapLog[tapView.sel] = a; else delete tapLog[tapView.sel];
          lsSet('pjTap', tapLog); paint();
        });
        chips.appendChild(ch);
      });
      /* महीने का ग्रिड */
      clear(grid);
      var first = new Date(Date.UTC(tapView.y, tapView.m - 1, 1)).getUTCDay(), dim = new Date(Date.UTC(tapView.y, tapView.m, 0)).getUTCDate(), i;
      ['र', 'सो', 'मं', 'बु', 'गु', 'शु', 'श'].forEach(function (h) { grid.appendChild(el('div', 'h', h)); });
      for (i = 0; i < first; i++) grid.appendChild(el('div'));
      for (i = 1; i <= dim; i++) {
        (function (day) {
          var k = key(tapView.y, tapView.m, day), a = tapLog[k] || [], bt = el('button', (a.length ? 'on ' : '') + (k === tapView.sel ? 'sel' : ''));
          bt.type = 'button'; bt.appendChild(document.createTextNode(day));
          if (a.length) bt.appendChild(el('i', '', '●'.repeat(Math.min(a.length, 4))));
          bt.addEventListener('click', function () { tapView.sel = k; paint(); });
          grid.appendChild(bt);
        })(i);
      }
      /* हिसाब */
      clear(stats);
      var cnt = {}, tot = 0, pre = tapView.y + '-' + pad(tapView.m) + '-';
      Object.keys(tapLog).forEach(function (k) { if (k.indexOf(pre) === 0) tapLog[k].forEach(function (x) { cnt[x] = (cnt[x] || 0) + 1; tot++; }); });
      var hd = el('p', 'muted', t('इस माह का हिसाब') + ' · ' + P.MONTHS[tapView.m - 1]); hd.style.margin = '12px 0 4px'; stats.appendChild(hd);
      var s0 = el('div', 'stat'); s0.appendChild(el('span', '', t('लगातार दिन'))); s0.appendChild(el('b', '', '🔥 ' + streak())); stats.appendChild(s0);
      TAPS.forEach(function (x) { if (cnt[x[0]]) { var s = el('div', 'stat'); s.appendChild(el('span', '', t(x[1]))); s.appendChild(el('b', '', cnt[x[0]])); stats.appendChild(s); } });
    }
    paint();
  }

  /* ---------- 5. सूत्र ---------- */
  var SUTRAS = [
    { t: 'नवकार मंत्र', jap: 1, tx: 'णमो अरिहंताणं।\nणमो सिद्धाणं।\nणमो आयरियाणं।\nणमो उवज्झायाणं।\nणमो लोए सव्वसाहूणं।\nएसो पंच णमुक्कारो, सव्वपावप्पणासणो।\nमंगलाणं च सव्वेसिं, पढमं हवइ मंगलं॥',
      ar: 'अरिहंतों को नमस्कार, सिद्धों को नमस्कार, आचार्यों को नमस्कार, उपाध्यायों को नमस्कार और लोक के सब साधुओं को नमस्कार। यह पाँच पदों का नमस्कार सब पापों का नाश करने वाला है और सब मंगलों में पहला मंगल है।' },
    { t: 'चत्तारि मंगलं', tx: 'चत्तारि मंगलं—\nअरिहंता मंगलं, सिद्धा मंगलं, साहू मंगलं, केवलिपण्णत्तो धम्मो मंगलं।\nचत्तारि लोगुत्तमा—\nअरिहंता लोगुत्तमा, सिद्धा लोगुत्तमा, साहू लोगुत्तमा, केवलिपण्णत्तो धम्मो लोगुत्तमो।\nचत्तारि सरणं पवज्जामि—\nअरिहंते सरणं पवज्जामि, सिद्धे सरणं पवज्जामि, साहू सरणं पवज्जामि, केवलिपण्णत्तं धम्मं सरणं पवज्जामि॥',
      ar: 'चार मंगल हैं: अरिहंत, सिद्ध, साधु और केवली द्वारा बताया धर्म। चार लोक में उत्तम हैं: अरिहंत, सिद्ध, साधु और केवली-प्ररूपित धर्म। मैं इन चारों की शरण स्वीकार करता हूँ।' },
    { t: 'लोगस्स (चउवीसत्थव)', tx: 'लोगस्स उज्जोयगरे, धम्मतित्थयरे जिणे।\nअरिहंते कित्तइस्सं, चउवीसं पि केवली॥१॥\nउसभमजियं च वंदे, संभवमभिणंदणं च सुमइं च।\nपउमप्पहं सुपासं, जिणं च चंदप्पहं वंदे॥२॥\nसुविहिं च पुप्फदंतं, सीअल सिज्जंस वासुपूज्जं च।\nविमलमणंतं च जिणं, धम्मं संतिं च वंदामि॥३॥\nकुंथुं अरं च मल्लिं, वंदे मुणिसुव्वयं नमिजिणं च।\nवंदामि रिट्ठनेमिं, पासं तह वद्धमाणं च॥४॥\nएवं मए अभित्थुआ, विहुयरयमला पहीणजरमरणा।\nचउवीसं पि जिणवरा, तित्थयरा मे पसीयंतु॥५॥\nकित्तिय वंदिय महिया, जे ए लोगस्स उत्तमा सिद्धा।\nआरुग्ग बोहिलाभं, समाहिवरमुत्तमं दिंतु॥६॥\nचंदेसु निम्मलयरा, आइच्चेसु अहियं पयासयरा।\nसागरवरगंभीरा, सिद्धा सिद्धिं मम दिसंतु॥७॥',
      ar: 'लोक में प्रकाश करने वाले, धर्म-तीर्थ के प्रवर्तक, राग-द्वेष को जीतने वाले चौबीस तीर्थंकर केवलियों की मैं स्तुति करता हूँ। ऋषभ से लेकर वर्धमान (महावीर) तक सभी जिनवरों को वंदन। वे मुझे आरोग्य, बोधि-लाभ और उत्तम समाधि दें।' },
    { t: 'क्षमापना गाथा (खामेमि सव्वे जीवे)', tx: 'खामेमि सव्वे जीवे, सव्वे जीवा खमंतु मे।\nमित्ती मे सव्वभूएसु, वेरं मज्झं न केणइ॥',
      ar: 'मैं सब जीवों से क्षमा माँगता हूँ, सब जीव मुझे क्षमा करें। सब प्राणियों से मेरी मैत्री है, किसी से मेरा वैर नहीं।' },
    { t: 'मिच्छामि दुक्कडं', tx: 'मिच्छामि दुक्कडं।',
      ar: 'जाने-अनजाने में मन, वचन या काया से हुई भूल के लिए मेरा वह दुष्कृत मिथ्या हो, यानी मैं उसके लिए क्षमा चाहता हूँ।' }
  ];
  var sutraSize = lsGet('pjSutraSize', 1.2);
  function buildSutra() {
    var box = $('p-sutra'); clear(box);
    var c = el('section', 'card fx sutra'); box.appendChild(c);
    c.appendChild(el('h2', '', t('📜 सूत्र')));
    var r = el('div', 'row'), a1 = el('button', 'b', 'A−'), a2 = el('button', 'b', 'A+'); a1.type = a2.type = 'button'; r.appendChild(a1); r.appendChild(a2); c.appendChild(r);
    var txs = [];
    function sz() { txs.forEach(function (x) { x.style.fontSize = sutraSize + 'rem'; }); lsSet('pjSutraSize', sutraSize); }
    a1.addEventListener('click', function () { sutraSize = Math.max(.9, sutraSize - .1); sz(); });
    a2.addEventListener('click', function () { sutraSize = Math.min(2.2, sutraSize + .1); sz(); });
    SUTRAS.forEach(function (s, i) {
      var d = el('details'); if (i === 0) d.open = true;
      d.appendChild(el('summary', '', s.t));
      var tx = el('div', 'tx', s.tx); txs.push(tx); d.appendChild(tx);
      d.appendChild(el('div', 'ar', s.ar));
      if (s.jap) {
        var jb = el('button', 'b', t('जाप करें')); jb.type = 'button'; jb.style.marginTop = '8px';
        jb.addEventListener('click', function () { window.PJ_showTab('jaap'); });
        d.appendChild(jb);
      }
      c.appendChild(d);
    });
    var note = el('p', 'muted', 'नोट: पाठ में संप्रदाय-भेद संभव है। अपने गुरु या पाठशाला के पाठ से मिलाकर पढ़ें। भक्तामर और णमोत्थुणं शुद्ध पाठ के साथ आगे जोड़े जाएँगे।');
    note.style.marginTop = '10px'; c.appendChild(note);
    sz();
  }

  /* ---------- 7. क्षमापना / शुभकामना कार्ड ---------- */
  var WISH = [
    ['मिच्छामि दुक्कडं', 'जाने-अनजाने में हुई भूल के लिए\nहृदय से क्षमा याचना'],
    ['क्षमावाणी', 'खामेमि सव्वे जीवे, सव्वे जीवा खमंतु मे।\nमित्ती मे सव्वभूएसु, वेरं मज्झं न केणइ॥'],
    ['जय जिनेन्द्र', 'आपका दिन मंगलमय हो,\nप्रभु का आशीर्वाद सदा बना रहे।'],
    ['पर्व की शुभकामनाएँ', 'पर्व की हार्दिक शुभकामनाएँ।\nतप, त्याग और भक्ति से जीवन उज्ज्वल हो।']
  ];
  var THEMES = [['लैवेंडर', '#EDE7FF', '#B79CFF', '#4B2AA8'], ['केसरिया', '#FFF1D6', '#FFB45A', '#8A3B00'], ['हरा', '#E4F7E8', '#6FCB8A', '#14502A']];
  var wish = { g: 0, th: 0, name: '', msg: WISH[0][1], blob: null };
  function wrapText(ctx, text, maxW) {
    var out = [];
    text.split('\n').forEach(function (line) {
      var words = line.split(' '), cur = '';
      words.forEach(function (w) {
        var tr = cur ? cur + ' ' + w : w;
        if (ctx.measureText(tr).width > maxW && cur) { out.push(cur); cur = w; } else cur = tr;
      });
      out.push(cur);
    });
    return out;
  }
  function drawWish(cv) {
    var W = 1080, H = 1350, ctx = cv.getContext('2d'), th = THEMES[wish.th], g = ctx.createLinearGradient(0, 0, W, H);
    cv.width = W; cv.height = H;
    g.addColorStop(0, th[1]); g.addColorStop(1, th[2]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(900, 200, 320, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(120, 1180, 380, 0, 7); ctx.fill();
    var x = 70, y = 90, w = W - 140, h = H - 180, r = 56;
    ctx.fillStyle = 'rgba(255,255,255,.82)'; ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); ctx.fill();
    ctx.textAlign = 'center'; ctx.fillStyle = th[3];
    ctx.font = '120px serif'; ctx.fillText('🪷', W / 2, 290);
    ctx.font = '700 104px "Tiro Devanagari Hindi","Noto Serif Devanagari",serif';
    var title = WISH[wish.g][0], tl = wrapText(ctx, title, w - 120), yy = 470;
    tl.forEach(function (l) { ctx.fillText(l, W / 2, yy); yy += 125; });
    ctx.font = '500 52px "Mukta","Noto Sans Devanagari",sans-serif'; ctx.fillStyle = '#2B1B52';
    yy += 40;
    wrapText(ctx, wish.msg || '', w - 140).forEach(function (l) { ctx.fillText(l, W / 2, yy); yy += 78; });
    if (wish.name) {
      ctx.font = '700 60px "Mukta","Noto Sans Devanagari",sans-serif'; ctx.fillStyle = th[3];
      ctx.fillText('— ' + wish.name, W / 2, Math.max(yy + 90, 1030));
    }
    ctx.font = '500 38px "Mukta","Noto Sans Devanagari",sans-serif'; ctx.fillStyle = 'rgba(43,27,82,.6)';
    ctx.fillText('🙏 जैन पंचांग', W / 2, H - 140);
  }
  function buildWish() {
    var box = $('p-wish'); clear(box);
    var c = el('section', 'card fx wish'); box.appendChild(c);
    c.appendChild(el('h2', '', t('💌 क्षमापना कार्ड')));
    var sg = el('select'); WISH.forEach(function (x, i) { var o = el('option', '', x[0]); o.value = i; sg.appendChild(o); }); sg.value = wish.g; c.appendChild(sg);
    var nm = el('input'); nm.type = 'text'; nm.maxLength = 40; nm.placeholder = t('आपका नाम'); nm.value = wish.name; c.appendChild(nm);
    var ta = el('textarea'); ta.rows = 3; ta.maxLength = 160; ta.value = wish.msg; c.appendChild(ta);
    var chips = el('div', 'chips'); c.appendChild(chips);
    var cv = el('canvas'); c.appendChild(cv);
    var timer = null;
    function redraw() {
      var go = function () { drawWish(cv); };
      if (document.fonts && document.fonts.load) {
        Promise.all([document.fonts.load('700 100px "Tiro Devanagari Hindi"'), document.fonts.load('500 50px "Mukta"')]).then(go, go);
      } else go();
    }
    function paintThemes() {
      clear(chips);
      THEMES.forEach(function (x, i) {
        var b = el('button', 'chip', x[0]); b.type = 'button'; b.setAttribute('aria-pressed', i === wish.th);
        b.addEventListener('click', function () { wish.th = i; paintThemes(); redraw(); });
        chips.appendChild(b);
      });
    }
    sg.addEventListener('change', function () { wish.g = +sg.value; wish.msg = WISH[wish.g][1]; ta.value = wish.msg; redraw(); });
    nm.addEventListener('input', function () { wish.name = nm.value.trim(); clearTimeout(timer); timer = setTimeout(redraw, 250); });
    ta.addEventListener('input', function () { wish.msg = ta.value; clearTimeout(timer); timer = setTimeout(redraw, 250); });
    var r = el('div', 'row'); c.appendChild(r);
    var sh = el('button', 'b pri', t('शेयर करें')), dl = el('button', 'b', t('डाउनलोड')); sh.type = dl.type = 'button'; r.appendChild(sh); r.appendChild(dl);
    function getBlob(cb) { cv.toBlob(cb, 'image/png'); }
    dl.addEventListener('click', function () {
      getBlob(function (b) { var a = el('a'); a.href = URL.createObjectURL(b); a.download = 'kshamapana.png'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); });
    });
    sh.addEventListener('click', function () {
      getBlob(function (b) {
        var f = new File([b], 'kshamapana.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], text: WISH[wish.g][0] + ' 🙏' }).catch(function () {});
        else dl.click();
      });
    });
    paintThemes(); redraw();
  }

  /* ---------- 8. जैन जन्म-तिथि ---------- */
  var bdays = lsGet('pjBday', []);
  function monthOf(J) { return String(J.jain.purn).split(' ')[0]; }
  function nextTithi(month, tn, from) {
    /* तिथि के हिसाब से छलांग लगाकर खोजता है (तेज़ रहने के लिए); तिथि क्षय हो तो पिछले दिन को बताता है */
    var i = 0, prevTn = null, prevMonth = null, prevI = -1, dd, J, step, delta;
    while (i < 420) {
      dd = P.ymd(from.y, from.m, from.d + i); J = P.computeDay(dd.y, dd.m, dd.d);
      if (!J.jain.adhik && J.tn === tn && monthOf(J) === month) return { y: dd.y, m: dd.m, d: dd.d, n: i, kshaya: false };
      if (prevTn !== null && prevI === i - 1 && prevTn === (tn + 29) % 30 && J.tn === (tn + 1) % 30 && prevMonth === month) {
        var pd = P.ymd(from.y, from.m, from.d + i - 1);
        return { y: pd.y, m: pd.m, d: pd.d, n: i - 1, kshaya: true };
      }
      delta = (tn - J.tn + 30) % 30;
      step = delta === 0 ? 25 : Math.max(1, delta - 1);
      prevTn = J.tn; prevMonth = J.jain.adhik ? null : monthOf(J); prevI = i;
      i += step;
    }
    return null;
  }
  window.PJ_bdays = function (D) {
    return bdays.filter(function (b) { return b.tn === D.tn && b.month === monthOf(D) && !D.jain.adhik; }).map(function (b) { return b.name; });
  };
  function buildBday() {
    var box = $('p-bday'); clear(box);
    var c = el('section', 'card fx'); box.appendChild(c);
    c.appendChild(el('h2', '', t('🎂 जैन जन्म-तिथि')));
    var nm = el('input'); nm.type = 'text'; nm.maxLength = 30; nm.placeholder = t('नाम'); c.appendChild(nm);
    var dt = el('input'); dt.type = 'date'; c.appendChild(dt);
    var sv = el('button', 'b pri', t('सहेजें')); sv.type = 'button'; c.appendChild(sv);
    var list = el('div'); c.appendChild(list);
    var tp = todayParts();
    sv.addEventListener('click', function () {
      var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dt.value);
      if (!m) return;
      var J = P.computeDay(+m[1], +m[2], +m[3]);
      bdays.push({ name: nm.value.trim() || 'मेरी', date: dt.value, purn: J.jain.purn, month: monthOf(J), tn: J.tn }); lsSet('pjBday', bdays);
      nm.value = ''; dt.value = ''; paint();
    });
    function paint() {
      clear(list);
      bdays.forEach(function (b, i) {
        var it = el('div', 'bd-item'), nx = (b.month && b.tn != null) ? nextTithi(b.month, b.tn, tp) : null;
        var h = el('b', '', b.name); it.appendChild(h);
        it.appendChild(el('div', 'muted', b.date.split('-').reverse().join('-') + ' · ' + b.purn));
        var line = el('div', '', nx ? ('अगली तिथि: ' + nx.d + ' ' + P.MONTHS[nx.m - 1] + ' ' + nx.y + (nx.n === 0 ? ' (आज!)' : ' (' + nx.n + ' दिन बाद)') + (nx.kshaya ? ' · तिथि क्षय: यह तिथि इसी दिन के बीच में आती है' : '')) : 'अगली तिथि अभी ऐप की पंचांग-सीमा (मार्च 2028 तक) में नहीं मिली');
        it.appendChild(line);
        var r = el('div', 'row'); r.style.marginTop = '6px';
        if (nx) {
          var ic = el('button', 'b', t('📆 कैलेंडर में जोड़ें')); ic.type = 'button';
          ic.addEventListener('click', function () { downloadICS([{ y: nx.y, m: nx.m, d: nx.d, title: '🎂 ' + b.name + ' की जैन जन्म-तिथि', desc: b.purn }], 'janm-tithi.ics'); });
          r.appendChild(ic);
        }
        var rm = el('button', 'b', t('हटाएँ')); rm.type = 'button';
        rm.addEventListener('click', function () { bdays.splice(i, 1); lsSet('pjBday', bdays); paint(); });
        r.appendChild(rm); it.appendChild(r); list.appendChild(it);
      });
      applyLang();
    }
    paint();
  }

  /* ---------- कैलेंडर फ़ाइल (जन्म-तिथि के लिए) ---------- */
  function esc(s) { return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'); }
  function downloadICS(evs, name) {
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Jain Panchang//HI', 'CALSCALE:GREGORIAN'], stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
    evs.forEach(function (e, i) {
      var s = '' + e.y + pad(e.m) + pad(e.d), nx = P.ymd(e.y, e.m, e.d + 1), en = '' + nx.y + pad(nx.m) + pad(nx.d);
      L.push('BEGIN:VEVENT', 'UID:pj-' + s + '-' + i + '@jain-panchang', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + s, 'DTEND;VALUE=DATE:' + en,
        'SUMMARY:' + esc(e.title), 'DESCRIPTION:' + esc(e.desc || ''),
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(e.title), 'TRIGGER:-PT15H', 'END:VALARM', 'END:VEVENT');
    });
    L.push('END:VCALENDAR');
    var b = new Blob([L.join('\r\n')], { type: 'text/calendar;charset=utf-8' }), a = el('a');
    a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
  }

  /* ---------- सब जोड़ना ---------- */
  window.PJ_showTab = function (id) { var b = $('t-' + id); if (b) b.click(); };
  function buildAll() { buildTap(); buildSutra(); buildWish(); buildBday(); }
  $('langBox').addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('button[data-lang]'); if (b) setLang(b.getAttribute('data-lang')); });
  markLang(); buildAll(); applyLang();
})();
