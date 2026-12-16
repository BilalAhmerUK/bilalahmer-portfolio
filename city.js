import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Reflector } from 'three/addons/objects/Reflector.js';

const $ = s => document.querySelector(s);
const BA = window.BA || { unlock() {}, toast() {}, confetti() {} };
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const rnd = (a, b) => a + Math.random() * (b - a);

/* ================= chapters ================= */
const GAP = 90;
const CH = [
  { id: 'origin', n: 'Origin', place: 'FAST NUCES, Karachi', yr: '2019', s: 'Every legend starts somewhere. Mine starts at FAST NUCES Karachi, where SayabiDevs is born as a startup from the class of 2019.', side: -1 },
  { id: 'intern', n: 'The Intern', place: 'JPMorgan Chase', yr: '2023', s: 'First taste of Wall Street: built an interface on a live stock price feed and visual displays for traders.', side: 1 },
  { id: 'architect', n: 'The Architect', place: 'ADGM, Abu Dhabi', yr: '2023 – 2025', s: 'Built the ADGM website and five subsites from scratch, hundreds of reusable components, then led the Sitecore to Optimizely migration.', side: -1 },
  { id: 'voice', n: 'The Voice', place: 'Stages across Pakistan', yr: '2023 – 2026', s: 'GDSC Punjab University, NED AI Club, Tech Titans, HHS AI Spark: talks on AI, careers and shipping real products.', side: 1 },
  { id: 'leader', n: 'The Team Lead', place: 'Glidesk UK', yr: '2025 – now', s: 'Today: Team Lead at Glidesk UK, leading the frontend and backend engineers of the web and app teams on the HR, payroll, finance and facial-recognition attendance platform.', side: -1 },
  { id: 'legend', img: 'assets/trailer/t-tsq.webp', n: 'The Legend', place: 'Times Square, New York', yr: 'Twice', s: 'The only Pakistani, and the youngest mentor, featured twice by Topmate on a Times Square billboard. Top 1% mentor worldwide.', side: 0 },
  { id: 'traveller', n: 'The Traveller', place: 'Baku, Azerbaijan', yr: 'Side quest', s: 'The Flame Towers burn every night over the Caspian. New cities reset how I think about problems.', side: 1 },
  { id: 'founder', n: 'After Hours', place: 'SayabiDevs launch pad', yr: '2027', s: 'After hours, my own ideas take off at SayabiDevs, my independent studio: small AI tools like MeetingMind, then SocietyOS, ServeOS and RentOS. Want a seat on the rocket?', side: 0, boss: 1 },
];
CH.forEach((c, i) => c.z = -(i + 1) * GAP);
const END = CH[CH.length - 1].z;
let got = new Set(store.get('ba-city', [])), xp = store.get('ba-cityxp', 0);

/* ================= sound ================= */
let AC = null, master = null, soundOn = store.get('ba-sound', true);
const initAudio = () => { if (AC) return; try {
  AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = soundOn ? .9 : 0; master.connect(AC.destination);
  const pad = AC.createGain(); pad.gain.value = .03; const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; pad.connect(lp); lp.connect(master);
  [55, 82.4, 110, 130.8, 164.8].forEach((f, i) => { const o = AC.createOscillator(); o.type = i % 2 ? 'sawtooth' : 'sine'; o.frequency.value = f; o.detune.value = (i - 2) * 7; const g = AC.createGain(); g.gain.value = i % 2 ? .25 : 1; o.connect(g); g.connect(pad); o.start(); });
  const lfo = AC.createOscillator(), lg = AC.createGain(); lfo.frequency.value = .08; lg.gain.value = 500; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
} catch { AC = null; } };
const tone = (f, t0, d, type = 'triangle', g = .1) => { if (!AC) return; const o = AC.createOscillator(), gn = AC.createGain(), t = AC.currentTime + t0; o.type = type; o.frequency.value = f; gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(g, t + .02); gn.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(gn); gn.connect(master); o.start(t); o.stop(t + d + .05); };
const chime = big => [523.3, 659.3, 784, 1046.5, big ? 1318.5 : 0].forEach((f, i) => f && tone(f, i * .07, big ? 1.4 : .8));
const ping = () => { tone(1318.5, 0, .25, 'sine', .05); tone(1975.5, .05, .3, 'sine', .04); };
const noise = (d, f0, f1, g = .2) => { if (!AC) return; const len = AC.sampleRate * d, b = AC.createBuffer(1, len, AC.sampleRate), ch = b.getChannelData(0); for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / len); const s = AC.createBufferSource(), bp = AC.createBiquadFilter(), gn = AC.createGain(); s.buffer = b; bp.type = 'bandpass'; bp.Q.value = 1; bp.frequency.setValueAtTime(f0, AC.currentTime); bp.frequency.exponentialRampToValueAtTime(f1, AC.currentTime + d); gn.gain.value = g; s.connect(bp); bp.connect(gn); gn.connect(master); s.start(); };

/* ================= renderer ================= */
const host = $('#world'), cv = $('#wcv');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) { host.classList.add('nogl'); throw e; }
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x060a14); scene.fog = new THREE.FogExp2(0x111827, .0068);
const camera = new THREE.PerspectiveCamera(62, 1, .1, 1200);
const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), .38, .6, .62); composer.addPass(bloom); composer.addPass(new OutputPass());
scene.add(new THREE.HemisphereLight(0x8fb4ff, 0x2a1a10, .7)); { const moonL = new THREE.DirectionalLight(0xb8c8ff, .5); moonL.position.set(-160, 170, -300); scene.add(moonL); }
{ const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: {}, vertexShader: 'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 vP;void main(){float h=vP.y;vec3 top=vec3(.02,.035,.08),mid=vec3(.09,.07,.2),hor=vec3(1.,.42,.25);vec3 c=mix(hor,mid,smoothstep(-.02,.18,h));c=mix(c,top,smoothstep(.18,.6,h));c+=vec3(1.,.5,.3)*pow(max(0.,1.-abs(h)*6.),3.)*.35*smoothstep(.2,-1.,vP.z);gl_FragColor=vec4(c,1.);}' })); sky.position.z = -500; scene.add(sky); }
const loader = new THREE.TextureLoader();
const tex = url => { const t = loader.load(url); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

/* ---------- textures ---------- */
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const glow = canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, '#fff'); r.addColorStop(.3, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
const facade = (tone, warm) => { const W = 256, H = 1024; const base = document.createElement('canvas'), emi = document.createElement('canvas'); base.width = emi.width = W; base.height = emi.height = H; const b = base.getContext('2d'), e = emi.getContext('2d');
  b.fillStyle = tone; b.fillRect(0, 0, W, H); e.fillStyle = '#000'; e.fillRect(0, 0, W, H);
  for (let i = 0; i < 2200; i++) { b.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '0,0,0'},${Math.random() * .05})`; b.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
  const cols = 8, rows = 40, cw = W / cols, rh = H / rows;
  for (let r = 0; r < rows; r++) { b.fillStyle = 'rgba(0,0,0,.35)'; b.fillRect(0, r * rh + rh - 3, W, 3);
    const floorLit = Math.random() < .55;
    for (let c = 0; c < cols; c++) { const x = c * cw + 4, y = r * rh + 5, w = cw - 8, h = rh - 11;
      b.fillStyle = '#0a0d12'; b.fillRect(x, y, w, h); b.fillStyle = 'rgba(140,170,210,.08)'; b.fillRect(x, y, w, h * .4);
      if (floorLit && Math.random() < .6) { const t = Math.random(); const col = t < (warm ? .7 : .35) ? [255, 196 + Math.random() * 30 | 0, 130 + Math.random() * 40 | 0] : t < .9 ? [220, 235, 255] : [150, 200, 255]; const a = .45 + Math.random() * .55;
        e.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${a})`; e.fillRect(x, y, w, h); if (Math.random() < .3) { e.fillStyle = 'rgba(0,0,0,.6)'; e.fillRect(x, y, w * Math.random(), h); } } } }
  const mk = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }; return [mk(base), mk(emi)]; };
