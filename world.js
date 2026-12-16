import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { LAND } from './land.js';

const $ = s => document.querySelector(s);
const BA = window.BA || { unlock() {}, toast() {}, confetti() {} };
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };

/* ---------------- quests ---------------- */
const Q = [
  { id: 'origin', n: 'Origin', place: 'Karachi', yr: '2019', lat: 24.86, lon: 67.0, xp: 100, c: 0xff6a3d,
    s: 'Every legend starts somewhere. Mine starts at FAST NUCES Karachi, studying computer science, where SayabiDevs is born as a startup from the class of 2019.', img: 'assets/img/fast-sayabidevs.webp' },
  { id: 'intern', n: 'The Intern', place: 'New York', yr: '2023', lat: 40.3, lon: -75.6, xp: 100, c: 0x7cc4ff,
    s: 'First contact with Wall Street. As a JPMorgan Chase software engineering intern I built an interface on a live stock price feed and visual displays for traders.', img: 'assets/fame/f53-s.webp' },
  { id: 'architect', n: 'The Architect', place: 'Abu Dhabi', yr: '2023 – 2025', lat: 24.45, lon: 54.38, xp: 100, c: 0x7cc4ff,
    s: 'Built the ADGM website and its five subsites from scratch with hundreds of reusable components, then led the migration from Sitecore to Optimizely. Certified Optimizely developer unlocked.', img: 'assets/fame/f38-s.webp' },
  { id: 'voice', n: 'The Voice', place: 'Across Pakistan', yr: '2023 – 2026', lat: 31.55, lon: 74.34, xp: 100, c: 0xd7a6ff,
    s: 'From GDSC Punjab University and NED AI Club to Tech Titans and the HHS AI Spark finale: talks on AI, careers and shipping real products.', img: 'assets/img/hhs-stage.webp' },
  { id: 'leader', n: 'The Leader', place: 'London', yr: '2025 – now', lat: 51.5, lon: -0.12, xp: 100, c: 0x7cc4ff,
    s: 'Team Lead at Glidesk UK. Ten engineers across UI, backend and QA, building HR, payroll, finance and facial-recognition attendance, while running the client relationship.', img: 'assets/img/glidesk-logo.webp', logo: 1 },
  { id: 'legend', n: 'The Legend', place: 'Times Square', yr: 'Twice', lat: 42.2, lon: -71.4, xp: 150, c: 0xff4fd8,
    s: 'The only Pakistani, and the youngest mentor, featured twice by Topmate on a Times Square billboard. Top 1% mentor worldwide, 153 sessions, 5.0 from 49 ratings.', img: 'assets/img/times-square.webp' },
  { id: 'traveller', n: 'The Traveller', place: 'Baku', yr: 'Side quest', lat: 40.41, lon: 49.87, xp: 100, c: 0x7ee0b0,
    s: 'Flame Towers at sunset and the stone lanes of the Old City. New places reset how I think about problems.', img: 'assets/img/travel-baku-old-city.webp' },
  { id: 'founder', n: 'Final quest: The Founder', place: 'SayabiDevs HQ', yr: '2027', lat: 24.86, lon: 67.0, xp: 300, c: 0xffd166, boss: 1,
    s: 'The boss level. SayabiDevs goes full speed: AI agents and automation for clients, MeetingMind in January, then SocietyOS, ServeOS and RentOS. The next chapter needs a co-op player. That could be you.', img: 'assets/img/sayabidevs-logo.webp', logo: 1 },
];
let done = new Set(store.get('ba-quests', []));
let xp = Q.filter(q => done.has(q.id)).reduce((a, q) => a + q.xp, 0);

