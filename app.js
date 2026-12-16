{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const EMAIL = 'bilalahmer.cs@gmail.com';
$('#yr').textContent = new Date().getFullYear();

/* ---------- secrets / XP ---------- */
const SECRETS = [
  ['explorer', 'Explorer', 'Scrolled through every section'],
  ['palette', 'Power user', 'Opened the command palette'],
  ['hacker', 'Terminal hacker', 'Ran 5 terminal commands'],
  ['sudo', 'Nice try', 'Tried sudo in the terminal'],
  ['squash', 'Exterminator', 'Scored 15+ in Bug Squash'],
  ['agent', 'Talked to the bot', 'Chatted with the AI support agent'],
  ['crm', 'Closer', 'Moved a lead to Won'],
  ['flow', 'Automator', 'Ran the workflow demo'],
  ['globe', 'Globetrotter', 'Asked where to travel next'],
  ['pilot', 'Frequent flyer', 'Flew the whole journey map'],
  ['fame', 'Museum visitor', 'Inspected 5 items on the wall of fame'],
  ['konami', 'Old school', 'Entered the Konami code'],
];
let got = new Set(store.get('ba-secrets', []));
const toast = (t, b) => { const d = document.createElement('div'); d.innerHTML = `<b>${esc(t)}</b>${esc(b)}`; $('#toast').append(d); setTimeout(() => d.remove(), 3800); };
const drawXP = () => {
  const n = got.size; $('#xtxt').textContent = `${n}/${SECRETS.length} secrets`;
  $('#xbar').style.width = (n / SECRETS.length * 100) + '%'; $('#lv').textContent = 1 + Math.floor(n / 3);
  $('#achList').innerHTML = SECRETS.map(([k, t, d]) => `<li class="${got.has(k) ? 'got' : ''}"><i>${got.has(k) ? '✓' : '?'}</i><span><b>${got.has(k) ? t : 'Locked'}</b><br><span class="note">${got.has(k) ? d : 'Keep exploring'}</span></span></li>`).join('');
};
const unlock = k => {
  if (got.has(k)) return; got.add(k); store.set('ba-secrets', [...got]); drawXP();
  const s = SECRETS.find(x => x[0] == k); toast(`Secret unlocked +100 XP`, `${s[1]}: ${s[2]}`);
  if (got.size == SECRETS.length) { confetti(); toast('All secrets found', 'You clearly read portfolios properly. Say hi, I owe you a coffee.'); }
};
drawXP();
$('#xp').onclick = () => $('#achD').showModal();
$('#achClose').onclick = () => $('#achD').close();

/* ---------- hero: typed roles, mode, counters ---------- */
const roles = ['Full-Stack .NET Engineer', 'Team Lead @ Glidesk UK', 'Founder, SayabiDevs', 'AI Automation Engineer', 'Top 0.1% Topmate Mentor'];
const modes = ['"shipping"', '"debugging"', '"leading"', '"automating"', '"travelling"'];
let ri = 0;
if (!RM) {
  const el = $('#role'); let txt = roles[0], i = txt.length, del = true;
  const tick = () => {
    if (del) { i--; el.textContent = txt.slice(0, i); if (i <= 0) { del = false; ri = (ri + 1) % roles.length; txt = roles[ri]; $('#mode').textContent = modes[ri]; } setTimeout(tick, 35); }
    else { i++; el.textContent = txt.slice(0, i); if (i >= txt.length) { del = true; setTimeout(tick, 2200); } else setTimeout(tick, 60); }
  };
  setTimeout(tick, 2200);
}
const counters = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; const b = e.target, n = +b.dataset.count; counters.unobserve(b);
  if (RM) { b.textContent = n + (n == 3 ? '+' : ''); return; }
  let c = 0; const step = () => { c++; b.textContent = c + (n == 3 && c == n ? '+' : ''); if (c < n) setTimeout(step, 600 / n); }; step();
}), { threshold: .6 });
$$('[data-count]').forEach(b => counters.observe(b));

/* ---------- reveal, nav highlight, explorer ---------- */
const rev = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rev.unobserve(e.target); } }), { threshold: .12 });
$$('.reveal').forEach(el => rev.observe(el));
const seen = new Set();
const secObs = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; const id = e.target.id; seen.add(id);
  $$('.nav ul a').forEach(a => a.classList.toggle('on', a.getAttribute('href') == '#' + id));
  if (seen.size == $$('[data-sec]').length) unlock('explorer');
}), { rootMargin: '-40% 0px -55% 0px' });
$$('[data-sec]').forEach(s => secObs.observe(s));
addEventListener('pointermove', e => { document.body.style.setProperty('--mx', e.clientX + 'px'); document.body.style.setProperty('--my', e.clientY + 'px'); }, { passive: true });