const windows = () => facade('#22262c', 1)[1];
const sign = (text, color, w = 1024, h = 256, font = '700 104px "Inter Tight", Inter, Helvetica, Arial') => canvasTex(w, h, (g) => { g.clearRect(0, 0, w, h); g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; if (g.letterSpacing !== undefined) g.letterSpacing = '2px'; g.shadowColor = color; g.shadowBlur = 22; g.fillStyle = '#ffffff'; g.fillText(text, w / 2, h / 2); g.shadowBlur = 0; g.fillStyle = color; g.fillRect(w / 2 - 60, h - 26, 120, 6); });
const neon = (text, color, width, y = 0) => { const t = sign(text, color); const m = new THREE.Mesh(new THREE.PlaneGeometry(width, width / 4), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })); m.position.y = y; return m; };
const panel = (map, w, h, frame = 0xff4fd8) => { const g = new THREE.Group(); const f = new THREE.Mesh(new THREE.PlaneGeometry(w + .6, h + .6), new THREE.MeshBasicMaterial({ color: new THREE.Color(frame).multiplyScalar(.8) })); f.position.z = -.02; g.add(f); g.add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, color: 0xcccccc }))); return g; };

/* ---------- ground + road ---------- */
{
  const big = innerWidth >= 760;
  if (big) { const mirror = new Reflector(new THREE.PlaneGeometry(600, 1600), { textureWidth: innerWidth * .5, textureHeight: innerHeight * .5, color: 0x3a4250, clipBias: .003 }); mirror.rotation.x = -Math.PI / 2; mirror.position.set(0, -.02, -700); scene.add(mirror); }
  else { const gr = new THREE.Mesh(new THREE.PlaneGeometry(600, 1600), new THREE.MeshStandardMaterial({ color: 0x0a0d14, metalness: .8, roughness: .35 })); gr.rotation.x = -Math.PI / 2; gr.position.set(0, -.02, -700); scene.add(gr); }
  const tile = canvasTex(512, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(6,9,16,.55)'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(140,180,255,.08)'; g.lineWidth = 2; for (let i = 0; i <= w; i += 128) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } });
  tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(30, 80);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 1600), new THREE.MeshBasicMaterial({ map: tile, transparent: true, depthWrite: false })); ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -700); scene.add(ground);
  const road = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#15171b'; g.fillRect(0, 0, w, h); for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * .06})`; g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); } g.fillStyle = 'rgba(255,214,120,.85)'; for (let y = 0; y < h; y += 64) g.fillRect(w / 2 - 2, y, 4, 28); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(10, 0, 3, h); g.fillRect(w - 13, 0, 3, h); });
  road.wrapS = road.wrapT = THREE.RepeatWrapping; road.repeat.set(1, 220);
  const r = new THREE.Mesh(new THREE.PlaneGeometry(10, 1600), new THREE.MeshStandardMaterial({ map: road, roughness: .7, metalness: .1, transparent: true, opacity: .92, depthWrite: false })); r.rotation.x = -Math.PI / 2; r.position.set(0, .01, -700); scene.add(r);
}
/* ---------- skyline ---------- */
const mobile0 = innerWidth < 760;
{
  const mats = [['#3a3e46', 1], ['#2a3038', 0], ['#4a4640', 1], ['#1c232c', 0], ['#33373d', 1]].map(([tone, warm]) => { const [m, e] = facade(tone, warm); return new THREE.MeshStandardMaterial({ map: m, emissive: 0xffffff, emissiveMap: e, emissiveIntensity: 1.05, roughness: .55, metalness: .35 }); });
  const box = new THREE.BoxGeometry(1, 1, 1); box.translate(0, .5, 0);
  const n = mobile0 ? 300 : 620, per = Math.ceil(n / 5), dummy = new THREE.Object3D();
  mats.forEach((m, k) => {
    const im = new THREE.InstancedMesh(box, m, per); let c = 0;
    for (let i = 0; i < per; i++) {
      const side = Math.random() < .5 ? -1 : 1, z = rnd(40, END - 120), near = Math.random() < .45;
      let x = side * (near ? rnd(18, 34) : rnd(34, 140));
      if (CH.some(ch => z < ch.z + 40 && z > ch.z - 45 && (ch.side == 0 || Math.sign(x) == ch.side)) && Math.abs(x) < 60) x = side * rnd(62, 140);
      const h = near ? rnd(10, 45) : rnd(20, 110), w = rnd(5, 12);
      dummy.position.set(x, 0, z); dummy.scale.set(w, h, rnd(5, 12)); dummy.updateMatrix(); im.setMatrixAt(c++, dummy.matrix);
    }
    scene.add(im);
  });
  // rooftop beacons
  const bp = []; for (let i = 0; i < 160; i++) bp.push(rnd(-140, 140), rnd(20, 110), rnd(40, END - 120));
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3));
  scene.add(new THREE.Points(bg, new THREE.PointsMaterial({ size: 1.4, map: glow, color: 0xff5a4a, transparent: true, opacity: .7, depthWrite: false, blending: THREE.AdditiveBlending })));
  // stars + moon
  const sp = []; for (let i = 0; i < 2500; i++) { const v = new THREE.Vector3().randomDirection(); if (v.y < .05) v.y = -v.y + .05; v.multiplyScalar(700); sp.push(v.x, v.y, v.z - 500); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ size: 2.2, map: glow, color: 0xcfd8ff, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })));
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xffc9a0, fog: false, blending: THREE.AdditiveBlending, depthWrite: false })); moon.position.set(-160, 170, END - 400); moon.scale.setScalar(140); scene.add(moon);
}
/* ---------- streets: sidewalks, lamps, cars ---------- */
const trails = [];
{
  const walk = new THREE.MeshStandardMaterial({ color: 0x2b2e33, roughness: .9 });
  [-1, 1].forEach(s => { const w = new THREE.Mesh(new THREE.BoxGeometry(5, .25, 1600), walk); w.position.set(s * 7.5, .12, -700); scene.add(w); });
  // street lamps
  const pole = new THREE.CylinderGeometry(.08, .12, 7, 6); pole.translate(0, 3.5, 0);
  const nL = Math.ceil((40 - (END - 60)) / 22) * 2, poles = new THREE.InstancedMesh(pole, new THREE.MeshStandardMaterial({ color: 0x3a3d42, metalness: .6, roughness: .4 }), nL), d = new THREE.Object3D();
  const lp = [], pools = []; let c = 0;
  for (let z = 40; z > END - 60 && c < nL; z -= 22) [-1, 1].forEach(s => { if (c >= nL) return; d.position.set(s * 6.2, 0, z + (s > 0 ? 11 : 0)); d.updateMatrix(); poles.setMatrixAt(c++, d.matrix); lp.push(s * 5.4, 6.9, z + (s > 0 ? 11 : 0)); pools.push([s * 4.4, z + (s > 0 ? 11 : 0)]); });
  scene.add(poles);
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
  scene.add(new THREE.Points(lg, new THREE.PointsMaterial({ size: 2.6, map: glow, color: 0xffb46a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
  const poolM = new THREE.MeshBasicMaterial({ map: glow, color: 0xff9a4a, transparent: true, opacity: .32, depthWrite: false, blending: THREE.AdditiveBlending });
  const poolG = new THREE.PlaneGeometry(9, 9); poolG.rotateX(-Math.PI / 2);
  const poolI = new THREE.InstancedMesh(poolG, poolM, pools.length); pools.forEach(([x, z], i) => { d.position.set(x, .03, z); d.updateMatrix(); poolI.setMatrixAt(i, d.matrix); }); scene.add(poolI);
  // cars
  const bodyG = new THREE.BoxGeometry(1.8, .75, 4.2), cabG = new THREE.BoxGeometry(1.6, .55, 2.2);
  const paints = [0x1b1d22, 0x6b7078, 0xc9ccd2, 0x2a3a5a, 0x5a1c1c, 0x101418];
  const headM = new THREE.SpriteMaterial({ map: glow, color: 0xfff4dc, blending: THREE.AdditiveBlending, depthWrite: false });
  const tailM = new THREE.SpriteMaterial({ map: glow, color: 0xff2a2a, blending: THREE.AdditiveBlending, depthWrite: false });
  for (let i = 0; i < (mobile0 ? 18 : 36); i++) {
    const away = i % 2 == 0, g = new THREE.Group(), pm = new THREE.MeshStandardMaterial({ color: paints[i % paints.length], metalness: .8, roughness: .3 });
    const body = new THREE.Mesh(bodyG, pm); body.position.y = .55; g.add(body);
    const cab = new THREE.Mesh(cabG, new THREE.MeshStandardMaterial({ color: 0x0a0c10, metalness: .9, roughness: .15 })); cab.position.set(0, 1.15, -.2); g.add(cab);
    [-.6, .6].forEach(x => { const h = new THREE.Sprite(headM); h.scale.setScalar(1.3); h.position.set(x, .6, -2.15); g.add(h); const t = new THREE.Sprite(tailM); t.scale.setScalar(.8); t.position.set(x, .7, 2.15); g.add(t); });
    if (away) g.rotation.y = 0; else g.rotation.y = Math.PI;
    g.position.set(away ? -2.4 : 2.4, 0, rnd(30, END - 60)); g.userData.v = away ? -rnd(14, 24) : rnd(16, 28); scene.add(g); trails.push(g);
  }
}

/* ---------- recommendation billboards ---------- */
{
  const RECS = [
    ['bilal-athar', 'Bilal Athar', 'Full Stack App Developer', 'As a Technical Lead, he consistently demonstrates strong technical expertise and the ability to guide the team through complex challenges.'],
    ['ahsan-raza', 'Ahsan Raza', 'Backend Developer · Optimizely', 'He consistently delivered clean, efficient .NET code. A valuable asset to any development team!'],
    ['parshant-haryani', 'Parshant Haryani', 'Certified Optimizely Developer', 'One of the most dependable and technically gifted professionals I’ve worked with.'],
    ['laiba-zubair', 'Laiba Zubair', 'Data Engineer, PSW', 'His dedication to his craft is nothing short of inspiring.'],
    ['hassan-arif', 'Hassan Arif', 'Software Engineer', 'He always guided and motivated me and other fellows to bring out our best.'],
    ['khubaib-alam', 'Khubaib Alam', 'Senior Software Engineer', 'I highly recommend Bilal and would love to work together again. He is amazing at his job!'],
    ['tahreem-fatima', 'Tahreem Fatima', 'Chevening Scholar ’25–26', 'A great team leader with ultimate communication, interpersonal and leadership skills.'],
    ['fouzan-asif', 'Fouzan Asif', 'Software Engineer', 'Bilal is one of the best leaders out there in the world.'],
    ['virkha-kumari', 'Virkha Kumari', 'Research Engineer, Computer Vision', 'His ability to push us to reach our full potential has always inspired me.'],
    ['usama-butt', 'Muhammad Usama Butt', 'Senior Software Engineer', 'He is an amazing person, professionally and personally.'],
    ['mohammad-saad', 'Mohammad Saad Khan', 'Business Analyst', 'He has the special ability to always come out on top in everything he does.'],
    ['neha-khan', 'Neha Khan', 'AI Engineer, Motive', 'His assistance definitely made a huge impact on our success.'],
    ['azain-adam', 'Azain Adam', 'Software Engineer II, ChargeUp', 'Bilal has exceptional talents. I enjoyed working under his supervision.'],
    ['bilal-bazmi', 'Bilal Bazmi', 'Performance Marketing & Growth', 'He is very friendly and ready to hear all unique ideas.'],
    ['mahd-rajput', 'Mahd Rajput', 'Co-Founder & CEO, AgentOX Labs', 'I learn alot of things from him.'],
    ['baqar-ali', 'Syed Baqar Ali', 'SDE, Securiti.ai', 'He is extremely dedicated to his work. He is laser focused.'],
  ];
  const wrap = (g, text, x, y, maxW, lh) => { const words = text.split(' '); let line = ''; for (const w of words) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { g.fillText(line, x, y); line = w; y += lh; } else line = t; } g.fillText(line, x, y); };
  RECS.forEach(([slug, name, role, quote], i) => {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const g = cv.getContext('2d');
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const draw = img => {
      const gr = g.createLinearGradient(0, 0, 1024, 512); gr.addColorStop(0, '#101521'); gr.addColorStop(1, '#1b1030'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
      g.strokeStyle = 'rgba(255,138,76,.8)'; g.lineWidth = 6; g.strokeRect(3, 3, 1018, 506);
      g.fillStyle = '#ff8a4c'; g.font = '700 30px "JetBrains Mono", monospace'; g.fillText('LINKEDIN RECOMMENDATION', 60, 78);
      g.fillStyle = '#fff'; g.font = '600 46px Inter, Arial'; wrap(g, '“' + quote + '”', 60, 160, 900, 60);
      if (img) { g.save(); g.beginPath(); g.arc(120, 420, 56, 0, Math.PI * 2); g.clip(); g.drawImage(img, 64, 364, 112, 112); g.restore(); }
      g.fillStyle = '#fff'; g.font = '700 38px Inter, Arial'; g.fillText(name, 200, 412); g.fillStyle = '#a1a1a6'; g.font = '500 28px Inter, Arial'; g.fillText(role, 200, 454);
      t.needsUpdate = true;
    };
    draw(null); const im = new Image(); im.onload = () => draw(im); im.src = `assets/recs/${slug}.webp`;
    const side = i % 2 ? 1 : -1, gap = Math.floor(i / 2);
    const z = gap == 0 ? -40 : -(gap * 90) - 45;
    const bb = new THREE.Group();
    const face = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
    face.position.y = 9; bb.add(face);
    const back = new THREE.Mesh(new THREE.BoxGeometry(12.4, 6.4, .3), new THREE.MeshStandardMaterial({ color: 0x15171c, metalness: .7, roughness: .4 })); back.position.set(0, 9, -.2); bb.add(back);
    [-4.5, 4.5].forEach(x => { const p = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, 6, 8), new THREE.MeshStandardMaterial({ color: 0x2a2d33, metalness: .8, roughness: .3 })); p.position.set(x, 3, -.3); bb.add(p); });
    bb.position.set(side * 12.5, 0, z + (side > 0 ? -18 : 0)); bb.rotation.y = -side * .42; scene.add(bb);
  });
}
/* ================= landmarks ================= */
const anim = [];
const at = (ch, obj, x = 0, y = 0, dz = 0) => { obj.position.set(x, y, ch.z + dz); scene.add(obj); return obj; };
const lathe = (pts, mat) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 48), mat);
// 1 FAST gate + SayabiDevs hologram
{
  const c = CH[0], g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: 0x1a1430, emissive: 0x2a1060, emissiveIntensity: .6 });
  [-7, 7].forEach(x => { const p = new THREE.Mesh(new THREE.BoxGeometry(1.6, 14, 1.6), mat); p.position.set(x, 7, 0); g.add(p); });
  const beam = new THREE.Mesh(new THREE.BoxGeometry(17, 2, 2), mat); beam.position.y = 14.5; g.add(beam);
  const s = neon('FAST NUCES · 2019', '#7cc4ff', 15); s.position.set(0, 14.5, 1.05); g.add(s);
  const holo = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ map: tex('assets/img/sayabidevs-logo.webp'), transparent: true, opacity: .95, side: THREE.DoubleSide, toneMapped: false })); holo.position.set(0, 21, 0); g.add(holo);
  const ringm = new THREE.Mesh(new THREE.TorusGeometry(4.6, .08, 8, 80), new THREE.MeshBasicMaterial({ color: 0xff3a3a })); ringm.position.y = 21; g.add(ringm);
  anim.push(t => { holo.rotation.y = t * .8; ringm.rotation.x = Math.PI / 2 + Math.sin(t) * .3; ringm.rotation.y = t * .5; });
  at(c, g, 0, 0, -8);
  at(c, neon('SAYABIDEVS · BORN HERE', '#ff6a3d', 14), -14, 9, 2).rotation.y = .5;
}
// 2 JPMorgan ticker tower
{
  const c = CH[1], g = new THREE.Group();
  const tw = new THREE.Mesh(new THREE.BoxGeometry(12, 70, 12), new THREE.MeshStandardMaterial({ color: 0x0a1424, emissive: 0xffffff, emissiveMap: windows(210), emissiveIntensity: .6, metalness: .8, roughness: .2 })); tw.position.y = 35; g.add(tw);
  const tick = canvasTex(2048, 128, (gg, w, h) => { gg.fillStyle = '#020a06'; gg.fillRect(0, 0, w, h); gg.font = 'bold 64px "JetBrains Mono", monospace'; gg.textBaseline = 'middle'; let x = 20; [['C#', '+12.4%', 1], ['.NET', '+8.1%', 1], ['SQL', '+5.3%', 1], ['BUGS', '-42%', 0], ['AZURE', '+6.7%', 1], ['COFFEE', '+99%', 1], ['WCF', '+2.2%', 1], ['TICKETS', '-18%', 0]].forEach(([a, b, up]) => { gg.fillStyle = '#e8fff2'; gg.fillText(a, x, h / 2); x += gg.measureText(a + ' ').width; gg.fillStyle = up ? '#3dff8a' : '#ff4d5e'; gg.fillText((up ? '▲' : '▼') + b, x, h / 2); x += gg.measureText(b + '    ').width + 40; }); });
  tick.wrapS = THREE.RepeatWrapping; tick.repeat.set(1, 1);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(8.8, 8.8, 3, 4, 1, true), new THREE.MeshBasicMaterial({ map: tick, side: THREE.DoubleSide, toneMapped: false })); band.rotation.y = Math.PI / 4; band.position.y = 20; g.add(band);
  anim.push(t => { tick.offset.x = t * .06; });
  const s = neon('JPMORGAN CHASE · INTERN', '#5be3a6', 16); s.position.set(0, 74, 0); g.add(s);
  at(c, g, 20, 0, -6).rotation.y = -.25;
}
// 3 ADGM twin towers + swarm of components
{
  const c = CH[2], g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0x0c1020, emissive: 0xffffff, emissiveMap: windows(190), emissiveIntensity: .6, metalness: .7, roughness: .3 });
  [[-5, 62], [5, 50]].forEach(([x, h]) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4.2, h, 6), m); t.position.set(x, h / 2, 0); g.add(t); const tip = new THREE.Mesh(new THREE.ConeGeometry(3.2, 8, 6), new THREE.MeshBasicMaterial({ color: 0x7cc4ff })); tip.position.set(x, h + 4, 0); g.add(tip); });
  const cubes = new THREE.InstancedMesh(new THREE.BoxGeometry(.7, .7, .7), new THREE.MeshBasicMaterial({ color: 0xffd166 }), 240), d = new THREE.Object3D(), seeds = [];
  for (let i = 0; i < 240; i++) seeds.push([rnd(0, 6.28), rnd(9, 16), rnd(4, 55), rnd(.2, .6)]);
  g.add(cubes);
  anim.push(t => { seeds.forEach(([a, r, y, s], i) => { const an = a + t * s; d.position.set(Math.cos(an) * r, y + Math.sin(t + i) * .6, Math.sin(an) * r); d.rotation.set(t + i, t * .7, 0); d.updateMatrix(); cubes.setMatrixAt(i, d.matrix); }); cubes.instanceMatrix.needsUpdate = true; });
  const s = neon('ADGM · ABU DHABI', '#ffd166', 15); s.position.set(0, 76, 0); g.add(s);
  at(c, g, -22, 0, -6);
  at(c, neon('5 SUBSITES · 100s OF COMPONENTS', '#ffd166', 18), -12, 6, 8).rotation.y = .6;
}
// 4 The stage
{
  const c = CH[3], g = new THREE.Group();
  const st = new THREE.Mesh(new THREE.BoxGeometry(20, 1.4, 10), new THREE.MeshStandardMaterial({ color: 0x15102a, emissive: 0x2a3550, emissiveIntensity: .5 })); st.position.y = .7; g.add(st);
  const scr = panel(tex('assets/img/hhs-stage.webp'), 18, 12, 0xffffff); scr.position.set(0, 9.5, -4.5); g.add(scr);
  const coneM = new THREE.MeshBasicMaterial({ color: 0xdfe8ff, transparent: true, opacity: .1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const lights = [-8, -3, 3, 8].map(x => { const cn = new THREE.Mesh(new THREE.ConeGeometry(3, 18, 24, 1, true), coneM); cn.geometry.translate(0, -9, 0); cn.position.set(x, 18, 2); g.add(cn); return cn; });
  anim.push(t => lights.forEach((l, i) => { l.rotation.z = Math.sin(t * .9 + i) * .35; l.rotation.x = Math.cos(t * .7 + i) * .2; }));
  const crowd = new THREE.InstancedMesh(new THREE.SphereGeometry(.45, 8, 8), new THREE.MeshBasicMaterial({ color: 0x5a6a90 }), 90), d = new THREE.Object3D();
  for (let i = 0; i < 90; i++) { d.position.set(rnd(-10, 10), .45, rnd(7, 16)); d.updateMatrix(); crowd.setMatrixAt(i, d.matrix); } g.add(crowd);
  const s = neon('ON STAGE · AI · CAREERS', '#b9a6ff', 16); s.position.set(0, 18.5, -4.5); g.add(s);
  at(c, g, 22, 0, -8).rotation.y = -.7;
}
// 5 Glidesk HQ + clock tower
{
  const c = CH[4], g = new THREE.Group();
  const tw = new THREE.Mesh(new THREE.BoxGeometry(14, 48, 14), new THREE.MeshStandardMaterial({ color: 0x140c14, emissive: 0xffffff, emissiveMap: windows(350), emissiveIntensity: .6, metalness: .5, roughness: .4 })); tw.position.y = 24; g.add(tw);
  const logo = panel(tex('assets/img/glidesk-logo.webp'), 9, 9, 0xff3a3a); logo.position.set(0, 40, 7.1); g.add(logo);
  const clock = new THREE.Mesh(new THREE.BoxGeometry(4, 36, 4), new THREE.MeshStandardMaterial({ color: 0x241a10, emissive: 0x3a2a10, emissiveIntensity: .8 })); clock.position.set(-14, 18, 2); g.add(clock);
  const face = new THREE.Mesh(new THREE.CircleGeometry(1.6, 32), new THREE.MeshBasicMaterial({ color: 0xffe3a3 })); face.position.set(-14, 31, 4.05); g.add(face);
  const hand = new THREE.Mesh(new THREE.BoxGeometry(.15, 1.3, .05), new THREE.MeshBasicMaterial({ color: 0x221100 })); hand.geometry.translate(0, .6, 0); hand.position.set(-14, 31, 4.1); g.add(hand);
  anim.push(t => { hand.rotation.z = -t * 1.2; });
  const s = neon('GLIDESK UK · TEAM LEAD', '#ff6a3d', 16); s.position.set(0, 52, 0); g.add(s);
  at(c, g, -22, 0, -8).rotation.y = .3;
  at(c, neon('WEB + APP TEAMS', '#ffb38a', 14), -11, 5, 6).rotation.y = .7;
}
// 6 Times Square canyon
{
  const c = CH[5];
  const statT = (lines, bg1, bg2) => canvasTex(1024, 640, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, bg1); gr.addColorStop(1, bg2); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = '#fff'; lines.forEach(([t, s, y]) => { g.font = `bold ${s}px "Space Grotesk", Arial`; g.fillText(t, w / 2, y); }); });
  const boards = [
    [panel(tex('assets/trailer/t-tsq.webp'), 38, 21.375, 0xff4fd8), 0, 21, -38, 0],
    [panel(statT([['THE ONLY PAKISTANI', 84, 200], ['& THE YOUNGEST MENTOR', 70, 310], ['FEATURED TWICE', 92, 440], ['BY TOPMATE · TIMES SQUARE', 44, 540]], '#ff2fb3', '#5b2bff'), 18, 11.25, 0x22e3ff), 17, 12, 2, -.55],
    [panel(tex('assets/fame/f33-s.webp'), 14, 7.4, 0x3dff8a), 16, 30, -10, -.5],
    [panel(statT([['TOP 1%', 170, 260], ['MENTOR WORLDWIDE', 64, 380], ['153 SESSIONS · 5.0 ★', 56, 480]], '#0b2a6b', '#00b3a4'), 16, 10, 0xffd166), -16, 34, -12, .5],
    [panel(statT([['BILAL AHMER', 120, 300], ['TOP AI & ML EXPERT', 60, 420]], '#ffde00', '#ff7b00'), 14, 8.75, 0xff4fd8), -17, 16, -4, .55],
  ];
  boards.forEach(([b, x, y, dz, ry]) => { at(c, b, x, y, dz).rotation.y = ry; });
  const blds = new THREE.MeshStandardMaterial({ color: 0x0a0712, emissive: 0xffffff, emissiveMap: windows(300), emissiveIntensity: .45 });
  [[-24, 60, -4], [24, 55, 2], [-22, 70, -16], [22, 66, -14]].forEach(([x, h, dz]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(10, h, 14), blds); m.position.set(x, h / 2, c.z + dz); scene.add(m); });
  const flick = []; for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(rnd(2, 5), rnd(1.5, 3.5)), new THREE.MeshBasicMaterial({ color: new THREE.Color().setHSL(Math.random(), 1, .55) })); const s = Math.random() < .5 ? -1 : 1; m.position.set(s * 18.9, rnd(3, 50), c.z + rnd(-22, 10)); m.rotation.y = -s * Math.PI / 2; scene.add(m); flick.push(m); }
  anim.push(t => flick.forEach((m, i) => { m.material.color.setHSL((t * .05 + i * .13) % 1, 1, .45 + Math.sin(t * 3 + i) * .1); }));
}
// 7 Baku Flame Towers
{
  const c = CH[6], g = new THREE.Group();
  const flameMat = new THREE.ShaderMaterial({ uniforms: { t: { value: 0 } }, vertexShader: 'varying vec2 vU;varying vec3 vN;void main(){vU=uv;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform float t;varying vec2 vU;varying vec3 vN;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){vec2 p=vec2(vU.x*8.,vU.y*6.-t*1.6);float f=n(p)*.6+n(p*2.3)*.4;float k=smoothstep(.15,1.,f+vU.y*.45);vec3 c=mix(vec3(.6,.05,0.),vec3(1.,.45,.05),k);c=mix(c,vec3(1.,.9,.4),smoothstep(.75,1.,k));float win=step(.5,fract(vU.y*90.))*.15;gl_FragColor=vec4(c*(.8+win),1.);}' });
  const prof = s => [[0, 0], [5 * s, 0], [5.4 * s, 10 * s], [5 * s, 22 * s], [3.8 * s, 34 * s], [2 * s, 42 * s], [.2 * s, 47 * s], [0, 47 * s]];
  [[-8, 1.0], [7, .85], [0, 1.25]].forEach(([x, s], i) => { const m = lathe(prof(s), flameMat); m.position.set(x, 0, i == 2 ? -10 : 0); g.add(m); });
  anim.push(t => flameMat.uniforms.t.value = t);
  const s = neon('BAKU · LOVE TO TRAVEL', '#ffb347', 16); s.position.set(0, 66, -10); g.add(s);
  at(c, g, 26, 0, -10).rotation.y = -.3;
  const pol = panel(tex('assets/bilal-ahmer-baku.webp'), 8, 8, 0xf3efe6); at(c, pol, 10, 7, 6).rotation.y = -.8;
}
// 8 Launch pad + rocket
let rocket, flame, exhaust = [];
{
  const c = CH[7], g = new THREE.Group();
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(12, 13, 1.2, 48), new THREE.MeshStandardMaterial({ color: 0x1b1530, emissive: 0x3b1d7a, emissiveIntensity: .6 })); pad.position.y = .6; g.add(pad);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(12.5, .25, 8, 96), new THREE.MeshBasicMaterial({ color: 0xffd166 })); ring.rotation.x = Math.PI / 2; ring.position.y = 1.3; g.add(ring);
  const tower = new THREE.Mesh(new THREE.BoxGeometry(2.5, 40, 2.5), new THREE.MeshStandardMaterial({ color: 0x241c3a, emissive: 0xff3355, emissiveIntensity: .25, wireframe: true })); tower.position.set(-8, 20, 0); g.add(tower);
  rocket = new THREE.Group();
  const body = lathe([[0, 0], [3, 0], [3.2, 4], [3.2, 22], [2.6, 28], [1.2, 33], [0, 35]], new THREE.MeshStandardMaterial({ color: 0xf2f2f7, emissive: 0x332a44, metalness: .4, roughness: .35 }));
  rocket.add(body);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(3.25, 3.25, 2.2, 48, 1, true), new THREE.MeshBasicMaterial({ color: 0xff3a3a })); band.position.y = 18; rocket.add(band);
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), new THREE.MeshBasicMaterial({ map: tex('assets/img/sayabidevs-logo.webp'), toneMapped: false })); logo.position.set(0, 11, 3.25); rocket.add(logo);
  for (let i = 0; i < 4; i++) { const fin = new THREE.Mesh(new THREE.BoxGeometry(.4, 7, 4), new THREE.MeshStandardMaterial({ color: 0xff3a3a, emissive: 0x401010 })); const a = i * Math.PI / 2; fin.position.set(Math.cos(a) * 3.4, 3.5, Math.sin(a) * 3.4); fin.rotation.y = -a; rocket.add(fin); }
  flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xffa64d, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); flame.scale.set(9, 16, 1); flame.position.y = -5; rocket.add(flame);
  rocket.position.y = 1.2; g.add(rocket);
  for (let i = 0; i < 70; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: i % 3 ? 0xb7a8d9 : 0xffb070, transparent: true, opacity: 0, depthWrite: false })); s.userData = { a: rnd(0, 6.28), sp: rnd(4, 14), life: rnd(0, 1) }; g.add(s); exhaust.push(s); }
  const s = neon('SAYABIDEVS · 2027', '#ffd166', 18); s.position.set(0, 44, -6); g.add(s);
  at(c, g, 0, 0, -26);
}
/* ---------- XP orbs ---------- */
const orbs = [];
{
  const geo = new THREE.OctahedronGeometry(.55); 
  for (let i = 0; i < CH.length; i++) { const z0 = i ? CH[i - 1].z : 0; for (let k = 1; k <= 4; k++) { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x3dffb0 })); m.position.set(Math.sin(k * 1.7 + i) * 1.6, 2.6, z0 - GAP * k / 5); const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0x3dffb0, blending: THREE.AdditiveBlending, depthWrite: false })); h.scale.setScalar(3); m.add(h); scene.add(m); orbs.push(m); } }
}