/* ---------------- sound ---------------- */
let AC = null, master = null, soundOn = store.get('ba-sound', true);
const initAudio = () => {
  if (AC) return; try {
    AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = soundOn ? .9 : 0; master.connect(AC.destination);
    const pad = AC.createGain(); pad.gain.value = .035; const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; pad.connect(lp); lp.connect(master);
    [55, 82.4, 110.3, 164.8].forEach((f, i) => { const o = AC.createOscillator(); o.type = i % 2 ? 'triangle' : 'sine'; o.frequency.value = f; o.detune.value = (i - 1.5) * 6; o.connect(pad); o.start(); });
    const lfo = AC.createOscillator(), lg = AC.createGain(); lfo.frequency.value = .07; lg.gain.value = 350; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
  } catch { AC = null; }
};
const tone = (f, t0, d, type = 'triangle', g = .12) => { if (!AC) return; const o = AC.createOscillator(), gn = AC.createGain(); o.type = type; o.frequency.value = f; gn.gain.setValueAtTime(0, AC.currentTime + t0); gn.gain.linearRampToValueAtTime(g, AC.currentTime + t0 + .02); gn.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + t0 + d); o.connect(gn); gn.connect(master); o.start(AC.currentTime + t0); o.stop(AC.currentTime + t0 + d + .05); };
const chime = (big) => { [523.3, 659.3, 784, 1046.5, big ? 1318.5 : 0].forEach((f, i) => f && tone(f, i * .08, big ? 1.4 : .9)); };
const whoosh = (d = 1.2) => { if (!AC) return; const len = AC.sampleRate * d, b = AC.createBuffer(1, len, AC.sampleRate), ch = b.getChannelData(0); for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / len); const s = AC.createBufferSource(), bp = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = b; bp.type = 'bandpass'; bp.Q.value = 1.2; bp.frequency.setValueAtTime(300, AC.currentTime); bp.frequency.exponentialRampToValueAtTime(2400, AC.currentTime + d * .6); bp.frequency.exponentialRampToValueAtTime(400, AC.currentTime + d); g.gain.value = .18; s.connect(bp); bp.connect(g); g.connect(master); s.start(); };
const blip = () => tone(880, 0, .12, 'sine', .06);

/* ---------------- scene ---------------- */
const host = $('#world'), cv = $('#wcv');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { host.classList.add('nogl'); throw e; }
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x02060a); scene.fog = new THREE.FogExp2(0x02060a, .006);
const camera = new THREE.PerspectiveCamera(70, 1, .01, 400); camera.position.set(0, 0, 16);
const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), .75, .5, .32); composer.addPass(bloom); composer.addPass(new OutputPass());

const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();

