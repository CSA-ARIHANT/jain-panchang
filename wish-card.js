/* क्षमापना / शुभकामना कार्ड का चित्रकार (canvas)
 * सब कुछ कोड से बनता है: कोई बाहरी तस्वीर नहीं, इसलिए ऑफ़लाइन भी चलता है।
 * उपयोग: PJ_drawWish(canvas, { title, body, banner, foot, name, theme: 0|1|2 }) */
(function (root) {
  'use strict';
  var W = 1080, H = 1350;
  var SERIF = '"Tiro Devanagari Hindi","Noto Serif Devanagari",serif';
  var SANS = '"Mukta","Noto Sans Devanagari",sans-serif';

  var THEMES = [
    { name: 'कमल हरा', sky: ['#FBF6CF', '#D4E6A5', '#8CC096'], water: ['#5DA58E', '#1B5E50'], leaf: ['#2F7D3A', '#86C24F'],
      plaque: ['#17452B', '#2E6B40'], banner: ['#6E0F2C', '#A82449'], ink: '#18391F', halo: '#FFE08A', pad: ['#3F9A5A', '#1F6B3C'] },
    { name: 'केसरिया', sky: ['#FFF4D2', '#FFD58F', '#F0A35C'], water: ['#C97A4B', '#6E321A'], leaf: ['#5F8A2A', '#B5C34A'],
      plaque: ['#6A260C', '#9A3F14'], banner: ['#4F0E2B', '#8A1D4A'], ink: '#4A1D07', halo: '#FFE9A8', pad: ['#6C9A33', '#3F6A1E'] },
    { name: 'लैवेंडर', sky: ['#F1E9FF', '#CDB8FF', '#8F6FE0'], water: ['#6D50BC', '#2B1873'], leaf: ['#3F8F63', '#8CCB7A'],
      plaque: ['#2F1A78', '#4B2AA8'], banner: ['#6E0F2C', '#A82449'], ink: '#26145F', halo: '#FFE7A0', pad: ['#4C9A72', '#2A6B4A'] }
  ];

  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function rr(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function goldV(c, y0, y1) {
    var g = c.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, '#FFF6B8'); g.addColorStop(.35, '#F6CE52'); g.addColorStop(.7, '#C98A1C'); g.addColorStop(1, '#F4D272');
    return g;
  }
  function goldH(c, x0, x1) {
    var g = c.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, '#B8801A'); g.addColorStop(.25, '#FFF1A6'); g.addColorStop(.5, '#E8B63A'); g.addColorStop(.75, '#FFF1A6'); g.addColorStop(1, '#B8801A');
    return g;
  }
  function fit(c, text, weight, fam, size, maxW, min) {
    do { c.font = weight + ' ' + size + 'px ' + fam; if (c.measureText(text).width <= maxW) break; size -= 2; } while (size > min);
    return size;
  }
  function wrap(c, text, maxW) {
    var out = [];
    String(text || '').split('\n').forEach(function (line) {
      var cur = '';
      line.split(' ').forEach(function (w) {
        var tr = cur ? cur + ' ' + w : w;
        if (c.measureText(tr).width > maxW && cur) { out.push(cur); cur = w; } else cur = tr;
      });
      out.push(cur);
    });
    return out;
  }

  /* ---------- पृष्ठभूमि ---------- */
  function background(c, T) {
    var g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, T.sky[0]); g.addColorStop(.45, T.sky[1]); g.addColorStop(.78, T.sky[2]); g.addColorStop(1, T.water[0]);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    /* ऊपर-बाएँ से आती रोशनी की किरणें */
    c.save(); c.globalAlpha = .16; c.fillStyle = '#FFFFFF';
    for (var i = 0; i < 6; i++) {
      c.beginPath(); c.moveTo(120, -40); c.lineTo(420 + i * 190, 1100); c.lineTo(520 + i * 190, 1100); c.closePath(); c.fill();
    }
    c.restore();
    /* बोकेह */
    var r = rng(7), k, x, y, s, rg;
    for (k = 0; k < 46; k++) {
      x = r() * W; y = r() * 1000; s = 14 + r() * 46;
      rg = c.createRadialGradient(x, y, 0, x, y, s);
      rg.addColorStop(0, 'rgba(255,255,230,' + (.35 + r() * .3) + ')'); rg.addColorStop(.7, 'rgba(255,255,230,.12)'); rg.addColorStop(1, 'rgba(255,255,230,0)');
      c.fillStyle = rg; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill();
    }
  }

  function leaf(c, x, y, s, ang, T, shade) {
    c.save(); c.translate(x, y); c.rotate(ang);
    var g = c.createLinearGradient(-s, -s * 1.7, s, 0);
    g.addColorStop(0, T.leaf[1]); g.addColorStop(1, T.leaf[0]);
    c.fillStyle = g; c.globalAlpha = shade || 1;
    c.beginPath(); c.moveTo(0, 0);
    c.bezierCurveTo(-s * .9, s * .1, -s * 1.0, -s * .9, -s * .35, -s * 1.05);
    c.bezierCurveTo(-s * .15, -s * 1.15, -s * .05, -s * 1.3, 0, -s * 1.75);
    c.bezierCurveTo(s * .05, -s * 1.3, s * .15, -s * 1.15, s * .35, -s * 1.05);
    c.bezierCurveTo(s * 1.0, -s * .9, s * .9, s * .1, 0, 0); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = Math.max(1.5, s * .03);
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -s * 1.5); c.stroke();
    c.beginPath(); c.moveTo(0, -s * .35); c.lineTo(-s * .4, -s * .7); c.moveTo(0, -s * .35); c.lineTo(s * .4, -s * .7);
    c.moveTo(0, -s * .75); c.lineTo(-s * .3, -s * 1.0); c.moveTo(0, -s * .75); c.lineTo(s * .3, -s * 1.0); c.stroke();
    c.restore();
  }
  function foliage(c, T) {
    /* तना */
    var g = c.createLinearGradient(0, 0, 220, 0);
    g.addColorStop(0, '#5A3D28'); g.addColorStop(.6, '#7C5A3C'); g.addColorStop(1, '#8F6B47');
    c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(230, 0); c.bezierCurveTo(190, 120, 215, 240, 150, 360);
    c.bezierCurveTo(110, 450, 120, 560, 70, 720); c.lineTo(0, 760); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(40,22,10,.28)'; c.lineWidth = 3;
    for (var i = 0; i < 9; i++) { c.beginPath(); c.moveTo(20 + i * 20, 0); c.bezierCurveTo(30 + i * 16, 180, 8 + i * 12, 340, 20 + i * 8, 620); c.stroke(); }
    /* पत्ते: ऊपर-बाएँ */
    var L = [[40, 70, 78, -.3], [150, 40, 70, .35], [250, 90, 84, .9], [330, 30, 74, 1.2], [90, 190, 70, -.9], [20, 280, 66, -.5], [220, 190, 64, 1.5],
      [420, 70, 66, 1.6], [520, 20, 58, 1.9], [180, 300, 56, 1.1], [60, 380, 52, -.2], [300, 150, 60, .5]];
    L.forEach(function (a, i) { leaf(c, a[0], a[1], a[2], a[3], T, i % 3 === 1 ? .88 : 1); });
    /* ऊपर-दाएँ */
    var R = [[1040, 60, 70, -.4], [960, 20, 62, 2.4], [1010, 170, 58, -.9], [900, 70, 54, 2.0], [1060, 250, 48, -1.2]];
    R.forEach(function (a) { leaf(c, a[0], a[1], a[2], a[3], T, .95); });
  }

  /* ---------- पानी, पत्ते और कमल ---------- */
  function water(c, T) {
    var y0 = 1000, g = c.createLinearGradient(0, y0, 0, H);
    g.addColorStop(0, T.water[0]); g.addColorStop(1, T.water[1]);
    c.fillStyle = g; c.fillRect(0, y0, W, H - y0);
    var rg = c.createRadialGradient(700, 1090, 0, 700, 1090, 360);
    rg.addColorStop(0, 'rgba(255,236,160,.75)'); rg.addColorStop(.5, 'rgba(255,236,160,.22)'); rg.addColorStop(1, 'rgba(255,236,160,0)');
    c.fillStyle = rg; c.fillRect(0, y0, W, H - y0);
    c.strokeStyle = 'rgba(255,255,255,.32)'; c.lineWidth = 3;
    var r = rng(11), i, x, y, w;
    for (i = 0; i < 26; i++) {
      x = 40 + r() * 1000; y = 1040 + r() * 280; w = 40 + r() * 120;
      c.beginPath(); c.ellipse(x, y, w, w * .12, 0, 0, 7); c.stroke();
    }
  }
  function pad(c, x, y, rad, T, rot) {
    var g = c.createLinearGradient(x - rad, y, x + rad, y);
    g.addColorStop(0, T.pad[0]); g.addColorStop(1, T.pad[1]);
    c.save(); c.translate(x, y); c.scale(1, .36); c.rotate(rot || 0);
    c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, rad, .3, Math.PI * 2 - .3); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; c.stroke(); c.restore();
  }
  function petal(c, len, wid, fill, stroke) {
    c.beginPath(); c.moveTo(0, 0);
    c.bezierCurveTo(-wid, -len * .2, -wid * 1.05, -len * .8, 0, -len);
    c.bezierCurveTo(wid * 1.05, -len * .8, wid, -len * .2, 0, 0);
    c.fillStyle = fill; c.fill(); c.strokeStyle = stroke; c.lineWidth = 2; c.stroke();
  }
  function lotus(c, x, y, s) {
    c.save(); c.translate(x, y);
    var pg = function (a, b) { var g = c.createLinearGradient(0, 0, 0, -s); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
    var back = [-72, -40, 40, 72], mid = [-52, -18, 18, 52], i;
    back.forEach(function (a) { c.save(); c.rotate(a * Math.PI / 180); petal(c, s * .95, s * .33, pg('#F7B7CC', '#E98BAE'), 'rgba(190,70,110,.45)'); c.restore(); });
    mid.forEach(function (a) { c.save(); c.rotate(a * Math.PI / 180); petal(c, s * 1.0, s * .32, pg('#FFD9E5', '#F29DBB'), 'rgba(190,70,110,.4)'); c.restore(); });
    c.save(); petal(c, s * 1.08, s * .3, pg('#FFF1F6', '#F7B2C9'), 'rgba(190,70,110,.4)'); c.restore();
    for (i = -1; i <= 1; i += 2) { c.save(); c.rotate(i * 0.22); petal(c, s * .98, s * .27, pg('#FFFFFF', '#F9C3D5'), 'rgba(190,70,110,.35)'); c.restore(); }
    c.fillStyle = '#F5C938'; c.beginPath(); c.ellipse(0, -s * .12, s * .2, s * .1, 0, 0, 7); c.fill();
    c.fillStyle = '#E39A1B'; for (i = -3; i <= 3; i++) { c.beginPath(); c.arc(i * s * .06, -s * .14 - Math.abs(i) * 1.5, s * .025, 0, 7); c.fill(); }
    c.restore();
  }
  function bud(c, x, y, s, rot) {
    c.save(); c.translate(x, y); c.rotate(rot || 0);
    c.strokeStyle = '#3B8A4A'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, s * 1.4); c.stroke();
    var g = c.createLinearGradient(0, 0, 0, -s); g.addColorStop(0, '#FBD3E0'); g.addColorStop(1, '#EE8FB1');
    petal(c, s, s * .3, g, 'rgba(190,70,110,.45)');
    c.save(); c.rotate(-.35); petal(c, s * .9, s * .24, g, 'rgba(190,70,110,.4)'); c.restore();
    c.save(); c.rotate(.35); petal(c, s * .9, s * .24, g, 'rgba(190,70,110,.4)'); c.restore();
    c.restore();
  }
  function lilyScene(c, T) {
    pad(c, 110, 1170, 120, T, .2); pad(c, 330, 1150, 100, T, -.1); pad(c, 290, 1275, 130, T, .1); pad(c, 70, 1290, 100, T, -.3);
    pad(c, 980, 1090, 90, T, .2); pad(c, 1010, 1260, 120, T, 0); pad(c, 860, 1300, 80, T, .4);
    lotus(c, 150, 1130, 96); lotus(c, 245, 1262, 112);
    bud(c, 1000, 1085, 46, .15); bud(c, 1040, 1240, 40, -.1);
  }

  /* ---------- जिन-प्रतिमा (सरल रेखाचित्र) ---------- */
  function jin(c, T) {
    c.save(); c.translate(46, 398); c.scale(.88, .88);
    var cx = 190, i, a, g;
    /* आभामंडल */
    g = c.createRadialGradient(cx, 150, 20, cx, 150, 150);
    g.addColorStop(0, '#FFF6CC'); g.addColorStop(.55, T.halo); g.addColorStop(1, '#E3A63A');
    c.fillStyle = g; c.beginPath(); c.arc(cx, 150, 150, 0, 7); c.fill();
    c.strokeStyle = goldV(c, 0, 300); c.lineWidth = 8; c.beginPath(); c.arc(cx, 150, 146, 0, 7); c.stroke();
    c.strokeStyle = 'rgba(160,100,20,.55)'; c.lineWidth = 3; c.beginPath(); c.arc(cx, 150, 122, 0, 7); c.stroke();
    c.lineWidth = 2; c.beginPath(); c.arc(cx, 150, 98, 0, 7); c.stroke();
    c.lineWidth = 3;
    for (i = 0; i < 36; i++) { a = i * Math.PI / 18; c.beginPath(); c.moveTo(cx + Math.cos(a) * 104, 150 + Math.sin(a) * 104); c.lineTo(cx + Math.cos(a) * 120, 150 + Math.sin(a) * 120); c.stroke(); }
    c.fillStyle = 'rgba(160,100,20,.5)';
    for (i = 0; i < 18; i++) { a = i * Math.PI / 9 + .1; c.beginPath(); c.arc(cx + Math.cos(a) * 134, 150 + Math.sin(a) * 134, 4, 0, 7); c.fill(); }
    var skin = function (x0, y0, x1, y1) { var s = c.createLinearGradient(x0, y0, x1, y1); s.addColorStop(0, '#FFFDF6'); s.addColorStop(.6, '#F2E8D6'); s.addColorStop(1, '#D9C9AE'); return s; };
    /* धड़ */
    c.fillStyle = skin(60, 0, 320, 0);
    c.beginPath(); c.moveTo(cx - 70, 226); c.bezierCurveTo(cx - 108, 250, cx - 100, 340, cx - 66, 430); c.lineTo(cx + 66, 430);
    c.bezierCurveTo(cx + 100, 340, cx + 108, 250, cx + 70, 226); c.bezierCurveTo(cx + 40, 206, cx - 40, 206, cx - 70, 226); c.fill();
    /* गर्दन व सिर */
    c.fillRect(cx - 24, 190, 48, 44);
    c.fillStyle = skin(cx - 50, 100, cx + 50, 200);
    c.beginPath(); c.ellipse(cx, 150, 50, 62, 0, 0, 7); c.fill();
    c.beginPath(); c.ellipse(cx - 56, 160, 11, 30, .05, 0, 7); c.ellipse(cx + 56, 160, 11, 30, -.05, 0, 7); c.fill();
    c.fillStyle = '#CDB68F'; c.beginPath(); c.ellipse(cx, 96, 52, 30, 0, Math.PI, 0); c.fill();
    c.beginPath(); c.ellipse(cx, 74, 24, 20, 0, 0, 7); c.fill();
    c.fillStyle = '#A8905F';
    for (i = 0; i < 4; i++) for (a = 0; a < 9; a++) { c.beginPath(); c.arc(cx - 40 + a * 10 + (i % 2) * 5, 100 - i * 8 + Math.abs(a - 4) * 2.2, 3.2, 0, 7); c.fill(); }
    /* मुख: बंद, शांत आँखें */
    c.strokeStyle = '#6F5A3C'; c.lineWidth = 3.5; c.lineCap = 'round';
    c.beginPath(); c.arc(cx - 20, 150, 12, .15 * Math.PI, .85 * Math.PI); c.stroke();
    c.beginPath(); c.arc(cx + 20, 150, 12, .15 * Math.PI, .85 * Math.PI); c.stroke();
    c.beginPath(); c.moveTo(cx - 3, 160); c.quadraticCurveTo(cx, 176, cx + 3, 160); c.stroke();
    c.strokeStyle = '#B66A5A'; c.beginPath(); c.arc(cx, 184, 14, .2 * Math.PI, .8 * Math.PI); c.stroke();
    c.fillStyle = '#D9A24A'; c.beginPath(); c.arc(cx, 122, 4, 0, 7); c.fill();
    /* श्रीवत्स */
    c.fillStyle = goldV(c, 280, 310); c.beginPath(); c.moveTo(cx, 276); c.lineTo(cx + 14, 296); c.lineTo(cx, 316); c.lineTo(cx - 14, 296); c.closePath(); c.fill();
    /* भुजाएँ */
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = skin(0, 0, 0, 0); c.strokeStyle = '#EFE3CC'; c.lineWidth = 38;
    c.beginPath(); c.moveTo(cx - 92, 252); c.quadraticCurveTo(cx - 132, 350, cx - 70, 420); c.stroke();
    c.beginPath(); c.moveTo(cx + 92, 252); c.quadraticCurveTo(cx + 132, 350, cx + 70, 420); c.stroke();
    c.strokeStyle = 'rgba(160,130,90,.35)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(cx - 74, 262); c.quadraticCurveTo(cx - 112, 352, cx - 56, 410); c.stroke();
    c.beginPath(); c.moveTo(cx + 74, 262); c.quadraticCurveTo(cx + 112, 352, cx + 56, 410); c.stroke();
    /* पद्मासन */
    c.fillStyle = skin(0, 380, 380, 470);
    c.beginPath(); c.ellipse(cx, 438, 196, 58, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(150,120,80,.4)'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(cx - 150, 450); c.quadraticCurveTo(cx - 40, 400, cx + 50, 452); c.stroke();
    c.beginPath(); c.moveTo(cx + 150, 450); c.quadraticCurveTo(cx + 40, 400, cx - 50, 452); c.stroke();
    /* ध्यान-मुद्रा: गोद में हथेलियाँ */
    c.fillStyle = skin(cx - 80, 400, cx + 80, 440);
    c.beginPath(); c.ellipse(cx, 420, 78, 28, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(150,120,80,.45)'; c.lineWidth = 2.5;
    c.beginPath(); c.ellipse(cx, 420, 78, 28, 0, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(cx - 40, 412); c.lineTo(cx + 40, 412); c.moveTo(cx - 46, 424); c.lineTo(cx + 46, 424); c.stroke();
    /* कमल-आसन */
    for (i = -4; i <= 4; i++) {
      c.save(); c.translate(cx + i * 40, 508); c.rotate(i * .09);
      var pgd = c.createLinearGradient(0, 0, 0, -70); pgd.addColorStop(0, '#FFE7EF'); pgd.addColorStop(1, '#F2A9C2');
      petal(c, 70, 24, pgd, 'rgba(190,70,110,.4)'); c.restore();
    }
    c.fillStyle = goldH(c, 0, 380); rr(c, 0, 494, 380, 42, 20); c.fill();
    c.strokeStyle = 'rgba(120,70,10,.5)'; c.lineWidth = 2; rr(c, 0, 494, 380, 42, 20); c.stroke();
    c.restore();
  }

  /* ---------- जैन हस्त-चिह्न ---------- */
  function handEmblem(c, cx, cy, s) {
    c.save(); c.translate(cx, cy); c.scale(s, s);
    c.strokeStyle = goldV(c, -75, 75); c.lineWidth = 5; c.lineJoin = 'round'; c.lineCap = 'round';
    c.shadowColor = 'rgba(255,230,140,.8)'; c.shadowBlur = 14;
    c.fillStyle = 'rgba(255,248,220,.25)';
    function cap(x, y, w, h, rot) { c.save(); c.translate(x, y); c.rotate(rot || 0); rr(c, -w / 2, -h, w, h, w / 2); c.fill(); c.stroke(); c.restore(); }
    cap(-33, -8, 22, 62, -.06); cap(-11, -12, 22, 78, 0); cap(11, -12, 22, 78, 0); cap(33, -8, 22, 62, .06);
    cap(-52, 20, 22, 54, -.9);
    rr(c, -45, -10, 90, 90, 30); c.fill(); c.stroke();
    c.shadowBlur = 0;
    c.beginPath(); c.arc(0, 38, 24, 0, 7); c.stroke();
    c.lineWidth = 2.5;
    for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; c.beginPath(); c.moveTo(Math.cos(a) * 7, 38 + Math.sin(a) * 7); c.lineTo(Math.cos(a) * 24, 38 + Math.sin(a) * 24); c.stroke(); }
    c.beginPath(); c.arc(0, 38, 7, 0, 7); c.stroke();
    c.restore();
  }

  function ornament(c, cx, cy, half) {
    c.save(); c.strokeStyle = goldH(c, cx - half, cx + half); c.fillStyle = goldV(c, cy - 12, cy + 12); c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(cx - 26, cy); c.lineTo(cx - half + 30, cy); c.moveTo(cx + 26, cy); c.lineTo(cx + half - 30, cy); c.stroke();
    [-1, 1].forEach(function (d) {
      c.beginPath(); c.moveTo(cx + d * (half - 30), cy); c.bezierCurveTo(cx + d * (half - 8), cy - 18, cx + d * (half + 6), cy + 8, cx + d * (half - 14), cy + 8); c.stroke();
      c.beginPath(); c.arc(cx + d * (half - 16), cy + 8, 3.5, 0, 7); c.fill();
    });
    c.beginPath(); c.moveTo(cx, cy - 13); c.lineTo(cx + 13, cy); c.lineTo(cx, cy + 13); c.lineTo(cx - 13, cy); c.closePath(); c.fill();
    c.restore();
  }

  function goldText(c, text, x, y, size, fam, weight, maxW, outline) {
    size = fit(c, text, weight, fam, size, maxW, 24);
    c.font = weight + ' ' + size + 'px ' + fam; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    c.save();
    c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 12; c.shadowOffsetY = 5;
    c.lineJoin = 'round'; c.lineWidth = Math.max(4, size * .045); c.strokeStyle = outline || '#7A4A08'; c.strokeText(text, x, y);
    c.shadowColor = 'transparent';
    c.fillStyle = goldV(c, y - size * .85, y + size * .2); c.fillText(text, x, y);
    c.restore();
    return size;
  }

  /* ---------- मुख्य ---------- */
  function draw(cv, o) {
    o = o || {};
    var T = THEMES[o.theme] || THEMES[0], c = cv.getContext('2d');
    cv.width = W; cv.height = H;
    background(c, T); foliage(c, T); water(c, T); jin(c, T); lilyScene(c, T);

    /* सोने की दोहरी चौखट */
    c.lineWidth = 12; c.strokeStyle = goldH(c, 0, W); rr(c, 20, 20, W - 40, H - 40, 76); c.stroke();
    c.lineWidth = 3; c.strokeStyle = 'rgba(255,248,210,.85)'; rr(c, 36, 36, W - 72, H - 72, 62); c.stroke();

    handEmblem(c, 715, 148, .86);

    /* शीर्षक-पट्टिका */
    var px = 392, pw = 650, g = c.createLinearGradient(0, 215, 0, 395);
    g.addColorStop(0, T.plaque[1]); g.addColorStop(1, T.plaque[0]);
    c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 24; c.shadowOffsetY = 10;
    c.fillStyle = g; rr(c, px, 215, pw, 175, 88); c.fill(); c.restore();
    c.lineWidth = 7; c.strokeStyle = goldH(c, px, px + pw); rr(c, px, 215, pw, 175, 88); c.stroke();
    c.lineWidth = 2; c.strokeStyle = 'rgba(255,240,170,.7)'; rr(c, px + 10, 225, pw - 20, 155, 78); c.stroke();
    goldText(c, o.title || 'क्षमापना', px + pw / 2, 345, 138, SERIF, '400', pw - 90);
    ornament(c, px + pw / 2, 420, 150);

    /* काँच-सा पटल */
    var gx = 375, gy = 455, gw = 668, gh = 560;
    g = c.createLinearGradient(0, gy, 0, gy + gh); g.addColorStop(0, 'rgba(255,255,255,.62)'); g.addColorStop(1, 'rgba(255,255,255,.28)');
    c.save(); c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 30; c.shadowOffsetY = 10; c.fillStyle = g; rr(c, gx, gy, gw, gh, 76); c.fill(); c.restore();
    c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.85)'; rr(c, gx, gy, gw, gh, 76); c.stroke();
    c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.45)'; rr(c, gx + 12, gy + 12, gw - 24, gh - 24, 64); c.stroke();

    /* संदेश: जगह के अनुसार अक्षर छोटे-बड़े */
    var tx = gx + gw / 2, maxW = gw - 90, areaT = gy + 36, areaB = 800, fs = 50, lines, lh;
    for (; fs >= 26; fs -= 2) {
      c.font = '700 ' + fs + 'px ' + SANS; lines = wrap(c, o.body, maxW); lh = fs * 1.42;
      if (lines.length * lh <= areaB - areaT) break;
    }
    c.fillStyle = T.ink; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    var y = areaT + ((areaB - areaT) - lines.length * lh) / 2 + fs;
    lines.forEach(function (l) { c.fillText(l, tx, y); y += lh; });

    /* बैनर */
    var bx0 = 386, bx1 = 1032, by = 842, bh = 100;
    g = c.createLinearGradient(0, by, 0, by + bh); g.addColorStop(0, T.banner[1]); g.addColorStop(1, T.banner[0]);
    c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 18; c.shadowOffsetY = 8;
    c.beginPath(); c.moveTo(bx0, by + bh / 2); c.lineTo(bx0 + 56, by); c.lineTo(bx1 - 56, by); c.lineTo(bx1, by + bh / 2); c.lineTo(bx1 - 56, by + bh); c.lineTo(bx0 + 56, by + bh); c.closePath();
    c.fillStyle = g; c.fill(); c.restore();
    c.lineJoin = 'round'; c.lineWidth = 6; c.strokeStyle = goldH(c, bx0, bx1); c.stroke();
    c.lineWidth = 2; c.strokeStyle = 'rgba(255,240,170,.7)';
    c.beginPath(); c.moveTo(bx0 + 22, by + bh / 2); c.lineTo(bx0 + 62, by + 12); c.lineTo(bx1 - 62, by + 12); c.lineTo(bx1 - 22, by + bh / 2); c.lineTo(bx1 - 62, by + bh - 12); c.lineTo(bx0 + 62, by + bh - 12); c.closePath(); c.stroke();
    goldText(c, o.banner || 'सहृदय क्षमा प्रार्थी हूँ।', (bx0 + bx1) / 2, by + 68, 60, SANS, '700', bx1 - bx0 - 190, '#4A1010');

    /* कमल-अलंकरण */
    ornament(c, tx, 985, 170);
    lotus(c, tx, 1004, 26);

    /* मिच्छामि दुक्कडं पट्टिका */
    var fx = 408, fw = 620;
    g = c.createLinearGradient(0, 1050, 0, 1170); g.addColorStop(0, T.plaque[1]); g.addColorStop(1, T.plaque[0]);
    c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 20; c.shadowOffsetY = 8; c.fillStyle = g; rr(c, fx, 1052, fw, 118, 59); c.fill(); c.restore();
    c.lineWidth = 6; c.strokeStyle = goldH(c, fx, fx + fw); rr(c, fx, 1052, fw, 118, 59); c.stroke();
    c.lineWidth = 2; c.strokeStyle = 'rgba(255,240,170,.7)'; rr(c, fx + 9, 1061, fw - 18, 100, 50); c.stroke();
    goldText(c, o.foot || 'मिच्छामि दुक्कडं।', fx + fw / 2, 1133, 74, SERIF, '400', fw - 80);

    /* नाम और ऐप का नाम */
    c.textAlign = 'center'; c.fillStyle = '#FFF6D8'; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 10; c.shadowOffsetY = 3;
    var ny = 1250;
    if (o.name) { fit(c, '— ' + o.name + ' —', '700', SANS, 56, fw, 30); c.fillText('— ' + o.name + ' —', fx + fw / 2, ny); ny += 56; }
    else ny = 1262;
    c.font = '600 32px ' + SANS; c.fillStyle = 'rgba(255,246,216,.88)'; c.fillText('जैन पंचांग', fx + fw / 2, ny + (o.name ? 0 : 8));
    c.shadowColor = 'transparent';
  }

  root.PJ_drawWish = draw;
  root.PJ_WISH_THEMES = THEMES.map(function (t) { return t.name; });
  if (typeof module !== 'undefined' && module.exports) module.exports = { draw: draw, THEMES: THEMES };
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