/* ================= HUD ================= */
const hud = $('#hud'), card = $('#ccard');
const lvl = () => 1 + Math.floor(xp / 200);
$('#chap').innerHTML = CH.map((c, i) => `<button data-i="${i}" aria-label="${c.n}"><i>${c.boss ? '★' : i + 1}</i><span>${c.n}</span></button>`).join('');
const drawHUD = () => { $('#hlv').textContent = lvl(); $('#hxp').textContent = xp; $('#hbar').style.width = (xp % 200) / 2 + '%'; [...$('#chap').children].forEach((b, i) => b.classList.toggle('ok', got.has(CH[i].id))); };
const addXP = (n, label) => { const before = lvl(); xp += n; store.set('ba-cityxp', xp); drawHUD(); if (label) BA.toast(`+${n} XP`, label); if (lvl() > before) { const l = $('#levelup'); l.textContent = `Level ${lvl()}`; l.classList.remove('go'); void l.offsetWidth; l.classList.add('go'); tone(196, .1, 1.2, 'sawtooth', .04); } };
let shown = -1;
const showCard = i => {
  if (i === shown) return; shown = i;
  card.classList.remove('in');
  if (i < 0) return;
  const c = CH[i];
  setTimeout(() => { card.innerHTML = `<div class="qch">${c.boss ? 'Final level' : 'Chapter ' + String(i + 1).padStart(2, '0')} · ${c.place} · ${c.yr}</div><h2>${c.n}</h2>${c.img ? `<img class="cimg" src="${c.img}" alt="${c.place}">` : ''}<p>${c.s}</p>${c.boss ? '<div class="row"><a class="btn pri sm" href="#contact">Board the rocket</a><a class="btn sm" href="#lab">See the roadmap</a></div>' : ''}`; card.classList.add('in'); }, 160);
  say(`${c.n}. ${c.s.split('. ')[0]}.`);
  if (!got.has(c.id)) { got.add(c.id); store.set('ba-city', [...got]); chime(c.boss); addXP(c.boss ? 300 : 100, `Chapter unlocked: ${c.n}`); if (got.size == CH.length) { BA.unlock('quests'); BA.confetti(); } }
};