// stars
{
  const n = 5000, p = new Float32Array(n * 3), col = new Float32Array(n * 3), cs = [new THREE.Color(0xffffff), new THREE.Color(0x9ccfff), new THREE.Color(0xffc9a8)];
  for (let i = 0; i < n; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(40 + Math.random() * 120); p.set([v.x, v.y, v.z], i * 3); const c = cs[i % 3]; col.set([c.r, c.g, c.b], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const stars = new THREE.Points(g, new THREE.PointsMaterial({ size: .5, map: glowTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  stars.name = 'stars'; scene.add(stars);
  [[0xff6a3d, -60, 20, -120, 90], [0x3a6bff, 70, -30, -140, 110], [0xb04dff, 10, 50, -160, 80]].forEach(([c, x, y, z, s]) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: c, transparent: true, opacity: .22, depthWrite: false, blending: THREE.AdditiveBlending })); sp.position.set(x, y, z); sp.scale.setScalar(s); scene.add(sp); });
}
// globe
const tilt = new THREE.Group(), spin = new THREE.Group(); tilt.add(spin); scene.add(tilt);
const ll = (lat, lon, r = 1) => { const phi = (90 - lat) * Math.PI / 180, th = (lon + 180) * Math.PI / 180; return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th)); };
spin.add(new THREE.Mesh(new THREE.SphereGeometry(.995, 64, 64), new THREE.MeshBasicMaterial({ color: 0x041018 })));
{
  const n = LAND.length / 2, p = new Float32Array(n * 3), col = new Float32Array(n * 3), a = new THREE.Color(0x4fc3ff), b = new THREE.Color(0xff8a4c);
  for (let i = 0; i < n; i++) { const v = ll(LAND[i * 2 + 1], LAND[i * 2], 1.004); p.set([v.x, v.y, v.z], i * 3); const c = Math.random() < .07 ? b : a; col.set([c.r, c.g, c.b], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  spin.add(new THREE.Points(g, new THREE.PointsMaterial({ size: .022, map: glowTex, vertexColors: true, transparent: true, opacity: .9, depthWrite: false, blending: THREE.AdditiveBlending })));
  for (let lat = -60; lat <= 60; lat += 30) { const pts = []; for (let lon = -180; lon <= 180; lon += 4) pts.push(ll(lat, lon, 1.002)); spin.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x0f3442, transparent: true, opacity: .6 }))); }
}
// atmosphere
scene.add(new THREE.Mesh(new THREE.SphereGeometry(1.12, 64, 64), new THREE.ShaderMaterial({
  transparent: true, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: 'varying vec3 vN;varying vec3 vP;void main(){vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vP=mv.xyz;gl_Position=projectionMatrix*mv;}',
  fragmentShader: 'varying vec3 vN;varying vec3 vP;void main(){float i=pow(clamp(0.62-dot(vN,normalize(-vP)),0.,1.),3.);gl_FragColor=vec4(vec3(.2,.55,1.)*i*.5,i*.5);}'
})));
// orbit ring
{
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.55, .0025, 8, 200), new THREE.MeshBasicMaterial({ color: 0xff6a3d, transparent: true, opacity: .55 }));
  ring.rotation.x = 1.25; ring.rotation.y = .3; ring.name = 'ring'; scene.add(ring);
  const sat = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffd166, blending: THREE.AdditiveBlending, depthWrite: false })); sat.scale.setScalar(.09); ring.add(sat); sat.name = 'sat';
}
// beacons
const hits = [], beacons = [];
Q.forEach((q, i) => {
  const g = new THREE.Group(), n = ll(q.lat, q.lon).normalize(), h = q.boss ? .55 : .22;
  g.position.copy(n); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
  const col = new THREE.Color(q.c);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.0035, .0035, h, 6), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .95 })); beam.position.y = h / 2; g.add(beam);
  const top = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col, blending: THREE.AdditiveBlending, depthWrite: false })); top.position.y = h; top.scale.setScalar(q.boss ? .2 : .1); g.add(top);
  const ring = new THREE.Mesh(new THREE.RingGeometry(.03, .036, 40), new THREE.MeshBasicMaterial({ color: col, transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); ring.rotation.x = -Math.PI / 2; ring.position.y = .004; g.add(ring);
  if (q.boss) { const t = new THREE.Mesh(new THREE.TorusGeometry(.07, .006, 8, 64), new THREE.MeshBasicMaterial({ color: col })); t.position.y = h; t.name = 'portal'; g.add(t); }
  const hit = new THREE.Mesh(new THREE.SphereGeometry(q.boss ? .12 : .07, 8, 8), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = h * .7; hit.userData.i = i; g.add(hit); hits.push(hit);
  spin.add(g); beacons.push({ g, beam, top, ring, col, h });
});
// arcs between claimed quests
const arcs = [];
const addArc = (a, b, anim) => {
  const A = ll(a.lat, a.lon, 1.005), B = ll(b.lat, b.lon, 1.005), M = A.clone().add(B).multiplyScalar(.5), d = A.distanceTo(B);
  M.normalize().multiplyScalar(1 + d * .45);
  const curve = new THREE.QuadraticBezierCurve3(A, M, B), geo = new THREE.TubeGeometry(curve, 80, .0045, 6, false);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffb36b, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false }));
  const total = geo.index.count; geo.setDrawRange(0, anim ? 0 : total); spin.add(m);
  const comet = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffffff, blending: THREE.AdditiveBlending, depthWrite: false })); comet.scale.setScalar(.08); comet.visible = !!anim; spin.add(comet);
  arcs.push({ geo, total, curve, comet, t: anim ? 0 : 1 });
};
const order = () => Q.filter(q => done.has(q.id) && !q.boss);
{ const o = order(); for (let i = 1; i < o.length; i++) addArc(o[i - 1], o[i], false); }

