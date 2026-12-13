/* जैन पंचांग: आवाज़ में सुनें (🔊)
   फ़ोन/ब्राउज़र की अपनी हिंदी आवाज़ (Web Speech API) इस्तेमाल होती है: मुफ़्त और बिना इंटरनेट।
   1. मुख पृष्ठ पर: आज की तिथि, नक्षत्र और अगला पच्चक्खाण बोलता है।
   2. सूत्र में: हर सूत्र का हिंदी अर्थ बोलता है, और पाठ (प्राकृत) भी, पर प्राकृत का उच्चारण
      मशीनी आवाज़ में पक्का सही नहीं होता। असली आवाज़ की रिकॉर्डिंग हो तो SUTRA_AUDIO में डालें। */
(function () {
  'use strict';
  if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') return;
  var S = window.speechSynthesis;

  /* असली आवाज़ की mp3: 'सूत्र का नाम': 'audio/नाम.mp3'। मिलने पर मशीनी आवाज़ की जगह यही चलेगी। */
  var SUTRA_AUDIO = {};

  function $(id) { return document.getElementById(id); }
  function txt(id) { var e = $(id); return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; }

  var voice = null;
  function pickVoice() {
    var vs = S.getVoices() || [];
    voice = null;
    for (var i = 0; i < vs.length; i++) { if (/^hi[-_]IN$/i.test(vs[i].lang)) { voice = vs[i]; break; } }
    if (!voice) for (i = 0; i < vs.length; i++) { if (/^hi/i.test(vs[i].lang)) { voice = vs[i]; break; } }
  }
  pickVoice();
  if (S.addEventListener) S.addEventListener('voiceschanged', pickVoice);

  var curBtn = null, curAudio = null;
  function stop() {
    S.cancel();
    if (curAudio) { try { curAudio.pause(); } catch (e) {} curAudio = null; }
    if (curBtn) { curBtn.textContent = curBtn.getAttribute('data-lbl'); curBtn.setAttribute('aria-pressed', 'false'); curBtn = null; }
  }
  function say(btn, parts) {
    var same = (curBtn === btn);
    stop();
    if (same) return; /* दोबारा दबाने पर रुक जाए */
    curBtn = btn; btn.textContent = '⏹ रोकें'; btn.setAttribute('aria-pressed', 'true');
    var i = 0;
    (function next() {
      if (curBtn !== btn) return;
      if (i >= parts.length) { stop(); return; }
      var u = new SpeechSynthesisUtterance(parts[i++]);
      u.lang = 'hi-IN'; if (voice) u.voice = voice; u.rate = 0.9;
      u.onend = next; u.onerror = function () { stop(); };
      S.speak(u);
    })();
  }
  function playFile(btn, src) {
    var same = (curBtn === btn);
    stop();
    if (same) return;
    curBtn = btn; btn.textContent = '⏹ रोकें'; btn.setAttribute('aria-pressed', 'true');
    curAudio = new Audio(src);
    curAudio.onended = stop; curAudio.onerror = stop;
    curAudio.play().catch(stop);
  }
  function mkBtn(label, aria) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'inst'; b.textContent = label; b.setAttribute('data-lbl', label);
    b.setAttribute('aria-label', aria || label); b.setAttribute('aria-pressed', 'false');
    b.style.margin = '6px 6px 0 0';
    return b;
  }

  /* ---------- 1. आज का पंचांग ---------- */
  function todayText() {
    var out = [];
    var tithi = txt('tithiName'), paksha = txt('pakshaTxt'), vara = txt('varaTxt'), nak = txt('nakName');
    if (txt('dateLabel')) out.push(txt('dateLabel') + '।');
    if (tithi) out.push('तिथि ' + (paksha ? paksha + ' ' : '') + tithi + '।');
    if (txt('tithiUntil')) out.push(txt('tithiUntil') + '।');
    if (nak) out.push('नक्षत्र ' + nak + '।');
    var nx = document.querySelector('#pachList li.next');
    if (nx) {
      var nm = nx.querySelector('.nm'), tm = nx.querySelector('.tm');
      if (nm && tm) out.push('अगला पच्चक्खाण ' + nm.textContent.trim() + ', ' + tm.textContent.replace(/\s+/g, ' ').trim() + '।');
    }
    return out;
  }
  function addHeroBtn() {
    if ($('pjSayToday')) return;
    var host = $('tithiUntil');
    if (!host || !host.parentNode) return;
    var b = mkBtn('🔊 आज का पंचांग सुनें');
    b.id = 'pjSayToday';
    b.addEventListener('click', function () { say(b, todayText()); });
    host.parentNode.insertBefore(b, host.nextSibling);
  }


  /* ---------- 1ख. पच्चक्खाण और मुहूर्त (चौघड़िया) के पन्ने ---------- */
  function rowText(li) {
    var nm = li.querySelector('.nm'), tm = li.querySelector('.tm'), ds = li.querySelector('.ds');
    if (!nm) return '';
    var t = nm.textContent.trim();
    if (tm) t += ', ' + tm.textContent.replace(/\s+/g, ' ').trim();
    return t + '।';
  }
  function pachText() {
    var out = ['आज के पच्चक्खाण का समय।'], li = document.querySelectorAll('#pachList li');
    for (var i = 0; i < li.length; i++) { var t = rowText(li[i]); if (t) out.push(t); }
    return out;
  }
  function muhText() {
    var out = [], li = document.querySelectorAll('#muhList li'), cur = [], nxt = [], i, t;
    for (i = 0; i < li.length; i++) {
      t = rowText(li[i]); if (!t) continue;
      if (li[i].classList.contains('now')) cur.push(t);
      else if (!li[i].classList.contains('past')) nxt.push(t);
    }
    if (cur.length) out.push('अभी चल रहा है।'), out = out.concat(cur);
    if (nxt.length) out.push('आगे।'), out = out.concat(nxt.slice(0, 3));
    if (!out.length) out.push('आज के मुहूर्त।'), out = out.concat([].map.call(li, rowText).filter(Boolean).slice(0, 6));
    return out;
  }
  function addTabBtn(id, listId, label, fn) {
    if ($(id)) return;
    var list = $(listId);
    if (!list || !list.parentNode) return;
    var b = mkBtn(label); b.id = id;
    b.addEventListener('click', function () { say(b, fn()); });
    list.parentNode.insertBefore(b, list);
  }

  /* ---------- 2. सूत्र ---------- */
  function addSutraBtns() {
    var box = $('p-sutra');
    if (!box) return;
    var ds = box.querySelectorAll('details');
    for (var i = 0; i < ds.length; i++) {
      (function (d) {
        if (d.querySelector('.pj-say')) return;
        var title = (d.querySelector('summary') || {}).textContent || '';
        var tx = d.querySelector('.tx'), ar = d.querySelector('.ar');
        var wrap = document.createElement('div'); wrap.className = 'pj-say';
        if (SUTRA_AUDIO[title.trim()]) {
          var f = mkBtn('🔊 पाठ सुनें');
          f.addEventListener('click', function () { playFile(f, SUTRA_AUDIO[title.trim()]); });
          wrap.appendChild(f);
        } else if (tx) {
          var p = mkBtn('🔊 पाठ सुनें (मशीनी आवाज़)', 'पाठ सुनें');
          p.addEventListener('click', function () { say(p, [tx.textContent.replace(/[।॥\d]+/g, ', ')]); });
          wrap.appendChild(p);
        }
        if (ar) {
          var a = mkBtn('🔊 अर्थ सुनें');
          a.addEventListener('click', function () { say(a, [ar.textContent]); });
          wrap.appendChild(a);
        }
        d.appendChild(wrap);
      })(ds[i]);
    }
  }

  function init() {
    addHeroBtn(); addSutraBtns();
    addTabBtn('pjSayPach', 'pachList', '🔊 पच्चक्खाण का समय सुनें', pachText);
    addTabBtn('pjSayMuh', 'muhList', '🔊 अभी का मुहूर्त सुनें', muhText);
    /* सूत्र का हिस्सा बार-बार बनता है, इसलिए बदलाव देखते रहें */
    var sb = $('p-sutra');
    if (sb && window.MutationObserver) new MutationObserver(addSutraBtns).observe(sb, { childList: true, subtree: true });
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); });
    window.addEventListener('pagehide', stop);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