/* ================= narrator ================= */
let voxOn = store.get('ba-voice', true), VOICE = null;
const pickVoice = () => { if (!('speechSynthesis' in window)) return; const vs = speechSynthesis.getVoices(); const pref = [/Microsoft (Andrew|Brian|Christopher|Guy|Ryan|Davis|Eric|Steffan).*(Online|Natural)/i, /Daniel|Arthur|Oliver/i, /Google UK English Male/i, /Microsoft (Ryan|Guy|Christopher|Andrew|Brian).*Natural/i, /Daniel/i, /Microsoft (George|Ryan)/i, /Google US English/i, /en-GB/i, /en-US/i, /^en/i]; for (const r of pref) { const v = vs.find(v => r.test(v.name) || r.test(v.lang)); if (v) { VOICE = v; return; } } };
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
const say = (text, onend, force) => {
  if (!('speechSynthesis' in window) || (!voxOn && !force)) { onend && setTimeout(onend, Math.max(2200, text.length * 62)); return; }
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); if (VOICE) u.voice = VOICE; u.rate = .84; u.pitch = .62; u.volume = 1; let done = false; const fin = () => { if (done) return; done = true; onend && onend(); }; u.onend = fin; u.onerror = fin; setTimeout(fin, 2500 + text.length * 90); speechSynthesis.speak(u); }
  catch { onend && setTimeout(onend, 2500); }
};
const boom = () => { if (!AC) return; const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.type = 'sine'; o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(32, t + 1.6); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.5, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + 2.2); o.connect(g); g.connect(master); o.start(t); o.stop(t + 2.3); noise(1.4, 3000, 200, .06); };

