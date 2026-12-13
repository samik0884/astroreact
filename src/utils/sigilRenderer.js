export const PLANETS_BY_DAY = [
  { name: 'Солнце ☉', color: '#ffe066', mantra: 'Свет, воля и внутреннее сияние' },
  { name: 'Луна ☽', color: '#c4b5fd', mantra: 'Интуиция, покой и глубина' },
  { name: 'Марс ♂', color: '#f87171', mantra: 'Решимость, защита и действие' },
  { name: 'Меркурий ☿', color: '#38bdf8', mantra: 'Ясный разум, слово и удача в делах' },
  { name: 'Юпитер ♃', color: '#fbbf24', mantra: 'Изобилие, рост и покровительство' },
  { name: 'Венера ♀', color: '#f472b6', mantra: 'Гармония, любовь и притяжение' },
  { name: 'Сатурн ♄', color: '#94a3b8', mantra: 'Фундамент, границы и мудрость' },
];

const INTENT_LABELS = {
  protect: 'ОБЕРЕГ ЗАЩИТЫ', wealth: 'КЛЮЧ ДОСТАТКА', love: 'ПЕЧАТЬ ЛЮБВИ',
  clarity: 'ЗНАК ЯСНОСТИ', luck: 'ВЕКТОР УДАЧИ', calm: 'ПЕЧАТЬ ПОКОЯ',
  energy: 'ИМПУЛЬС СИЛЫ', intuition: 'ЗОВ ИНТУИЦИИ',
};

const SEPHIROT_NODES = [
  [0, -0.84], [0.46, -0.56], [-0.46, -0.56], [0.46, -0.14], [-0.46, -0.14],
  [0, 0.04], [0.46, 0.34], [-0.46, 0.34], [0, 0.56], [0, 0.86],
];
const SEPHIROT_PATHS = [
  [0,1],[0,2],[0,5],[1,2],[1,3],[1,5],[2,4],[2,5],[3,4],[3,5],[3,6],
  [4,5],[4,7],[5,6],[5,7],[5,8],[6,7],[6,8],[6,9],[7,8],[7,9],[8,9],
];

const PYTHAGORAS = {
  A:1,J:1,S:1,А:1,И:1,С:1,Ъ:1, B:2,K:2,T:2,Б:2,Й:2,Т:2,Ы:2,
  C:3,L:3,U:3,В:3,К:3,У:3,Ь:3, D:4,M:4,V:4,Г:4,Л:4,Ф:4,Э:4,
  E:5,N:5,W:5,Д:5,М:5,Х:5,Ю:5, F:6,O:6,X:6,Е:6,Ё:6,Н:6,Ц:6,Я:6,
  G:7,P:7,Y:7,Ж:7,О:7,Ч:7, H:8,Q:8,Z:8,З:8,П:8,Ш:8, I:9,R:9,Р:9,Щ:9,
};

function hashSeed(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

function reduceArcana22(n) {
  let v = Math.abs(Math.round(Number(n) || 0));
  while (v > 22) v = String(v).split('').reduce((a, b) => a + Number(b), 0);
  return v === 0 ? 22 : v;
}

function extractConsonants(rawName) {
  const clean = (rawName || 'ASTRAL').toUpperCase().replace(/[^A-ZА-ЯЁ]/g, '');
  const vowels = new Set('AEIOUYАЕЁИОУЫЭЮЯЬЪ'.split(''));
  const seen = new Set();
  const out = [];
  for (const ch of clean) {
    if (!vowels.has(ch) && !seen.has(ch)) {
      seen.add(ch);
      out.push(ch);
    }
  }
  return out.length >= 3 ? out : clean.split('').slice(0, 6);
}

function buildAgrippaSquare(n) {
  if (n === 3) return [[4,9,2],[3,5,7],[8,1,6]];
  if (n === 4) return [[4,14,15,1],[9,7,6,12],[5,11,10,8],[16,2,3,13]];
  const grid = Array.from({ length: n }, () => Array(n).fill(0));
  if (n % 2 === 1) {
    let r = 0, c = Math.floor(n / 2);
    for (let num = 1; num <= n * n; num++) {
      grid[r][c] = num;
      const nr = (r - 1 + n) % n, nc = (c + 1) % n;
      if (grid[nr][nc] !== 0) r = (r + 1) % n;
      else { r = nr; c = nc; }
    }
    return grid;
  }
  let num = 1;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const inCorner = (r % 4 === c % 4) || ((r % 4) + (c % 4) === 3);
      grid[r][c] = inCorner ? (n * n + 1 - num) : num;
      num++;
    }
  }
  return grid;
}