/* ---------------- layout / labels ---------------- */
const labels = $('#wlabels');
labels.innerHTML = Q.map((q, i) => `<button class="wl${q.boss ? ' boss' : ''}" data-i="${i}" tabindex="-1"><i>${q.boss ? '★' : String(i + 1).padStart(2, '0')}</i><span>${q.n.replace('Final quest: ', '')}</span></button>`).join('');
const labEls = [...labels.children];
labEls.forEach(el => el.onclick = () => openQuest(+el.dataset.i));
let W = 1, H = 1, mobile = false;
const resize = () => { W = host.clientWidth; H = host.clientHeight; mobile = W < 760; renderer.setSize(W, H, false); composer.setSize(W, H); bloom.setSize(W, H); camera.aspect = W / H; camera.updateProjectionMatrix(); };
new ResizeObserver(resize).observe(host); resize();

/* ---------------- state + tweens ---------------- */
const view = { z: 16, x: 0, y: 0, fov: 70, rx: .35, ry: -2.4 };   // ry/rx = spin/tilt targets
let target = { ...view }, tweenT = null;
const tween = (to, ms, done) => { const from = { ...view }, t0 = performance.now(); ms = RM ? Math.min(ms, 300) : ms; tweenT = { from, to: { ...view, ...to }, t0, ms, done }; };
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const shortest = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d; };
const baseZ = () => mobile ? 4.8 : 3.4;
const faceQuest = q => { const p = ll(q.lat, q.lon); return { ry: shortest(view.ry, -Math.atan2(p.x, p.z)), rx: Math.max(-1.1, Math.min(1.1, q.lat * Math.PI / 180 - (mobile ? .35 : .12))) }; };

/* ---------------- interaction ---------------- */
let dragging = false, lx = 0, ly = 0, vx = 0, vy = 0, idle = 0, entered = false, moved = 0;
const ray = new THREE.Raycaster(), mv = new THREE.Vector2();
cv.addEventListener('pointerdown', e => { if (!entered) return; dragging = true; moved = 0; lx = e.clientX; ly = e.clientY; vx = vy = 0; cv.setPointerCapture(e.pointerId); tweenT = null; });
cv.addEventListener('pointermove', e => {
  if (dragging) { const dx = e.clientX - lx, dy = e.clientY - ly; moved += Math.abs(dx) + Math.abs(dy); lx = e.clientX; ly = e.clientY; vx = dx * .005; vy = dy * .004; view.ry += vx; view.rx = Math.max(-1.1, Math.min(1.1, view.rx + vy)); idle = 0; return; }
  if (!entered) return; mv.set(e.clientX / W * 2 - 1, -(e.clientY - host.getBoundingClientRect().top) / H * 2 + 1); ray.setFromCamera(mv, camera); const h = ray.intersectObjects(hits)[0]; cv.style.cursor = h ? 'pointer' : 'grab'; hovered = h ? h.object.userData.i : -1;
});
let hovered = -1;
cv.addEventListener('pointerup', e => {
  dragging = false; if (moved > 6) return;
  const r = host.getBoundingClientRect(); mv.set((e.clientX - r.left) / W * 2 - 1, -(e.clientY - r.top) / H * 2 + 1); ray.setFromCamera(mv, camera);
  const h = ray.intersectObjects(hits)[0]; if (h) openQuest(h.object.userData.i);
});

