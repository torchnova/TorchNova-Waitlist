/* The opening film: drawn entirely in code. One mark in the middle, hard cuts around it. */
document.querySelectorAll('canvas#film, canvas[data-shot]').forEach(c => {
  const g = c.getContext('2d'), INK = '#0c0c0b', PAPER = '#f2f2ec', LIME = '#d4ff3f', still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const star = new Path2D(document.querySelector('header').dataset.path), low = document.createElement('canvas'), lg = low.getContext('2d');
  let W, H, U, seen = true;
  const size = () => { W = c.clientWidth; H = c.clientHeight; const r = Math.max(1, Math.min(3, Math.max(2, devicePixelRatio || 1), 3840 / (W || 1))); U = innerWidth <= 860 && W > 300 ? Math.min(W * 1.7, H * 1.4) : Math.min(W, H * 1.4); c.width = W * r; c.height = H * r; g.setTransform(r, 0, 0, r, 0, 0); };
  const out = p => 1 - Math.pow(1 - Math.min(1, Math.max(0, p)), 4);
  const fill = col => { g.fillStyle = col; g.fillRect(0, 0, W, H); };
  const font = (px, w = 600) => { g.font = `${w} ${px}px RCB, system-ui`; };
  const mark = (x, y, h, col, spin = 0) => { g.save(); g.translate(x, y); g.scale(Math.cos(spin), 1); g.scale(h / 122, h / 122); g.translate(-51, -50); g.fillStyle = col; g.fill(star); g.restore(); };
  const coin = (x, y, d, bg, fg, spin) => { g.fillStyle = bg; g.beginPath(); g.arc(x, y, d / 2, 0, 7); g.fill(); mark(x, y, d * .7, fg, spin); };
  /* a word on its own, no mark */
  const title = (word, p, col) => { const n = Math.ceil(word.length * out(p * 1.6)); font(U * .09); g.fillStyle = col; g.textBaseline = 'middle'; g.fillText(word.slice(0, n), W / 2 - g.measureText(word).width / 2, H / 2); };
  /* TN alone, then TORCHNOVA slides out of it, open A and all */
  const reveal = p => { const d = Math.min(U * .11, W * .15), fs = d * .56; g.save(); g.font = `850 ${fs}px Wide, sans-serif`; g.fontStretch = 'expanded';
    const stem = 'TORCHNOV', tw = g.measureText(stem).width, aw = fs * .86, gap = d * .28, full = tw + aw, k = Math.min(1, Math.max(0, (p - .2) / .38)), e = k * k * (3 - 2 * k), x = W / 2 - d / 2 - (gap + full) / 2 * e, edge = x + d + gap / 2;
    g.save(); g.beginPath(); g.rect(edge, 0, W, H); g.clip(); const wx = x + d + gap - (1 - e) * (full + gap); g.fillStyle = PAPER; g.textBaseline = 'alphabetic'; const base = H / 2 + fs * .358; g.fillText(stem, wx, base);
    g.translate(wx + tw + fs * .01, base - fs * .69); g.scale(aw / 100, fs * .69 / 100); g.fill(new Path2D('M0 100L36 0H64L100 100H74L50 30L26 100Z')); g.restore();
    const pop = out(p * 6); coin(x + d / 2, H / 2, d * (.8 + .2 * pop), PAPER, INK); g.restore(); };
  const pill = (x, y, text, bg, fg, p, right) => { if (p <= 0) return; const fs = Math.max(15, U * .026); font(fs, 500); const w = g.measureText(text).width + fs * 1.8, h = fs * 2.3, k = out(p); g.save(); g.translate((right ? x - w : x) + w / 2, y); g.scale(.7 + .3 * k, .7 + .3 * k); g.globalAlpha = k; g.fillStyle = bg; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, h / 2); g.fill(); g.fillStyle = fg; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText(text, 0, fs * .05); g.restore(); };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  /* dithered tunnel: everything the business knows, falling inward */
  const tunnel = t => { const w = Math.max(240, Math.min(640, Math.round(W / 2))), f = w / 240, h = Math.round(w * H / W) || 135; low.width = w; low.height = h; const im = lg.createImageData(w, h), d = im.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = x - w / 2, dy = (y - h / 2) * 1.15, r = Math.hypot(dx, dy) + .001, a = Math.atan2(dy, dx), z = 46 / Math.sqrt(r / f) + t * 2.4; let v = Math.sin(a * 9 + Math.sin(z * 2) * 1.6) * Math.sin(z * 4.2) * .5 + .5; v *= Math.min(1, Math.max(0, (r / f - 18) / 70));
      const q = v * 3 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - .5), col = q < .6 ? [12, 12, 11] : q < 1.5 ? [70, 90, 20] : q < 2.4 ? [212, 255, 63] : [247, 255, 214], i = (y * w + x) * 4; d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255; }
    lg.putImageData(im, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(low, 0, 0, W, H); g.imageSmoothingEnabled = true; };
  const waves = t => { fill(INK); g.strokeStyle = LIME; const n = 34; for (let i = 0; i <= n; i++) { const by = i / n * H; g.lineWidth = H / n * .46; g.beginPath(); for (let x = 0; x <= W + 3; x += 3) { const k = Math.exp(-Math.pow((x - W / 2) / (W * .2), 2)), away = Math.sign(by - H / 2 || 1) * k * H * .16 * Math.exp(-Math.abs(by - H / 2) / (H * .24)); g.lineTo(x, by + away + Math.sin(x / (W * .11) + t * 4 + i * .28) * H * .016); } g.stroke(); } };
  const rings = t => { fill(LIME); g.strokeStyle = INK; const gap = U * .055; g.lineWidth = gap * .5; for (let i = 1; i < 26; i++) { const r = (i + (t * 1.6) % 1) * gap; g.beginPath(); for (let a = 0; a < 6.283; a += .026) { const rr = r + Math.sin(a * 3 + i * .5 + t * 3) * gap * .12; g.lineTo(W / 2 + Math.cos(a) * rr * 1.08, H / 2 + Math.sin(a) * rr); } g.closePath(); g.stroke(); } };
  const letters = t => { fill(LIME); const s = Math.max(26, U * .042), words = 'reads asks guards saves torchnova remembers checks '; font(s * .52, 500); g.textAlign = 'center'; g.textBaseline = 'middle'; const cols = Math.ceil(W / s), rows = Math.ceil(H / s);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const run = Math.floor((x + y * 7 + Math.floor(t * 9) * (y % 2 ? 1 : -1) + 400) / 6), on = (run * 13 + y * 5) % 7, bg = on === 0 ? INK : on === 3 ? PAPER : LIME; if (bg !== LIME) { g.fillStyle = bg; g.fillRect(x * s, y * s, s + 1, s + 1); } g.fillStyle = bg === INK ? PAPER : INK; g.fillText(words[(x + y * 11 + 400) % words.length], x * s + s / 2, y * s + s / 2); } g.textAlign = 'left'; };
  const ico = (i, x, y, d, bg, fg) => { g.fillStyle = bg; g.beginPath(); g.arc(x, y, d / 2, 0, 7); g.fill(); g.save(); g.translate(x, y); g.scale(d / 40, d / 40); g.strokeStyle = fg; g.fillStyle = fg; g.lineWidth = 2.6; g.lineCap = g.lineJoin = 'round'; const q = new Path2D([
    'M-10-7H10V10H-10ZM-10-1H10M-5-11V-6M5-11V-6',
    'M-11-5H-6L-3-9H3L6-5H11V9H-11ZM0-3A5 5 0 1 0 .01-3',
    'M-4-7H10M-4 0H10M-4 7H10M-10-7H-9M-10 0H-9M-10 7H-9',
    'M-10 1L-3 8L10-7',
    'M-9-1H9V11H-9ZM-5-1V-5A5 5 0 0 1 5-5V-1'][i]); g.stroke(q); g.restore(); };
  const MEM = [['Renewals', 'who is due'], ['Claims', 'photos first'], ['Your rules', 'followed every time'], ['Approvals', 'who said yes'], ['Private data', 'held back']];
  const memory = (t, p) => { fill(INK); const phone = W < 700, rh = Math.min(H / 6.4, 96), x = phone ? W * .06 : W * .54, w = phone ? W * .88 : Math.min(W * .34, 460), sel = Math.min(4, Math.floor(p * 6));
    if (!phone) { g.save(); g.beginPath(); g.rect(0, 0, W * .46, H); g.clip(); tunnel(t * .6); g.restore(); }
    MEM.forEach(([a, b], i) => { const y = H / 2 + (i - 2) * rh * 1.08, k = out(p * 4 - i * .25), on = i === sel; g.globalAlpha = k; const xx = x + (1 - k) * 80; if (on) { g.fillStyle = LIME; g.beginPath(); g.roundRect(xx, y - rh / 2, w, rh, 14); g.fill(); } ico(i, xx + rh * .55, y, rh * .58, on ? INK : LIME, on ? LIME : INK); g.fillStyle = on ? INK : PAPER; font(rh * .27); g.textBaseline = 'alphabetic'; g.fillText(a, xx + rh * 1.05, y - rh * .02); g.globalAlpha = k * .65; font(rh * .19, 400); g.fillText(b, xx + rh * 1.05, y + rh * .26); g.globalAlpha = 1; }); };
  const chat = p => { fill(PAPER); const l = W / 2 - Math.min(W * .42, 340), r = W / 2 + Math.min(W * .42, 340), y = H * .5, s = Math.max(56, U * .085); pill(l, y - s * 1.6, 'are we covered?', '#e2e2da', INK, p * 6); pill(l, y - s * .7, 'the pipe just burst', '#e2e2da', INK, p * 6 - 1); pill(r, y + s * .3, 'Yes. Send us photos.', LIME, INK, p * 6 - 2.6, true); pill(l, y + s * 1.3, 'that was fast', '#e2e2da', INK, p * 6 - 4); };
  const SHOTS = [
    /* the eye: waves part around TN, then fade and leave it alone */
    [2.2, (t, p) => { waves(t); g.fillStyle = INK; g.globalAlpha = Math.min(1, Math.max(0, (p - .6) / .38)); g.fillRect(0, 0, W, H); g.globalAlpha = 1; coin(W / 2, H / 2, Math.min(U * .11, W * .15) * .8, PAPER, INK); }],
    [2.8, (t, p) => { fill(INK); reveal(p); }],
    [.7, (t, p) => { fill(INK); title('reads', p * 2, PAPER); }],
    [1.8, t => { tunnel(t); coin(W / 2, H / 2, U * .1, PAPER, INK, Math.sin(t * 2) * .5); }],
    [.7, (t, p) => { fill(PAPER); title('remembers', p * 2, INK); }],
    [2.6, (t, p) => memory(t, p)],
    [.7, (t, p) => { fill(INK); title('guards', p * 2, LIME); }],
    [1.6, t => { rings(t); coin(W / 2, H / 2, U * .1, PAPER, INK, Math.sin(t * 3) * .6); }],
    [2.6, (t, p) => chat(p)],
    [1.4, t => letters(t)]
  ];
  const stats = (t, p) => { fill(INK); g.save(); g.globalAlpha = .28; tunnel(t * .5); g.restore(); const bw = W * .34, base = H * .86;
    [[12.2, '2025', PAPER, .2], [19.2, '2026', LIME, .56]].forEach(([v, label, col, x], i) => { const k = out(p * 3 - i * .5), h = v / 19.2 * H * .62 * k; g.fillStyle = col; g.beginPath(); g.roundRect(W * x - bw * .25, base - h, bw * .9, h, 16); g.fill(); g.fillStyle = INK; font(Math.min(64, W * .1)); g.textBaseline = 'top'; if (k > .4) g.fillText((v * k).toFixed(1) + '%', W * x - bw * .25 + 20, base - h + 18); g.fillStyle = PAPER; font(16, 500); g.fillText(label, W * x - bw * .25, base + 14); }); };
  const work = t => { waves(t); coin(W / 2, H / 2, Math.min(W, H) * .2, PAPER, INK); };
  const guard = t => { rings(t * .6); coin(W / 2, H / 2, Math.min(W, H) * .24, INK, PAPER); };
  const ask = (t, p) => { fill(PAPER); const y = H / 2, s = H * .17; pill(W * .08, y - s * 1.3, 'Renewal is ready', '#e2e2da', INK, p * 5); pill(W * .08, y - s * .25, 'Send it to Dana?', '#e2e2da', INK, p * 5 - .8); pill(W * .92, y + s * 1.1, p > .66 ? 'Sent. You said yes.' : 'Yes, send it', p > .66 ? INK : LIME, p > .66 ? LIME : INK, p * 5 - 1.6, true); };
  /* One drawing per industry, laid out on a 600 x 520 board and scaled to fit. */
  const board = (bg, fn) => (t, p) => { fill(bg); const k = Math.min(W / (W < 600 ? 576 : 640), H / 560); g.save(); g.translate((W - 600 * k) / 2, (H - 520 * k) / 2); g.scale(k, k); fn(t, p); g.restore(); };
  const box = (x, y, w, h, col, r = 16) => { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const say = (text, x, y, px, col, weight = 500, align = 'left') => { font(W < 600 ? Math.max(px, 27) : px, weight); g.fillStyle = col; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(text, x, y); g.textAlign = 'left'; };
  const tick = (x, y, col, k = 1) => { if (k <= 0) return; g.strokeStyle = col; g.lineWidth = 5; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - 11, y); g.lineTo(x - 3, y + 8); g.lineTo(x - 3 + 16 * k, y + 8 - 18 * k); g.stroke(); };
  /* insurance: the week runs toward the renewal date, and the new oven joins the policy */
  const insurance = board(INK, (t, p) => { const day = out(p * 1.5);
    say('Policy ends Friday', 30, 34, 32, PAPER, 600);
    ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].forEach((d, i) => { const x = 30 + i * 110, on = day * 4 >= i - .05; box(x, 66, 100, 62, i === 4 ? LIME : on ? '#3a3b34' : '#1d1d1a'); say(d, x + 50, 98, 24, i === 4 ? INK : PAPER, 500, 'center'); });
    box(30, 160, 540, 330, PAPER, 24); say('Cole’s Bakery', 62, 208, 32, INK, 600); say('Shop policy', 62, 242, 22, '#62635a');
    [['Building', 'covered'], ['Contents', '$400,000']].forEach(([a, b], i) => { const y = 290 + i * 48; say(a, 62, y, 24, INK); say(b, 538, y, 24, INK, 500, 'right'); g.fillStyle = '#d6d6cc'; g.fillRect(62, y + 23, 476, 2); });
    const k = out(p * 3 - 1.1); if (k > 0) { g.globalAlpha = k; box(46, 362 + (1 - k) * 90, 508, 50, LIME, 12); say('+ Second oven', 62, 387 + (1 - k) * 90, 24, INK, 600); say('new', 538, 387 + (1 - k) * 90, 22, INK, 500, 'right'); g.globalAlpha = 1; }
    const r = out(p * 4 - 2.5); if (r > 0) { g.globalAlpha = r; box(62, 428, 476, 46, INK, 23); say('Ready for your broker', 300, 451, 23, PAPER, 500, 'center'); g.globalAlpha = 1; } });
  /* legal: a contract is read line by line and the unlimited clause is marked up */
  const legal = board('#e4e4dc', (t, p) => { box(70, 16, 460, 488, '#fffffa', 6); say('Services agreement', 108, 62, 30, INK, 600);
    const lines = (y, n) => { for (let i = 0; i < n; i++) box(108, y + i * 22, [384, 356, 372, 260][i % 4], 8, '#d3d3ca', 4); };
    lines(102, 4); say('8. Liability', 108, 214, 24, INK, 600); box(108, 240, 384, 8, '#d3d3ca', 4);
    const found = out(p * 3 - .9), cut = out(p * 3.5 - 1.9), add = out(p * 4 - 2.7);
    if (found > 0) box(100, 266, 300 * found, 36, LIME, 6); say('Liability is unlimited.', 108, 285, 24, INK);
    if (cut > 0) { font(24, 500); g.fillStyle = INK; g.fillRect(108, 285, g.measureText('Liability is unlimited.').width * cut, 3); }
    if (add > 0) { g.globalAlpha = add; box(100, 316, 400, 44, INK, 8); say('Capped at 12 months of fees', 114, 339, 23, LIME, 600); g.globalAlpha = 1; }
    lines(384, 3); const sign = out(p * 5 - 4); say('Partner', 108, 474, 20, '#62635a'); g.fillStyle = INK; g.fillRect(190, 484, 200, 2);
    if (sign > 0) { g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 60 * sign; i++) g.lineTo(196 + i * 3, 468 + Math.sin(i * .55) * 12 * Math.sin(i / 19)); g.stroke(); }
    if (p < .4) { g.fillStyle = 'rgba(212,255,63,.55)'; g.fillRect(70, 90 + p / .4 * 240, 460, 6); } });
  /* healthcare: the clinic's week, a pulse, and a referral landing in the open slot */
  const health = board(PAPER, (t, p) => { g.strokeStyle = INK; g.lineWidth = 4; g.lineJoin = 'round'; g.beginPath(); for (let x = 30; x <= 570; x += 3) { const u = ((x - t * 130) % 180 + 180) % 180; g.lineTo(x, 52 - (u > 60 && u < 72 ? 34 : u >= 72 && u < 84 ? -20 : u > 110 && u < 130 ? 8 * Math.sin((u - 110) / 20 * 3.14) : 0)); } g.stroke();
    ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].forEach((d, i) => say(d, 80 + i * 110, 118, 24, INK, 600, 'center'));
    const taken = [[1, 0, 1, 1], [0, 0, 1, 0], [1, 1, 0, 1], [0, 1, 1, 0], [1, 0, 0, 1]];
    taken.forEach((col, i) => col.forEach((on, j) => box(30 + i * 110, 140 + j * 72, 100, 62, on ? '#cfcfc5' : '#fffffa', 12)));
    const k = out(p * 2.2 - .5), x = 250 + (140 - 250) * k, y = 440 + (212 - 440) * k, w = 100, h = 62;
    if (k < 1) { g.setLineDash([8, 7]); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.roundRect(141, 213, 98, 60, 12); g.stroke(); g.setLineDash([]); }
    box(x, y, w, h, LIME, 12); say('Maria', x + 50, y + 20, 22, INK, 600, 'center'); say('9:20', x + 50, y + 45, 21, INK, 500, 'center');
    const r = out(p * 3.5 - 2.2); g.globalAlpha = .25 + .75 * r; box(30, 440, 540, 58, INK, 29); say(r > .5 ? 'Heart scan booked before the 14th' : 'Referral for Maria L.', 300, 469, 24, PAPER, 500, 'center'); g.globalAlpha = 1; });
  /* finance: the application fills up, then waits for two people */
  const finance = board(INK, (t, p) => { const amt = Math.round(60 * out(p * 2.5)); say('$' + amt + ',000', 30, 62, 80, LIME, 600); say('Delivery van, Priya Shah', 32, 122, 24, PAPER);
    [['Application', 1], ['Pay stubs', 1], ['Proof of address', 0]].forEach(([a, got], i) => { const y = 160 + i * 74, k = out(p * 4 - .4 - i * .5); box(30, y, 540, 62, '#1d1d1a'); say(a, 56, y + 32, 25, PAPER);
      if (got) { box(522, y + 15, 32, 32, LIME, 16); tick(538, y + 31, INK, k); } else if (k > 0) { g.globalAlpha = k; box(420, y + 13, 134, 36, PAPER, 18); say('Asked for', 487, y + 32, 21, INK, 600, 'center'); g.globalAlpha = 1; } });
    say('Over $50,000: two signatures', 30, 418, 24, PAPER);
    [0, 1].forEach(i => { const x = 62 + i * 92, k = out(p * 5 - 3 - i * .9); g.strokeStyle = LIME; g.lineWidth = 3; g.setLineDash(k > .5 ? [] : [7, 7]); g.beginPath(); g.arc(x, 476, 32, 0, 7); g.stroke(); g.setLineDash([]); if (i === 0 && k > 0) { box(x - 32, 444, 64, 64, LIME, 32); tick(x, 475, INK, k); } });
    say('A person decides', 570, 476, 23, '#b9baae', 500, 'right'); });
  /* Insisor, as insisor.com tells it: one patient, one crown, sample data */
  const insisor = board(INK, (t, p) => { box(30, 20, 540, 480, PAPER, 26);
    say('Maria L.', 62, 72, 36, INK, 600); say('Crown, tooth 16. Tomorrow, 9:00', 62, 112, 23, '#62635a'); g.fillStyle = '#d6d6cc'; g.fillRect(62, 142, 476, 2);
    say('Total cost', 62, 176, 22, '#62635a'); say('$1,284.20', 538, 176, 30, INK, 600, 'right');
    const k = out(p * 3 - .5); box(62, 212, 476, 76, '#e2e2da', 14); if (k > 0) { box(62, 212, 236 * k, 76, LIME, 14); }
    if (k > .6) { say('Plan pays', 82, 236, 20, INK); say('$642.10', 82, 266, 27, INK, 600); say('Maria pays', 320, 236, 20, INK); say('$642.10', 320, 266, 27, INK, 600); }
    const why = out(p * 4 - 1.5); if (why > 0) { g.globalAlpha = why; say('Crowns 50%, $860 left this year', 62, 320, 23, INK); g.globalAlpha = 1; }
    const yes = p > .6; box(62, 352, 476, 58, yes ? INK : LIME, 29); say(yes ? 'Approved by the front desk' : 'Approve', 300, 381, 24, yes ? PAPER : INK, 600, 'center');
    const saved = out(p * 5 - 3.4); if (saved > 0) { g.globalAlpha = saved; tick(76, 448, INK, saved); say('Saved to Maria’s file', 104, 448, 23, INK); g.globalAlpha = 1; }
    say('Sample data', 538, 448, 19, '#8a8b80', 500, 'right'); });
  /* the three promises on the home page: one simple picture each, with room to breathe */
  const fade = p => Math.min(1, p * 12, (1 - p) * 12), ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const bar = (x, y, w, h, col) => { if (w <= 0) return; g.fillStyle = col; g.beginPath(); g.roundRect(x, y, Math.max(w, h), h, h / 2); g.fill(); };
  /* does the work: a page writes itself, then is done */
  const doing = board(INK, (t, p) => { g.globalAlpha = fade(p); const L = [360, 300, 340, 220];
    L.forEach((w, i) => { const y = 130 + i * 70, q = ease((p - .06 - i * .15) / .16); bar(120, y, w, 26, '#24251f'); bar(120, y, w * q, 26, i === 3 ? LIME : PAPER);
      if (q > 0 && q < 1) { const x = 120 + Math.max(26, w * q); g.save(); g.shadowColor = LIME; g.shadowBlur = 40; g.fillStyle = LIME; g.beginPath(); g.arc(x, y + 13, 17, 0, 7); g.fill(); g.restore(); } });
    const d = out((p - .7) * 6); if (d > 0) { g.fillStyle = LIME; g.beginPath(); g.arc(436, 353, 36 * d, 0, 7); g.fill(); tick(436, 355, INK, out((p - .76) * 6)); }
    g.globalAlpha = 1; });
  /* guards your data: a lock that snaps shut */
  const shield = board(LIME, (t, p) => { const shut = ease((p - .28) / .14), open = ease((p - .9) / .08), up = 62 * (1 - shut + open), hit = Math.min(1, Math.max(0, (p - .42) / .3));
    if (hit > 0 && hit < 1) { g.strokeStyle = INK; g.globalAlpha = (1 - hit) * .5; g.lineWidth = 8; g.beginPath(); g.arc(300, 310, 130 + 150 * out(hit), 0, 7); g.stroke(); g.globalAlpha = 1; }
    const nudge = Math.sin(Math.min(1, Math.max(0, (p - .42) / .1)) * Math.PI) * 9;
    g.strokeStyle = INK; g.lineWidth = 42; g.lineCap = 'round'; g.beginPath(); g.moveTo(230, 270 + nudge); g.lineTo(230, 185 - up + nudge); g.arc(300, 185 - up + nudge, 70, Math.PI, 0); g.lineTo(370, 270 - up * 1.5 + nudge); g.stroke();
    box(170, 245 + nudge, 260, 200, INK, 44); g.fillStyle = LIME; g.beginPath(); g.arc(300, 325 + nudge, 26, 0, 7); g.fill(); box(290, 335 + nudge, 20, 52, LIME, 10); });
  /* asks first: one button, waiting for your yes */
  const approval = board('#e4e4dc', (t, p) => { const yes = out((p - .55) * 5), press = Math.sin(Math.min(1, Math.max(0, (p - .5) / .12)) * Math.PI), r = 118 - press * 16; g.globalAlpha = fade(p);
    if (p < .52) [0, .5].forEach(o => { const k = (t * .55 + o) % 1; g.strokeStyle = INK; g.globalAlpha = fade(p) * (1 - k) * .28; g.lineWidth = 5; g.beginPath(); g.arc(300, 260, 118 + k * 110, 0, 7); g.stroke(); });
    g.globalAlpha = fade(p); g.fillStyle = INK; g.beginPath(); g.arc(300, 260, r, 0, 7); g.fill();
    if (yes > 0) { g.fillStyle = LIME; g.beginPath(); g.arc(300, 260, r * yes, 0, 7); g.fill(); g.save(); g.translate(300, 262); g.scale(4, 4); tick(0, 0, INK, out((p - .62) * 5)); g.restore(); }
    else say('Yes?', 300, 264, 56, PAPER, 600, 'center');
    g.globalAlpha = 1; });
  /* menu pictures: each one shows what is on the page behind the link */
  const ln = (d, col, w = 14) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(d)); };
  const dot = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const MAIL = 'M-45 -30H45V30H-45ZM-45 -30L0 8L45 -30', DOC = 'M-30 -42H12L30 -24V42H-30ZM-14 -10H14M-14 14H14', CAL = 'M-40 -30H40V38H-40ZM-40 -8H40M-20 -42V-22M20 -42V-22', COIN = 'M0 -42A42 42 0 1 0 .1 -42M12 -16C0 -26 -18 -16 -6 -4C4 4 16 4 12 14C8 24 -8 22 -14 14M0 -30V-20M0 20V30';
  const icon = (d, x, y, k, col, w = 9) => { g.save(); g.translate(x, y); g.scale(k, k); ln(d, col, w / k); g.restore(); };
  const lab = (...a) => { if (W > 200) say(...a); };
  const word = (s, y, col, px = 46) => lab(s, 300, y, px, col, 600, 'center');
  /* how it works: a request travels, gets worked on, comes out done */
  const mFlow = board('#1d1d18', (t, p) => { ln('M110 240H490', '#3d3e36'); const x = 110 + 380 * out(p * 1.25), at = x > 480 ? 2 : x > 290 ? 1 : 0;
    [110, 300, 490].forEach((cx, i) => dot(cx, 240, 72, i <= at ? LIME : '#33342c'));
    icon(MAIL, 110, 240, .9, INK); icon(DOC, 300, 240, .9, at >= 1 ? INK : PAPER); icon('M-28 2L-8 22L30 -18', 490, 240, 1.2, at >= 2 ? INK : PAPER, 14);
    if (at < 2) dot(x, 240, 16, PAPER); word('Request → Done', 400, PAPER); });
  /* your tools: the apps you have, plugged into TorchNova */
  const mTools = board('#e4e4dc', (t, p) => { [[120, 130, MAIL], [480, 130, CAL], [120, 390, DOC], [480, 390, COIN]].forEach(([x, y, d], i) => { ln(`M${x} ${y}L300 260`, '#b9bab0', 10); const k = (t * .45 + i * .25) % 1; dot(x + (300 - x) * k, y + (260 - y) * k, 13, INK); box(x - 70, y - 62, 140, 124, '#fffffa', 30); icon(d, x, y, 1, INK); }); dot(300, 260, 82, INK); mark(300, 260, 92, PAPER); });
  /* you stay in control: switches you set */
  const mControl = board(LIME, (t, p) => { [['Draft replies', p > .15], ['Send email', false], ['Pay a bill', false]].forEach(([s, on], i) => { const y = 75 + i * 135, k = on ? out((p - .15) * 4) : 0; box(55, y, 490, 108, PAPER, 28); lab(s, 90, y + 55, 40, INK, 600); if (W <= 200) box(90, y + 40, 220, 28, INK, 14); box(390, y + 27, 122, 56, k > .5 ? INK : '#c9c9bf', 28); dot(418 + 66 * k, y + 55, 21, k > .5 ? LIME : '#fff'); }); word('You choose', 495, INK); });
  /* how data gets out: a leak stopped at the edge */
  const mLeak = board('#1d1d18', (t, p) => { const go = out(Math.min(p, .5) * 2), back = out((p - .5) * 3), x = 130 + 200 * go - 70 * back;
    g.strokeStyle = LIME; g.lineWidth = 18; g.lineCap = 'round'; g.beginPath(); g.moveTo(410, 80); g.lineTo(410, 370); g.stroke();
    if (p > .46 && p < .75) { g.globalAlpha = 1 - (p - .46) / .29; ln('M430 150L480 120M440 230H510M430 310L480 340', LIME, 10); g.globalAlpha = 1; }
    box(x - 70, 140, 140, 170, PAPER, 22); icon('M-36 -30H36M-36 0H36M-36 30H10', x, 225, 1, INK); word(p > .48 ? 'Stopped' : 'Private file', 450, p > .48 ? LIME : PAPER); });
  /* it remembers, privately: facts go in, nothing leaves */
  const mMemory = board('#e4e4dc', (t, p) => { ln('M90 210L300 60L510 210V420H90Z', INK, 18); dot(300, 270, 88, INK); mark(300, 270, 98, PAPER);
    for (let i = 0; i < 3; i++) { const k = (t * .35 + i / 3) % 1, x = [140, 460, 300][i], y = [370, 370, 130][i]; g.globalAlpha = 1 - k * k; dot(x + (300 - x) * k, y + (270 - y) * k, 17, INK); g.globalAlpha = 1; }
    word('Stays yours', 480, INK); });
  /* our story: built in Calgary */
  const mStory = board('#e4e4dc', (t, p) => { const d = out(p * 3) * 1, y = 190 - Math.abs(Math.sin(Math.min(1, p * 2) * Math.PI * 2)) * 30 * (1 - p); ln('M60 410H540', INK, 12); box(100, 320, 62, 90, '#c9c9bf', 6); box(175, 270, 56, 140, '#c9c9bf', 6); box(385, 300, 62, 110, '#c9c9bf', 6); box(460, 345, 44, 65, '#c9c9bf', 6);
    g.fillStyle = INK; g.fill(new Path2D(`M300 ${y + 200}C230 ${y + 110} 205 ${y + 60} 205 ${y}A95 95 0 0 1 395 ${y}C395 ${y + 60} 370 ${y + 110} 300 ${y + 200}Z`)); dot(300, y, 58, PAPER); mark(300, y, 66 * d, INK); word('Calgary, Canada', 485, INK); });
  /* talk to us: you write, we answer */
  const mTalk = board(LIME, (t, p) => { const a = out(p * 4), b = out((p - .4) * 4); g.globalAlpha = a; box(60, 90, 340, 150, INK, 70); [160, 230, 300].forEach((x, i) => dot(x, 165, 15 + 5 * Math.max(0, Math.sin(t * 5 - i)), PAPER)); g.globalAlpha = b; box(200, 280, 340, 150, PAPER, 70); lab('Let’s talk', 370, 357, 52, INK, 600, 'center'); g.globalAlpha = 1; });
  const KIT = { mFlow: [4, mFlow], mTools: [6, mTools], mControl: [4, mControl], mLeak: [4, mLeak], mMemory: [6, mMemory], mStory: [4, mStory], mTalk: [4.5, mTalk], doing: [6, doing], shield: [5.5, shield], approval: [5, approval], stats: [5, stats], work: [4, work], guard: [4, guard], ask: [4.5, ask], memory: [6, memory], letters: [30, letters], insurance: [7, insurance], legal: [8, legal], health: [7, health], finance: [7, finance], insisor: [8, insisor] };
  const TOTAL = SHOTS.reduce((a, s) => a + s[0], 0);
  const one = KIT[c.dataset.shot], draw = time => { if (one) return one[1](time, (time % one[0]) / one[0]); let t = time % TOTAL; for (const [len, fn] of SHOTS) { if (t < len) return fn(time, t / len); t -= len; } };
  let clock = still ? (one ? one[0] * .8 : TOTAL - .2) : 0, last = 0;
  c.at = s => { clock = s; draw(s); }; if (!one) window.filmAt = s => { seen = false; c.at(s); };
  const loop = ms => { if (seen && c.clientWidth && (!c.closest('.sub') || c.closest('.show'))) { if (Math.abs(c.clientWidth - W) > 1) size(); clock += Math.min(.05, (ms - last) / 1000 || 0); draw(clock); } last = ms; if (!still) requestAnimationFrame(loop); };
  size(); addEventListener('resize', () => { size(); draw(clock); }); new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(c);
  Promise.all([document.fonts.load('850 40px Wide'), document.fonts.ready]).then(() => { if (still) draw(clock); else requestAnimationFrame(loop); });
});

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* headlines, cards and photos arrive as you reach them */
if (!calm) { const io = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }), { threshold: .12 });
  document.querySelectorAll('.head, .center, .three li, .trio3 figure, .ind li, .night .job, .log, .split>div, .deed').forEach((e, i) => { e.classList.add('rise'); e.style.setProperty('--d', (i % 4) * 90 + 'ms'); io.observe(e); }); }
/* the big words move with your scroll */
const bands = [...document.querySelectorAll('.band p')], slide = () => bands.forEach((p, i) => { const r = p.parentNode.getBoundingClientRect(); p.style.transform = `translateX(${(i % 2 ? -1 : 1) * (innerHeight - r.top) * .35 - (i % 2 ? 0 : p.scrollWidth / 2)}px)`; });
if (!calm) { addEventListener('scroll', () => requestAnimationFrame(slide), { passive: true }); slide(); }