/* cinematic score for the trailer: low drone, heartbeat, rising swell */
let SC = null;
const startScore = () => { if (!AC || SC) return; const t0 = AC.currentTime; const out = AC.createGain(); out.gain.setValueAtTime(.0001, t0); out.gain.exponentialRampToValueAtTime(.5, t0 + 3); out.connect(master);
  const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(300, t0); lp.frequency.linearRampToValueAtTime(2400, t0 + 70); lp.connect(out);
  const oscs = [36.7, 55, 73.4, 110, 146.8, 220].map((f, i) => { const o = AC.createOscillator(); o.type = i < 2 ? 'sine' : 'sawtooth'; o.frequency.value = f; o.detune.value = (i % 3 - 1) * 9; const g = AC.createGain(); g.gain.value = i < 2 ? .5 : .06; o.connect(g); g.connect(lp); o.start(); return o; });
  const beat = setInterval(() => { if (!AC) return; const t = AC.currentTime; [0, .28].forEach((d, k) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(k ? 52 : 62, t + d); o.frequency.exponentialRampToValueAtTime(30, t + d + .3); g.gain.setValueAtTime(.0001, t + d); g.gain.exponentialRampToValueAtTime(k ? .35 : .5, t + d + .02); g.gain.exponentialRampToValueAtTime(.0001, t + d + .45); o.connect(g); g.connect(master); o.start(t + d); o.stop(t + d + .5); }); }, 1700);
  SC = { out, oscs, beat }; };
