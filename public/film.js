/* The opening film: drawn entirely in code. One mark in the middle, hard cuts around it. */
document.querySelectorAll('canvas#film, canvas[data-shot]').forEach(c => {
  const g = c.getContext('2d'), INK = '#0c0c0b', PAPER = '#f2f2ec', LIME = '#d4ff3f', still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const star = new Path2D(document.querySelector('header').dataset.path), low = document.createElement('canvas'), lg = low.getContext('2d');
  let W, H, U, seen = true;
  const size = () => { const r = Math.min(2, devicePixelRatio || 1); W = c.clientWidth; H = c.clientHeight; U = innerWidth <= 860 && W > 300 ? Math.min(W * 1.7, H * 1.4) : Math.min(W, H * 1.4); c.width = W * r; c.height = H * r; g.setTransform(r, 0, 0, r, 0, 0); };
  const out = p => 1 - Math.pow(1 - Math.min(1, Math.max(0, p)), 4);
  const fill = col => { g.fillStyle = col; g.fillRect(0, 0, W, H); };
  const font = (px, w = 600) => { g.font = `${w} ${px}px RCB, system-ui`; };
  const mark = (x, y, h, col, spin = 0) => { g.save(); g.translate(x, y); g.scale(Math.cos(spin), 1); g.scale(h / 204, h / 204); g.translate(-271.5, -560); g.scale(.25, .25); g.translate(0, 4344); g.scale(.1, -.1); g.fillStyle = col; g.fill(star); g.restore(); };
  const coin = (x, y, d, bg, fg, spin) => { g.fillStyle = bg; g.beginPath(); g.arc(x, y, d / 2, 0, 7); g.fill(); mark(x, y, d * .7, fg, spin); const s = d * .7 / 204, w = 21 * s * Math.abs(Math.cos(spin || 0)); g.save(); g.beginPath(); g.arc(x, y, d / 2, 0, 7); g.clip(); g.fillStyle = fg; g.fillRect(x - w / 2, y + 93 * s, w, d / 2); g.restore(); };
  const lockup = (word, p, bg, fg, coinFg) => { const d = U * .085, fs = U * .075; font(fs); const tw = g.measureText(word).width, n = Math.ceil(word.length * out(p * 1.6)), x = W / 2 - (d + 16 + tw) / 2 * out(p * 1.6); coin(x + d / 2, H / 2, d, bg, fg); g.fillStyle = coinFg; g.textBaseline = 'middle'; g.fillText(word.slice(0, n), x + d + 16, H / 2 + fs * .04); };
  const pill = (x, y, text, bg, fg, p, right) => { if (p <= 0) return; const fs = Math.max(15, U * .026); font(fs, 500); const w = g.measureText(text).width + fs * 1.8, h = fs * 2.3, k = out(p); g.save(); g.translate((right ? x - w : x) + w / 2, y); g.scale(.7 + .3 * k, .7 + .3 * k); g.globalAlpha = k; g.fillStyle = bg; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, h / 2); g.fill(); g.fillStyle = fg; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText(text, 0, fs * .05); g.restore(); };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  /* dithered tunnel: everything the business knows, falling inward */
  const tunnel = t => { const w = 240, h = Math.round(240 * H / W) || 135; low.width = w; low.height = h; const im = lg.createImageData(w, h), d = im.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = x - w / 2, dy = (y - h / 2) * 1.15, r = Math.hypot(dx, dy) + .001, a = Math.atan2(dy, dx), z = 46 / Math.sqrt(r) + t * 2.4; let v = Math.sin(a * 9 + Math.sin(z * 2) * 1.6) * Math.sin(z * 4.2) * .5 + .5; v *= Math.min(1, Math.max(0, (r - 18) / 70));
      const q = v * 3 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - .5), col = q < .6 ? [12, 12, 11] : q < 1.5 ? [70, 90, 20] : q < 2.4 ? [212, 255, 63] : [247, 255, 214], i = (y * w + x) * 4; d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255; }
    lg.putImageData(im, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(low, 0, 0, W, H); g.imageSmoothingEnabled = true; };
  const waves = t => { fill(INK); g.strokeStyle = LIME; const n = 34; for (let i = 0; i <= n; i++) { const by = i / n * H; g.lineWidth = H / n * .46; g.beginPath(); for (let x = 0; x <= W; x += 10) { const k = Math.exp(-Math.pow((x - W / 2) / (W * .2), 2)), away = Math.sign(by - H / 2 || 1) * k * H * .16 * Math.exp(-Math.abs(by - H / 2) / (H * .24)); g.lineTo(x, by + away + Math.sin(x / (W * .11) + t * 4 + i * .28) * H * .016); } g.stroke(); } };
  const rings = t => { fill(LIME); g.strokeStyle = INK; const gap = U * .055; g.lineWidth = gap * .5; for (let i = 1; i < 26; i++) { const r = (i + (t * 1.6) % 1) * gap; g.beginPath(); for (let a = 0; a < 6.283; a += .0785) { const rr = r + Math.sin(a * 3 + i * .5 + t * 3) * gap * .12; g.lineTo(W / 2 + Math.cos(a) * rr * 1.08, H / 2 + Math.sin(a) * rr); } g.closePath(); g.stroke(); } };
  const letters = t => { fill(LIME); const s = Math.max(26, U * .042), words = 'reads asks guards saves torchnova remembers checks '; font(s * .52, 500); g.textAlign = 'center'; g.textBaseline = 'middle'; const cols = Math.ceil(W / s), rows = Math.ceil(H / s);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const run = Math.floor((x + y * 7 + Math.floor(t * 9) * (y % 2 ? 1 : -1) + 400) / 6), on = (run * 13 + y * 5) % 7, bg = on === 0 ? INK : on === 3 ? PAPER : LIME; if (bg !== LIME) { g.fillStyle = bg; g.fillRect(x * s, y * s, s + 1, s + 1); } g.fillStyle = bg === INK ? PAPER : INK; g.fillText(words[(x + y * 11 + 400) % words.length], x * s + s / 2, y * s + s / 2); } g.textAlign = 'left'; };
  const MEM = [['Renewals', 'who is due'], ['Claims', 'photos first'], ['Your rules', 'followed every time'], ['Approvals', 'who said yes'], ['Private data', 'held back']];
  const memory = (t, p) => { fill(INK); const phone = W < 700, rh = Math.min(H / 6.4, 96), x = phone ? W * .06 : W * .54, w = phone ? W * .88 : Math.min(W * .34, 460), sel = Math.min(4, Math.floor(p * 6));
    if (!phone) { g.save(); g.beginPath(); g.rect(0, 0, W * .46, H); g.clip(); tunnel(t * .6); g.restore(); }
    MEM.forEach(([a, b], i) => { const y = H / 2 + (i - 2) * rh * 1.08, k = out(p * 4 - i * .25), on = i === sel; g.globalAlpha = k; const xx = x + (1 - k) * 80; if (on) { g.fillStyle = LIME; g.beginPath(); g.roundRect(xx, y - rh / 2, w, rh, 14); g.fill(); } coin(xx + rh * .55, y, rh * .58, on ? INK : LIME, on ? LIME : INK); g.fillStyle = on ? INK : PAPER; font(rh * .27); g.textBaseline = 'alphabetic'; g.fillText(a, xx + rh * 1.05, y - rh * .02); g.globalAlpha = k * .65; font(rh * .19, 400); g.fillText(b, xx + rh * 1.05, y + rh * .26); g.globalAlpha = 1; }); };
  const chat = p => { fill(PAPER); const l = W / 2 - Math.min(W * .42, 340), r = W / 2 + Math.min(W * .42, 340), y = H * .5, s = Math.max(56, U * .085); pill(l, y - s * 1.6, 'are we covered?', '#e2e2da', INK, p * 6); pill(l, y - s * .7, 'the pipe just burst', '#e2e2da', INK, p * 6 - 1); pill(r, y + s * .3, 'Yes. Send us photos.', LIME, INK, p * 6 - 2.6, true); pill(l, y + s * 1.3, 'that was fast', '#e2e2da', INK, p * 6 - 4); };
  const SHOTS = [
    [1.5, (t, p) => { fill(INK); lockup('torchnova', p, PAPER, INK, PAPER); }],
    [1.6, t => { waves(t); coin(W / 2, H / 2, U * .1, PAPER, INK); }],
    [.6, (t, p) => { fill(INK); lockup('reads', p * 2, PAPER, INK, PAPER); }],
    [1.8, t => { tunnel(t); coin(W / 2, H / 2, U * .1, PAPER, INK, Math.sin(t * 2) * .5); }],
    [.6, (t, p) => { fill(PAPER); lockup('remembers', p * 2, INK, PAPER, INK); }],
    [2.6, (t, p) => memory(t, p)],
    [.6, (t, p) => { fill(INK); lockup('guards', p * 2, LIME, INK, PAPER); }],
    [1.6, t => { rings(t); coin(W / 2, H / 2, U * .1, PAPER, INK, Math.sin(t * 3) * .6); }],
    [2.6, (t, p) => chat(p)],
    [1.4, t => { letters(t); coin(W / 2, H / 2, U * .09, INK, PAPER); }],
    [2.4, (t, p) => { fill(INK); lockup('torchnova', p * 1.4, LIME, INK, PAPER); const k = out(p * 2.2 - .7); g.strokeStyle = LIME; g.lineWidth = 3; const d = U * .085; font(U * .075); const x = W / 2 - (d + 16 + g.measureText('torchnova').width) / 2 + d / 2; if (k > 0 && k < 1) for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; g.beginPath(); g.moveTo(x + Math.cos(a) * d * (.6 + k * .5), H / 2 + Math.sin(a) * d * (.6 + k * .5)); g.lineTo(x + Math.cos(a) * d * (.7 + k * .9), H / 2 + Math.sin(a) * d * (.7 + k * .9)); g.stroke(); } }]
  ];
  const stats = (t, p) => { fill(INK); g.save(); g.globalAlpha = .28; tunnel(t * .5); g.restore(); const bw = W * .34, base = H * .86;
    [[12.2, '2025', PAPER, .2], [19.2, '2026', LIME, .56]].forEach(([v, label, col, x], i) => { const k = out(p * 3 - i * .5), h = v / 19.2 * H * .62 * k; g.fillStyle = col; g.beginPath(); g.roundRect(W * x - bw * .25, base - h, bw * .9, h, 16); g.fill(); g.fillStyle = INK; font(Math.min(64, W * .1)); g.textBaseline = 'top'; if (k > .4) g.fillText((v * k).toFixed(1) + '%', W * x - bw * .25 + 20, base - h + 18); g.fillStyle = PAPER; font(16, 500); g.fillText(label, W * x - bw * .25, base + 14); }); };
  const work = t => { waves(t); coin(W / 2, H / 2, Math.min(W, H) * .2, PAPER, INK); };
  const guard = t => { rings(t * .6); coin(W / 2, H / 2, Math.min(W, H) * .24, INK, LIME); };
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
  /* the three promises on the home page, each with its own picture */
  /* does the work: four jobs, finished one after another */
  const doing = board(INK, (t, p) => { [['Renewal', 'Cole’s Bakery'], ['Referral', 'Maria L.'], ['Contract', 'Northfield Supply'], ['Reminder', 'Delta Movers']].forEach(([a, b], i) => {
    const y = 24 + i * 122, q = Math.min(1, Math.max(0, p * 5 - i)), done = q >= 1;
    box(20, y, 560, 104, done ? LIME : '#1d1d1a', 22); say(a, 50, y + 37, 32, done ? INK : PAPER, 600); say(b, 50, y + 75, 24, done ? '#2f3022' : '#8e8f84');
    if (done) { box(496, y + 26, 52, 52, INK, 26); tick(520, y + 51, LIME, out((p * 5 - i - 1) * 3)); }
    else { box(360, y + 46, 190, 12, '#33342e', 6); if (q > 0) box(360, y + 46, Math.max(12, 190 * q), 12, LIME, 6); } }); });
  /* guards your data: an email on its way out, the private line covered before it leaves */
  const shield = board(LIME, (t, p) => { const cover = out(p * 2.6 - .7), gone = out(p * 3.4 - 2.1), x = 40 + gone * 14;
    box(x, 36, 520, 360, PAPER, 26); say('To: a supplier', x + 36, 90, 26, '#62635a'); g.fillStyle = '#d6d6cc'; g.fillRect(x + 36, 124, 448, 2);
    say('Here are the details', x + 36, 172, 32, INK); say('for Friday’s order.', x + 36, 214, 32, INK);
    say('Account 4021 7789 032', x + 36, 290, 32, INK, 600);
    if (cover > 0) { box(x + 26, 264, 448 * cover, 54, INK, 12); if (cover > .9) say('Kept private', x + 250, 291, 27, LIME, 600, 'center'); }
    box(x + 36, 340, 250, 10, '#d6d6cc', 5); box(x + 36, 364, 180, 10, '#d6d6cc', 5);
    const done = gone > .05; box(40, 424, 520, 72, INK, 36); say(done ? 'Sent without the account number' : cover > 0 ? 'Removing the account number' : 'Checking before it goes', 300, 461, 27, done ? LIME : PAPER, 600, 'center'); });
  /* asks first: the reply waits until a finger says yes */
  const approval = board('#e4e4dc', (t, p) => { const press = p > .55, fly = out(p * 3.2 - 2), y = 40 - fly * 14;
    box(40, y, 520, 290, '#fffffa', 26); say('Reply to Dana', 76, y + 56, 32, INK, 600); say(press ? 'Approved by you' : 'Not sent yet', 76, y + 98, 25, '#62635a');
    ['Your renewal is ready', 'ahead of Friday.'].forEach((l, i) => say(l, 76, y + 168 + i * 44, 32, INK));
    box(40, 362, 520, 92, press ? INK : LIME, 46); say(press ? 'Sent' : 'Yes, send it', 300, 409, 34, press ? LIME : INK, 600, 'center'); if (press) tick(232, 409, LIME, out((p - .55) * 8));
    if (p < .72) { const m = out(p * 2.4), cx = 520 - 120 * m, cy = 540 - 122 * m, r = press && p < .62 ? 24 : 32; g.globalAlpha = .9; g.fillStyle = 'rgba(12,12,11,.22)'; g.beginPath(); g.arc(cx, cy, r + 12, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(cx, cy, r * .55, 0, 7); g.fill(); g.globalAlpha = 1; } });
  const KIT = { doing: [6, doing], shield: [5.5, shield], approval: [5, approval], stats: [5, stats], work: [4, work], guard: [4, guard], ask: [4.5, ask], memory: [6, memory], letters: [30, letters], insurance: [7, insurance], legal: [8, legal], health: [7, health], finance: [7, finance], insisor: [8, insisor] };
  const TOTAL = SHOTS.reduce((a, s) => a + s[0], 0);
  const one = KIT[c.dataset.shot], draw = time => { if (one) return one[1](time, (time % one[0]) / one[0]); let t = time % TOTAL; for (const [len, fn] of SHOTS) { if (t < len) return fn(time, t / len); t -= len; } };
  let clock = still ? (one ? one[0] * .8 : TOTAL - .2) : 0, last = 0;
  c.at = s => { clock = s; draw(s); }; if (!one) window.filmAt = s => { seen = false; c.at(s); };
  const loop = ms => { if (seen && c.clientWidth && (!c.closest('.sub') || c.closest('.show'))) { if (Math.abs(c.clientWidth - W) > 1) size(); clock += Math.min(.05, (ms - last) / 1000 || 0); draw(clock); } last = ms; if (!still) requestAnimationFrame(loop); };
  size(); addEventListener('resize', () => { size(); draw(clock); }); new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(c);
  document.fonts.ready.then(() => { if (still) draw(clock); else requestAnimationFrame(loop); });
});

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* headlines, cards and photos arrive as you reach them */
if (!calm) { const io = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }), { threshold: .12 });
  document.querySelectorAll('.head, .center, .three li, .trio3 figure, .ind li, .night .job, .log, .split>div, .deed').forEach((e, i) => { e.classList.add('rise'); e.style.setProperty('--d', (i % 4) * 90 + 'ms'); io.observe(e); }); }
/* the big words move with your scroll */
const bands = [...document.querySelectorAll('.band p')], slide = () => bands.forEach((p, i) => { const r = p.parentNode.getBoundingClientRect(); p.style.transform = `translateX(${(i % 2 ? -1 : 1) * (innerHeight - r.top) * .35 - (i % 2 ? 0 : p.scrollWidth / 2)}px)`; });
if (!calm) { addEventListener('scroll', () => requestAnimationFrame(slide), { passive: true }); slide(); }