/* ---------------- HUD ---------------- */
const hud = $('#hud'), panel = $('#quest');
const lvl = () => 1 + Math.floor(xp / 250);
const drawHUD = () => {
  $('#hlv').textContent = lvl(); $('#hxp').textContent = xp; $('#hbar').style.width = (xp % 250) / 250 * 100 + '%';
  $('#qcount').textContent = `${done.size}/${Q.length}`;
  $('#qlist').innerHTML = Q.map((q, i) => { const locked = q.boss && done.size < Q.length - 1; return `<li><button class="${done.has(q.id) ? 'ok' : ''}${locked ? ' lock' : ''}" data-i="${i}"><i>${done.has(q.id) ? '✓' : locked ? '🔒' : q.boss ? '★' : i + 1}</i><span>${q.n.replace('Final quest: ', '')}</span><small>${q.place}</small></button></li>`; }).join('');
  [...$('#qlist').querySelectorAll('button')].forEach(b => b.onclick = () => openQuest(+b.dataset.i));
  labEls.forEach((el, i) => el.classList.toggle('ok', done.has(Q[i].id)));
  beacons.forEach((b, i) => { const ok = done.has(Q[i].id), c = ok ? new THREE.Color(0xffd166) : b.col; b.beam.material.color.copy(c); b.top.material.color.copy(c); b.ring.material.color.copy(c); });
};
let cur = -1;
const openQuest = i => {
  const q = Q[i]; initAudio();
  if (q.boss && done.size < Q.length - 1) { BA.toast('Locked', `Complete the other ${Q.length - 1 - done.size} quests to open the final portal.`); blip(); return; }
  cur = i; whoosh(1.1); const f = faceQuest(q);
  tween({ ...f, z: q.boss ? (mobile ? 4.2 : 3.2) : (mobile ? 4.4 : 2.9), x: mobile ? 0 : .42, y: mobile ? -.38 : 0, fov: 45 }, 1600);
  const ok = done.has(q.id);
  panel.innerHTML = `<button class="qx" aria-label="Close quest">✕</button><div class="qch">${q.boss ? 'Final quest' : 'Quest ' + String(i + 1).padStart(2, '0')} · ${q.place} · ${q.yr}</div><h2>${q.n.replace('Final quest: ', '')}</h2><p>${q.s}</p><div class="qimg${q.logo ? ' logo' : ''}"><img src="${q.img}" alt="${q.n}"></div><div class="row">${ok ? '<span class="tag">Completed ✓</span>' : `<button class="btn pri" id="claim">Claim +${q.xp} XP</button>`}${q.boss ? '<a class="btn" href="#contact">Start a project</a>' : '<button class="btn" id="qnext">Next quest →</button>'}</div>`;
  panel.hidden = false; panel.classList.remove('in'); requestAnimationFrame(() => panel.classList.add('in'));
  panel.querySelector('.qx').onclick = closeQuest;
  panel.querySelector('#claim')?.addEventListener('click', claim);
  panel.querySelector('#qnext')?.addEventListener('click', () => { const nx = Q.findIndex((x, k) => k > i && !done.has(x.id)); openQuest(nx >= 0 ? nx : Q.findIndex(x => !done.has(x.id)) >= 0 ? Q.findIndex(x => !done.has(x.id)) : (i + 1) % Q.length); });
};
const closeQuest = () => { panel.classList.remove('in'); setTimeout(() => panel.hidden = true, 300); cur = -1; tween({ z: baseZ(), x: 0, y: 0 }, 1200); };
const burst = () => { const b = document.createElement('div'); b.className = 'burst'; host.append(b); setTimeout(() => b.remove(), 1200); };
const claim = () => {
  const q = Q[cur]; if (!q || done.has(q.id)) return; const before = lvl(), prev = order().slice(-1)[0];
  done.add(q.id); store.set('ba-quests', [...done]); xp += q.xp; chime(q.boss); burst();
  if (prev && !q.boss) addArc(prev, q, true);
  drawHUD(); openQuest(cur);
  BA.toast(`+${q.xp} XP`, `Quest complete: ${q.n.replace('Final quest: ', '')}`);
  if (lvl() > before) { const l = $('#levelup'); l.textContent = `Level ${lvl()}`; l.classList.remove('go'); void l.offsetWidth; l.classList.add('go'); setTimeout(() => tone(196, 0, 1.2, 'sawtooth', .05), 150); }
  if (q.boss) { BA.confetti(); BA.unlock('quests'); setTimeout(() => BA.toast('World complete', 'You finished every quest. Scroll down: the rest of the world is open.'), 900); }
};