/* ---------- demo tabs ---------- */
const tabs = $$('.tabs [role=tab]');
const selTab = t => { tabs.forEach(x => { const on = x == t; x.setAttribute('aria-selected', on); $('#' + x.getAttribute('aria-controls')).hidden = !on; }); };
tabs.forEach((t, i) => { t.onclick = () => selTab(t); t.onkeydown = e => { if (e.key == 'ArrowRight' || e.key == 'ArrowLeft') { const n = tabs[(i + (e.key == 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; selTab(n); n.focus(); } }; });

/* ---------- AI support agent ---------- */
const KB = [
  { k: ['price', 'cost', 'pricing', 'budget', 'charge', 'rate', 'how much'], a: 'First projects start from $150 for an AI chatbot or support agent, $200 for CRM automation and $400 for a custom CRM. After a short call you get a fixed quote.', s: 'pricing.md' },
  { k: ['time', 'long', 'timeline', 'deliver', 'deadline', 'fast', 'weeks'], a: 'A focused chatbot or automation usually ships in 1 to 2 weeks. A custom CRM or SaaS MVP is typically 4 to 8 weeks, delivered in weekly milestones.', s: 'process.md' },
  { k: ['service', 'offer', 'build', 'do you', 'what can'], a: 'SayabiDevs builds AI support agents, knowledge-base chatbots, CRM and lead automation, workflow automation, ASP.NET Core APIs and legacy modernisation, and full SaaS platforms.', s: 'services.md' },
  { k: ['tech', 'stack', '.net', 'dotnet', 'language', 'framework', 'next'], a: 'Back ends in .NET and ASP.NET Core, front ends in Next.js and React, PostgreSQL or SQL Server, deployed on Azure or AWS. AI via Claude, OpenAI or Gemini depending on the job.', s: 'stack.md' },
  { k: ['whatsapp', 'channel', 'website', 'embed', 'integrat', 'slack', 'email'], a: 'The agent can live on your website, WhatsApp, email or Slack, and hand conversations to a human inbox when it is not confident.', s: 'integrations.md' },
  { k: ['data', 'privacy', 'secure', 'security', 'gdpr'], a: 'Your data stays in your own cloud account where possible, secrets go in a key vault, and the bot only answers from documents you approve.', s: 'security.md' },
  { k: ['who', 'bilal', 'founder', 'about', 'experience'], a: 'SayabiDevs is run by Bilal Ahmer, a full-stack .NET engineer and team lead with 3+ years shipping enterprise systems for clients in the UK and UAE.', s: 'about.md' },
  { k: ['hi', 'hello', 'hey', 'salam', 'assalam'], a: 'Hello! I can answer questions about SayabiDevs services, pricing, timelines and tech. What are you building?', s: 'greeting' },
  { k: ['contact', 'call', 'meet', 'hire', 'talk', 'human'], a: `Handing you to a human: email ${EMAIL} or use the project brief form below and Bilal replies within a day.`, s: 'escalation → human' },
];
const msgs = $('#msgs');
const addMsg = (t, who, src) => { const d = document.createElement('div'); d.className = 'msg ' + who; d.textContent = t; if (src) { const s = document.createElement('span'); s.className = 'src'; s.textContent = 'source: ' + src; d.append(s); } msgs.append(d); msgs.scrollTop = msgs.scrollHeight; return d; };
let chats = 0;
const answer = q => {
  const l = q.toLowerCase(); let best = null, sc = 0;
  KB.forEach(e => { const n = e.k.filter(k => l.includes(k)).length; if (n > sc) { sc = n; best = e; } });
  addMsg(q, 'me');
  const t = document.createElement('div'); t.className = 'msg bot typing'; t.innerHTML = '<span></span><span></span><span></span>'; msgs.append(t); msgs.scrollTop = msgs.scrollHeight;
  setTimeout(() => { t.remove(); best ? addMsg(best.a, 'bot', best.s) : addMsg("I'm not confident about that one, so I've flagged it for a human. Try asking about pricing, timelines, tech or services.", 'bot', 'low confidence → escalated'); }, 700 + Math.random() * 500);
  if (++chats >= 2) unlock('agent');
};
addMsg("Hi, I'm the SayabiDevs support agent. Ask me anything about services, pricing or timelines.", 'bot', 'greeting');
$('#chips').innerHTML = ['How much does a chatbot cost?', 'How long does it take?', 'What tech do you use?', 'Can it work on WhatsApp?', 'Is my data safe?'].map(c => `<button type="button">${c}</button>`).join('');
$$('#chips button').forEach(b => b.onclick = () => answer(b.textContent));
$('#chatForm').onsubmit = e => { e.preventDefault(); const v = $('#chatIn').value.trim(); if (v) { answer(v); $('#chatIn').value = ''; } };

/* ---------- AI CRM ---------- */
const STAGES = ['New', 'Contacted', 'Proposal', 'Won'];
const leads = [
  { n: 'Northwind Clinics', v: 1800, s: 0, sc: 0 }, { n: 'Harbor Realty', v: 950, s: 0, sc: 0 }, { n: 'Saffron Café', v: 400, s: 1, sc: 0 },
  { n: 'Atlas Logistics', v: 3200, s: 1, sc: 0 }, { n: 'Bloom Dental', v: 700, s: 2, sc: 0 }, { n: 'Kite Learning', v: 1200, s: 0, sc: 0 },
];
const log = (el, h) => { const d = document.createElement('div'); d.innerHTML = `<span class="note">${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span> ${h}`; el.append(d); el.scrollTop = el.scrollHeight; };
const crmLog = $('#crmLog');
const drawCRM = flash => {
  $('#kanban').innerHTML = STAGES.map((st, i) => { const ls = leads.filter(l => l.s == i); return `<div class="col"><h4><span>${st}</span><span>$${ls.reduce((a, l) => a + l.v, 0).toLocaleString()}</span></h4>${ls.map(l => `<button class="lead-card${l.n == flash ? ' flash' : ''}" data-n="${esc(l.n)}" ${i == 3 ? 'disabled' : ''}>${esc(l.n)}<small>$${l.v.toLocaleString()}${l.sc ? ' · score ' + l.sc : ''}</small></button>`).join('')}</div>`; }).join('');
  $$('#kanban .lead-card').forEach(b => b.onclick = () => advance(leads.find(l => l.n == b.dataset.n)));
};
const advance = l => {
  if (!l || l.s >= 3) return; l.s++;
  const acts = ['', '<span class="ev">email.sent</span> intro + case study', '<span class="ev">proposal.drafted</span> AI wrote a 1-page proposal', '<span class="ok">deal.won</span> invoice created'];
  log(crmLog, `${esc(l.n)} → ${STAGES[l.s]} · ${acts[l.s]}`); drawCRM(l.n);
  if (l.s == 3) unlock('crm');
};
log(crmLog, 'pipeline loaded · 6 sample leads');
drawCRM();
$('#crmRun').onclick = () => {
  const todo = leads.filter(l => l.s < 3);
  todo.forEach((l, i) => setTimeout(() => {
    if (!l.sc) { l.sc = 40 + Math.round(Math.random() * 59); log(crmLog, `<span class="ev">lead.scored</span> ${esc(l.n)} = ${l.sc}`); }
    if (l.sc > 65) advance(l); else { log(crmLog, `<span class="ev">reminder.set</span> follow up ${esc(l.n)} in 3 days`); drawCRM(l.n); }
  }, i * 450));
};

/* ---------- workflow ---------- */
const STEPS = [['Trigger', 'Invoice email arrives'], ['AI extract', 'Vendor, total, due date'], ['Rules', 'Over $500 needs approval'], ['Approval', 'Manager approves in Slack'], ['Action', 'Payment scheduled'], ['Log', 'Synced to CRM + sheet']];
$('#flow').innerHTML = STEPS.map((s, i) => `${i ? '<span class="arrow" aria-hidden="true">→</span>' : ''}<div class="node" id="n${i}"><small>${s[0]}</small>${s[1]}</div>`).join('');
const flowLog = $('#flowLog'); let flowing = false;
log(flowLog, 'workflow "invoice-approval" ready');
$('#flowRun').onclick = () => {
  if (flowing) return; flowing = true; $$('.node').forEach(n => n.classList.remove('run', 'done'));
  const amt = (300 + Math.random() * 2400).toFixed(2);
  const lines = [`<span class="ev">email.received</span> invoice_INV-${1000 + Math.floor(Math.random() * 9000)}.pdf`, `<span class="ev">ai.extracted</span> vendor="Atlas Supplies" total=$${amt}`, amt > 500 ? 'rule matched: approval required' : 'rule: auto-approve under $500', amt > 500 ? '<span class="ev">approval.granted</span> by finance manager' : 'approval skipped', '<span class="ok">payment.scheduled</span> due in 14 days', '<span class="ok">done</span> 6 steps · 0 humans typing'];
  STEPS.forEach((s, i) => setTimeout(() => {
    if (i) $('#n' + (i - 1)).classList.replace('run', 'done'); $('#n' + i).classList.add('run'); log(flowLog, lines[i]);
    if (i == STEPS.length - 1) setTimeout(() => { $('#n' + i).classList.replace('run', 'done'); flowing = false; unlock('flow'); }, 600);
  }, i * 700));
};

/* ---------- SaaS tenants ---------- */
const PLANS = { Starter: { users: 5, api: 1000, storage: 2 }, Growth: { users: 25, api: 10000, storage: 20 }, Scale: { users: 100, api: 100000, storage: 200 } };
const tenants = [
  { id: 'gulshan-heights', n: 'Gulshan Heights Society', p: 'Starter', u: 4, a: 820, st: 1.2 },
  { id: 'saffron-cafe', n: 'Saffron Café Group', p: 'Growth', u: 14, a: 6100, st: 7.5 },
  { id: 'atlas-rentals', n: 'Atlas Rentals', p: 'Starter', u: 3, a: 410, st: .6 },
];
let cur = tenants[0];
const drawSaaS = () => {
  $('#tenants').innerHTML = tenants.map(t => `<button aria-pressed="${t == cur}" data-id="${t.id}">${esc(t.n)}</button>`).join('');
  $$('#tenants button').forEach(b => b.onclick = () => { cur = tenants.find(t => t.id == b.dataset.id); drawSaaS(); });
  const P = PLANS[cur.p]; $('#tName').textContent = cur.n; $('#tPlan').textContent = cur.p + ' plan';
  const m = (l, v, max, u) => { const pct = Math.min(100, v / max * 100); return `<div><label><span>${l}</span><span>${v.toLocaleString()} / ${max.toLocaleString()}${u}</span></label><div class="meter"><i class="${pct > 80 ? 'hot' : ''}" style="width:${pct}%"></i></div></div>`; };
  $('#usage').innerHTML = m('Seats', cur.u, P.users, '') + m('API calls this month', cur.a, P.api, '') + m('Storage', cur.st, P.storage, ' GB');
  const over = cur.a >= P.api;
  $('#api').textContent = `GET /api/v1/residents?page=1\nHost: api.sayabidevs.app\nX-Tenant-Id: ${cur.id}\nAuthorization: Bearer ••••••\n\n${over ? '429 Too Many Requests\n{ "error": "plan_limit", "upgrade": true }' : `200 OK\n{ "tenant": "${cur.id}", "plan": "${cur.p.toLowerCase()}", "items": [ … ] }`}`;
  $('#upgrade').disabled = cur.p == 'Scale'; $('#upgrade').textContent = cur.p == 'Scale' ? 'On top plan' : 'Upgrade to ' + (cur.p == 'Starter' ? 'Growth' : 'Scale');
};
$('#upgrade').onclick = () => { cur.p = cur.p == 'Starter' ? 'Growth' : 'Scale'; drawSaaS(); toast('Subscription updated', `${cur.n} is now on ${cur.p}. Limits applied instantly.`); };
$('#useApi').onclick = () => { cur.a = Math.min(PLANS[cur.p].api, cur.a + 500); drawSaaS(); };
drawSaaS();

/* ---------- tool filter ---------- */
const cats = { all: 'All', ai: 'AI', biz: 'Business', dev: 'Developer' };
$('#toolFilter').innerHTML = Object.entries(cats).map(([k, v], i) => `<button aria-pressed="${!i}" data-c="${k}">${v}</button>`).join('');
$$('#toolFilter button').forEach(b => b.onclick = () => { $$('#toolFilter button').forEach(x => x.setAttribute('aria-pressed', x == b)); $$('.tool').forEach(t => t.hidden = b.dataset.c != 'all' && t.dataset.cat != b.dataset.c); });

/* ---------- journey: fly across the map ---------- */
{
const STOPS = [
  { x: 237, y: 55.1, lab: 'Karachi', yr: '2019 · Karachi', t: 'Where it starts', b: 'BS Computer Science at FAST NUCES. SayabiDevs is born in the class of 2019, and the university features it as a startup from FAST.', img: 'assets/img/fast-sayabidevs.webp', logo: 'assets/img/sayabidevs-logo.webp', c: '#ff6a3d' },
  { x: 96, y: 39.2, lab: 'New York', yr: '2023 · remote', t: 'JPMorgan Chase', b: 'Software engineering intern. Built an interface on a live stock price feed and visual data displays for traders.', img: 'assets/fame/f53-s.webp', c: '#7cc4ff' },
  { x: 224.4, y: 55.6, lab: 'Abu Dhabi', yr: '2023 – 2025', t: 'ADGM and five subsites', b: 'Built the ADGM website and its five subsites from scratch, then led the move from Sitecore to Optimizely. Picked up the Optimizely certification on the way.', img: 'assets/fame/f38-s.webp', c: '#7cc4ff' },
  { x: 244.2, y: 47.8, lab: 'On stage', yr: '2023 – 2026', t: 'On stage across Pakistan', b: 'GDSC Punjab University, NED AI Club, Tech Titans, HHS AI Spark and more: talks on AI, careers and shipping real products.', img: 'assets/img/hhs-stage.webp', c: '#d7a6ff' },
  { x: 169.9, y: 28.5, lab: 'London', yr: '2025 – now', t: 'Team Lead at Glidesk UK', b: 'Leading a 10-engineer team on HR, payroll, finance and time tracking with facial-recognition attendance, and running the client relationship.', logo: 'assets/img/glidesk-logo.webp', c: '#7cc4ff' },
  { x: 96, y: 39.2, lab: 'Times Square', yr: 'Twice', t: 'Up on a Times Square billboard', b: 'Back to New York, this time in lights. Topmate featured me twice as one of its top mentors worldwide.', img: 'assets/img/times-square.webp', c: '#d7a6ff' },
  { x: 219.9, y: 39.6, lab: 'Baku', yr: 'Love to travel', t: 'Baku, Azerbaijan', b: 'Flame Towers, the Caspian and the stone lanes of the Old City. The photo at the top of this site was taken here.', img: 'assets/img/travel-baku-old-city.webp', c: '#7ee0b0' },
  { x: 237, y: 55.1, lab: '2027', yr: 'Next stop · 2027', t: 'SayabiDevs at full speed', b: 'MeetingMind in January, SocietyOS pilots, then ServeOS and RentOS. Building something? Hop on.', logo: 'assets/img/sayabidevs-logo.webp', c: '#ff6a3d', cta: 1 },
];
const N = STOPS.length, NS = 'http://www.w3.org/2000/svg';
const sec = $('#journey'), svg = $('#jmap'), trail = $('#jpath'), ghost = $('#jghost'), plane = $('#jplane'), halo = $('#jhalo');
sec.style.height = (N * 80 + 20) + 'vh';
const legs = []; let d = `M${STOPS[0].x} ${STOPS[0].y}`;
for (let i = 0; i < N - 1; i++) {
  const a = STOPS[i], b = STOPS[i + 1], dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy) || 1;
  const cx = (a.x + b.x) / 2 + dy / dist * -dist * .0, cy = (a.y + b.y) / 2 - Math.max(6, dist * .32);
  const seg = `Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x} ${b.y}`; d += seg;
  const p = document.createElementNS(NS, 'path'); p.setAttribute('d', `M${a.x} ${a.y}${seg}`); p.setAttribute('fill', 'none'); svg.append(p); legs.push({ p, len: p.getTotalLength() });
}
trail.setAttribute('d', d); ghost.setAttribute('d', d);
const cum = [0]; legs.forEach((l, i) => cum.push(cum[i] + l.len)); const TOT = cum[N - 1];
trail.style.strokeDasharray = TOT; trail.style.strokeDashoffset = TOT;
const LBL = { 'Abu Dhabi': [-2.4, 4.6, 'end'], 'Karachi': [2.4, 4.2, 'start'], 'On stage': [2.4, -2, 'start'], 'Times Square': [2.4, 5, 'start'], 'Baku': [-2.4, -2, 'end'] };
$('#jstops').innerHTML = STOPS.map((s, i) => { if (i == N - 1) return ''; const [dx, dy, an] = LBL[s.lab] || [2.4, -2, 'start']; return `<g data-x="${s.x}" data-y="${s.y}" style="--c:${s.c}">${i == 5 ? '' : '<circle class="p" r="2.2"/>'}<circle r="${i == 5 ? .7 : 1.1}" fill="${s.c}"/><text x="${dx}" y="${dy}" text-anchor="${an}">${s.lab}</text></g>`; }).join('');
const marks = $$('#jstops g');
$('#jdots').innerHTML = STOPS.map((s, i) => `<button role="tab" aria-label="${s.lab}" data-i="${i}"></button>`).join('');
const card = $('#jcard'); let shown = -1;
const drawCard = i => {
  if (i == shown) return; shown = i; const s = STOPS[i];
  card.classList.add('out');
  setTimeout(() => {
    card.innerHTML = `<div class="yr">${String(i + 1).padStart(2, '0')}/${N} · ${s.yr}</div><h3>${s.logo ? `<img src="${s.logo}" alt="" width="34" height="34">` : ''}${s.t}</h3><p>${s.b}</p>${s.img ? `<div class="ph"><img src="${s.img}" alt="${s.t}" loading="lazy"></div>` : ''}${s.cta ? '<div class="row" style="margin-top:14px"><a class="btn pri sm" href="#contact">Start a project</a><a class="btn sm" href="#lab">See the roadmap</a></div>' : ''}`;
    card.classList.remove('out');
  }, shown < 0 ? 0 : 180);
  $$('#jdots button').forEach((b, k) => { b.classList.toggle('on', k == i); b.classList.toggle('past', k < i); b.setAttribute('aria-selected', k == i); });
};
const ease = f => f < .22 ? 0 : f > .78 ? 1 : (t => t * t * (3 - 2 * t))((f - .22) / .56);
let raf = 0, done = false;
const range = () => { const r = sec.getBoundingClientRect(); return { top: r.top + scrollY, span: Math.max(1, sec.offsetHeight - innerHeight + 64) }; };
const frame = () => {
  raf = 0; const { top, span } = range();
  const pr = Math.min(1, Math.max(0, (scrollY + 64 - top) / span)), raw = pr * (N - 1);
  let leg = Math.min(N - 2, Math.floor(raw)), f = ease(raw - leg); if (raw >= N - 1) { leg = N - 2; f = 1; }
  const L = legs[leg], pt = L.p.getPointAtLength(f * L.len), pt2 = L.p.getPointAtLength(Math.min(L.len, f * L.len + .6)), pt0 = L.p.getPointAtLength(Math.max(0, f * L.len - .6));
  const ang = Math.atan2(pt2.y - pt0.y, pt2.x - pt0.x) * 180 / Math.PI;
    trail.style.strokeDashoffset = TOT - (cum[leg] + f * L.len);
  const W = svg.clientWidth || 1, H = svg.clientHeight || 1, A = W / H, mobile = W < 700;
  const s = (mobile ? 95 : 130) + 120 * Math.sin(Math.PI * f);
  let vw, vh; if (A >= 1) { vw = s; vh = s / A; } else { vh = s * .75; vw = vh * A; }
  const cx = pt.x - (mobile ? 0 : vw * .2), cy = pt.y + (mobile ? vh * .18 : 0);
  const K = (mobile ? 13 : 17) * vw / (3.6 * W);
  marks.forEach(g => g.setAttribute('transform', `translate(${g.dataset.x} ${g.dataset.y}) scale(${K.toFixed(3)})`));
  plane.setAttribute('transform', `translate(${pt.x} ${pt.y}) rotate(${ang}) scale(${(K * 1.6 * (1 + Math.sin(Math.PI * f) * .4)).toFixed(3)})`);
  halo.setAttribute('cx', pt.x); halo.setAttribute('cy', pt.y); halo.setAttribute('r', 9 * K);
  trail.style.strokeWidth = .9 * K; ghost.style.strokeWidth = .5 * K;
  svg.setAttribute('viewBox', `${(cx - vw / 2).toFixed(2)} ${(cy - vh / 2).toFixed(2)} ${vw.toFixed(2)} ${vh.toFixed(2)}`);
  drawCard(Math.round(leg + f));
  if (raw >= N - 1.02 && !done) { done = true; unlock('pilot'); }
};
const req = () => { if (!raf) raf = requestAnimationFrame(frame); };
addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); frame();
const goStop = i => { i = Math.max(0, Math.min(N - 1, i)); const { top, span } = range(); scrollTo({ top: top - 64 + span * i / (N - 1) + 2, behavior: RM ? 'auto' : 'smooth' }); };
$$('#jdots button').forEach(b => b.onclick = () => goStop(+b.dataset.i));
$('#jprev').onclick = () => goStop(shown - 1); $('#jnext').onclick = () => goStop(shown + 1);
const inView = () => { const r = sec.getBoundingClientRect(); return r.top < 80 && r.bottom > innerHeight; };
addEventListener('keydown', e => { if (!inView() || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || document.querySelector('dialog[open]')) return; if (e.key == 'ArrowRight') { e.preventDefault(); goStop(shown + 1); } if (e.key == 'ArrowLeft') { e.preventDefault(); goStop(shown - 1); } });
let auto = 0;
const stopAuto = () => { if (auto) { cancelAnimationFrame(auto); auto = 0; $('#jauto').textContent = 'Autopilot'; } };
$('#jauto').onclick = () => {
  if (auto) return stopAuto();
  const { top, span } = range(); let from = scrollY, to = top - 64 + span; if (to - from < 40) { scrollTo(0, top - 64); from = top - 64; }
  const dur = Math.max(4000, (to - from) / span * (N - 1) * 2600), t0 = performance.now(); $('#jauto').textContent = 'Stop';
  const step = now => { const k = Math.min(1, (now - t0) / dur); scrollTo(0, from + (to - from) * k); if (k < 1) auto = requestAnimationFrame(step); else stopAuto(); };
  auto = requestAnimationFrame(step);
};
['wheel', 'touchstart'].forEach(ev => addEventListener(ev, stopAuto, { passive: true }));
}

/* ---------- hall of fame ---------- */
{
const frames = $$('.frame'), FC = { all: 'All', recognition: 'Recognition', certification: 'Certifications', speaking: 'Speaking', course: 'Courses', competition: 'Competitions' };
$('#fameFilter').innerHTML = Object.entries(FC).map(([k, v], i) => `<button aria-pressed="${!i}" data-c="${k}">${v} <span class="note">${k == 'all' ? frames.length : frames.filter(f => f.dataset.c == k).length}</span></button>`).join('');
$$('#fameFilter button').forEach(b => b.onclick = () => { $$('#fameFilter button').forEach(x => x.setAttribute('aria-pressed', x == b)); frames.forEach(f => f.hidden = b.dataset.c != 'all' && f.dataset.c != b.dataset.c); });
if (!RM && matchMedia('(hover:hover)').matches) frames.forEach(f => {
  f.onpointermove = e => { const r = f.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; f.style.transform = `rotateY(${(x - .5) * 10}deg) rotateX(${(.5 - y) * 10}deg) translateZ(10px)`; f.style.setProperty('--gx', x * 100 + '%'); f.style.setProperty('--gy', y * 100 + '%'); };
  f.onpointerleave = () => { f.style.transform = ''; };
});
const lb = $('#lb'); let cur = 0, opened = new Set();
const vis = () => frames.filter(f => !f.hidden);
const show = f => { const cap = f.querySelector('.cap'); $('#lbImg').src = f.dataset.full; $('#lbImg').alt = f.querySelector('img').alt; $('#lbCap').innerHTML = cap.innerHTML; cur = vis().indexOf(f); opened.add(f.dataset.i); if (opened.size >= 5) unlock('fame'); };
frames.forEach(f => f.onclick = () => { show(f); lb.showModal(); });
const move = k => { const v = vis(); show(v[(cur + k + v.length) % v.length]); };
$('#lbPrev').onclick = () => move(-1); $('#lbNext').onclick = () => move(1); $('#lbClose').onclick = () => lb.close();
lb.onclick = e => { if (e.target == lb) lb.close(); };
lb.onkeydown = e => { if (e.key == 'ArrowRight') move(1); if (e.key == 'ArrowLeft') move(-1); };
}

/* ---------- travel: draggable photo pile ---------- */
{
const pile = $('#pile'); let z = 10;
$$('.pol').forEach(p => {
  p.onpointerdown = e => {
    e.preventDefault(); p.setPointerCapture(e.pointerId); p.style.zIndex = ++z;
    const pr = pile.getBoundingClientRect(), sx = e.clientX, sy = e.clientY, ox = p.offsetLeft, oy = p.offsetTop;
    p.onpointermove = m => { p.style.left = Math.max(-40, Math.min(pr.width - p.offsetWidth + 40, ox + m.clientX - sx)) + 'px'; p.style.top = Math.max(-20, Math.min(pr.height - p.offsetHeight + 20, oy + m.clientY - sy)) + 'px'; };
    p.onpointerup = () => { p.onpointermove = null; };
  };
});
$('#shuffle').onclick = () => $$('.pol').forEach(p => { p.style.left = Math.random() * 45 + '%'; p.style.top = Math.random() * 18 + '%'; p.style.setProperty('--r', (Math.random() * 16 - 8).toFixed(1) + 'deg'); p.style.zIndex = ++z; });
}
const NEXT = ['Istanbul, Türkiye', 'Tbilisi, Georgia', 'Hunza Valley, Pakistan', 'Kyoto, Japan', 'Cappadocia, Türkiye', 'Almaty, Kazakhstan', 'Edinburgh, Scotland', 'Bali, Indonesia', 'Skardu, Pakistan', 'Reykjavík, Iceland', 'Tashkent, Uzbekistan', 'Lisbon, Portugal'];
$('#spin').onclick = () => {
  const out = $('#spinOut'); let n = 0; unlock('globe');
  const roll = () => { out.textContent = '🌍 ' + NEXT[Math.floor(Math.random() * NEXT.length)]; if (++n < 14 && !RM) setTimeout(roll, 50 + n * 12); else out.textContent += ". Been there? Tell me what I shouldn't miss."; };
  roll();
};

/* ---------- terminal ---------- */
const tout = $('#tout'), tin = $('#tin');
const pr = (t, c = '') => { const d = document.createElement('div'); if (c) d.className = c; d.textContent = t; tout.append(d); tout.scrollTop = tout.scrollHeight; };
const hist = []; let hi = 0, cmds = 0;
const JOKES = ['Why do C# devs wear glasses? Because they can\'t C sharp.', 'There are 10 kinds of people: those who understand binary and those who don\'t.', 'A SQL query walks into a bar, walks up to two tables and asks: "Can I JOIN you?"', '"It works on my machine." Then we\'ll ship your machine.', 'I told my team a UDP joke. I don\'t know if they got it.', 'Debugging: being the detective in a crime movie where you are also the murderer.'];
const FORT = ['You will merge on the first try today.', 'A stored procedure you wrote years ago will finally make sense.', 'The bug is in the code you are sure is fine.', 'Ship small, ship often.', 'A client will say "quick change". It will not be quick.'];
const C = {
  help: () => pr('commands:\n  about       who is this guy\n  skills      the stack\n  sayabidevs  the studio\n  services    what you can hire\n  products    the 2027 lineup\n  projects    past work\n  travel      where I have been\n  contact     reach me\n  resume      open the PDF\n  joke | fortune | coffee | whoami | date\n  matrix      toggle the rain\n  game        play Bug Squash\n  clear       wipe the screen\n…and a few hidden ones.', 'h'),
  about: () => pr('Bilal Ahmer. Full-stack .NET engineer, Team Lead at Glidesk UK (10 engineers), founder of SayabiDevs. Karachi, Pakistan. Top 1% mentor on Topmate.'),
  topmate: () => { pr('Top 1% mentor · 153 sessions · 5/5 from 49 ratings. Opening topmate.io/bilalahmer…', 'c'); window.open('https://topmate.io/bilalahmer', '_blank'); },
  fame: () => { pr('47 certificates, stages and badges. Walking you to the wall…'); go('#fame'); },
  fly: () => { pr('Fasten your seatbelt. ✈'); go('#journey'); setTimeout(() => $('#jauto').click(), 700); },
  skills: () => pr('C# · .NET · ASP.NET Core · Web Forms · WCF\nSQL Server · PostgreSQL · MongoDB\nReact · TypeScript · Next.js · Tailwind\nAzure · Azure DevOps · AWS Rekognition\nOptimizely (certified) · Sitecore\nClaude · ChatGPT · Gemini · Grok · agents'),
  sayabidevs: () => pr('SayabiDevs: a studio for AI agents, chatbots, CRM, workflow automation and SaaS. Three tracks: client services, small daily-use tools, and Pakistan-focused SaaS (SocietyOS, ServeOS, RentOS).'),
  services: () => pr('AI support agent ........ from $150\nAI chatbot + KB .......... from $150\nCRM automation ........... from $200\nWorkflow automation ...... from $150\nCustom CRM ............... from $400\n.NET modernisation ....... from $200\nSaaS development ......... scoped'),
  products: () => pr('2027: MeetingMind, InvoiceGen, PDFTalk, ReplyPilot, DevKit, SEOQuick, CVPilot, ContentPilot, WebBrief, FormFlow, GuideGen\nSaaS: SocietyOS → ServeOS → RentOS'),
  projects: () => pr('Glidesk workforce platform · ADGM + 5 subsites (Sitecore → Optimizely) · Nema Holding UAE · Harvest automation tools · Power Apps HR onboarding'),
  travel: () => { pr('Karachi (home) · Baku · and a pile of photos. Jumping there…'); go('#travel'); },
  contact: () => pr(`email  ${EMAIL}\nphone  +92 308 1908353\ngithub github.com/BilalAhmerCS\nlinkedin linkedin.com/in/bilalahmer`),
  resume: () => { pr('opening resume…'); window.open('assets/Bilal_Ahmer_Resume.pdf', '_blank'); },
  joke: () => pr(JOKES[Math.floor(Math.random() * JOKES.length)]),
  fortune: () => pr('🔮 ' + FORT[Math.floor(Math.random() * FORT.length)]),
  coffee: () => pr('    ( (\n     ) )\n  ........\n  |      |]\n  \\      /\n   `----\'\nbrewing… done. Productivity +20%.'),
  whoami: () => pr('guest. but you could be a client. try: hire'),
  hire: () => { pr('excellent decision. taking you to the brief form…', 'c'); go('#contact'); },
  date: () => pr(new Date().toString()),
  ls: () => pr('about.md  sayabidevs/  projects/  travel/  secrets.txt  resume.pdf'),
  'cat secrets.txt': () => pr('There are 12 secrets. Hints: palettes, sudo, bugs, bots, closers, flows, globes, and ↑↑↓↓←→←→BA.'),
  matrix: () => toggleMatrix(),
  game: () => { go('#play'); $('#gstart').focus(); pr('Bug Squash is ready. Hit Start.'); },
  dotnet: () => pr('dotnet --version\n9.0.100  (and a soft spot for Web Forms)'),
  git: () => pr('git push --force\nfatal: not on a Friday.', 'e'),
  'rm -rf /': () => pr('Permission denied. Nice try though. 😄', 'e'),
  exit: () => pr('There is no escape. Try "hire" instead.'),
  clear: () => { tout.textContent = ''; },
};
const run = raw => {
  const v = raw.trim(); if (!v) return; pr('guest@bilal:~$ ' + v, 'c'); hist.push(v); hi = hist.length;
  const k = v.toLowerCase();
  if (k.startsWith('sudo')) { pr('guest is not in the sudoers file. This incident will be reported to Bilal. 🚨', 'e'); unlock('sudo'); }
  else if (C[k]) C[k](); else if (k.startsWith('echo ')) pr(v.slice(5));
  else pr(`command not found: ${v.split(' ')[0]}. Type "help".`, 'e');
  if (++cmds >= 5) unlock('hacker');
};
pr('Welcome to bilal-sh v2.0. Type "help" to see what this thing can do.', 'h');
$('#tform').onsubmit = e => { e.preventDefault(); run(tin.value); tin.value = ''; };
tin.onkeydown = e => {
  if (e.key == 'ArrowUp' && hi > 0) { hi--; tin.value = hist[hi]; e.preventDefault(); }
  else if (e.key == 'ArrowDown') { hi = Math.min(hist.length, hi + 1); tin.value = hist[hi] || ''; }
  else if (e.key == 'Tab') { e.preventDefault(); const m = Object.keys(C).find(c => c.startsWith(tin.value.toLowerCase())); if (m && tin.value) tin.value = m; }
};
$('#term').onclick = e => { if (e.target.tagName != 'INPUT') tin.focus({ preventScroll: true }); };

/* ---------- bug squash ---------- */
const arena = $('#arena'); let score = 0, best = store.get('ba-best', 0), playing = false, timer, spawner;
$('#best').textContent = best;
const bugSVG = c => `<svg viewBox="0 0 24 24" fill="${c}"><ellipse cx="12" cy="14" rx="6" ry="7"/><circle cx="12" cy="6" r="3.2"/><path d="M6 10 2 8M6 14H2M6 18l-4 2M18 10l4-2M18 14h4M18 18l4 2M10 3 8 1M14 3l2-2" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/></svg>`;
const spawn = () => {
  if (!playing) return;
  const gold = Math.random() < .12, b = document.createElement('button');
  b.className = 'bug'; b.innerHTML = bugSVG(gold ? '#ffd166' : (Math.random() < .5 ? '#ff6a3d' : '#7ee0b0')); b.setAttribute('aria-label', gold ? 'Gold bug, 5 points' : 'Bug');
  const W = arena.clientWidth - 44, H = arena.clientHeight - 44;
  b.style.left = Math.random() * W + 'px'; b.style.top = Math.random() * H + 'px'; b.style.transform = `rotate(${Math.random() * 360}deg)`;
  b.onpointerdown = e => { e.preventDefault(); if (b.classList.contains('dead')) return; b.classList.add('dead'); score += gold ? 5 : 1; $('#score').textContent = score; setTimeout(() => b.remove(), 200); };
  arena.append(b); setTimeout(() => b.isConnected && b.remove(), gold ? 900 : 1500);
  spawner = setTimeout(spawn, Math.max(260, 700 - score * 12));
};
$('#gstart').onclick = () => {
  if (playing) return; playing = true; score = 0; $('#score').textContent = 0; $('#amsg').hidden = true; $$('.bug').forEach(b => b.remove());
  let t = 20; $('#time').textContent = t; $('#gstart').disabled = true; spawn();
  timer = setInterval(() => {
    $('#time').textContent = --t;
    if (t <= 0) {
      clearInterval(timer); clearTimeout(spawner); playing = false; $$('.bug').forEach(b => b.remove()); $('#gstart').disabled = false; $('#gstart').textContent = 'Play again';
      if (score > best) { best = score; store.set('ba-best', best); $('#best').textContent = best; }
      const verdict = score >= 25 ? 'Senior QA energy. Want a job?' : score >= 15 ? 'Production is safe. For now.' : score >= 8 ? 'Decent. Some bugs reached prod.' : 'The bugs won this sprint.';
      $('#amsg').hidden = false; $('#amsg').textContent = `${score} bugs squashed. ${verdict}`;
      if (score >= 15) { unlock('squash'); confetti(); }
    }
  }, 1000);
};

/* ---------- matrix rain ---------- */
const cv = $('#matrix'), cx = cv.getContext('2d'); let mOn = false, mRaf, drops = [];
const toggleMatrix = () => {
  mOn = !mOn; cv.classList.toggle('on', mOn);
  if (mOn) { cv.width = innerWidth; cv.height = innerHeight; drops = Array(Math.ceil(cv.width / 16)).fill(0).map(() => Math.random() * -50);
    const draw = () => { cx.fillStyle = 'rgba(11,20,22,.12)'; cx.fillRect(0, 0, cv.width, cv.height); cx.fillStyle = '#7ee0b0'; cx.font = '14px JetBrains Mono, monospace';
      drops.forEach((y, i) => { cx.fillText('01{}<>;=C#.NET'[Math.floor(Math.random() * 14)], i * 16, y * 16); drops[i] = y * 16 > cv.height && Math.random() > .97 ? 0 : y + 1; });
      mRaf = requestAnimationFrame(draw); }; draw(); pr && pr('matrix: on. type matrix again to exit.', 'c'); }
  else { cancelAnimationFrame(mRaf); cx.clearRect(0, 0, cv.width, cv.height); }
};

/* ---------- confetti ---------- */
function confetti() {
  if (RM) return; const cols = ['#ff6a3d', '#7cc4ff', '#7ee0b0', '#ffd166', '#d7a6ff'];
  for (let i = 0; i < 90; i++) { const c = document.createElement('i'); c.className = 'confetti'; c.style.left = Math.random() * 100 + 'vw'; c.style.background = cols[i % 5]; c.style.animationDuration = 1.8 + Math.random() * 2 + 's'; c.style.animationDelay = Math.random() * .4 + 's'; document.body.append(c); setTimeout(() => c.remove(), 4500); }
}

/* ---------- command palette ---------- */
const go = h => { $(h)?.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); };
const ACTIONS = [
  ['Go to About', 'section', () => go('#about')], ['Go to SayabiDevs services', 'section', () => go('#sayabidevs')], ['Try the live demos', 'section', () => go('#demos')],
  ['See the 2027 product roadmap', 'section', () => go('#road')], ['Go to Projects and stack', 'section', () => go('#work')], ['Go to Recognition', 'section', () => go('#achievements')],
  ['Fly the journey on autopilot', 'play', () => { go('#journey'); setTimeout(() => $('#jauto').click(), 700); }], ['Open the Hall of Fame', 'section', () => go('#fame')], ['Book a Topmate session', 'link', () => window.open('https://topmate.io/bilalahmer', '_blank')], ['Go to Travel photos', 'section', () => go('#travel')], ['Open the terminal', 'play', () => { go('#play'); setTimeout(() => tin.focus({ preventScroll: true }), 500); }], ['Play Bug Squash', 'play', () => { go('#play'); $('#gstart').click(); }],
  ['Toggle matrix rain', 'fun', () => toggleMatrix()], ['Throw confetti', 'fun', () => confetti()], ['Show my secrets', 'fun', () => $('#achD').showModal()],
  ['Copy email address', 'contact', () => copyMail()], ['Start a project', 'contact', () => go('#contact')], ['Open resume PDF', 'contact', () => window.open('assets/Bilal_Ahmer_Resume.pdf', '_blank')],
  ['Open LinkedIn', 'link', () => window.open('https://www.linkedin.com/in/bilalahmer/', '_blank')], ['Open GitHub', 'link', () => window.open('https://github.com/BilalAhmerCS', '_blank')],
];
const pal = $('#pal'), palIn = $('#palIn'); let palSel = 0, palItems = [];
const drawPal = () => {
  const q = palIn.value.toLowerCase(); palItems = ACTIONS.filter(a => a[0].toLowerCase().includes(q) || a[1].includes(q)); palSel = Math.min(palSel, Math.max(0, palItems.length - 1));
  $('#palList').innerHTML = palItems.map((a, i) => `<li><button class="${i == palSel ? 'act' : ''}" data-i="${i}">${a[0]}<small>${a[1]}</small></button></li>`).join('') || '<li class="note" style="padding:14px">No matches. Try "play" or "contact".</li>';
  $$('#palList button').forEach(b => b.onclick = () => doPal(+b.dataset.i));
};
const doPal = i => { const a = palItems[i]; if (!a) return; pal.close(); a[2](); };
const openPal = () => { palIn.value = ''; palSel = 0; drawPal(); pal.showModal(); palIn.focus(); unlock('palette'); };
$('#openPal').onclick = openPal;
palIn.oninput = () => { palSel = 0; drawPal(); };
palIn.onkeydown = e => {
  if (e.key == 'ArrowDown') { palSel = (palSel + 1) % Math.max(1, palItems.length); drawPal(); e.preventDefault(); }
  else if (e.key == 'ArrowUp') { palSel = (palSel - 1 + palItems.length) % Math.max(1, palItems.length); drawPal(); e.preventDefault(); }
  else if (e.key == 'Enter') { e.preventDefault(); doPal(palSel); }
};
pal.onclick = e => { if (e.target == pal) pal.close(); };

