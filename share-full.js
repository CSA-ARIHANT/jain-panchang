/* Jain Panchang — Smart Daily Share Centre
 * Daily facts, date-relevant app features, AI-image prompt and locally rendered share image.
 * No external AI key/API is used; the prompt can be copied to an AI image tool.
 */
(function () {
  'use strict';
  var P = window.PJ, small = window.shareDailyPanchang;
  if (!P || !small || !P.shareExtra) return;
  var APP_URL = 'https://csa-arihant.github.io/jain-panchang/';
  var FONT = '"Mukta","Noto Sans Devanagari",sans-serif';
  var W = 1080, PAD = 54, GAP = 20;
  var DOT = { good: '🟢', mid: '🟡', bad: '🔴' };

  function clock(ms) {
    var d = new Date(Math.round(ms / 60000) * 60000 + 330 * 60000), h = d.getUTCHours(), m = d.getUTCMinutes();
    return (h < 4 ? 'रात' : h < 12 ? 'सुबह' : h < 16 ? 'दोपहर' : h < 20 ? 'शाम' : 'रात') +
      ' ' + ((h % 12) || 12) + ':' + (m < 10 ? '0' : '') + m;
  }
  function range(x) { return clock(x.s) + ' – ' + clock(x.e); }
  function clean(v) { return (v || []).map(function (x) { return String(x).replace(/<[^>]*>/g, '').trim(); }).filter(Boolean); }
  function dateDay(d) { return P.computeDay(d.ymd.y, d.ymd.m, d.ymd.d); }

  function dailyData(d) {
    var q = d.ymd, now = Date.now(), today = P.panchangDay(now);
    var isToday = today.y === q.y && today.m === q.m && today.d === q.d;
    var D = dateDay(d), nextDate = P.ymd(q.y, q.m, q.d + 1), next = P.computeDay(nextDate.y, nextDate.m, nextDate.d);
    var extra = P.shareExtra(q.y, q.m, q.d);
    var pach = D.pach.concat(isToday ? next.pach.map(function (r) { return { name: 'कल ' + r.name, t: r.t }; }) : [])
      .filter(function (r) { return !isToday || r.t > now; });
    var prevDate = P.ymd(q.y, q.m, q.d - 1);
    var prev = P.computeDay(prevDate.y, prevDate.m, prevDate.d);
    var ch = (isToday ? prev.chNight.concat(D.chDay, D.chNight, next.chDay) : D.chDay)
      .filter(function (x) { return !isToday || x.e > now; });
    var daySpecific = [];
    if ((d.parv || []).length) daySpecific.push('आज के पर्व / कल्याणक');
    if ((d.avkash || []).length || (d.tyohar || []).length) daySpecific.push('अवकाश / त्यौहार');
    if (D.pach && D.pach.length) daySpecific.push('पच्चक्खाण');
    if (D.chDay && D.chDay.length) daySpecific.push('चौघड़िया');
    if (D.muh && D.muh.length) daySpecific.push('मुहूर्त');
    if (extra.pakkhi) daySpecific.push('पक्खी');
    if (extra.upcoming && extra.upcoming.length) daySpecific.push('आगामी कल्याणक / पर्व');
    daySpecific.push('तिथि, नक्षत्र, सूर्योदय-सूर्यास्त, संवत्');
    var appFeatures = [
      'होम एवं दैनिक पंचांग', 'पच्चक्खाण', 'चौघड़िया एवं होरा', 'मुहूर्त', 'पक्खी',
      'जन्म कुंडली एवं कुंडली सहेजना', 'गोचर फलादेश एवं कुंडली मिलान', 'अस्वाध्याय',
      'आनुपूर्वी', 'कल्याणक एवं जैन पर्व', 'दीपावली पूजन', 'त्यौहार एवं अवकाश',
      'पंचांग विवरण', 'नवकार महामंत्र जाप', 'तप डायरी', 'सूत्र पाठ एवं हिन्दी अर्थ की वॉइस'
    ];
    return {
      isToday: isToday, D: D, extra: extra, pach: pach, ch: ch, daySpecific: daySpecific,
      appFeatures: appFeatures
    };
  }

  function sections(d, data) {
    var D = data.D, x = data.extra, out = [];
    out.push(['🌙 पंचांग विवरण', [
      (d.jain || '') + ' · ' + (d.tithi || ''),
      '⭐ नक्षत्र: ' + (d.nakshatra || '—'),
      '🌅 सूर्योदय: ' + (d.sunrise || '—') + '   ·   🌇 सूर्यास्त: ' + (d.sunset || '—')
    ]]);
    var sam = (d.samvat || []).map(function (r) { return r.name + ' संवत्: ' + r.val; });
    if (sam.length) out.push(['📜 संवत्', sam]);
    if (d.parv && d.parv.length) out.push(['🚩 आज के पर्व / कल्याणक', clean(d.parv)]);
    if ((d.avkash || []).length || (d.tyohar || []).length)
      out.push(['🎉 अवकाश / त्यौहार', clean((d.avkash || []).concat(d.tyohar || []))]);
    if (data.pach.length) out.push(['🍽️ पच्चक्खाण', data.pach.slice(0, 5).map(function (r) { return r.name + ': ' + clock(r.t); })]);
    if (data.ch.length) out.push(['⏱️ आज के चौघड़िया', data.ch.slice(0, 6).map(function (r) {
      return (DOT[r.tag] || '⚪') + ' ' + r.name + ': ' + range(r);
    })]);
    if (D.muh && D.muh.length) out.push(['🕉️ मुहूर्त', D.muh.map(function (r) { return r.name + ': ' + range(r); })]);
    if (x.pakkhi) out.push(['📅 अगली पक्खी', [x.pakkhi]]);
    if (x.upcoming && x.upcoming.length) out.push(['🌼 आगामी कल्याणक / पर्व', x.upcoming]);
    if (x.prerna && x.prerna.length) out.push(['✨ आज की प्रेरणा', x.prerna]);
    out.push(['✅ आज सक्रिय / प्रासंगिक सुविधाएँ', data.daySpecific]);
    out.push(['📱 ऐप की अन्य सुविधाएँ', data.appFeatures]);
    return out;
  }

  function makePrompt(d, data, blocks) {
    var content = [];
    blocks.forEach(function (b) { content.push(b[0] + ': ' + b[1].join(' | ')); });
    return [
      'Create a premium vertical 4:5 social-media share poster for “जैन पंचांग”.',
      'Theme: elegant Jain devotional aesthetic, Apple-inspired glassmorphism, translucent crystal-glass panels, subtle golden borders, luminous soft light, refined violet-indigo and warm ivory palette, delicate lotus and Jain ahimsa motifs, premium editorial typography.',
      'Keep the design calm, respectful, uncluttered and highly readable on mobile. Use accurate Devanagari Hindi typography. Do not invent or alter any religious date, tithi, name, time or text. Do not depict a human face or Tirthankar image unless a verified supplied image is provided. No QR code.',
      'Title: जैन पंचांग. Date: ' + d.date + '. Location: ' + d.city + '.',
      'Include the following exact daily information, prioritising the most important items and arranging them in clean glass cards:',
      content.join('\n'),
      'Footer: “रोज़ का जैन पंचांग देखें” and ' + APP_URL,
      'Ensure all Hindi text is spelled exactly as supplied. If any text cannot be rendered accurately, leave a clean empty text area rather than inventing text.'
    ].join('\n\n');
  }

  function wrap(ctx, text, maxW, font) {
    ctx.font = font;
    var words = String(text).split(/\s+/), lines = [], line = '';
    words.forEach(function (w) {
      var test = line ? line + ' ' + w : w;
      if (line && ctx.measureText(test).width > maxW) { lines.push(line); line = w; }
      else line = test;
    });
    if (line) lines.push(line);
    return lines;
  }
  function rounded(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function renderImage(d, blocks) {
    return new Promise(function (resolve, reject) {
      var fonts = document.fonts && document.fonts.load ?
        Promise.all([document.fonts.load('400 32px Mukta'), document.fonts.load('700 32px Mukta')]).catch(function () {}) : Promise.resolve();
      fonts.then(function () {
        var measure = document.createElement('canvas').getContext('2d');
        var prepared = blocks.map(function (b) {
          var rows = [];
          b[1].forEach(function (line) {
            wrap(measure, line, W - 2 * PAD - 78, '400 31px ' + FONT).forEach(function (v) { rows.push(v); });
          });
          return { title: b[0], rows: rows, height: 82 + rows.length * 46 + 26 };
        });
        var H = 300 + prepared.reduce(function (n, b) { return n + b.height + GAP; }, 0) + 190;
        var canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
        var c = canvas.getContext('2d'), bg = c.createLinearGradient(0, 0, W, H);
        bg.addColorStop(0, '#20134D'); bg.addColorStop(.48, '#5940A0'); bg.addColorStop(1, '#E9DDFB');
        c.fillStyle = bg; c.fillRect(0, 0, W, H);
        var glow = c.createRadialGradient(860, 160, 20, 860, 160, 650);
        glow.addColorStop(0, 'rgba(255,226,160,.45)'); glow.addColorStop(1, 'rgba(255,226,160,0)');
        c.fillStyle = glow; c.fillRect(0, 0, W, H);
        c.strokeStyle = 'rgba(255,224,150,.75)'; c.lineWidth = 8; rounded(c, 18, 18, W - 36, H - 36, 54); c.stroke();
        c.textAlign = 'center'; c.fillStyle = '#FFF7DF'; c.font = '700 74px ' + FONT; c.fillText('जैन पंचांग', W / 2, 112);
        c.font = '400 36px ' + FONT; c.fillStyle = '#FFFFFF'; c.fillText('🙏 जय जिनेन्द्र · ' + d.city, W / 2, 174);
        c.font = '700 43px ' + FONT; c.fillStyle = '#FFE8A8'; c.fillText(d.date, W / 2, 240);
        var y = 282;
        prepared.forEach(function (b) {
          c.save(); c.shadowColor = 'rgba(10,5,35,.28)'; c.shadowBlur = 24; c.shadowOffsetY = 9;
          var g = c.createLinearGradient(0, y, 0, y + b.height);
          g.addColorStop(0, 'rgba(255,255,255,.94)'); g.addColorStop(1, 'rgba(246,240,255,.84)');
          c.fillStyle = g; rounded(c, PAD, y, W - 2 * PAD, b.height, 30); c.fill(); c.restore();
          c.strokeStyle = 'rgba(255,225,160,.95)'; c.lineWidth = 3; rounded(c, PAD, y, W - 2 * PAD, b.height, 30); c.stroke();
          c.textAlign = 'left'; c.fillStyle = '#4B2AA8'; c.font = '700 36px ' + FONT; c.fillText(b.title, PAD + 30, y + 52);
          c.fillStyle = '#251A45'; c.font = '400 31px ' + FONT;
          b.rows.forEach(function (line, i) { c.fillText(line, PAD + 34, y + 104 + i * 46); });
          y += b.height + GAP;
        });
        c.textAlign = 'center'; c.fillStyle = '#FFF8E7'; c.font = '700 34px ' + FONT;
        c.fillText('रोज़ का जैन पंचांग देखें', W / 2, y + 48);
        c.font = '400 29px ' + FONT; c.fillText(APP_URL.replace(/^https?:\/\//, ''), W / 2, y + 96);
        canvas.toBlob(function (blob) { if (blob) resolve(blob); else reject(new Error('Image export failed')); }, 'image/png');
      }).catch(reject);
    });
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    var ta = document.createElement('textarea'); ta.value = text;
    ta.style.cssText = 'position:fixed;left:-9999px;top:0'; document.body.appendChild(ta);
    ta.select(); try { document.execCommand('copy'); } catch (e) {}
    ta.remove(); return Promise.resolve();
  }
  function shareText(d, blocks) {
    var lines = ['🙏 जय जिनेन्द्र', '*जैन पंचांग · ' + d.city + '*', d.date];
    blocks.forEach(function (b) { lines.push('', '*' + b[0] + '*'); lines = lines.concat(b[1]); });
    lines.push('', '👉 ' + APP_URL);
    return lines.join('\n');
  }

  function openCentre(d) {
    var data = dailyData(d), blocks = sections(d, data), prompt = makePrompt(d, data, blocks);
    var old = document.getElementById('pjShareMenu'); if (old) old.remove();
    var ov = document.createElement('div'); ov.id = 'pjShareMenu'; ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'AI Smart Daily Share Centre');
    ov.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(18,10,45,.72);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);display:flex;align-items:flex-end;justify-content:center;font-family:' + FONT;
    var box = document.createElement('div');
    box.style.cssText = 'width:min(620px,100%);max-height:94vh;overflow:auto;box-sizing:border-box;padding:22px 18px 28px;border-radius:28px 28px 0 0;background:var(--surface,#fff);color:var(--ink,#24183e);border:1px solid rgba(255,255,255,.6);box-shadow:0 -12px 55px rgba(10,5,35,.35)';
    var head = document.createElement('div');
    head.innerHTML = '<div style="width:42px;height:5px;border-radius:9px;background:#b8a9d8;margin:0 auto 16px"></div><div style="font-size:1.25rem;font-weight:800">✨ AI Smart Daily Share</div><div style="color:var(--muted);font-size:.9rem;margin-top:4px">' + d.date + ' · ' + d.city + '</div>';
    box.appendChild(head);
    var summary = document.createElement('div');
    summary.style.cssText = 'margin:14px 0;padding:13px;border-radius:17px;background:linear-gradient(135deg,rgba(122,80,226,.13),rgba(232,190,100,.16));border:1px solid var(--line);line-height:1.65;font-size:.9rem';
    summary.innerHTML = '<b>आज की सक्रिय / प्रासंगिक सुविधाएँ</b><div style="margin-top:6px">' +
      data.daySpecific.map(function (x) { return '<span style="display:inline-block;margin:3px;padding:5px 9px;border-radius:99px;background:rgba(122,80,226,.13)">' + x + '</span>'; }).join('') +
      '</div><div style="margin-top:8px"><b>ऐप में उपलब्ध अन्य सुविधाएँ</b><br>' + data.appFeatures.join(' · ') + '</div>';
    box.appendChild(summary);
    var promptLabel = document.createElement('div'); promptLabel.style.cssText = 'font-weight:700;margin:12px 0 6px'; promptLabel.textContent = '🤖 AI Image Prompt';
    box.appendChild(promptLabel);
    var promptBox = document.createElement('textarea'); promptBox.readOnly = true; promptBox.value = prompt;
    promptBox.style.cssText = 'width:100%;min-height:130px;box-sizing:border-box;padding:12px;border:1px solid var(--line);border-radius:14px;background:var(--surface);color:var(--ink);font:inherit;font-size:.82rem;line-height:1.5;resize:vertical';
    box.appendChild(promptBox);
    var status = document.createElement('div'); status.style.cssText = 'min-height:1.3em;color:var(--muted);font-size:.82rem;margin:6px 2px';
    box.appendChild(status);
    function btn(label, primary, fn) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = label;
      b.style.cssText = 'width:100%;padding:13px 14px;margin:6px 0;border-radius:14px;border:1px solid ' + (primary ? 'transparent' : 'var(--line)') + ';background:' + (primary ? 'linear-gradient(110deg,#7652D6,#4B2AA8)' : 'var(--surface)') + ';color:' + (primary ? '#fff' : 'var(--ink)') + ';font:700 .98rem ' + FONT;
      b.addEventListener('click', fn); box.appendChild(b); return b;
    }
    btn('🖼️ आज की पूरी शेयर इमेज बनाएँ', true, function () {
      status.textContent = 'शेयर इमेज तैयार हो रही है…';
      renderImage(d, blocks).then(function (blob) {
        status.textContent = 'इमेज तैयार है। शेयर / डाउनलोड विकल्प खुल रहा है…';
        if (window.PJ_shareImage) window.PJ_shareImage(blob, shareText(d, blocks));
        else status.textContent = 'इमेज तैयार है, लेकिन शेयर सुविधा उपलब्ध नहीं है।';
      }).catch(function () { status.textContent = 'इमेज नहीं बन पाई। कृपया पुनः प्रयास करें।'; });
    });
    btn('📋 AI Prompt कॉपी करें', false, function () {
      copyText(prompt).then(function () { status.textContent = 'AI Prompt कॉपी हो गया। इसे ChatGPT / अन्य AI इमेज टूल में पेस्ट करें।'; });
    });
    btn('✍️ पूरा दैनिक संदेश शेयर करें', false, function () {
      var txt = shareText(d, blocks);
      if (navigator.share) navigator.share({ text: txt }).catch(function (e) {
        if (!e || e.name !== 'AbortError') window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank', 'noopener');
      });
      else window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank', 'noopener');
    });
    btn('📄 छोटा पंचांग कार्ड', false, function () { close(); small(d); });
    btn('बंद करें', false, close);
    function close() { if (ov.parentNode) ov.remove(); }
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    box.insertBefore(summary, promptLabel);
    ov.appendChild(box); document.body.appendChild(ov);
  }

  window.shareDailyPanchang = function (d) { if (d) openCentre(d); return Promise.resolve(); };
})();