/* ---------------- intro ---------------- */
const enter = () => {
  if (entered) return; entered = true; initAudio(); if (AC && AC.state == 'suspended') AC.resume(); whoosh(2.4);
  $('#intro').classList.add('gone'); setTimeout(() => $('#intro').hidden = true, 1400);
  tween({ z: baseZ(), fov: 45, rx: .3, ry: view.ry + 1.2 }, 3200, () => { hud.hidden = false; requestAnimationFrame(() => hud.classList.add('in')); drawHUD(); });
};
$('#enter').onclick = enter;
$('#skip').onclick = () => document.querySelector('#home').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
$('#snd').onclick = () => { initAudio(); soundOn = !soundOn; store.set('ba-sound', soundOn); if (master) master.gain.value = soundOn ? .9 : 0; $('#snd').textContent = soundOn ? 'Sound on' : 'Sound off'; $('#snd').setAttribute('aria-pressed', soundOn); };
$('#snd').textContent = soundOn ? 'Sound on' : 'Sound off';
$('#hexit').onclick = () => document.querySelector('#home').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
addEventListener('keydown', e => { if (!entered && e.key == 'Enter' && host.getBoundingClientRect().top > -50 && document.activeElement == document.body) enter(); if (e.key == 'Escape' && cur >= 0) closeQuest(); });

/* ---------------- loop ---------------- */
let visible = true, last = performance.now(); const tmp = new THREE.Vector3(), camDir = new THREE.Vector3();
new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) { last = performance.now(); requestAnimationFrame(loop); } }).observe(host);
const stars = scene.getObjectByName('stars'), ring = scene.getObjectByName('ring'), sat = ring.getObjectByName('sat');
function loop(now) {
  if (!visible) return; requestAnimationFrame(loop);
  const dt = Math.min(.05, (now - last) / 1000); last = now; const t = now / 1000;
  if (tweenT) { const k = Math.min(1, (now - tweenT.t0) / tweenT.ms), e = ease(k); for (const key in tweenT.to) view[key] = tweenT.from[key] + (tweenT.to[key] - tweenT.from[key]) * e; if (k >= 1) { const d = tweenT.done; tweenT = null; d && d(); } }
  else if (!dragging) { vx *= .94; vy *= .94; view.ry += vx; view.rx = Math.max(-1.1, Math.min(1.1, view.rx + vy)); idle += dt; if (cur < 0 && (idle > 2.5 || !entered)) view.ry += dt * (entered ? .05 : .12); }
  spin.rotation.y = view.ry; tilt.rotation.x = view.rx;
  camera.position.set(view.x, view.y, view.z); camera.fov = view.fov; camera.updateProjectionMatrix(); camera.lookAt(view.x, view.y, 0);
  stars.rotation.y = t * .004; ring.rotation.z = t * .05; sat.position.set(Math.cos(t * .6) * 1.55, Math.sin(t * .6) * 1.55, 0);
  beacons.forEach((b, i) => { const s = 1 + ((t * .8 + i * .3) % 1) * 2.2; b.ring.scale.setScalar(s); b.ring.material.opacity = 1 - ((t * .8 + i * .3) % 1); b.top.scale.setScalar((Q[i].boss ? .2 : .1) * (1 + Math.sin(t * 3 + i) * .15) * (hovered == i ? 1.8 : 1)); const p = b.g.getObjectByName('portal'); if (p) p.rotation.y = t * 1.5; });
  arcs.forEach(a => { if (a.t < 1) { a.t = Math.min(1, a.t + dt * .7); a.geo.setDrawRange(0, Math.floor(a.total * a.t / 3) * 3); a.comet.position.copy(a.curve.getPoint(a.t)); if (a.t >= 1) a.comet.visible = false; } });
  // labels
  camera.getWorldDirection(camDir);
  beacons.forEach((b, i) => {
    const el = labEls[i]; b.top.getWorldPosition(tmp); const nrm = tmp.clone().normalize(); const facing = nrm.dot(camera.position.clone().sub(tmp).normalize());
    tmp.project(camera); const x = (tmp.x * .5 + .5) * W, y = (-tmp.y * .5 + .5) * H;
    const vis = entered && facing > .05 && tmp.z < 1; el.style.opacity = vis ? Math.min(1, facing * 3) : 0; el.style.pointerEvents = vis ? 'auto' : 'none'; el.style.transform = `translate(${x.toFixed(1)}px,${(y + (i == 5 ? -28 : i == 1 ? 10 : 0)).toFixed(1)}px)`;
  });
  composer.render();
}
requestAnimationFrame(loop);
drawHUD();
host.classList.add('ready');