const stopScore = () => { if (!SC || !AC) return; const t = AC.currentTime; SC.out.gain.cancelScheduledValues(t); SC.out.gain.setValueAtTime(SC.out.gain.value, t); SC.out.gain.exponentialRampToValueAtTime(.0001, t + 2.5); clearInterval(SC.beat); const o = SC.oscs; setTimeout(() => o.forEach(x => { try { x.stop(); } catch {} }), 2700); SC = null; };
const riser = () => { if (!AC) return; const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.type = 'sawtooth'; o.frequency.setValueAtTime(80, t); o.frequency.exponentialRampToValueAtTime(900, t + 2.4); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.08, t + 2.2); g.gain.exponentialRampToValueAtTime(.0001, t + 2.6); const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1800; o.connect(f); f.connect(g); g.connect(master); o.start(t); o.stop(t + 2.7); };
const TR = [
  { k: '', t: 'In a world that runs on software…', v: 'In a world that runs on software…' },
  { img: 'assets/trailer/t-fast.webp', k: 'Karachi · 2019', t: 'It started at FAST, in Karachi.', v: 'It started in Karachi, at FAST, with a student who could not stop building.' },
  { img: 'assets/trailer/t-jpm.webp', k: 'Wall Street · 2023', t: 'From a campus lab to JPMorgan Chase.', v: 'From a campus lab… to Wall Street, writing code for traders at JPMorgan Chase.' },
  { img: 'assets/trailer/t-adgm.webp', k: 'Abu Dhabi · 2023 – 2025', t: 'He built the platforms behind ADGM.', v: 'In Abu Dhabi, he built the ADGM website and five subsites from scratch, and became a certified Optimizely developer.' },
  { img: 'assets/trailer/t-stage.webp', k: 'On stage', t: 'He gave his knowledge away.', v: 'He took the stage across Pakistan, and gave his knowledge away.' },
  { img: 'assets/trailer/t-tsq.webp', k: 'Times Square · New York', t: 'Then his face lit up Times Square. Twice.', v: 'And then… his face lit up Times Square. Twice. The only Pakistani, and the youngest mentor, Topmate has featured there.' },
  { img: 'assets/trailer/t-badge.webp', k: 'Topmate', t: 'Top 1% of mentors worldwide.', v: 'One hundred and fifty sessions later, he is in the top one percent of mentors in the world.' },
  { img: 'assets/trailer/t-baku.webp', k: 'Baku', t: 'He chases new horizons.', v: 'He chases new horizons.' },
  { img: 'assets/img/glidesk-logo.webp', k: 'Glidesk UK · Today', t: 'Today, he leads the team at Glidesk.', v: 'Today, he is Team Lead at Glidesk in the United Kingdom, leading the web and app teams, frontend and backend, that build the platform companies use to run their people.', logo: 1 },
  { img: 'assets/img/sayabidevs-logo.webp', k: 'After hours', t: 'And after hours, he builds his own ideas.', v: 'And after hours… he builds his own ideas, under his own studio, SayabiDevs.', logo: 1 },
  { k: 'The story continues', t: 'BILAL AHMER', v: 'Bilal Ahmer. The story is still being written.', big: 1 },
];
let trIdx = -1, trOn = false;
const trEl = $('#trailer'), tbg = $('#tbg');
const trScene = () => {
  if (!trOn) return; trIdx++;
  if (trIdx >= TR.length) return endTrailer();
  const sc = TR[trIdx]; trEl.classList.remove('txt'); tbg.classList.remove('show'); if (TR[trIdx].big) riser();
  setTimeout(() => {
    if (!trOn) return;
    const lg = $('#tlogo'), ti = $('#timg'); lg.hidden = !sc.logo; if (sc.logo) lg.src = sc.img;
    const photo = sc.img && !sc.logo; trEl.classList.toggle('hasimg', !!photo);
    if (photo) { if (ti.getAttribute('src') != sc.img) { ti.style.visibility = 'hidden'; ti.onload = () => ti.style.visibility = ''; ti.src = sc.img; } tbg.style.backgroundImage = `url(${sc.img})`; } else { tbg.style.backgroundImage = 'none'; }
    void tbg.offsetWidth; if (photo) tbg.classList.add('show');
    $('#tkick').textContent = sc.k; $('#ttitle').textContent = sc.t; $('#ttitle').classList.toggle('big', !!sc.big); $('#tsub').textContent = sc.v;
    trEl.classList.add('txt'); boom(); noise(1.2, 2400, 300, .08); if (sc.big) { boom(); setTimeout(boom, 180); }
    say(sc.v, () => setTimeout(trScene, 700), true);
  }, trIdx ? 700 : 300);
};
const trPre = []; const preTrailer = () => { if (trPre.length) return; TR.forEach(s => { if (s.img) { const i = new Image(); i.src = s.img; trPre.push(i); } }); };
$('#playTrailer').addEventListener('pointerenter', preTrailer); setTimeout(preTrailer, 4000);
const startTrailer = () => { preTrailer(); setTimeout(startScore, 60); initAudio(); AC && AC.state == 'suspended' && AC.resume(); trOn = true; trIdx = -1; $('#intro').classList.add('gone'); trEl.hidden = false; requestAnimationFrame(() => trEl.classList.add('on')); trScene(); };
const endTrailer = () => { trOn = false; stopScore(); try { speechSynthesis.cancel(); } catch {} trEl.classList.remove('on'); setTimeout(() => trEl.hidden = true, 800); enter(); setTimeout(() => say('This is his city. Scroll, and drive through his story.'), 1500); };
$('#playTrailer').onclick = startTrailer; $('#tskip').onclick = endTrailer;
$('#vox').onclick = () => { voxOn = !voxOn; store.set('ba-voice', voxOn); $('#vox').textContent = voxOn ? 'Voice on' : 'Voice off'; if (!voxOn) try { speechSynthesis.cancel(); } catch {} };
$('#vox').textContent = voxOn ? 'Voice on' : 'Voice off';

