/* जन्म कुंडली, सामान्य फलादेश, PDF और जैन पंचांग का QR / लिंक
   "जैन जन्म-तिथि" पेज (p-bday) पर जुड़ता है। सारी गणना फ़ोन में ही होती है, कोई सर्वर नहीं। */
(function () {
  'use strict';
  var P = window.PJ, host = document.getElementById('p-bday');
  if (!P || !host || !P.sunriseAt) return;

  var APP_URL = 'https://csa-arihant.github.io/jain-panchang/';
  var QR = ["111111100000100101100100001111111", "100000101010010100110000001000001", "101110100101100010101100101011101", "101110101000010100101100101011101", "101110101011001010101100001011101", "100000100010000101101111101000001", "111111101010101010101010101111111", "000000001111100010000000100000000", "010111101100010001000000111011010", "110110001111000011010111000011100", "110011100111000110001011000011111", "010100011001100110111011001100110", "111011110010100001001000001100001", "111011001101000111101101010100100", "100100101000110111111110001000000", "010100010011110110010000010100101", "100001101001001000001010111111000", "101101010111100111010010101010111", "100111101101010011011011011101101", "001100000101111011110010101011111", "011110111111011010010000100101011", "100101011010000011110111100011000", "100001101110101100101101101011011", "100010000110111000011010011100100", "111001100111100010100000111111000", "000000001101001111100100100010110", "111111100011010101110111101010100", "100000101101100110010011100011101", "101110101000110101111011111110011", "101110101111111110011010010101001", "101110100110010101110111100110111", "100000101110110111111010010111111", "111111100010001001110001100110000"];
  var D2R = Math.PI / 180, IST = 330 * 60000, NSPAN = 360 / 27;
  function norm(x) { return ((x % 360) + 360) % 360; }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- ग्रह (JPL के अनुमानित कक्षीय तत्व, 1800–2050) ---------- */
  /* [a, e, I, L, ϖ, Ω] और प्रति शताब्दी परिवर्तन */
  var EL = {
    me: [[0.38709927, 0.20563593, 7.00497902, 252.25032350, 77.45779628, 48.33076593], [0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081]],
    ve: [[0.72333566, 0.00677672, 3.39467605, 181.97909950, 131.60246718, 76.67984255], [0.00000390, -0.00004107, -0.00078890, 58517.81538729, 0.00268329, -0.27769418]],
    ea: [[1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0], [0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0]],
    ma: [[1.52371034, 0.09339410, 1.84969142, -4.55343205, -23.94362959, 49.55953891], [0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343]],
    ju: [[5.20288700, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909], [-0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106]],
    sa: [[9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448], [-0.00125060, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794]]
  };
  function helio(k, T) {
    var v = EL[k][0].map(function (x, i) { return x + EL[k][1][i] * T; });
    var a = v[0], e = v[1], I = v[2] * D2R, w = (v[4] - v[5]) * D2R, O = v[5] * D2R, M = norm(v[3] - v[4]) * D2R, E = M, i;
    for (i = 0; i < 12; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    var x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E);
    var cw = Math.cos(w), sw = Math.sin(w), cO = Math.cos(O), sO = Math.sin(O), cI = Math.cos(I);
    return [(cw * cO - sw * sO * cI) * x + (-sw * cO - cw * sO * cI) * y, (cw * sO + sw * cO * cI) * x + (-sw * sO + cw * cO * cI) * y];
  }
  function geoLon(k, jd) { /* सायन (tropical of date) */
    var T = (jd - 2451545) / 36525, p = helio(k, T), e = helio('ea', T);
    return norm(Math.atan2(p[1] - e[1], p[0] - e[0]) / D2R + 1.396971 * T);
  }
  function lagnaLon(jd, lat, lon) { /* सायन लग्न */
    var T = (jd - 2451545) / 36525;
    var lst = norm(280.46061837 + 360.98564736629 * (jd - 2451545) + 0.000387933 * T * T + lon) * D2R;
    var eps = (23.439291 - 0.0130042 * T) * D2R;
    return norm(Math.atan2(Math.cos(lst), -(Math.sin(lst) * Math.cos(eps) + Math.tan(lat * D2R) * Math.sin(eps))) / D2R);
  }

  var GR = [['su', 'सूर्य', 'सू'], ['mo', 'चंद्र', 'चं'], ['ma', 'मंगल', 'मं'], ['me', 'बुध', 'बु'], ['ju', 'गुरु', 'गु'], ['ve', 'शुक्र', 'शु'], ['sa', 'शनि', 'श'], ['ra', 'राहु', 'रा'], ['ke', 'केतु', 'के']];
  var LORD = ['मंगल', 'शुक्र', 'बुध', 'चंद्र', 'सूर्य', 'बुध', 'शुक्र', 'मंगल', 'गुरु', 'शनि', 'शनि', 'गुरु'];
  var DASHA = [['केतु', 7], ['शुक्र', 20], ['सूर्य', 6], ['चंद्र', 10], ['मंगल', 7], ['राहु', 18], ['गुरु', 16], ['शनि', 19], ['बुध', 17]];
  /* नामाक्षर: हर नक्षत्र के 4 चरण */
  var AKSHAR = ('चू चे चो ला|ली लू ले लो|अ ई उ ए|ओ वा वी वू|वे वो का की|कू घ ङ छ|के को हा ही|हू हे हो डा|डी डू डे डो|मा मी मू मे|मो टा टी टू|टे टो पा पी|पू ष ण ठ|पे पो रा री|रू रे रो ता|ती तू ते तो|ना नी नू ने|नो या यी यू|ये यो भा भी|भू धा फा ढा|भे भो जा जी|खी खू खे खो|गा गी गू गे|गो सा सी सू|से सो दा दी|दू थ झ ञ|दे दो चा ची').split('|').map(function (s) { return s.split(' '); });

  /* ---------- सामान्य फलादेश (पारंपरिक, सामान्य संकेत) ---------- */
  var F_LAGNA = [
    'उत्साही, साहसी और पहल करने वाले। धैर्य रखने से काम और अच्छे बनते हैं।',
    'स्थिर, धैर्यवान और व्यावहारिक। सुंदरता और सुविधा पसंद; बदलाव धीरे अपनाते हैं।',
    'बुद्धिमान, वाणी-कुशल और जिज्ञासु। एक काम पर टिके रहना लाभ देता है।',
    'भावुक, संवेदनशील और परिवार-प्रेमी। मन को शांत रखने का अभ्यास सहायक है।',
    'आत्मविश्वासी, उदार और नेतृत्व करने वाले। विनम्रता से सम्मान बढ़ता है।',
    'सूक्ष्म दृष्टि वाले, मेहनती और व्यवस्थित। अधिक चिंता से बचना अच्छा है।',
    'संतुलित, मिलनसार और न्यायप्रिय। निर्णय समय पर लेने का अभ्यास करें।',
    'गहरी सोच वाले, दृढ़ और लगनशील। क्षमा-भाव मन को हल्का रखता है।',
    'आशावादी, धर्मप्रिय और ज्ञान के इच्छुक। वचन उतना दें जितना निभा सकें।',
    'अनुशासित, कर्मठ और लक्ष्य पर टिके रहने वाले। परिश्रम का फल समय के साथ मिलता है।',
    'विचारशील, सेवाभावी और नए विचारों वाले। अपनों के लिए भी समय निकालें।',
    'दयालु, कल्पनाशील और आध्यात्मिक झुकाव वाले। व्यावहारिक योजना बनाना सहायक है।'];
  var F_MOON = [
    'मन तेज़ और ऊर्जावान; तुरंत निर्णय की आदत।', 'मन शांत और स्थिर; संगीत, कला और अच्छे भोजन में रुचि।', 'मन चंचल और चतुर; पढ़ने और बातचीत में आनंद।',
    'मन कोमल; घर और माता से विशेष लगाव।', 'मन स्वाभिमानी और बड़ा; सराहना से उत्साह बढ़ता है।', 'मन विश्लेषण करने वाला; सफ़ाई और क्रम पसंद।',
    'मन सौहार्द चाहता है; साथ और सहयोग से खिलता है।', 'भावनाएँ गहरी; भरोसा सोचकर करते हैं।', 'मन उत्साही और सच्चाई-प्रिय; यात्रा और ज्ञान में रुचि।',
    'मन गंभीर और ज़िम्मेदार; भावनाएँ कम जताते हैं।', 'मन स्वतंत्र और मानवतावादी; मित्रों का दायरा बड़ा।', 'मन करुणामय और भावुक; भक्ति और सेवा में शांति।'];
  var F_NAK = [
    'फुर्तीले और सहायता करने वाले', 'दृढ़ और ज़िम्मेदार', 'तेजस्वी और स्पष्टवादी', 'आकर्षक और कला-प्रेमी', 'खोजी और कोमल स्वभाव', 'तीव्र बुद्धि और परिश्रमी', 'आशावादी और फिर से उठ खड़े होने वाले', 'पोषण करने वाले और धर्मनिष्ठ', 'सूझ-बूझ वाले और सतर्क',
    'परंपरा का सम्मान करने वाले', 'आनंदप्रिय और मिलनसार', 'सहयोगी और भरोसेमंद', 'हुनरमंद और विनोदी', 'रचनात्मक और सुरुचि वाले', 'स्वतंत्र और व्यवहार-कुशल', 'लक्ष्य के प्रति लगनशील', 'मित्रता निभाने वाले', 'अनुभवी सोच और संरक्षक भाव',
    'गहराई तक जाने वाले', 'उत्साही और आत्मबल वाले', 'धैर्यवान और सिद्धांतप्रिय', 'अच्छे श्रोता और सीखने वाले', 'ऊर्जावान और लय-प्रिय', 'विचारक और स्वतंत्र दृष्टि वाले', 'आदर्शवादी और गंभीर', 'शांत, संयमी और ज्ञानी', 'दयालु और सबका ध्यान रखने वाले'];
  var F_DASHA = {
    'सूर्य': 'आत्मबल, ज़िम्मेदारी और पहचान पर ध्यान का समय।', 'चंद्र': 'परिवार, मन और भावनाओं से जुड़े विषय आगे रहते हैं।', 'मंगल': 'ऊर्जा और साहस का समय; क्रोध पर संयम रखें।',
    'बुध': 'पढ़ाई, व्यापार, लेखन और संवाद के लिए अनुकूल माना जाता है।', 'गुरु': 'ज्ञान, धर्म, परिवार और उन्नति के लिए शुभ माना जाता है।', 'शुक्र': 'कला, संबंध और सुख-सुविधा के विषय प्रमुख रहते हैं।',
    'शनि': 'परिश्रम, अनुशासन और धैर्य का समय; मेहनत टिकाऊ फल देती है।', 'राहु': 'नए अनुभव और बदलाव; निर्णय सोच-समझकर लें।', 'केतु': 'आत्मचिंतन, वैराग्य और साधना की ओर झुकाव का समय।'
  };
  var DISCLAIMER = 'यह पारंपरिक ज्योतिष पर आधारित सामान्य संकेत है, कोई निश्चित भविष्यवाणी नहीं। जैन दर्शन के अनुसार अपने कर्म और पुरुषार्थ ही जीवन की दिशा बनाते हैं। विवाह, स्वास्थ्य या धन जैसे निर्णय केवल इसके आधार पर न लें।';

  /* ---------- कुंडली की गणना ---------- */
  function compute(inp) {
    var ms = Date.UTC(inp.y, inp.m - 1, inp.d, inp.h, inp.mi) - IST, jd = P.jdFromMs(ms), ay = P.ayanamsa(jd), T = (jd - 2451545) / 36525;
    var lon = {
      su: P.sunLon(jd), mo: P.moonLon(jd), ma: geoLon('ma', jd), me: geoLon('me', jd), ju: geoLon('ju', jd), ve: geoLon('ve', jd), sa: geoLon('sa', jd),
      ra: norm(125.04452 - 1934.136261 * T)
    };
    lon.ke = norm(lon.ra + 180);
    Object.keys(lon).forEach(function (k) { lon[k] = norm(lon[k] - ay); });
    var lagna = norm(lagnaLon(jd, inp.lat, inp.lon) - ay);
    var el_ = norm(P.moonLon(jd) - P.sunLon(jd)), tn = Math.floor(el_ / 12) % 30;
    var nk = Math.floor(lon.mo / NSPAN) % 27, charan = Math.floor((lon.mo % NSPAN) / (NSPAN / 4)) + 1;
    /* जैन दिन सूर्योदय से: सूर्योदय से पहले का जन्म पिछले दिन में */
    var day = { y: inp.y, m: inp.m, d: inp.d }, sr = P.sunriseAt(day.y, day.m, day.d, inp.lat, inp.lon).rise, before = ms < sr;
    if (before) { day = P.ymd(inp.y, inp.m, inp.d - 1); sr = P.sunriseAt(day.y, day.m, day.d, inp.lat, inp.lon).rise; }
    var sj = P.jdFromMs(sr), li = P.lunInfo(sj, P.lunations(sj - 35, sj + 35));
    var udayTn = Math.floor(norm(P.moonLon(sj) - P.sunLon(sj)) / 12) % 30;
    /* विंशोत्तरी महादशा */
    var di = nk % 9, YR = 365.25 * 86400000, start = ms - ((lon.mo % NSPAN) / NSPAN) * DASHA[di][1] * YR, dashas = [], i;
    for (i = 0; i < 9; i++) { var dd = DASHA[(di + i) % 9], end = start + dd[1] * YR; dashas.push({ name: dd[0], s: Math.max(start, ms), e: end }); start = end; }
    return {
      inp: inp, lon: lon, lagna: lagna, nk: nk, charan: charan, dashas: dashas, before: before, day: day,
      tithi: (tn < 15 ? 'शुक्ल ' : 'कृष्ण ') + P.tithiName(tn),
      jain: P.describeTithi(udayTn, li.mon, li.adhik).purn,
      yoga: P.YOGA[Math.floor(norm(lon.su + lon.mo) / NSPAN) % 27],
      karana: P.karanaName(Math.floor(el_ / 6) % 60),
      vara: P.VARA[new Date(Date.UTC(day.y, day.m - 1, day.d)).getUTCDay()]
    };
  }
  /* किसी भी क्षण पर ग्रहों की निरयन स्थिति (गोचर के लिए) */
  function positions(ms) {
    var jd = P.jdFromMs(ms), ay = P.ayanamsa(jd), T = (jd - 2451545) / 36525;
    var lon = { su: P.sunLon(jd), mo: P.moonLon(jd), ma: geoLon('ma', jd), me: geoLon('me', jd), ju: geoLon('ju', jd), ve: geoLon('ve', jd), sa: geoLon('sa', jd), ra: norm(125.04452 - 1934.136261 * T) };
    lon.ke = norm(lon.ra + 180);
    Object.keys(lon).forEach(function (k) { lon[k] = norm(lon[k] - ay); });
    return lon;
  }
  function rashi(l) { return Math.floor(l / 30) % 12; }
  function navamsa(l) { return Math.floor(l / (30 / 9)) % 12; }
  function degTxt(l) { var x = l % 30, d = Math.floor(x); return d + '° ' + pad(Math.floor((x - d) * 60)) + '′'; }
  function dmy(ms) { var t = new Date(ms + IST); return pad(t.getUTCDate()) + '-' + pad(t.getUTCMonth() + 1) + '-' + t.getUTCFullYear(); }

  function details(K) {
    var i = K.inp, mr = rashi(K.lon.mo), lr = rashi(K.lagna);
    return [
      ['नाम', i.name], ['जन्म दिनांक', pad(i.d) + '-' + pad(i.m) + '-' + i.y], ['जन्म समय', pad(i.h) + ':' + pad(i.mi) + ' (IST)'], ['जन्म स्थान', i.place],
      ['जैन जन्म-तिथि', K.jain + (K.before ? ' (सूर्योदय से पहले: पिछला दिन)' : '')], ['वार (सूर्योदय से)', K.vara], ['जन्म समय की तिथि', K.tithi],
      ['नक्षत्र / चरण', P.NAK[K.nk] + ' / ' + K.charan], ['नामाक्षर', AKSHAR[K.nk][K.charan - 1]], ['चंद्र राशि', P.RASHI[mr] + ' (स्वामी ' + LORD[mr] + ')'],
      ['लग्न', P.RASHI[lr] + ' ' + degTxt(K.lagna)], ['सूर्य राशि (निरयन)', P.RASHI[rashi(K.lon.su)]], ['योग / करण', K.yoga + ' / ' + K.karana]
    ];
  }
  function predictions(K) {
    var now = Date.now(), cur = K.dashas.filter(function (d) { return now >= d.s && now < d.e; })[0];
    var out = [
      ['स्वभाव (लग्न: ' + P.RASHI[rashi(K.lagna)] + ')', F_LAGNA[rashi(K.lagna)]],
      ['मन (चंद्र राशि: ' + P.RASHI[rashi(K.lon.mo)] + ')', F_MOON[rashi(K.lon.mo)]],
      ['नक्षत्र (' + P.NAK[K.nk] + ')', 'सामान्यतः ' + F_NAK[K.nk] + ' माने जाते हैं।']
    ];
    if (cur) out.push(['वर्तमान महादशा: ' + cur.name + ' (' + dmy(cur.e) + ' तक)', F_DASHA[cur.name]]);
    out.push(['साधना सुझाव', 'प्रतिदिन नवकार जाप, सामायिक और स्वाध्याय; बड़ों का आदर और सब जीवों के प्रति मैत्री भाव।']);
    return out;
  }

  /* ---------- चित्र: A4 पन्ने (स्क्रीन और PDF दोनों में यही) ---------- */
  var W = 1240, H = 1754, M = 80, F = '"Mukta","Noto Sans Devanagari",sans-serif';
  var INK = '#2A1B55', ACC = '#5B34B8', MUT = '#6B6390';
  /* उत्तर भारतीय कुंडली के 12 भावों के केंद्र (0–1) */
  var POS = [[.5, .25], [.25, .09], [.09, .25], [.25, .5], [.09, .75], [.25, .91], [.5, .75], [.75, .91], [.91, .75], [.75, .5], [.91, .25], [.75, .09]];
  function chart(c, x, y, s, asc, signs, title) {
    c.fillStyle = ACC; c.font = '700 30px ' + F; c.textAlign = 'center'; c.fillText(title, x + s / 2, y - 14);
    c.strokeStyle = ACC; c.lineWidth = 2.5; c.fillStyle = '#FBF9FF'; c.fillRect(x, y, s, s); c.strokeRect(x, y, s, s);
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + s, y + s); c.moveTo(x + s, y); c.lineTo(x, y + s);
    c.moveTo(x + s / 2, y); c.lineTo(x + s, y + s / 2); c.lineTo(x + s / 2, y + s); c.lineTo(x, y + s / 2); c.closePath(); c.stroke();
    var fs = Math.round(s / 19);
    POS.forEach(function (p, h) {
      var sign = (asc + h) % 12, list = GR.filter(function (g) { return signs[g[0]] === sign; }).map(function (g) { return g[2]; });
      var cx = x + p[0] * s, cy = y + p[1] * s, rows = [], per = (h === 0 || h === 3 || h === 6 || h === 9) ? 3 : 2, i;
      for (i = 0; i < list.length; i += per) rows.push(list.slice(i, i + per).join(' '));
      var lh = fs * 1.15, top = cy - (rows.length * lh) / 2 + fs * .2;
      c.fillStyle = MUT; c.font = '600 ' + Math.round(fs * .85) + 'px ' + F; c.fillText(sign + 1, cx, top);
      c.fillStyle = INK; c.font = '700 ' + fs + 'px ' + F;
      rows.forEach(function (r, n) { c.fillText(r, cx, top + (n + 1) * lh); });
    });
  }
  function wrap(c, text, maxW) {
    var out = [], cur = '';
    String(text).split(' ').forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (cur && c.measureText(t).width > maxW) { out.push(cur); cur = w; } else cur = t; });
    out.push(cur); return out;
  }
  function drawQR(c, x, y, size) {
    var n = QR.length, q = n + 8, u = Math.floor(size / q), off = Math.floor((size - u * n) / 2);
    c.fillStyle = '#fff'; c.fillRect(x, y, size, size); c.fillStyle = '#000';
    QR.forEach(function (row, r) { for (var i = 0; i < n; i++) if (row[i] === '1') c.fillRect(x + off + i * u, y + off + r * u, u, u); });
  }
  function page(num) {
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var c = cv.getContext('2d');
    c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
    c.strokeStyle = ACC; c.lineWidth = 4; c.strokeRect(30, 30, W - 60, H - 60);
    c.textAlign = 'center'; c.fillStyle = ACC; c.font = '700 54px ' + F; c.fillText('॥ जन्म कुंडली ॥', W / 2, 112);
    c.fillStyle = MUT; c.font = '400 26px ' + F; c.fillText('जैन पंचांग · पृष्ठ ' + num, W / 2, 152);
    return { cv: cv, c: c };
  }
  function heading(c, t, y) {
    c.textAlign = 'left'; c.fillStyle = ACC; c.font = '700 34px ' + F; c.fillText(t, M, y);
    c.fillRect(M, y + 12, W - 2 * M, 2); return y + 56;
  }
  function table(c, y, cols, rows, lh) {
    rows.forEach(function (r, n) {
      if (n % 2 === 0) { c.fillStyle = '#F4F0FD'; c.fillRect(M, y - lh + 12, W - 2 * M, lh); }
      var x = M + 14;
      r.forEach(function (v, i) { c.textAlign = 'left'; c.fillStyle = INK; c.font = (i === 0 ? '700 ' : '400 ') + '27px ' + F; c.fillText(v, x, y, cols[i] - 20); x += cols[i]; });
      y += lh;
    });
    return y;
  }
  function render(K) {
    var a = page(1), c = a.c, y = heading(c, 'जन्म विवरण', 215);
    y = table(c, y, [340, 740], details(K), 43);
    var sg = {}, nv = {};
    GR.forEach(function (g) { sg[g[0]] = rashi(K.lon[g[0]]); nv[g[0]] = navamsa(K.lon[g[0]]); });
    var s = 500, top = y + 55;
    chart(c, M + 20, top, s, rashi(K.lagna), sg, 'लग्न कुंडली');
    chart(c, W - M - 20 - s, top, s, rashi(K.lon.mo), sg, 'चंद्र कुंडली');
    c.textAlign = 'center'; c.fillStyle = MUT; c.font = '400 23px ' + F;
    c.fillText('अंक = राशि क्रमांक (1 मेष … 12 मीन) · सू सूर्य, चं चंद्र, मं मंगल, बु बुध, गु गुरु, शु शुक्र, श शनि, रा राहु, के केतु', W / 2, top + s + 45);

    var b = page(2), d = b.c;
    y = heading(d, 'ग्रह स्थिति (निरयन, लाहिरी)', 215);
    y = table(d, y, [220, 250, 220, 390], GR.map(function (g) {
      var l = K.lon[g[0]], n = Math.floor(l / NSPAN) % 27;
      return [g[1], P.RASHI[rashi(l)], degTxt(l), P.NAK[n] + ' · चरण ' + (Math.floor((l % NSPAN) / (NSPAN / 4)) + 1)];
    }), 43);
    chart(d, M + 20, y + 55, 480, navamsa(K.lagna), nv, 'नवांश कुंडली');
    var tx = M + 560, ty = y + 45, now = Date.now();
    d.textAlign = 'left'; d.fillStyle = ACC; d.font = '700 30px ' + F; d.fillText('विंशोत्तरी महादशा', tx, ty);
    K.dashas.forEach(function (x) {
      ty += 50; var on = now >= x.s && now < x.e;
      d.fillStyle = on ? ACC : INK; d.font = (on ? '700 ' : '400 ') + '26px ' + F;
      d.fillText((on ? '▶ ' : '') + x.name + ':  ' + dmy(x.s) + ' से ' + dmy(x.e), tx, ty, W - M - tx);
    });

    var e = page(3), f = e.c;
    y = heading(f, 'सामान्य फलादेश', 215);
    predictions(K).forEach(function (p) {
      f.fillStyle = INK; f.font = '700 29px ' + F; f.fillText(p[0], M, y); y += 42;
      f.font = '400 28px ' + F; wrap(f, p[1], W - 2 * M).forEach(function (ln) { f.fillText(ln, M, y); y += 42; });
      y += 22;
    });
    f.fillStyle = MUT; f.font = '400 24px ' + F; wrap(f, 'ध्यान दें: ' + DISCLAIMER, W - 2 * M).forEach(function (ln) { y += 36; f.fillText(ln, M, y); });
    return [a.cv, b.cv, e.cv];
  }

  /* ---------- हर PDF / चित्र पर QR और लिंक (प्रसार के लिए) ---------- */
  function footer(c, w, top, fh) {
    var q = fh - 20, x = Math.round(w * 0.04), tx = x + q + 28;
    c.save(); c.shadowColor = 'transparent';
    c.fillStyle = '#F4F0FD'; c.fillRect(0, top, w, fh);
    drawQR(c, x, top + 10, q);
    c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    c.fillStyle = INK; c.font = '700 ' + Math.round(fh * .17) + 'px ' + F; c.fillText('QR स्कैन करें · जैन पंचांग खोलें', tx, top + fh * .43, w - tx - 20);
    c.fillStyle = ACC; c.font = '700 ' + Math.round(fh * .14) + 'px ' + F; c.fillText(APP_URL, tx, top + fh * .7, w - tx - 20);
    c.restore();
  }
  /* QR पट्टी पन्ने के बीच में: बीच के पास सबसे खाली पंक्ति पर चित्र काटकर पट्टी डालें, ताकि काटकर हटाई न जा सके */
  function splitRow(src) {
    var w = src.width, h = src.height, x0 = Math.round(w * .05), cw = w - 2 * x0, from = Math.round(h * .38), to = Math.round(h * .62);
    var px = src.getContext('2d').getImageData(x0, from, cw, to - from).data, best = Math.round(h / 2), score = Infinity, y, x, i, n, v;
    for (y = from; y < to; y++) {
      n = 0; i = (y - from) * cw * 4;
      for (x = 1; x < cw; x++) { v = i + x * 4; if (Math.abs(px[v] - px[v - 4]) + Math.abs(px[v + 1] - px[v - 3]) + Math.abs(px[v + 2] - px[v - 2]) > 24) n++; }
      v = n * 10000 + Math.abs(y - h / 2);
      if (v < score) { score = v; best = y; }
    }
    return best;
  }
  function insertBand(src, cv, k, fh) {
    var w = src.width, h = src.height, cut = splitRow(src), top = Math.round(cut * k), c = cv.getContext('2d'), x = (cv.width - w * k) / 2;
    c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height);
    c.drawImage(src, 0, 0, w, cut, x, 0, w * k, top);
    c.drawImage(src, 0, cut, w, h - cut, x, top + fh, w * k, (h - cut) * k);
    footer(c, cv.width, top, fh); return top;
  }
  function stamp(src) {
    var fh = Math.round(src.width * 0.2), cv = document.createElement('canvas'); cv.width = src.width; cv.height = src.height + fh;
    insertBand(src, cv, 1, fh); return cv;
  }
  window.PJ_stamp = stamp;
  /* A4 पन्ना: आकार वही रहे, इसलिए सामग्री थोड़ी छोटी */
  function stampPage(src) {
    var fh = 200, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var top = insertBand(src, cv, (H - fh) / H, fh);
    cv.pjLink = [top, top + fh]; return cv;
  }

  /* ---------- PDF (हर पन्ना JPEG चित्र; आख़िरी पन्ने का लिंक क्लिक होता है) ---------- */
  function makePDF(canvases) {
    var enc = new TextEncoder(), parts = [], len = 0, off = [], n = canvases.length;
    function put(x) { var b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; }
    function obj(id, body, stream) {
      off[id] = len; put(id + ' 0 obj\n' + body);
      if (stream) { put('\nstream\n'); put(stream); put('\nendstream'); }
      put('\nendobj\n');
    }
    var PW = 595.28, PH = 841.89, kids = [], i, linkId = 3 + n * 3, k = PW / W, links = [];
    put('%PDF-1.4\n');
    for (i = 0; i < n; i++) kids.push((3 + i * 3) + ' 0 R');
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    obj(2, '<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + n + ' >>');
    canvases.forEach(function (cv, p) {
      var id = 3 + p * 3, bin = atob(cv.toDataURL('image/jpeg', 0.92).split(',')[1]), img = new Uint8Array(bin.length), j;
      for (j = 0; j < bin.length; j++) img[j] = bin.charCodeAt(j);
      var content = 'q ' + PW + ' 0 0 ' + PH + ' 0 0 cm /Im0 Do Q';
      obj(id, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + PW + ' ' + PH + '] /Resources << /XObject << /Im0 ' + (id + 2) + ' 0 R >> >> /Contents ' + (id + 1) + ' 0 R' + (cv.pjLink ? ' /Annots [' + (linkId + links.length) + ' 0 R]' : '') + ' >>');
      if (cv.pjLink) links.push(cv.pjLink);
      obj(id + 1, '<< /Length ' + content.length + ' >>', content);
      obj(id + 2, '<< /Type /XObject /Subtype /Image /Width ' + cv.width + ' /Height ' + cv.height + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + img.length + ' >>', img);
    });
    /* हर पन्ने पर QR / URL वाला हिस्सा क्लिक होता है */
    links.forEach(function (r, n) {
      obj(linkId + n, '<< /Type /Annot /Subtype /Link /Rect [0 ' + (PH - r[1] * k).toFixed(2) + ' ' + PW + ' ' + (PH - r[0] * k).toFixed(2) + '] /Border [0 0 0] /A << /S /URI /URI (' + APP_URL + ') >> >>');
    });
    var x = len, total = linkId + links.length;
    put('xref\n0 ' + total + '\n0000000000 65535 f \n');
    for (i = 1; i < total; i++) put(('000000000' + off[i]).slice(-10) + ' 00000 n \n');
    put('trailer\n<< /Size ' + total + ' /Root 1 0 R >>\nstartxref\n' + x + '\n%%EOF');
    return new Blob(parts, { type: 'application/pdf' });
  }
  function download(blob, name) {
    var a = el('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  function fontsReady() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all([document.fonts.load('400 28px "Mukta"', 'कुंडली'), document.fonts.load('700 28px "Mukta"', 'कुंडली')]).catch(function () {});
  }

  /* ---------- साझा आउटपुट: PDF और चित्र ---------- */
  function stitch(pages) {
    if (pages.length === 1) return pages[0];
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H * pages.length;
    var c = cv.getContext('2d'); pages.forEach(function (p, i) { c.drawImage(p, 0, i * H); }); return cv;
  }
  function shareFile(file) {
    if (navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file], text: 'जैन पंचांग ' + APP_URL }).catch(function () {});
    else download(file, file.name);
  }
  function exportBar(parent, rawPages, base) {
    var pages = rawPages.map(stampPage);
    var r = el('div', 'row kd-exp'); parent.appendChild(r);
    function btn(label, cls, fn) { var b = el('button', cls, label); b.type = 'button'; b.addEventListener('click', fn); r.appendChild(b); }
    function png(done) { stitch(pages).toBlob(function (bl) { if (bl) done(bl); else window.alert('चित्र नहीं बन पाया। PDF डाउनलोड करें।'); }, 'image/png'); }
    btn('📄 PDF डाउनलोड', 'b pri', function () { download(makePDF(pages), base + '.pdf'); });
    btn('🖼️ चित्र डाउनलोड', 'b pri', function () { png(function (bl) { download(bl, base + '.png'); }); });
    btn('PDF शेयर', 'b', function () { shareFile(new File([makePDF(pages)], base + '.pdf', { type: 'application/pdf' })); });
    btn('चित्र शेयर', 'b', function () { png(function (bl) { shareFile(new File([bl], base + '.png', { type: 'image/png' })); }); });
  }
  /* सामान्य रिपोर्ट के A4 पन्ने। blocks: {h:शीर्षक} | {p:अनुच्छेद, b:मोटा} | {cols:[चौड़ाई,...], rows:[[...]]} (कुल चौड़ाई 1080) */
  function docPages(title, blocks) {
    var pages = [], c, y, BOTTOM = H - 90;
    function next() {
      var cv = document.createElement('canvas'); cv.width = W; cv.height = H; c = cv.getContext('2d'); pages.push(cv);
      c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.strokeStyle = ACC; c.lineWidth = 4; c.strokeRect(30, 30, W - 60, H - 60);
      c.textAlign = 'center'; c.fillStyle = ACC; c.font = '700 50px ' + F; c.fillText('॥ ' + title + ' ॥', W / 2, 112, W - 2 * M);
      c.fillStyle = MUT; c.font = '400 26px ' + F; c.fillText('जैन पंचांग · पृष्ठ ' + pages.length, W / 2, 152);
      c.textAlign = 'left'; y = 215;
    }
    function room(h) { if (y + h > BOTTOM) next(); c.textAlign = 'left'; }
    function lines(text, width) {
      var out = [];
      String(text).split('\n').forEach(function (part) { out = out.concat(wrap(c, part, width)); });
      return out;
    }
    next();
    blocks.forEach(function (bl) {
      if (bl.h) { room(150); y = heading(c, bl.h, y + 10); return; }
      if (bl.rows) {
        bl.rows.forEach(function (row, n) {
          var font = (n === 0 ? '700 ' : '400 ') + '25px ' + F; c.font = font;
          var cells = row.map(function (v, i) { return lines(v, bl.cols[i] - 18); });
          var h = Math.max.apply(null, cells.map(function (x) { return x.length; })) * 34 + 14;
          room(h); c.font = font;
          if (n % 2 === 0) { c.fillStyle = '#F4F0FD'; c.fillRect(M, y - 30, W - 2 * M, h); }
          var x = M + 10; c.fillStyle = INK;
          cells.forEach(function (cl, i) { cl.forEach(function (ln, j) { c.fillText(ln, x, y + j * 34, bl.cols[i] - 14); }); x += bl.cols[i]; });
          y += h;
        });
        y += 16; return;
      }
      var font = (bl.b ? '700 ' : '400 ') + '27px ' + F; c.font = font;
      lines(bl.p, W - 2 * M).forEach(function (ln) { room(40); c.font = font; c.fillStyle = INK; c.fillText(ln, M, y); y += 40; });
      y += 8;
    });
    return pages;
  }

  /* ---------- स्क्रीन ---------- */
  var st = el('style');
  st.textContent = '.kd label{display:block;font-size:.85rem;color:var(--muted);margin:2px 0}.kd input[type=time],.kd input[type=number]{width:100%;font:inherit;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:0 0 8px;box-sizing:border-box}' +
    '.kd canvas{display:block;width:100%;height:auto;border-radius:12px;margin-top:10px;border:1px solid var(--line)}.kd .err{color:#B3261E;font-weight:700;margin:6px 0}' +
    '.kd-map{height:300px;border-radius:12px;overflow:hidden;margin:6px 0;position:relative;z-index:0;background:#e8e4f4}.kd-res{display:block;width:100%;text-align:left;font:inherit;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:8px 10px;margin:0 0 6px}.kd-chosen{font-weight:700;color:var(--ink);margin:4px 0 10px}.kd-share{text-align:center}.kd-share img{width:min(220px,70%);height:auto;border-radius:12px;background:#fff}.kd-share a{display:block;margin:8px 0;word-break:break-all;color:var(--accent);font-weight:700}';
  document.head.appendChild(st);

  var card = el('section', 'card fx kd'); host.appendChild(card);
  card.appendChild(el('h2', '', '🪐 जन्म कुंडली · गोचर · मिलान'));
  card.appendChild(el('div', 'muted', 'जन्म विवरण एक ही बार भरें, फिर नीचे से कुंडली, गोचर या मिलान चुनें।'));
  function field(label, node, parent) { var l = el('label', '', label); (parent || card).appendChild(l); (parent || card).appendChild(node); node.setAttribute('aria-label', label); return node; }
  function input(type) { var i = el('input'); i.type = type; return i; }
  var who = field('सहेजे हुए लोगों से चुनें', el('select'));
  var nm = field('नाम', input('text')); nm.maxLength = 40;
  var sex = field('लिंग (मिलान में वर / वधू)', el('select'));
  [['M', 'पुरुष'], ['F', 'महिला']].forEach(function (x) { var o = el('option', '', x[1]); o.value = x[0]; sex.appendChild(o); });
  var dt = field('जन्म दिनांक', input('date')); dt.min = '1900-01-01'; dt.max = '2050-12-31';
  var tm = field('जन्म समय (भारतीय समय)', input('time'));
  var city = field('जन्म स्थान', el('select'));
  P.CITIES.forEach(function (x, i) { var o = el('option', '', x[0]); o.value = i; city.appendChild(o); });
  var oth = el('option', '', '📍 अन्य स्थान: नक्शे से चुनें'); oth.value = 'x'; city.insertBefore(oth, city.firstChild); city.value = '0';

  /* ---------- नक्शे से जन्म स्थान (OpenStreetMap; इंटरनेट चाहिए) ---------- */
  var LF = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet';
  var picked = null, map = null, dot = null, loading = null, seq = 0;
  var mapBtn = el('button', 'b', '🗺️ नक्शे से जन्म स्थान चुनें'); mapBtn.type = 'button'; card.appendChild(mapBtn);
  var other = el('div'); other.hidden = true; card.appendChild(other);
  mapBtn.addEventListener('click', function () { stale(); city.value = 'x'; syncPlace(); });
  other.appendChild(el('label', '', 'गाँव / शहर का नाम लिखकर खोजें, या नक्शे पर उस जगह को छुएँ'));
  var bar = el('div', 'row'), q = input('text'), find = el('button', 'b', '🔍 खोजें'); find.type = 'button';
  q.placeholder = 'जैसे: मांडल, भीलवाड़ा'; q.setAttribute('aria-label', 'स्थान खोजें'); bar.appendChild(q); bar.appendChild(find); other.appendChild(bar);
  var results = el('div'); other.appendChild(results);
  var box = el('div', 'kd-map'); box.setAttribute('data-noswipe', ''); other.appendChild(box);
  var chosen = el('div', 'kd-chosen'); chosen.setAttribute('aria-live', 'polite'); other.appendChild(chosen);

  function inIndia(lat, lon) { return lat >= 6 && lat <= 38 && lon >= 68 && lon <= 98; }
  function showChosen() { chosen.textContent = picked ? '✅ चुना गया स्थान: ' + picked.name : 'अभी कोई स्थान नहीं चुना'; }
  function mark(zoom) {
    if (!map || !picked) return;
    var at = [picked.lat, picked.lon];
    if (dot) dot.setLatLng(at); else dot = window.L.circleMarker(at, { radius: 10, color: '#fff', weight: 3, fillColor: '#6A3FD0', fillOpacity: 1 }).addTo(map);
    if (zoom) map.setView(at, 11);
  }
  function choose(name, lat, lon, zoom) {
    stale();
    if (!inIndia(lat, lon)) { err.textContent = 'भारत के अंदर का स्थान चुनें।'; return false; }
    picked = { name: name, lat: lat, lon: lon }; showChosen(); mark(zoom); return true;
  }
  function osm(path) {
    return fetch('https://nominatim.openstreetmap.org/' + path + '&format=json&accept-language=hi').then(function (r) { if (!r.ok) throw 0; return r.json(); });
  }
  function shortName(full) { return String(full).split(',').slice(0, 3).join(',').trim(); }
  function tapped(e) {
    var lat = e.latlng.lat, lon = e.latlng.lng, mine = ++seq;
    if (!choose('नक्शे पर चुना स्थान', lat, lon)) return;
    var p = picked;
    osm('reverse?lat=' + lat.toFixed(5) + '&lon=' + lon.toFixed(5) + '&zoom=12').then(function (d) {
      if (mine === seq && picked === p && d && d.display_name) { p.name = shortName(d.display_name); showChosen(); }
    }).catch(function () {});
  }
  function loadLeaflet() {
    if (window.L) return Promise.resolve();
    if (loading) return loading;
    function add(tag, attrs) {
      return new Promise(function (ok, no) {
        var n = el(tag); Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); }); n.setAttribute('crossorigin', 'anonymous');
        n.onload = ok; n.onerror = function () { n.remove(); no(); }; document.head.appendChild(n);
      });
    }
    loading = Promise.all([add('link', { rel: 'stylesheet', href: LF + '.css', integrity: 'sha384-sHL9NAb7lN7rfvG5lfHpm643Xkcjzp4jFvuavGOndn6pjVqS6ny56CAt3nsEVT4H' }), add('script', { src: LF + '.js', integrity: 'sha384-cxOPjt7s7Iz04uaHJceBmS+qpjv2JkIHNVcuOrM+YHwZOmJGBXI00mdUXEq65HTH' })])
      .catch(function (e) { loading = null; throw e; });
    return loading;
  }
  function openMap() {
    showChosen();
    loadLeaflet().then(function () {
      if (!map) {
        map = window.L.map(box).setView(picked ? [picked.lat, picked.lon] : [23.5, 78.5], picked ? 11 : 4);
        window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© OpenStreetMap contributors', referrerPolicy: 'strict-origin-when-cross-origin' }).addTo(map);
        map.on('click', tapped);
      }
      map.invalidateSize(); mark(false);
    }).catch(function () { err.textContent = 'नक्शा नहीं खुला। इंटरनेट जाँचें, या सूची से पास का शहर चुनें।'; });
  }
  function search() {
    var text = q.value.trim(); stale(); results.textContent = '';
    if (!text) return;
    find.disabled = true;
    osm('search?countrycodes=in&limit=5&q=' + encodeURIComponent(text)).then(function (list) {
      if (!list.length) { results.textContent = 'यह स्थान नहीं मिला। पास के बड़े शहर का नाम लिखें या नक्शे पर छुएँ।'; return; }
      list.forEach(function (r) {
        var b = el('button', 'kd-res', r.display_name); b.type = 'button';
        b.addEventListener('click', function () { seq++; if (choose(shortName(r.display_name), +r.lat, +r.lon, true)) results.textContent = ''; });
        results.appendChild(b);
      });
    }).catch(function () { err.textContent = 'खोज नहीं हो पाई। इंटरनेट जाँचें, या सूची से पास का शहर चुनें।'; })
      .then(function () { find.disabled = false; });
  }
  find.addEventListener('click', search);
  q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); search(); } });
  function syncPlace() { other.hidden = city.value !== 'x'; mapBtn.hidden = !other.hidden; if (!other.hidden) openMap(); }
  city.addEventListener('change', syncPlace);
  /* पेज छिपा रहते नक्शे का आकार नहीं बनता, इसलिए पेज खुलने पर दोबारा नापें */
  if (window.ResizeObserver) new ResizeObserver(function () { if (map) map.invalidateSize(); }).observe(box);
  var saveBtn = el('button', 'b', '💾 यह विवरण सहेजें'); saveBtn.type = 'button'; card.appendChild(saveBtn);
  var err = el('div', 'err'); err.setAttribute('role', 'alert'); card.appendChild(err);

  var onStale = [];
  function stale() { err.textContent = ''; onStale.forEach(function (f) { f(); }); }
  card.addEventListener('input', function (e) { if (e.target === nm || e.target === dt || e.target === tm || e.target === sex) stale(); });
  card.addEventListener('change', function (e) { if (e.target === city || e.target === dt || e.target === tm || e.target === sex) stale(); });

  /* फ़ॉर्म पढ़ें: गलती हो तो संदेश दिखाकर null */
  function read() {
    err.textContent = '';
    var dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dt.value), t = /^(\d{2}):(\d{2})/.exec(tm.value);
    function bad(msg) { err.textContent = msg; err.scrollIntoView({ block: 'center' }); return null; }
    if (!dm || +dm[1] < 1900 || +dm[1] > 2050) return bad('सही जन्म दिनांक चुनें (1900 से 2050)।');
    if (!t) return bad('जन्म समय भरें। लग्न के लिए समय ज़रूरी है।');
    if (city.value === 'x' && !picked) return bad('नक्शे पर जन्म स्थान चुनें।');
    var c = city.value === 'x' ? [picked.name, picked.lat, picked.lon] : P.CITIES[+city.value];
    try { localStorage.setItem('pjKundali', JSON.stringify({ name: nm.value, sex: sex.value, date: dt.value, time: tm.value, city: city.value, pl: picked ? picked.name : '', la: picked ? picked.lat : '', lo: picked ? picked.lon : '' })); } catch (e) {}
    return {
      person: { name: nm.value.trim(), sex: sex.value, date: dt.value, time: t[1] + ':' + t[2], place: c[0], lat: c[1], lon: c[2] },
      inp: { name: nm.value.trim() || '—', y: +dm[1], m: +dm[2], d: +dm[3], h: +t[1], mi: +t[2], place: c[0], lat: c[1], lon: c[2] }
    };
  }
  /* सहेजा हुआ व्यक्ति फ़ॉर्म में भरें */
  function fill(p) {
    nm.value = p.name; sex.value = p.sex; dt.value = p.date; tm.value = p.time;
    var at = -1; P.CITIES.forEach(function (x, i) { if (at < 0 && Math.abs(x[1] - p.lat) < 1e-4 && Math.abs(x[2] - p.lon) < 1e-4) at = i; });
    if (at >= 0) city.value = String(at); else { city.value = 'x'; picked = { name: p.place, lat: +p.lat, lon: +p.lon }; }
    syncPlace(); mark(true); stale();
  }

  try {
    var last = JSON.parse(localStorage.getItem('pjKundali') || 'null');
    if (last) { nm.value = last.name; if (last.sex) sex.value = last.sex; dt.value = last.date; tm.value = last.time; city.value = last.city; var la = parseFloat(last.la), lo = parseFloat(last.lo); if (inIndia(la, lo)) picked = { name: last.pl || 'चुना गया स्थान', lat: la, lon: lo }; syncPlace(); }
  } catch (e) {}

  /* कुंडली का विकल्प (gochar.js इसे अपने टैब में रखता है) */
  var kPane = el('div'), go = el('button', 'b pri', 'कुंडली बनाएँ'), out = el('div'); go.type = 'button';
  kPane.appendChild(go); kPane.appendChild(out);
  onStale.push(function () { out.textContent = ''; });
  function makeKundali(onInput) {
    var f = read(); if (!f) return;
    out.textContent = ''; if (onInput) onInput(f);
    go.disabled = true;
    fontsReady().then(function () {
      var K = compute(f.inp), pages = render(K);
      exportBar(out, pages, 'janm-kundali');
      pages.forEach(function (p, i) { p.setAttribute('role', 'img'); p.setAttribute('aria-label', 'जन्म कुंडली पृष्ठ ' + (i + 1)); out.appendChild(p); });
    }).catch(function () { err.textContent = 'कुंडली नहीं बन पाई। ऐप दोबारा खोलकर कोशिश करें।'; }).then(function () { go.disabled = false; });
  }

  /* ---------- जैन पंचांग का QR और लिंक ---------- */
  var s = el('section', 'card fx kd kd-share'); host.appendChild(s);
  s.appendChild(el('h2', '', '🔗 जैन पंचांग साझा करें'));
  var img = el('img'); img.src = 'jain-panchang-qr.png'; img.alt = 'जैन पंचांग का QR कोड'; s.appendChild(img);
  var a = el('a', '', APP_URL); a.href = APP_URL; a.target = '_blank'; a.rel = 'noopener'; s.appendChild(a);
  var wa = el('button', 'b pri', 'लिंक शेयर करें'); wa.type = 'button'; s.appendChild(wa);
  wa.addEventListener('click', function () {
    var text = 'जय जिनेन्द्र 🙏 जैन पंचांग देखें:';
    if (navigator.share) navigator.share({ title: 'जैन पंचांग', text: text, url: APP_URL }).catch(function () {});
    else window.open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + APP_URL), '_blank');
  });
  /* गोचर और कुंडली-मिलान (gochar.js) के लिए */
  P.kd = { compute: compute, positions: positions, GR: GR, LORD: LORD };
  P.out = { exportBar: exportBar, docPages: docPages, fontsReady: fontsReady };
  P.kdForm = { card: card, pane: kPane, goBtn: go, saveBtn: saveBtn, who: who, read: read, fill: fill, make: makeKundali, onStale: onStale, error: function (m) { err.textContent = m; } };
})();
