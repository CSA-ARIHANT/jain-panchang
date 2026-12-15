/* शेयर के तीन विकल्प: छोटा कार्ड, पूरा विवरण (चित्र), टेक्स्ट */
(function () {
  'use strict';
  var P = window.PJ, small = window.shareDailyPanchang;
  if (!P || !small || !P.shareExtra) return;
  var URL_APP = 'https://csa-arihant.github.io/jain-panchang/';

  function clock(ms) {
    var t = new Date(Math.round(ms / 60000) * 60000 + 330 * 60000), h = t.getUTCHours(), m = t.getUTCMinutes();
    return (h < 4 ? 'रात' : h < 12 ? 'सुबह' : h < 16 ? 'दोपहर' : h < 20 ? 'शाम' : 'रात') + ' ' + ((h % 12) || 12) + ':' + (m < 10 ? '0' : '') + m;
  }
  function range(s) { return clock(s.s) + ' – ' + clock(s.e); }
  /* ऐप के नए फ़ीचर: टेक्स्ट और चित्र दोनों में दिखते हैं */
  var NEW_TITLE = '🆕 ऐप में नया';
  var NEW_LINES = ['🪐 जन्म कुंडली बनाएँ और 💾 सहेजें', '🔴 अस्वाध्याय लाइव (संधि और घटना के बाद का समय)', '📜 सूत्र का मूल प्राकृत पाठ'];
  var DOT = { good: '🟢', mid: '🟡', bad: '🔴' };

  /* खंडों की सूची: टेक्स्ट और चित्र दोनों इसी से बनते हैं */
  function sections(d) {
    var q = d.ymd, now = Date.now(), t = P.panchangDay(now), isToday = t.y === q.y && t.m === q.m && t.d === q.d;
    function day(n) { var x = P.ymd(q.y, q.m, q.d + n); return P.computeDay(x.y, x.m, x.d); }
    var D = day(0), next = day(1), pach, ch;
    if (isToday) {
      pach = D.pach.concat(next.pach.map(function (r) { return { name: 'कल ' + r.name, t: r.t }; })).filter(function (r) { return r.t > now; });
      var all = day(-1).chNight.concat(D.chDay, D.chNight, next.chDay);
      ch = all.filter(function (s) { return s.e > now; });
    } else { pach = D.pach; ch = D.chDay; }
    var x = P.shareExtra(q.y, q.m, q.d), out = [];
    out.push(['', ['🌙 ' + d.jain + ' (' + d.tithi + ')', '⭐ नक्षत्र: ' + d.nakshatra, '🌅 सूर्योदय ' + d.sunrise + ' · 🌇 सूर्यास्त ' + d.sunset]]);
    if (d.parv.length) out.push(['🚩 इस दिन', d.parv]);
    if (d.avkash.length || d.tyohar.length) out.push(['🎉 अवकाश / त्यौहार', d.avkash.concat(d.tyohar)]);
    out.push(['🍽️ पच्चक्खाण', pach.slice(0, 2).map(function (r) { return r.name + ': ' + clock(r.t); })]);
    out.push(['⏱️ चौघड़िया', ch.slice(0, 2).map(function (s, i) {
      return DOT[s.tag] + ' ' + (isToday && i === 0 && s.s <= now ? 'अभी ' : i ? 'अगला ' : '') + s.name + ': ' + range(s);
    })]);
    out.push(['🕉️ मुहूर्त', D.muh.map(function (m) { return m.name + ': ' + range(m); })]);
    if (x.pakkhi) out.push(['📅 अगली पक्खी', [x.pakkhi]]);
    if (x.upcoming.length) out.push(['🌼 आगामी कल्याणक / पर्व', x.upcoming]);
    out.push(['✨ प्रेरणा', x.prerna]);
    return out;
  }
  /* AI इमेज प्रॉम्प्ट: केवल आंतरिक रूप से तैयार होता है; ऐप में इसका टेक्स्ट कभी नहीं दिखता। */
  function makeImagePrompt(d) {
    var daily = sections(d).map(function (s) {
      return (s[0] ? s[0] + ': ' : '') + s[1].join(' | ');
    }).join('\n');
    return [
      'Create a premium vertical 4:5 social-media share image for Jain Panchang.',
      'Date: ' + d.date + '. Location: ' + d.city + '.',
      'Daily Jain Panchang details (preserve exactly; do not invent or alter Hindi/Devanagari text):',
      daily,
      'Show only the relevant features active or applicable on this date. Mention app features only when relevant: daily tithi and nakshatra, chaughadiya, muhurat, pachakkhan, Jain parv and kalyanak, pakkhi, live aswadhyay, kundali, Anupurvi and Navkar Mahamantra mala.',
      'Visual direction: respectful Jain devotional aesthetic, premium Apple-inspired glassmorphism, translucent crystal-glass panels, subtle gold borders, refined violet-indigo and warm ivory palette, gentle luminous light, elegant lotus and ahimsa motifs, uncluttered mobile-first layout.',
      'Use accurate readable Devanagari typography. Do not fabricate dates, timings, religious details, symbols or text. Do not include a QR code unless a valid supplied QR image is available.',
      'Footer: जैन पंचांग · https://csa-arihant.github.io/jain-panchang/'
    ].join('\n\n');
  }
  function copyHiddenPrompt(d) {
    var prompt = makeImagePrompt(d);
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = prompt; ta.setAttribute('readonly', 'readonly');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
      document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
      ta.remove();
      if (ok) alert('AI इमेज प्रॉम्प्ट कॉपी हो गया।');
      else alert('कॉपी नहीं हो पाया। कृपया दोबारा कोशिश करें।');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(prompt).then(function () {
        alert('AI इमेज प्रॉम्प्ट कॉपी हो गया।');
      }).catch(fallback);
    } else fallback();
  }

  function asText(d) {
    var L = ['🙏 *जय जिनेन्द्र*', '*जैन पंचांग · ' + d.city + '*', d.date];
    sections(d).forEach(function (s) { L.push(''); if (s[0]) L.push('*' + s[0] + '*'); L = L.concat(s[1]); });
    L.push('', '*' + NEW_TITLE + '*'); L = L.concat(NEW_LINES); L.push('', '👉 ' + URL_APP);
    return L.join('\n');
  }

  var F = '"Mukta","Noto Sans Devanagari",sans-serif', W = 1080;
  function wrap(c, text, max) {
    var out = [], cur = '';
    String(text).split(' ').forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (cur && c.measureText(t).width > max) { out.push(cur); cur = w; } else cur = t; });
    out.push(cur); return out;
  }
  function loadQR() { return new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = 'jain-panchang-qr.png'; }); }
  function image(d) {
    var fonts = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('400 34px "Mukta"', 'पंचांग'), document.fonts.load('700 34px "Mukta"', 'पंचांग')]).catch(function () {}) : Promise.resolve();
    return Promise.all([loadQR(), fonts]).then(function (a) {
      var m = document.createElement('canvas').getContext('2d');
      var cards = sections(d).concat([[NEW_TITLE, NEW_LINES]]).map(function (s) {
        m.font = '400 36px ' + F;
        var lines = []; s[1].forEach(function (t) { lines = lines.concat(wrap(m, t, W - 160)); });
        return { title: s[0], lines: lines, h: (s[0] ? 62 : 0) + lines.length * 52 + 36 };
      });
      var H = 230 + cards.reduce(function (n, k) { return n + k.h + 18; }, 0) + 420;
      var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      var c = cv.getContext('2d'), g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#E9E0FF'); g.addColorStop(1, '#F8EAF6'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.textAlign = 'center'; c.fillStyle = '#4B2AA8';
      c.font = '700 68px ' + F; c.fillText('जैन पंचांग', W / 2, 92);
      c.font = '400 38px ' + F; c.fillText('जय जिनेन्द्र · ' + d.city, W / 2, 148);
      c.font = '700 40px ' + F; c.fillText(d.date, W / 2, 202);
      var y = 230;
      cards.forEach(function (k) {
        c.fillStyle = '#fff'; c.beginPath();
        if (c.roundRect) c.roundRect(40, y, W - 80, k.h, 28); else c.rect(40, y, W - 80, k.h);
        c.fill();
        var ty = y + 56; c.textAlign = 'left';
        if (k.title) { c.fillStyle = '#5B34B8'; c.font = '700 40px ' + F; c.fillText(k.title, 76, ty); ty += 60; }
        c.fillStyle = '#251A45'; c.font = '400 36px ' + F;
        k.lines.forEach(function (t) { c.fillText(t, 76, ty); ty += 52; });
        y += k.h + 18;
      });
      c.textAlign = 'center';
      if (a[0]) { c.imageSmoothingEnabled = false; c.drawImage(a[0], W / 2 - 130, y + 20, 260, 260); }
      c.fillStyle = '#251A45'; c.font = '700 36px ' + F; c.fillText('QR स्कैन करें · कुंडली, अस्वाध्याय, सूत्र देखें', W / 2, y + 335);
      c.fillStyle = '#5B34B8'; c.font = '400 32px ' + F; c.fillText(URL_APP, W / 2, y + 385);
      return new Promise(function (ok) { cv.toBlob(ok, 'image/png'); });
    });
  }

  function chooser(d) {
    return new Promise(function (done) {
      var old = document.getElementById('pjShareMenu'); if (old) old.remove();
      var ov = document.createElement('div'); ov.id = 'pjShareMenu'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'क्या भेजना है?');
      ov.style.cssText = 'position:fixed;inset:0;z-index:9000;display:flex;align-items:flex-end;justify-content:center;background:rgba(30,18,64,.55)';
      var box = document.createElement('div');
      box.style.cssText = 'width:min(440px,100%);box-sizing:border-box;padding:18px;border-radius:24px 24px 0 0;background:' + (document.documentElement.getAttribute('data-theme') === 'dark' ? '#1F1836' : '#fff') + ';color:var(--ink,#222)';
      var h = document.createElement('b'); h.textContent = 'क्या भेजना है?'; box.appendChild(h);
      function close() { ov.remove(); done(); }
      var ready = null;
      function btn(label, fn) {
        var b = document.createElement('button'); b.type = 'button'; b.textContent = label;
        b.style.cssText = 'display:block;width:100%;margin-top:10px;padding:14px;border:1px solid var(--line,#cbbcf0);border-radius:14px;background:transparent;color:var(--accent,#5B34B8);font:inherit;font-weight:700;text-align:left';
        b.addEventListener('click', function () { close(); fn(); }); box.appendChild(b);
      }
      btn('🖼️ छोटा कार्ड', function () { small(d); });
      btn('📋 AI इमेज प्रॉम्प्ट कॉपी करें', function () { copyHiddenPrompt(d); });
      btn('📋 पूरा विवरण (चित्र)', function () {
        image(d).then(function (blob) {
          window.PJ_shareImage(blob, '🙏 जय जिनेन्द्र\n' + d.date + ' का जैन पंचांग\n👉 ' + URL_APP);
        }).catch(function () { alert('इमेज नहीं बन पाई। कृपया दोबारा कोशिश करें।'); });
      });
      btn('✍️ टेक्स्ट', function () {
        var text = asText(d), wa = function () { window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener'); };
        if (/Android|iPhone|iPad/i.test(navigator.userAgent) && navigator.share) navigator.share({ text: text }).catch(function (e) { if (!e || e.name !== 'AbortError') wa(); });
        else wa();
      });
      btn('रद्द करें', function () {});
      ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
      ov.appendChild(box); document.body.appendChild(ov);
    });
  }
  window.shareDailyPanchang = function (d) { return d ? chooser(d) : Promise.resolve(); };
})();