/* ================= scroll → camera ================= */
const W = { w: 1, h: 1 };
const resize = () => { W.w = host.querySelector('.cstick').clientWidth; W.h = host.querySelector('.cstick').clientHeight; renderer.setSize(W.w, W.h, false); composer.setSize(W.w, W.h); bloom.setSize(W.w, W.h); camera.aspect = W.w / W.h; camera.updateProjectionMatrix(); };
new ResizeObserver(resize).observe(host.querySelector('.cstick')); resize();
const stops = [12, ...CH.map(c => c.z + 26)]; // camera z where it rests for each chapter (in front of landmark)
const ease = f => f < .3 ? 0 : f > .8 ? 1 : (t => t * t * (3 - 2 * t))((f - .3) / .5);
const prog = () => { const r = host.getBoundingClientRect(), span = host.offsetHeight - innerHeight; return Math.min(1, Math.max(0, -r.top / span)); };
let entered = false, drop = 0, last = performance.now(), camZ = 12, prevZ = 12, speed = 0, launchT = 0;
const enter = () => { if (entered) return; entered = true; initAudio(); AC && AC.state == 'suspended' && AC.resume(); noise(2.2, 200, 1800, .25); $('#intro').classList.add('gone'); setTimeout(() => $('#intro').hidden = true, 1300); hud.hidden = false; requestAnimationFrame(() => hud.classList.add('in')); drop = 1; drawHUD(); };
$('#enter').onclick = () => { enter(); };
$('#skip').onclick = () => $('#home').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
$('#hexit').onclick = () => $('#home').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
$('#snd').onclick = () => { initAudio(); soundOn = !soundOn; store.set('ba-sound', soundOn); if (master) master.gain.value = soundOn ? .9 : 0; $('#snd').textContent = soundOn ? 'Sound on' : 'Sound off'; };
$('#snd').textContent = soundOn ? 'Sound on' : 'Sound off';
const goTo = i => { const span = host.offsetHeight - innerHeight, top = host.getBoundingClientRect().top + scrollY; scrollTo({ top: top + span * (i + 1) / CH.length - 2, behavior: RM ? 'auto' : 'smooth' }); };
[...$('#chap').children].forEach(b => b.onclick = () => { enter(); goTo(+b.dataset.i); });
addEventListener('keydown', e => { const r = host.getBoundingClientRect(); if (r.top > 10 || r.bottom < innerHeight || /INPUT|TEXTAREA/.test(document.activeElement.tagName) || document.querySelector('dialog[open]')) return; if (e.key == 'Enter' && !entered) enter(); });

