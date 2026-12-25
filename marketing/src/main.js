const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)], still = matchMedia('(prefers-reduced-motion: reduce)').matches, press = (b, i) => b.forEach((x, n) => x.setAttribute('aria-pressed', n === i));
const bar = $('header'), over = bar.classList.contains('over'), roll = () => { if (over) bar.classList.toggle('over', scrollY < 40 && !bar.classList.contains('open')); }; addEventListener('scroll', roll, { passive: true }); roll();
/* the header takes the colour of whatever is under it: black over black, white over white */
const lum = (r, g, b) => r * .299 + g * .587 + b * .114;
const under = () => { for (const el of document.elementsFromPoint(8, bar.offsetHeight + 2)) { if (bar.contains(el)) continue; if (el.closest('.night, .hero, .lead, .cta, footer')) return true;
  if (el.tagName === 'CANVAS') { const g = el.getContext('2d'); if (g) { const [r, gr, b, a] = g.getImageData(2, 2, 1, 1).data; if (a > 200) return lum(r, gr, b) < 110; } continue; }
  const c = getComputedStyle(el).backgroundColor.match(/[\d.]+/g); if (c && (c.length < 4 || +c[3] > .5)) return lum(+c[0], +c[1], +c[2]) < 110; } return false; };
let queued = false; const tone = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; bar.classList.toggle('dark', !bar.classList.contains('over') && !bar.classList.contains('open') && under()); }); };
['scroll', 'resize', 'load'].forEach(e => addEventListener(e, tone, { passive: true })); addEventListener('scrollend', tone); tone();