function computeMasterPoints(name, birthDate, method, cx, cy, R_IN, kameaSize, planetsLon) {
  const letters = extractConsonants(name);
  const cleanDigits = (birthDate || '1993-05-15').replace(/\D/g, '').split('').map(Number);
  const pts = [];
  const extra = {};
  const rawNums = letters.map((ch) => PYTHAGORAS[ch] || ((ch.charCodeAt(0) % 9) + 1));
  cleanDigits.forEach((d) => { if (d > 0 && rawNums.length < 8) rawNums.push(d); });
  while (rawNums.length < 6) rawNums.push(((rawNums.length * 3) % 9) + 1);
  const seq = [];
  rawNums.forEach((v) => { if (seq[seq.length - 1] !== v) seq.push(v); });

  if (method === 'kamea') {
    const size = Math.max(3, Math.min(9, Number(kameaSize) || 6));
    const square = buildAgrippaSquare(size);
    const maxVal = size * size;
    const step = (R_IN * 1.16) / (size - 1);
    const startX = cx - (R_IN * 1.16) / 2;
    const startY = cy - (R_IN * 1.16) / 2;
    seq.forEach((v, idx) => {
      const targetNum = ((v - 1) * Math.floor(maxVal / 9) + idx * 3 + 1) % maxVal || maxVal;
      let fR = 0, fC = 0;
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (square[r][c] === targetNum) { fR = r; fC = c; }
        }
      }
      pts.push({ x: startX + fC * step, y: startY + fR * step });
    });
  } else if (method === 'natalstar') {
    const d = new Date((birthDate || '1993-05-15') + 'T12:00:00Z');
    const days = isNaN(d.getTime()) ? 0 : (d.getTime() - 946728000000) / 86400000;
    const fallback = {
      Sun: (280.46 + 0.9856 * days) % 360, Moon: (218.32 + 13.176 * days) % 360,
      Mercury: (252.25 + 4.092 * days) % 360, Venus: (181.98 + 1.602 * days) % 360,
      Mars: (355.45 + 0.524 * days) % 360, Jupiter: (34.4 + 0.083 * days) % 360, Saturn: (49.94 + 0.033 * days) % 360,
    };
    const lons = planetsLon && Object.keys(planetsLon).length >= 5 ? planetsLon : fallback;
    const order = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];
    const degs = [];
    order.forEach((pk) => {
      const deg = ((Number(lons[pk]) || 0) + 360) % 360;
      const radAng = ((180 - deg) * Math.PI) / 180;
      pts.push({ x: cx + Math.cos(radAng) * (R_IN * 0.8), y: cy + Math.sin(radAng) * (R_IN * 0.8) });
      degs.push(deg);
    });
    const links = [];
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const diff = Math.abs(((degs[i] - degs[j] + 180 + 360) % 360) - 180);
        if (diff <= 10 || Math.abs(diff - 60) <= 7 || Math.abs(diff - 90) <= 7 || Math.abs(diff - 120) <= 8 || Math.abs(diff - 180) <= 8) links.push([i, j]);
      }
    }
    if (links.length < 3) for (let i = 0; i < pts.length; i++) links.push([i, (i + 2) % pts.length]);
    extra.aspectLinks = links;
  } else if (method === 'arcana') {
    const [y = 1993, m = 5, d = 15] = (birthDate || '1993-05-15').split('-').map(Number);
    const a = reduceArcana22(d), b = reduceArcana22(m);
    const c = reduceArcana22(String(y).split('').reduce((s, x) => s + Number(x), 0));
    const e = reduceArcana22(a + b + c);
    const oct = [Math.PI, -Math.PI * 0.75, -Math.PI * 0.5, -Math.PI * 0.25, 0, Math.PI * 0.25, Math.PI * 0.5, Math.PI * 0.75];
    oct.forEach((ang) => pts.push({ x: cx + Math.cos(ang) * (R_IN * 0.84), y: cy + Math.sin(ang) * (R_IN * 0.84) }));
    extra.arcanaCore = [a, b, c, e, reduceArcana22(a + b + c + e)];
  } else if (method === 'sephirot') {
    const allPts = SEPHIROT_NODES.map(([nx, ny]) => ({ x: cx + nx * R_IN, y: cy + ny * R_IN }));
    const active = new Set([0, 5, 9]);
    seq.forEach((v, idx) => active.add((v + idx) % 10));
    Array.from(active).sort((a, b) => a - b).forEach((i) => pts.push(allPts[i]));
    extra.allSephirot = allPts;
  } else {
    seq.forEach((v, idx) => {
      const ring = idx % 3;
      const rad = ring === 0 ? R_IN * 0.84 : ring === 1 ? R_IN * 0.58 : R_IN * 0.34;
      const ang = (((v * 2 + idx) % 22) / 22) * Math.PI * 2 - Math.PI / 2;
      pts.push({ x: cx + Math.cos(ang) * rad, y: cy + Math.sin(ang) * rad });
    });
  }
  return { pts, letters, extra };
}
export function render3DTalismanCanvas(canvas, opts) {
  if (!canvas) return { formulaLetters: [] };
  const W = (canvas.width = 1080);
  const H = (canvas.height = 1920);
  const cx = 540, cy = 885;
  const ctx = canvas.getContext('2d');

  const mode = opts.mode || 'express';
  const style = opts.style || 'sigil';
  const method = opts.method || 'rosecross';
  const isNeon = opts.finish !== 'jewelry';
  const rawName = (opts.name || 'Путник').trim();
  const goal = opts.goal || 'protect';
  const birthDate = opts.birthDate || '1993-05-15';
  const dayInfo = opts.dayInfo || PLANETS_BY_DAY[new Date().getDay()];
  const todayIso = new Date().toISOString().split('T')[0];

  const seedStr = mode === 'master'
    ? `MASTER_${rawName.toLowerCase()}_${birthDate}_${method}`
    : `EXP_${rawName.toLowerCase()}_${goal}_${style}_${todayIso}`;
  let hash = hashSeed(seedStr);
  const nextRand = () => { hash = (Math.imul(hash, 1664525) + 1013904223) >>> 0; return hash / 4294967296; };

  const METALS = {
    gold: { core: '#fffbeb', gold: '#f5d061', mid: '#c59633', bronze: '#6b440c', disc1: '#523c16', disc2: '#1f1507', gem1: '#e879f9', gem2: '#7e22ce', gem3: '#3b0764', glow: '#a855f7' },
    silver: { core: '#ffffff', gold: '#f1f5f9', mid: '#94a3b8', bronze: '#334155', disc1: '#334155', disc2: '#0f172a', gem1: '#7dd3fc', gem2: '#0284c7', gem3: '#082f49', glow: '#38bdf8' },
    emerald: { core: '#ecfdf5', gold: '#6ee7b7', mid: '#10b981', bronze: '#064e3b', disc1: '#184536', disc2: '#061a14', gem1: '#fde047', gem2: '#d97706', gem3: '#451a03', glow: '#10b981' },
    ruby: { core: '#fff1f2', gold: '#fda4af', mid: '#e11d48', bronze: '#881337', disc1: '#4a1625', disc2: '#17060b', gem1: '#fef08a', gem2: '#ea580c', gem3: '#431407', glow: '#e11d48' },
    amethyst: { core: '#faf5ff', gold: '#e9d5ff', mid: '#a855f7', bronze: '#581c87', disc1: '#371a57', disc2: '#11071f', gem1: '#67e8f9', gem2: '#0891b2', gem3: '#164e63', glow: '#9333ea' },
  };
  const pal = METALS[opts.metal] || METALS.gold;

  ctx.clearRect(0, 0, W, H);
  if (opts.bgImg) {
    ctx.save();
    ctx.filter = 'brightness(0.86) contrast(1.06)';
    const scale = Math.max(W / opts.bgImg.width, H / opts.bgImg.height);
    const w = opts.bgImg.width * scale, h = opts.bgImg.height * scale;
    ctx.drawImage(opts.bgImg, (W - w) / 2, (H - h) / 2, w, h);
    ctx.restore();
    const over = ctx.createRadialGradient(cx, cy, 240, cx, cy, 980);
    over.addColorStop(0, 'rgba(9, 7, 16, 0.14)');
    over.addColorStop(1, 'rgba(5, 4, 10, 0.52)');
    ctx.fillStyle = over;
    ctx.fillRect(0, 0, W, H);
  } else {
    const grad = ctx.createRadialGradient(cx, cy, 60, cx, cy, 980);
    grad.addColorStop(0, '#251747'); grad.addColorStop(0.55, '#0d091f'); grad.addColorStop(1, '#040308');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 160; i++) {
      ctx.fillStyle = i % 3 === 0 ? pal.gold : 'rgba(255,255,255,0.6)';
      ctx.globalAlpha = 0.2 + nextRand() * 0.65;
      ctx.beginPath(); ctx.arc(nextRand() * W, nextRand() * H, 1 + nextRand() * 2.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  const R_OUT = 420, R_GROOVE = 352, R_IN = 324;
  ctx.save();
  if (isNeon) {
    const discGrad = ctx.createRadialGradient(cx - 90, cy - 110, 40, cx, cy, R_OUT);
    discGrad.addColorStop(0, 'rgba(36, 26, 62, 0.94)');
    discGrad.addColorStop(1, 'rgba(8, 6, 16, 0.98)');
    ctx.fillStyle = discGrad;
    ctx.beginPath(); ctx.arc(cx, cy, R_OUT, 0, Math.PI * 2); ctx.fill();
    for (let z = 5; z >= 0; z--) {
      ctx.strokeStyle = z > 2 ? pal.bronze : (z === 0 ? pal.core : pal.gold);
      ctx.lineWidth = z === 0 ? 3 : 5;
      ctx.beginPath(); ctx.arc(cx + z * 0.7, cy + z, R_OUT, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.strokeStyle = pal.gold; ctx.lineWidth = 2; ctx.globalAlpha = 0.7;
    ctx.beginPath(); ctx.arc(cx, cy, R_GROOVE, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, R_IN, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = pal.glow; ctx.globalAlpha = 0.22;
    const petals = mode === 'express' && style === 'mandala' ? 12 : 6;
    for (let p = 0; p < petals; p++) {
      const pa = (Math.PI * 2 * p) / petals;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(pa) * (R_IN * 0.45), cy + Math.sin(pa) * (R_IN * 0.45), R_IN * 0.45, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else {
    const outerMetal = ctx.createLinearGradient(cx - R_OUT, cy - R_OUT, cx + R_OUT, cy + R_OUT);
    outerMetal.addColorStop(0, pal.core); outerMetal.addColorStop(0.3, pal.gold); outerMetal.addColorStop(0.7, pal.mid); outerMetal.addColorStop(1, pal.bronze);
    ctx.fillStyle = outerMetal; ctx.beginPath(); ctx.arc(cx, cy, R_OUT, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#07050c'; ctx.beginPath(); ctx.arc(cx, cy, R_GROOVE, 0, Math.PI * 2); ctx.fill();
    const innerDisc = ctx.createRadialGradient(cx - 70, cy - 80, 20, cx, cy, R_IN);
    innerDisc.addColorStop(0, pal.mid); innerDisc.addColorStop(0.55, pal.disc1); innerDisc.addColorStop(1, pal.disc2);
    ctx.fillStyle = innerDisc; ctx.beginPath(); ctx.arc(cx, cy, R_IN, 0, Math.PI * 2); ctx.fill();
  }

  for (let t = 0; t < 144; t++) {
    const a = (Math.PI * 2 * t) / 144;
    const len = t % 12 === 0 ? 18 : (t % 3 === 0 ? 11 : 6);
    ctx.strokeStyle = isNeon ? pal.gold : (t % 12 === 0 ? pal.bronze : 'rgba(20,12,4,0.55)');
    ctx.globalAlpha = isNeon ? 0.65 : 1;
    ctx.lineWidth = t % 12 === 0 ? 2.5 : 1.3;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (R_GROOVE + 4), cy + Math.sin(a) * (R_GROOVE + 4));
    ctx.lineTo(cx + Math.cos(a) * (R_GROOVE + 4 + len), cy + Math.sin(a) * (R_GROOVE + 4 + len));
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const GLYPHS = mode === 'express' && style === 'runes'
    ? 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ'.split('')
    : ['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓','☉','☽','☿','♀','♂','♃','♄','♅','♆','♇','☊','☋'];
  ctx.font = 'bold 24px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let g = 0; g < 24; g++) {
    const ga = (Math.PI * 2 * g) / 24 - Math.PI / 2;
    const gr = (R_OUT + R_GROOVE) * 0.5 + 4;
    ctx.save(); ctx.translate(cx + Math.cos(ga) * gr, cy + Math.sin(ga) * gr); ctx.rotate(ga + Math.PI / 2);
    ctx.fillStyle = isNeon ? pal.gold : '#1a1005';
    ctx.fillText(GLYPHS[g % GLYPHS.length], 0, 0); ctx.restore();
  }
  ctx.restore();

  let points = [], formulaLetters = [], masterExtra = {};
  if (mode === 'master') {
    const res = computeMasterPoints(rawName, birthDate, method, cx, cy, R_IN * 0.86, opts.kameaSize, opts.planetsLon);
    points = res.pts; formulaLetters = res.letters; masterExtra = res.extra || {};
  } else {
    const count = style === 'mandala' || style === 'solar' ? 12 : 8;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count - Math.PI / 2 + (style === 'glyph' ? 0 : (nextRand() - 0.5) * 0.35);
      const rad = style === 'glyph' ? R_IN * 0.78 : (i % 2 === 0 ? R_IN * 0.8 : R_IN * (0.46 + nextRand() * 0.22));
      points.push({ x: cx + Math.cos(ang) * rad, y: cy + Math.sin(ang) * rad });
    }
  }

  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (mode === 'master' && method === 'sephirot' && masterExtra.allSephirot) {
    ctx.strokeStyle = 'rgba(255, 224, 102, 0.25)'; ctx.lineWidth = 2;
    SEPHIROT_PATHS.forEach(([i1, i2]) => { ctx.beginPath(); ctx.moveTo(masterExtra.allSephirot[i1].x, masterExtra.allSephirot[i1].y); ctx.lineTo(masterExtra.allSephirot[i2].x, masterExtra.allSephirot[i2].y); ctx.stroke(); });
  }
  ctx.shadowColor = isNeon ? pal.glow : 'rgba(0,0,0,0.8)'; ctx.shadowBlur = isNeon ? 28 : 10;
  ctx.strokeStyle = isNeon ? pal.glow : pal.bronze; ctx.lineWidth = 13;
  ctx.beginPath();
  if (mode === 'master' && method === 'natalstar' && masterExtra.aspectLinks) {
    masterExtra.aspectLinks.forEach(([i1, i2]) => { ctx.moveTo(points[i1].x, points[i1].y); ctx.lineTo(points[i2].x, points[i2].y); });
  } else if (mode === 'master') {
    points.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
    if (method === 'arcana') ctx.closePath();
  } else if (style === 'runes') {
    ctx.moveTo(cx, cy - R_IN * 0.82); ctx.lineTo(cx, cy + R_IN * 0.82);
    points.forEach((pt, idx) => { const yOff = cy - R_IN * 0.52 + (idx / points.length) * (R_IN * 1.04); ctx.moveTo(cx, yOff); ctx.lineTo(pt.x, pt.y); });
  } else if (style === 'solar' || style === 'compass') {
    points.forEach((pt, i) => { ctx.moveTo(cx, cy); ctx.lineTo(pt.x, pt.y); const nxt = points[(i + 1) % points.length]; ctx.moveTo(pt.x, pt.y); ctx.lineTo(nxt.x, nxt.y); });
  } else {
    let idx = Math.floor(nextRand() * points.length);
    ctx.moveTo(points[idx].x, points[idx].y);
    for (let s = 0; s < points.length; s++) {
      idx = style === 'mandala' ? (idx + 5) % points.length : (idx + 3) % points.length;
      ctx.lineTo(points[idx].x, points[idx].y);
    }
    ctx.closePath();
  }
  ctx.stroke();
  ctx.strokeStyle = pal.gold; ctx.lineWidth = 6; ctx.stroke();
  ctx.strokeStyle = pal.core; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.restore();

  points.forEach((pt, idx) => {
    ctx.save(); ctx.fillStyle = pal.gold; ctx.beginPath(); ctx.arc(pt.x, pt.y, idx === 0 ? 12 : 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(pt.x, pt.y, idx === 0 ? 6 : 4.5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  });

  if (!isNeon) {
    const gemGrad = ctx.createRadialGradient(cx - 20, cy - 20, 8, cx, cy, 68);
    gemGrad.addColorStop(0, pal.gem1); gemGrad.addColorStop(0.55, pal.gem2); gemGrad.addColorStop(1, pal.gem3);
    ctx.save(); ctx.fillStyle = pal.gold; ctx.beginPath(); ctx.arc(cx, cy, 76, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = gemGrad; ctx.beginPath(); ctx.arc(cx, cy, 66, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }

  const intentTitle = /[&+]/.test(rawName) ? 'ПЕЧАТЬ СОЮЗА' : (INTENT_LABELS[goal] || 'ЛИЧНЫЙ ОБЕРЕГ');
  const subBadge = mode === 'master' ? `ВЕЧНАЯ СИГИЛА ЛИЧНОСТИ • ${birthDate.split('-').reverse().join('.')}` : `${intentTitle} • ${dayInfo.name.toUpperCase()}`;
  const bottomSub = mode === 'master'
    ? (method === 'arcana' && masterExtra.arcanaCore ? `Арканы Судьбы: ${masterExtra.arcanaCore.join(' · ')}` : `Код согласных: ${formulaLetters.join(' · ')}`)
    : `«${dayInfo.mantra}»`;

  ctx.save(); ctx.textAlign = 'center'; ctx.fillStyle = pal.gold; ctx.font = 'bold 42px Georgia, serif';
  ctx.fillText(`✦ ${rawName.toUpperCase()} ✦`, cx, 1415);
  ctx.fillStyle = pal.core; ctx.font = 'bold 23px Georgia, serif'; ctx.fillText(subBadge, cx, 1463);
  ctx.fillStyle = '#cbd5e1'; ctx.font = 'italic 24px Georgia, serif'; ctx.fillText(bottomSub, cx, 1511);
  ctx.fillStyle = 'rgba(226, 194, 117, 0.72)'; ctx.font = '22px sans-serif';
  ctx.fillText('Книга Теней и Звёзд • @yznaigoroskop_bot', cx, 1565); ctx.restore();

  return { formulaLetters };
}