let visible = true;
new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) { last = performance.now(); requestAnimationFrame(loop); } }).observe(host);
const look = new THREE.Vector3();
function loop(now) {
  if (!visible) return; requestAnimationFrame(loop);
  const dt = Math.min(.05, (now - last) / 1000); last = now; const t = now / 1000;
  const p = prog(); if (p > .004 && !entered && !trOn) enter();
  const raw = p * CH.length, seg = Math.min(CH.length - 1, Math.floor(raw)), f = raw >= CH.length ? 1 : ease(raw - seg);
  const targetZ = stops[seg] + (stops[seg + 1] - stops[seg]) * f;
  camZ += (targetZ - camZ) * Math.min(1, dt * 4); speed = speed * .9 + Math.abs(camZ - prevZ) / Math.max(dt, .001) * .1; prevZ = camZ;
  const near = CH.findIndex(c => Math.abs(camZ - (c.z + 26)) < 7);
  { const hr = host.getBoundingClientRect(); const inView = hr.top < innerHeight * .5 && hr.bottom > innerHeight * .5; showCard(entered && inView ? near : -1); }
  const lc = near >= 0 ? CH[near] : null;
  if (drop > 0) drop = Math.max(0, drop - dt * (RM ? 3 : .45));
  const dE = drop * drop * (3 - 2 * drop);
  const sway = Math.sin(t * .5) * .3, bob = Math.sin(t * 9) * Math.min(.06, speed * .002);
  const mob = W.w < 760;
  const lookX = lc ? lc.side * (mob ? 15 : 9) : 0, lookY = lc ? (lc.boss ? 18 + launchT * 60 : lc.side == 0 ? 20 : 14) : 4;
  camera.position.set(sway + (lc && !mob ? -lc.side * 1.5 : 0), 3.2 + bob + dE * 70 + (lc ? 1.5 : 0), camZ + dE * 30);
  look.lerp(new THREE.Vector3(lookX, lookY - dE * 10, camZ - 40), Math.min(1, dt * 2.5));
  camera.lookAt(look); camera.rotateZ(Math.sin(t * .35) * .006 - Math.min(.02, speed * .0004));
  camera.fov = (mob ? 84 : 62) + Math.min(18, speed * .25) + dE * 15; camera.updateProjectionMatrix();
  // orbs
  orbs.forEach(o => { if (!o.visible) return; o.rotation.y = t * 2; o.position.y = 2.6 + Math.sin(t * 2 + o.position.z) * .3; if (entered && Math.abs(o.position.z - camZ) < 2.5) { o.visible = false; ping(); addXP(10); } });
  trails.forEach(m => { m.position.z += m.userData.v * dt; if (m.position.z > 40) m.position.z = END - 60; if (m.position.z < END - 60) m.position.z = 40; });
  anim.forEach(a => a(t));
  // launch
  const atEnd = raw >= CH.length - .02;
  launchT = Math.max(0, Math.min(1, launchT + (atEnd ? dt * .35 : -dt * .6)));
  if (atEnd && launchT > .05 && !host.dataset.launched) { host.dataset.launched = 1; noise(4, 80, 600, .4); }
  if (!atEnd && launchT < .01) delete host.dataset.launched;
  rocket.position.y = 1.2 + Math.pow(launchT, 2) * 90; rocket.rotation.y = t * .2;
  flame.material.opacity = Math.min(1, launchT * 4) * (.8 + Math.random() * .2); flame.scale.set(8 + Math.random(), 14 + Math.random() * 4, 1);
  exhaust.forEach(s => { const u = s.userData; u.life += dt * .6; if (u.life > 1) { u.life = 0; u.a = rnd(0, 6.28); } const r = u.life * u.sp; s.position.set(Math.cos(u.a) * r, 1.5 + u.life * 3 + rocket.position.y * .15 * (1 - u.life), Math.sin(u.a) * r); s.scale.setScalar(2 + u.life * 9); s.material.opacity = launchT > .02 ? (1 - u.life) * .5 : 0; });
  composer.render();
}
requestAnimationFrame(loop);
host.classList.add('ready');