/* ---------- keys: palette + konami ---------- */
const KON = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']; let kp = 0;
addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() == 'k') { e.preventDefault(); pal.open ? pal.close() : openPal(); return; }
  if (e.key == '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); openPal(); return; }
  const k = e.key.length == 1 ? e.key.toLowerCase() : e.key;
  kp = k == KON[kp] ? kp + 1 : (k == KON[0] ? 1 : 0);
  if (kp == KON.length) { kp = 0; unlock('konami'); confetti(); toggleMatrix(); setTimeout(() => mOn && toggleMatrix(), 6000); }
});

/* ---------- contact ---------- */
const copyMail = async () => { try { await navigator.clipboard.writeText(EMAIL); $('#copyState').textContent = 'copied ✓'; toast('Copied', EMAIL); } catch { $('#copyState').textContent = 'select & copy'; } setTimeout(() => $('#copyState').textContent = 'copy', 2500); };
$('#copyMail').onclick = copyMail;
$('#cf').onsubmit = e => {
  e.preventDefault(); const f = new FormData(e.target);
  const sub = `Project brief: ${f.get('t')}`, body = `Hi Bilal,\n\n${f.get('m')}\n\n${f.get('n')}`;
  location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(sub)}&body=${encodeURIComponent(body)}`;
  $('#cfNote').textContent = `If your email app didn't open, send it to ${EMAIL}. Nothing has been sent yet.`;
};

/* console easter egg */
console.log('%c Hey, fellow dev 👋 ', 'background:#ff6a3d;color:#1a0b05;font-weight:700;padding:4px 8px;border-radius:4px', '\nYou opened the console, so you are my kind of person. Try ↑↑↓↓←→←→BA on the page, or press Ctrl+K.\n' + EMAIL);
}
