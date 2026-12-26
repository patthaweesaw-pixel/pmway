/* PMway scene: riverside school, live clock, sky and weather, with Mocha and Namtan. Canvas layers, paused when off screen. */
const CLOCK=[81.2,296.1,25.1];              // centre and radius of the clock face on the stage (390 x 580)
const CATW=226,CATH=CATW*1.2;               // one cat's picture frame on the stage
const CATS=[{k:'mocha',name:'มอคค่า',cx:176,foot:528,side:-1,ph:0},{k:'namtan',name:'น้ำตาล',cx:293,foot:531,side:1,ph:1.9}];
const HATS=['school','santa','party','straw','astro'];
class Scene {
  constructor() {
    const $ = i => document.getElementById(i); this.E = {}; ['l0','l1','l2','l3','far','back','cat','front'].forEach(k => { this.E[k] = $('s-' + k); }); this.E.scene = $('hero');
    this.on = true; this.hat = null; this.mask = null; this.im = {};
    const im = (k, src) => { const i = new Image(); i.decoding = 'async'; i.src = src; this.E[k] = i; }; im('iL', 'lantern.webp'); im('iS', 'star.webp'); im('iF', 'fish.webp');
    for (const c of CATS) for (const p of ['tail','body','arm','collar','head']) this.part(c.k, p);
    this.st = CATS.map((c, i) => ({ pw: 0, blinkAt: 2 + i * 1.3, waveAt: 6 + i * 7 })); this.sp = []; this.mx = this.my = this.tx = this.ty = 0;
    this.mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const rnd = (a, b) => a + Math.random() * (b - a), A = (n, f) => Array.from({ length: n }, f);
    this.stars = A(120, () => ({ x: rnd(0, 390), y: rnd(0, 300), z: rnd(.3, 1), p: rnd(0, 6) }));
    this.lan = A(10, (_, i) => ({ x: (i * 61) % 400 - 5, z: [.2,.55,.3,.8,.42,.25,.65,.35,.5,.28][i], u: (i * .37) % 1, s: rnd(.03, .05), w: rnd(0, 6) }));
    this.fly = A(26, () => ({ x: rnd(0, 390), y: rnd(430, 545), p: rnd(0, 9), z: rnd(.5, 1.4) }));
    this.but = A(5, (_, i) => ({ x: rnd(20, 370), y: rnd(420, 520), p: i * 1.7, c: ['#FF8FB5','#FFD34D','#8FD0F5','#FFFFFF','#FFB07A'][i] }));
    this.petal = A(16, () => ({ x: rnd(0, 390), u: rnd(0, 1), p: rnd(0, 6), s: rnd(.03, .06), c: ['#FFB3CD','#FFE08A','#FFFFFF'][Math.floor(rnd(0, 3))] }));
    this.drops = A(150, () => ({ x: rnd(-20, 410), y: rnd(-40, 580), z: rnd(.35, 1.6) }));
    this.mote = A(90, () => ({ x: rnd(0, 390), y: rnd(120, 570), z: rnd(.4, 2), p: rnd(0, 6) }));
    this.glint = A(26, () => ({ x: rnd(0, 96), y: rnd(505, 560), p: rnd(0, 6), w: rnd(4, 14) }));
    this.planes = [{ y: 238, z: .8, s: 16, o: .1 }, { y: 268, z: .5, s: 23, o: .55 }, { y: 214, z: .6, s: 19, o: .8 }];
    const sc = this.E.scene;
    if (sc) sc.addEventListener('pointermove', e => { const b = sc.getBoundingClientRect(); this.tx = ((e.clientX - b.left) / b.width - .5) * 2; this.ty = ((e.clientY - b.top) / b.height - .5) * 2; this.lastP = performance.now(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(v => { this.vis = v[0].isIntersecting; this.kick(); }).observe(sc); else this.vis = true;
    document.addEventListener('visibilitychange', () => this.kick());
  }
  part(c, p) { const k = c + '-' + p; if (!this.im[k]) { const i = new Image(); i.decoding = 'async'; i.src = k + '.webp'; this.im[k] = i; } return this.im[k]; }
  kick() {
    if (this.run || !this.vis || !this.on || document.hidden) return; this.run = true; this.pt = 0; this.ln = 0; let slow = 0;
    const loop = n => {
      if (!this.vis || !this.on || document.hidden) { this.run = false; return; }
      if (this.mq.matches) { this.draw(n / 1000); setTimeout(() => loop(performance.now()), 800); return; }
      if (this.half && n - this.ln < 30) { requestAnimationFrame(loop); return; }
      if (this.ln && !this.half) { slow += n - this.ln > 24 ? 1 : slow > 0 ? -.5 : 0; if (slow > 45) this.half = true; }
      this.ln = n; this.draw(n / 1000); requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  /* a tap: that cat hops, waves and rings its bell */
  ring(i) {
    this.st[i].pw = 1; const c = CATS[i], cols = i ? ['#8FD0F5','#FFFFFF','#FFC94A'] : ['#FF8FB5','#27B45C','#FFC21F'];
    for (let n = 0; n < 34; n++) { const a = Math.random() * 6.283, v = 50 + Math.random() * 120; this.sp.push({ x: c.cx, y: c.foot - 78, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 70, l: 1, k: .6 + Math.random() * .5, t: n % 3, c: cols[n % 3], r: Math.random() * 6, s: 3 + Math.random() * 4 }); }
  }
  dot(g, x, y, r, col, a) { if (!this.gl) this.gl = {}; let s = this.gl[col]; if (!s) { s = document.createElement('canvas'); s.width = s.height = 64; const q = s.getContext('2d'), d = q.createRadialGradient(32, 32, 0, 32, 32, 32), m = col[0] === '~', k = m ? col.slice(1) : col; d.addColorStop(0, m ? k : '#FFFFFF'); d.addColorStop(m ? .2 : .18, m ? k + 'CC' : k); d.addColorStop(.45, k + '55'); d.addColorStop(1, k + '00'); q.fillStyle = d; q.fillRect(0, 0, 64, 64); this.gl[col] = s; } g.globalAlpha = Math.max(0, Math.min(1, a)); g.drawImage(s, x - r, y - r, r * 2, r * 2); }
  pic(g, im, x, y, w, rot, a) { if (!im || !im.naturalWidth) return; const h = w * im.naturalHeight / im.naturalWidth; g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(rot); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore(); }
  flower(g, x, y, r, col, rot, a, n = 5) { g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(rot); g.fillStyle = col; for (let i = 0; i < n; i++) { const b = i * 6.283 / n; g.beginPath(); g.arc(Math.cos(b) * r * .62, Math.sin(b) * r * .62, r * .52, 0, 7); g.fill(); } g.fillStyle = col === '#FFFFFF' ? '#FFC94A' : '#FFFFFFCC'; g.beginPath(); g.arc(0, 0, r * .34, 0, 7); g.fill(); g.restore(); }
  /* one cat from its still parts, posed live. k = pixels per stage unit */
  paintCat(g, i, k, ox, oy, t, still) {
    const c = CATS[i], s = this.st[i], q = still ? 0 : Math.min(1, s.pw), w = CATW * k, h = CATH * k, u = w / 5.5, sin = Math.sin, D = Math.PI / 180, a = still ? 0 : t * 1.57 + c.ph;
    const hop = -Math.abs(sin(q * 6.28)) * 13 * q * k, X = ox + (c.cx - CATW / 2) * k, Y = oy + (c.foot - CATH * .957) * k + hop;
    const P = (x, z, y = 0) => [X + (x + 2.75) * u, Y + h - ((z + .25) * .996 + y * .087 + .0) * u], br = still ? 0 : .008 * sin(2 * a), foot = P(0, .1);
    const put = (n, piv, rot, dx = 0, dy = 0) => { const im = this.part(c.k, n); if (!im.naturalWidth) return; g.save(); g.translate(foot[0], foot[1]); g.scale(1 + br * .5, 1 + br); g.translate(-foot[0], -foot[1]); if (piv) { g.translate(piv[0] + dx, piv[1] + dy); g.rotate(rot * D); g.translate(-piv[0], -piv[1]); } g.drawImage(im, X, Y, w, h); g.restore(); };
    const wave = q > .06 || (!still && t > s.waveAt && t < s.waveAt + 1.7); if (!still && t > s.waveAt + 1.7) s.waveAt = t + 9 + Math.random() * 8;
    put('tail', P(c.side * .85, .45, .7), still ? 0 : c.side * (4 * sin(1.6 * a) + 8 * q * sin(t * 14)));
    put('body');
    if (wave && this.part(c.k, 'up').naturalWidth) put('up', P(c.side * .72, 1.75, -.6), 9 * sin(t * 13)); else { this.part(c.k, 'up'); put('arm'); }
    put('collar', P(0, 2.3, -.4), still ? 0 : 1.2 * sin(2 * a) + 7 * q * sin(t * 22));
    const hr = still ? 0 : 2.6 * sin(a) + c.side * 3 * q, hp = P(0, 2.5, -.3), hx = still ? 0 : 1.1 * sin(a + .8) * k, hy = still ? 0 : .7 * sin(2 * a + .5) * k;
    let shut = false; if (!still) { const v = t - s.blinkAt; if (v > .15) s.blinkAt = t + 2.4 + Math.random() * 3.6; else if (v > 0) shut = true; }
    const hc = this.part(c.k, 'headc'); put(shut && hc.naturalWidth ? 'headc' : 'head', hp, hr, hx, hy);
    if (this.mask) put(this.mask, hp, hr, hx, hy); if (this.hat) put(this.hat, hp, hr, hx, hy);
  }
  cats(t, still, S) {
    const cv = this.E.cat, dpr = Math.min(3, window.devicePixelRatio || 1), K = this.k() * dpr, cw = Math.round(390 * K), ch = Math.round(340 * K);
    if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
    const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cw, ch); g.imageSmoothingQuality = 'high';
    for (let i = 0; i < 2; i++) this.paintCat(g, i, K, 0, -240 * K, t, still);
    const tint = S.X === 3 ? 'rgba(20,28,64,.22)' : S.T === 3 ? 'rgba(16,30,92,.12)' : S.T === 2 ? 'rgba(255,128,60,.09)' : S.T === 0 ? 'rgba(255,150,190,.06)' : '';
    if (tint) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = tint; g.fillRect(0, 0, cw, ch); g.globalCompositeOperation = 'source-over'; }
  }
  k() { return parseFloat(document.documentElement.style.getPropertyValue('--s')) || 1; }
  draw(t) {
    const E = this.E, S = this.sim; if (!S || !E.front || !E.cat) return;
    const dt = Math.min(.05, t - (this.pt || t)); this.pt = t; const still = this.mq.matches, sin = Math.sin, cos = Math.cos;
    if (!this.lastP || performance.now() - this.lastP > 1600) { this.tx = still ? 0 : sin(t * .45) * .8; this.ty = still ? 0 : sin(t * .31) * .35; }
    this.mx += (this.tx - this.mx) * .05; this.my += (this.ty - this.my) * .05; for (const s of this.st) { s.pw *= Math.pow(.32, dt); if (s.pw < .01) s.pw = 0; }
    const mv = (n, k) => { if (E[n]) E[n].style.transform = `translate3d(${(-this.mx * k).toFixed(2)}px,${(-this.my * k * .5).toFixed(2)}px,0)`; };
    mv('l0', 2); mv('l1', 5); mv('far', 6); mv('l2', 7); mv('back', 7); { const z = this.k() * (window.devicePixelRatio || 1), n = v => Math.round(v * z) / z; E.l3.style.transform = `translate3d(${n(-this.mx * 5)}px,${n(-this.my * 2.5)}px,0)`; } mv('front', 14);
    const ctx = n => { const g = E[n].getContext('2d'); g.setTransform(2, 0, 0, 2, 48, 48); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(-24, -24, 438, 628); return g; };
    const F = ctx('far'), B = ctx('back'), G = ctx('front');
    if (S.night && !S.wet) { const k = S.clear ? 1 : .25; for (const s of this.stars) this.dot(F, s.x, s.y, 1.2 + s.z * 3, s.z > .8 ? '#BFE0FF' : '#FFF1C4', k * s.z * (.55 + .45 * sin(t * 2 + s.p * 3)));
      for (let i = 0; i < 2; i++) { const u = (t * .16 + i * .5) % 1; if (u < .16 && S.clear) { const q = u / .16, x = 360 - i * 90 - q * 230, y = 40 + i * 60 + q * 105; for (let j = 0; j < 16; j++) this.dot(F, x + j * 5, y - j * 2.3, 6 - j * .33, '#DDEBFF', (1 - j / 16) * sin(q * 3.14)); } } }
    // the school clock tells the real time
    { const [x, y, r] = CLOCK, d = new Date(this.now ? this.now() : Date.now()), m = (d.getUTCMinutes() + d.getUTCSeconds() / 60), h = (d.getUTCHours() + 7) % 12 + m / 60, H = (a, l, w, c) => { B.strokeStyle = c; B.lineWidth = w; B.lineCap = 'round'; B.beginPath(); B.moveTo(x - sin(a) * l * .16, y + cos(a) * l * .16); B.lineTo(x + sin(a) * l, y - cos(a) * l); B.stroke(); };
      if (S.night || S.T === 2) { B.globalCompositeOperation = 'lighter'; this.dot(B, x, y, 52 + 4 * sin(t * 2), '#FFD98A', S.night ? .5 : .25); B.globalCompositeOperation = 'source-over'; } B.globalAlpha = 1;
      H(h * Math.PI / 6, r * .52, 3.2, '#2B3440'); H(m * Math.PI / 30, r * .78, 2.2, '#2B3440'); H(d.getUTCSeconds() * Math.PI / 30, r * .8, .9, '#E4544F'); B.fillStyle = '#E4544F'; B.beginPath(); B.arc(x, y, 2.2, 0, 7); B.fill();
      const p = (t * .5) % 1; if (!still) { B.globalAlpha = (1 - p) * .55; B.strokeStyle = '#FFFFFF'; B.lineWidth = 2; B.beginPath(); B.arc(x, y, r + 6 + p * 10, 0, 7); B.stroke(); B.globalAlpha = 1; } }
    if (!S.wet) for (const q of this.glint) { const a = Math.pow(.5 + .5 * sin(t * 1.8 + q.p * 4), 6); if (a > .05 && q.x < 100 - (q.y - 505) * 1.3) { B.globalAlpha = a * (S.night ? .55 : .8); B.fillStyle = S.night ? '#9CC8FF' : '#FFFFFF'; B.beginPath(); B.ellipse(q.x + sin(t + q.p) * 4, q.y, q.w * .5, .9, 0, 0, 7); B.fill(); } }
    { const u = (t * .15) % 1; if (u < .26 && !S.wet) { const q = u / .26; this.pic(B, E.iF, 8 + q * 62, 522 - sin(q * 3.14) * 58, 28, -1 + q * 2, sin(q * 3.14) > .12 ? 1 : 0); } }
    // evening lanterns
    if (!S.wet && S.T > 1) for (const l of this.lan) { l.u = (l.u + dt * l.s * (.6 + l.z * .6)) % 1; const y = 480 + l.z * 70 - l.u * (420 + 200 * l.z), x = l.x + sin(t * .6 + l.w) * 16 * l.z, w = 9 + 20 * l.z, a = Math.min(1, l.u * 7) * Math.min(1, (1 - l.u) * 5) * .9 * (x < 225 ? Math.max(0, Math.min(1, (y - 205) / 70)) : 1); F.globalCompositeOperation = 'lighter'; this.dot(F, x, y + 2, w * 1.9, '#FFA53D', .5 * a); F.globalCompositeOperation = 'source-over'; this.pic(F, E.iL, x, y, w, sin(t * .8 + l.w) * .12, a); }
    // paper planes from the classrooms
    if (!S.wet) for (const b of this.planes) { const u = (t / b.s + b.o) % 1, x = -60 + u * 510, y = b.y + sin(u * 9) * 22 * b.z - u * 34, r = cos(u * 9) * .22 - .12, z = b.z; B.setLineDash([2, 5]); B.globalAlpha = .7; B.strokeStyle = '#FFFFFF'; B.lineWidth = 1.4 * z; B.beginPath(); for (let j = 1; j < 9; j++) { const v = u - j * .012, px = -60 + v * 510, py = b.y + sin(v * 9) * 22 * z - v * 34; j > 1 ? B.lineTo(px - 14 * z, py) : B.moveTo(px - 14 * z, py); } B.stroke(); B.setLineDash([]);
      B.save(); B.globalAlpha = 1; B.translate(x, y); B.rotate(r); B.scale(z, z); const T = (c, ...p) => { B.fillStyle = c; B.beginPath(); p.forEach((q, i) => i ? B.lineTo(...q) : B.moveTo(...q)); B.closePath(); B.fill(); }; T('#FFFFFF', [24, -4], [-18, -14], [-9, 0]); T('#C9DAEE', [24, -4], [-9, 0], [-11, 12]); T('#EAF2FB', [24, -4], [-9, 0], [-20, 6]); B.restore(); }
    // petals on the breeze
    if (S.clear && !S.night) for (const p of this.petal) { p.u = (p.u + dt * p.s) % 1; const x = (p.x + p.u * 150 + sin(t + p.p) * 12) % 410, y = 190 + p.u * 370; B.globalAlpha = Math.min(1, p.u * 6, (1 - p.u) * 6) * .9; B.fillStyle = p.c; B.beginPath(); B.ellipse(x, y, 3.6, 2, t * 1.4 + p.p, 0, 7); B.fill(); }
    this.cats(t, still, S);
    // butterflies by day, fireflies after dark
    if (!S.wet && !S.dust && !S.night) for (const b of this.but) { const x = b.x + sin(t * .4 + b.p) * 60, y = b.y + sin(t * .9 + b.p * 2) * 22, f = Math.abs(sin(t * 9 + b.p)); G.save(); G.globalAlpha = .95; G.translate(x, y); G.rotate(sin(t + b.p) * .4); G.fillStyle = b.c; for (const s of [-1, 1]) { G.beginPath(); G.ellipse(s * 3.4 * (.35 + .65 * f), -1.5, 3.6 * (.35 + .65 * f), 4.2, s * .5, 0, 7); G.ellipse(s * 2.6 * (.35 + .65 * f), 3, 2.4 * (.35 + .65 * f), 2.8, 0, 0, 7); G.fill(); } G.fillStyle = '#4A3A30'; G.fillRect(-.6, -4, 1.2, 8); G.restore(); }
    if (!S.wet && S.T > 1) for (const p of this.fly) { G.globalCompositeOperation = 'lighter'; this.dot(G, p.x + sin(t * .5 + p.p) * 24, p.y + cos(t * .7 + p.p * 2) * 16, 5 * p.z, '#D8FF7A', Math.pow(.5 + .5 * sin(t * 1.5 + p.p * 3), 2) * .8); }
    G.globalCompositeOperation = 'source-over'; this.sp = this.sp.filter(p => p.l > 0).slice(-160);
    for (const p of this.sp) { p.l -= dt * p.k; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 110 * dt; const a = Math.max(0, p.l); if (p.t === 2) this.pic(G, E.iS, p.x, p.y, p.s * 2.4, p.r + t * 3, a); else this.flower(G, p.x, p.y, p.s, p.c, p.r + t * 2, a, p.c === '#27B45C' ? 4 : 5); }
    // weather
    if (S.wet) for (const d of this.drops) { d.y += dt * (420 + 420 * d.z); d.x -= dt * 46 * d.z; if (d.y > 590) { d.y = -30; d.x = Math.random() * 430; } const g = d.z > 1 ? G : B, cx = (d.x - 236) / 158, cy = (d.y - 428) / 140; if (d.z > 1 && cx * cx + cy * cy < 1) continue; g.globalCompositeOperation = 'source-over'; g.globalAlpha = .25 + .35 * d.z; g.strokeStyle = '#E3F0FF'; g.lineWidth = .7 + d.z; g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(d.x - 2.4 * d.z, d.y + 13 + 14 * d.z); g.stroke(); }
    if (S.dust) { for (let i = 0; i < 9; i++) this.dot(i % 2 ? G : B, ((i * 71 + t * (6 + i * 2)) % 560) - 85, 200 + i * 42, 130, '~#C08B4E', S.dust > 1 ? .34 : .2); for (const m of this.mote) this.dot(m.z > 1.2 ? G : B, (m.x + t * 14 * m.z) % 450 - 25, m.y + sin(t + m.p) * 9, 2.6 * m.z, '~#8E5F2C', .7); }
  }
}
