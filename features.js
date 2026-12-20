/* जैन पंचांग: अतिरिक्त सुविधाएँ
   जाप माला, तप डायरी, सूत्र, ऐप इंस्टॉल और भाषा।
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

  /* भाषा: ऐप सिर्फ़ हिंदी में है (गुजराती/English बटन हटा दिया गया) */
  function t(s) { return s; }
  function applyLang() {}
  window.PJ_T = t; window.PJ_apply = applyLang; window.PJ_after = applyLang;
  try { localStorage.removeItem('pjLang'); } catch (e) {}
  document.documentElement.lang = 'hi';

  /* ---------- CSS ---------- */
  var css = '' +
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
    '.sutra .tx{white-space:pre-line;line-height:1.9;font-family:var(--f-display);color:var(--ink);max-height:42vh;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding-right:6px;border:1px solid var(--line);border-radius:12px;padding:10px 12px}' +
    '.sutra .ar{white-space:pre-line;color:var(--muted);margin-top:8px;font-size:.92rem}.sutra audio{display:block;max-width:100%}.sutra .row button{min-width:0}' +
    /* जन्म तिथि */
    '.bd-item{border-top:1px solid var(--line);padding:10px 0}.bd-item b{color:var(--ink)}' +
    '.upd-ov{position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(30,18,64,.55);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}' +
    '.upd-ov[hidden]{display:none}' +
    '.upd-box{width:min(340px,100%);text-align:center;padding:26px 22px 22px;border-radius:26px;background:var(--surface,#fff);color:var(--ink);border:1px solid var(--card-ln,var(--line));box-shadow:0 18px 50px rgba(60,30,140,.35)}' +
    '.upd-box h3{margin:6px 0 4px;font-size:1.25rem}.upd-box ul{text-align:left;margin:10px 0 14px;padding-left:20px;color:var(--ink);line-height:1.6}' +
    '.upd-box button{width:100%;border:0;border-radius:999px;padding:12px;font:inherit;font-weight:700;color:var(--accent-ink,#fff);background:var(--accent)}' +
    '.upd-box button:disabled{opacity:.6}' +
    '.ver{text-align:center;color:var(--muted);font-size:.8rem;margin:6px 0 90px}';
  var st = el('style'); st.id = 'features-css'; st.textContent = css; document.head.appendChild(st);

  /* ---------- अक्षर का आकार (बुज़ुर्गों के लिए): सामान्य → बड़ा → बहुत बड़ा ---------- */
  (function () {
    var th = $('themeBtn'); if (!th) return;
    var fs = el('style');
    fs.textContent = 'html.fs1{font-size:112.5%}html.fs2{font-size:127%}html.fs1 body,html.fs2 body{font-size:1rem;overflow-wrap:anywhere}' +
      /* ऊपर के टैब एक पंक्ति में रहें */
      'html.fs1 .tabs button,html.fs2 .tabs button{font-size:11px;overflow-wrap:normal}html.fs1 .tabs .ti,html.fs2 .tabs .ti{font-size:22px}' +
      '@media (max-width:430px){.top .temple{display:none}}html.fs1 .theme-btn,html.fs2 .theme-btn{width:44px;height:44px}.fs-btn{font-weight:700;font-size:17px!important}';
    document.head.appendChild(fs);
    var NAMES = ['सामान्य', 'बड़ा', 'बहुत बड़ा'], cur = Math.max(0, Math.min(2, +lsGet('pjFont', 0) || 0));
    var b = el('button', 'theme-btn fs-btn', 'अ+'); b.type = 'button';
    th.parentNode.insertBefore(b, th);
    function set() {
      var r = document.documentElement.classList; r.toggle('fs1', cur === 1); r.toggle('fs2', cur === 2);
      b.textContent = cur === 2 ? 'अ−' : 'अ+';
      b.setAttribute('aria-label', 'अक्षर का आकार: ' + NAMES[cur] + '। बदलने के लिए दबाएँ'); b.title = b.getAttribute('aria-label');
    }
    b.addEventListener('click', function () { cur = (cur + 1) % 3; lsSet('pjFont', cur); set(); });
    set();
  })();

  /* ---------- 4. तप डायरी ---------- */
  var TAPS = [['upvas', 'उपवास'], ['ayambil', 'आयंबिल'], ['ekasana', 'एकासना'], ['biyasana', 'बियासना'], ['navkarshi', 'नवकारशी'],
    ['chauvihar', 'चौविहार'], ['samayik', 'सामायिक'], ['pratikraman', 'प्रतिक्रमण'], ['jaap', 'महामंत्र जाप'], ['swadhyay', 'स्वाध्याय']];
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

      /* सूत्र Voice: मूल प्राकृत के लिए प्रमाणित रिकॉर्डिंग, हिन्दी अर्थ के लिए hi-IN महिला TTS */
      var voiceRow = el('div', 'row'); voiceRow.style.marginTop = '10px';
      var audioFiles = ['navkar-mantra.mp3', 'chattari-mangalam.mp3', 'logassa.mp3', 'khamemi-savve-jiva.mp3', 'micchami-dukkadam.mp3'];
      var original = el('audio'); original.controls = true; original.preload = 'metadata';
      original.style.width = '100%'; original.style.marginTop = '8px';
      /* GitHub Pages पर ऐप /jain-panchang/ के अंतर्गत है।
         Root-relative URL nested पेजों पर भी सही audio फ़ाइल तक पहुँचता है। */
      original.src = new URL('/jain-panchang/audio/sutra/' + audioFiles[i], window.location.origin).href;
      original.setAttribute('aria-label', s.t + ' मूल प्राकृत रिकॉर्डेड पाठ');
      var VOICE_CREDIT = { 'chattari-mangalam.mp3': 'श्रीमती यामिनी जैन' };
      var credit = VOICE_CREDIT[audioFiles[i]];
      var recLabel = el('div', 'muted', '🎙️ मूल प्राकृत सूत्र — रिकॉर्डेड पाठ' + (credit ? ' · स्वर: ' + credit : ''));
      recLabel.style.marginTop = '8px';
      var recStatus = el('div', 'muted', '');
      recStatus.style.fontSize = '.78rem';
      var availableAudio = ['chattari-mangalam.mp3'];
      if (availableAudio.indexOf(audioFiles[i]) !== -1) {
        original.addEventListener('error', function () {
          recStatus.textContent = 'रिकॉर्डिंग लोड नहीं हुई। कृपया इंटरनेट कनेक्शन जाँचें या पेज रीफ़्रेश करें।';
        });
        d.appendChild(recLabel); d.appendChild(original); d.appendChild(recStatus);
        original.addEventListener('loadedmetadata', function () { recStatus.textContent = 'प्रमाणित रिकॉर्डिंग उपलब्ध है।'; });
      } else {
        recStatus.textContent = 'इस सूत्र की रिकॉर्डिंग अभी उपलब्ध नहीं है।';
        d.appendChild(recLabel); d.appendChild(recStatus);
      }

      var speakRow = el('div', 'row'); speakRow.style.marginTop = '8px';
      var speak = el('button', 'b pri', '🔊 हिन्दी अर्थ सुनें'); speak.type = 'button';
      var stopSpeak = el('button', 'b', '■ रोकें'); stopSpeak.type = 'button';
      speak.addEventListener('click', function () {
        if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
          recStatus.textContent = 'इस डिवाइस/ब्राउज़र में हिन्दी Voice सुविधा उपलब्ध नहीं है।';
          return;
        }
        window.speechSynthesis.cancel();
        var utter = new SpeechSynthesisUtterance(s.ar);
        utter.lang = 'hi-IN'; utter.rate = 0.88; utter.pitch = 1.08;
        var voices = window.speechSynthesis.getVoices();
        var hindi = voices.filter(function (v) { return /^hi(-|_)/i.test(v.lang || ''); });
        var female = hindi.filter(function (v) { return /female|स्वरा|स्वरा|kalpana|heera|aditi|priya|kavya|neerja/i.test(v.name || ''); });
        if (female.length) utter.voice = female[0];
        else if (hindi.length) utter.voice = hindi[0];
        utter.onstart = function () { recStatus.textContent = female.length ? 'हिन्दी महिला आवाज़ में अर्थ सुनाया जा रहा है।' : 'उपलब्ध हिन्दी आवाज़ में अर्थ सुनाया जा रहा है। महिला आवाज़ डिवाइस पर निर्भर है।'; };
        utter.onerror = function () { recStatus.textContent = 'Voice चलाने में समस्या हुई। डिवाइस की Hindi speech आवाज़ जाँचें।'; };
        window.speechSynthesis.speak(utter);
      });
      stopSpeak.addEventListener('click', function () {
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      });
      speakRow.appendChild(speak); speakRow.appendChild(stopSpeak);
      d.appendChild(speakRow);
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

  /* ---------- अपडेट पॉपअप ---------- */
  /* हर नए संस्करण पर: sw.js में CACHE का नाम बदलें और version.json में संस्करण व "नया क्या है" लिखें। */
  var APP_VERSION = '4.3.0';
  var updShown = false;
  function showUpdate(worker) {
    if (updShown) return; updShown = true;
    var ov = el('div', 'upd-ov'); ov.setAttribute('role', 'alertdialog'); ov.setAttribute('aria-modal', 'true');
    var box = el('div', 'upd-box'); ov.appendChild(box);
    box.appendChild(el('div', '', '🔄')).style.fontSize = '2.4rem';
    box.appendChild(el('h3', '', t('नया अपडेट उपलब्ध है')));
    var ul = el('ul'); box.appendChild(ul);
    var btn = el('button', '', t('अभी अपडेट करें')); btn.type = 'button'; box.appendChild(btn);
    function notes(a) { clear(ul); ul.hidden = !a.length; a.forEach(function (x) { ul.appendChild(el('li', '', x)); }); }
    notes([]);
    fetch('version.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
      if (j && j.notes) notes(j.notes.slice(0, 4));
      if (j && j.version) box.firstChild.nextSibling.textContent = t('नया अपडेट उपलब्ध है') + ' (' + j.version + ')';
    }).catch(function () {});
    var done = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () { if (done) return; done = true; location.reload(); });
    btn.addEventListener('click', function () {
      btn.disabled = true; btn.textContent = t('अपडेट हो रहा है…');
      try { worker.postMessage({ type: 'SKIP_WAITING' }); } catch (e) { location.reload(); }
      setTimeout(function () { if (!done) location.reload(); }, 6000);   /* किसी वजह से संकेत न आए तो भी नया संस्करण खुले */
    });
    document.body.appendChild(ov);
  }
  function watchUpdates() {
    if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
    navigator.serviceWorker.getRegistration().then(function (reg) {
      if (!reg) return;
      function track(w) {
        if (!w) return;
        if (w.state === 'installed') { if (navigator.serviceWorker.controller) showUpdate(w); return; }
        w.addEventListener('statechange', function () { if (w.state === 'installed' && navigator.serviceWorker.controller) showUpdate(w); });
      }
      track(reg.waiting); track(reg.installing);
      reg.addEventListener('updatefound', function () { track(reg.installing); });
      function check() { reg.update().catch(function () {}); }
      check();
      document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
      setInterval(check, 30 * 60 * 1000);
    });
  }
  window.addEventListener('load', function () { setTimeout(watchUpdates, 1500); });
  (function () {
    var vb = $('visitorBox'); if (!vb || document.querySelector('.ver')) return;
    var p = el('p', 'ver', 'संस्करण ' + APP_VERSION + ' · © 2026 सुरेन्द्र कुमार चोरड़िया · सर्वाधिकार सुरक्षित'); vb.parentNode.insertBefore(p, vb.nextSibling);
  })();

  /* ---------- सब जोड़ना ---------- */
  /* ---------- दिन बदलने के लिए बाएँ / दाएँ स्वाइप (होम, पच्चक्खाण, चौघड़िया, मुहूर्त) ---------- */
  (function () {
    var HOSTS = '#p-home,#p-pach,#p-ch,#p-muh', sx = 0, sy = 0, st = 0, ok = false;
    document.addEventListener('touchstart', function (e) {
      var tg = e.target, t = e.touches && e.touches[0];
      ok = false;
      if (!t || e.touches.length !== 1 || !tg || !tg.closest) return;
      if (!tg.closest(HOSTS) || tg.closest('input,select,textarea,.mgrid,[data-noswipe]')) return;
      ok = true; sx = t.clientX; sy = t.clientY; st = Date.now();
    }, { passive: true });
    document.addEventListener('touchend', function (e) {
      if (!ok) return; ok = false;
      var t = e.changedTouches && e.changedTouches[0]; if (!t) return;
      var dx = t.clientX - sx, dy = t.clientY - sy;
      if (Date.now() - st > 700 || Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
      var b = document.getElementById(dx < 0 ? 'nextBtn' : 'prevBtn');   /* बाएँ खींचें: अगला दिन */
      if (b) b.click();
    }, { passive: true });
  })();
  window.PJ_showTab = function (id) { var b = $('t-' + id); if (b) b.click(); };
  function buildAll() { buildTap(); buildSutra(); }
  buildAll();
})();