/* menus */
const has = $$('.has'), shut = k => has.forEach(h => h !== k && (h.classList.remove('show'), $('button', h).setAttribute('aria-expanded', false)));
has.forEach(h => { const b = $('button', h), set = v => { shut(h); h.classList.toggle('show', v); b.setAttribute('aria-expanded', v); }; b.onclick = () => set(matchMedia('(hover:hover) and (min-width:861px)').matches ? true : !h.classList.contains('show')); h.onpointerenter = e => e.pointerType === 'mouse' && innerWidth > 860 && set(true); h.onpointerleave = e => e.pointerType === 'mouse' && innerWidth > 860 && set(false); });
$('#menu').onclick = e => { const v = bar.classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', v); e.currentTarget.textContent = v ? 'Close' : 'Menu'; roll(); tone(); };
addEventListener('keydown', e => e.key === 'Escape' && shut()); addEventListener('click', e => !e.target.closest('.has') && shut()); addEventListener('focusin', e => !e.target.closest('.has') && shut());

/* drawings arrive once, when you reach them */
if (!still && 'IntersectionObserver' in window) { document.documentElement.classList.add('anim'); const io = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in-view'); io.unobserve(e.target); } }), { threshold: .2 }); $$('.draw').forEach(e => io.observe(e)); }

/* pick a step, see it */
$$('.tabs').forEach(t => { const b = $$('.pick button', t), p = $$('.pane', t); b.forEach((x, i) => x.onclick = () => { press(b, i); p.forEach((q, n) => q.classList.toggle('on', n === i)); }); });
/* the job walks through its steps as you scroll; clicking a step jumps there */
$$('.job').forEach(job => { const b = $$('.pick button', job), pane = $$('.pane', job), track = document.createElement('div'); let at = 0;
  track.className = 'track'; job.before(track); track.append(job);
  const show = i => { at = i; press(b, i); pane.forEach((q, n) => q.classList.toggle('on', n === i)); };
  const top = () => Math.max(76, (innerHeight - job.offsetHeight) / 2), span = () => track.offsetHeight - job.offsetHeight;
  const follow = () => { if (!track.classList.contains('live')) return; const p = (top() - track.getBoundingClientRect().top) / span(), i = Math.max(0, Math.min(b.length - 1, Math.floor(p * b.length))); if (i !== at) show(i); };
  const fit = () => { track.classList.add('live'); const ok = job.offsetHeight <= innerHeight - 80; track.classList.toggle('live', ok); track.style.height = ok ? `${job.offsetHeight + b.length * innerHeight * .45}px` : ''; job.style.top = ok ? `${top()}px` : ''; follow(); };
  b.forEach((x, i) => x.onclick = () => track.classList.contains('live') ? scrollTo({ top: scrollY + track.getBoundingClientRect().top - top() + (i + .5) / b.length * span(), behavior: still ? 'auto' : 'smooth' }) : show(i));
  addEventListener('scroll', follow, { passive: true }); addEventListener('resize', fit); document.fonts.ready.then(fit); fit(); });
$$('[data-send]').forEach(s => s.onclick = () => { s.textContent = 'Sent'; s.disabled = true; $('[role=status]', s.parentNode).textContent = 'Approved by you, just now.'; });
$$('.ctl [role=group]').forEach(g => { const b = $$('button', g); b.forEach((x, i) => x.onclick = () => press(b, i)); });
$$('[data-learn]').forEach(b => b.onclick = () => { const p = b.parentNode; $('[role=status]', p).textContent = b.dataset.learn; $$('button', p).forEach(x => x.remove()); });
const form = $('#form'); if (form) form.onsubmit = async e => { e.preventDefault(); const note = $('[role=status]', form), btn = $('button', form), d = Object.fromEntries(new FormData(form)); d.phone = ''; d.agreeToPrivacy = d.agreeToPrivacy === 'on'; btn.disabled = true; note.textContent = 'Sending…';
  try { const r = await fetch('/api/demo', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(d) }), j = await r.json(); if (!r.ok || !j.ok) throw new Error(Object.values(j.fieldErrors || {})[0] || j.message); form.reset(); btn.textContent = 'Sent'; note.textContent = 'We have it. We’ll write back.'; }
  catch (x) { btn.disabled = false; note.textContent = (x instanceof TypeError || x instanceof SyntaxError || !x.message) ? 'That didn’t send. Email contact@torchnova.com instead.' : x.message; } };

/* the hero photo's own clouds and river, moving */
const cv = $('#sky'), load = s => new Promise((ok, no) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = no; i.src = s; });
if (cv && !still) (async () => {
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false }); if (!gl) return; const im = [await load(cv.previousElementSibling.src.replace(/w=\d+/, 'w=2000'))], P = gl.createProgram();
  for (const [k, s] of [[gl.VERTEX_SHADER, `#version 300 es
in vec2 p;out vec2 q;void main(){q=p*.5+.5;q.y=1.-q.y;gl_Position=vec4(p,0,1);}`], [gl.FRAGMENT_SHADER, `#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform sampler2D A;uniform vec2 c,v;uniform float t;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float F(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
void main(){vec2 u=c+(q-.5)*v;float top=mix(.40,.26,smoothstep(.42,.6,u.x)),sky=1.-smoothstep(top-.13,top-.02,u.y),riv=smoothstep(.775,.83,u.y)*smoothstep(1.,1.35,length((u-vec2(.15,1.))/vec2(.17,.13)));vec2 w=vec2(.03*sky+.035*riv,(n(u*vec2(14,60)+t*.25)-.5)*.007*riv);float k=t*mix(.06,.2,riv)+n(u*5.)*.6,a=fract(k),b=fract(k+.5);
o=vec4(mix(texture(A,u-w*(a-.5)).rgb,texture(A,u-w*(b-.5)).rgb,abs(a*2.-1.)),1);}`]]) { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) return; gl.attachShader(P, x); }
  gl.linkProgram(P); gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(P, 'p'), U = Object.fromEntries(['A', 'c', 'v', 't'].map(k => [k, gl.getUniformLocation(P, k)])); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  im.forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, x); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const e of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, e, gl.CLAMP_TO_EDGE); }); gl.uniform1i(U.A, 0);
  const size = () => { const d = Math.min(devicePixelRatio || 1, 1.75), W = cv.clientWidth, H = cv.clientHeight, ar = W / H, r = im[0].width / im[0].height, w = Math.min(1, ar / r) / 1.03, z = Math.min(1, r / ar) / 1.03; cv.width = W * d; cv.height = H * d; gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.v, w, z); gl.uniform2f(U.c, Math.min(1 - w / 2, Math.max(w / 2, ar < 1 ? .36 : .5)), Math.min(1 - z / 2, Math.max(z / 2, .5))); }; addEventListener('resize', size); size();
  let seen = true; new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(cv); const loop = () => { if (seen) { gl.uniform1f(U.t, performance.now() / 1000); gl.drawArrays(gl.TRIANGLES, 0, 3); cv.classList.add('on'); } requestAnimationFrame(loop); }; loop();
})().catch(() => {});
