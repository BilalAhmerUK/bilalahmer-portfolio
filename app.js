{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const EMAIL = 'bilalahmer.cs@gmail.com';
$('#yr').textContent = new Date().getFullYear();

const unlock = () => {}, confetti = () => {};
const toast = (t, b) => { const d = document.createElement('div'); d.innerHTML = `<b>${esc(t)}</b>${esc(b)}`; $('#toast').append(d); setTimeout(() => d.remove(), 3800); };

/* ---------- counters ---------- */
const counters = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; const b = e.target, n = +b.dataset.count; counters.unobserve(b);
  if (RM) { b.textContent = n + (n == 3 ? '+' : ''); return; }
  let c = 0; const step = () => { c++; b.textContent = c + (n == 3 && c == n ? '+' : ''); if (c < n) setTimeout(step, 600 / n); }; step();
}), { threshold: .6 });
$$('[data-count]').forEach(b => counters.observe(b));

/* ---------- reveal, nav ---------- */
const rev = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rev.unobserve(e.target); } }), { threshold: .12 });
$$('.reveal').forEach(el => rev.observe(el));
const secObs = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; const id = e.target.id;
  $$('.nav ul a').forEach(a => a.classList.toggle('on', a.getAttribute('href') == '#' + id));
}), { rootMargin: '-40% 0px -55% 0px' });
$$('[data-sec]').forEach(s => secObs.observe(s));

/* ---------- scroll effects: hero zoom, word highlight ---------- */
const zoom = $('#zoom'), zimg = $('#zimg'), nav = $('header.nav');
const words = $('#words');
if (words) words.innerHTML = words.textContent.trim().split(/\s+/).map(w => `<span>${esc(w)}</span> `).join('');
const wspans = words ? [...words.querySelectorAll('span')] : [];
let ticking = false;
const onScroll = () => {
  ticking = false; const vh = innerHeight;
  nav.classList.toggle('scrolled', scrollY > 10);
  if (RM) return;
  if (zoom) { const r = zoom.getBoundingClientRect(), span = r.height - vh; const p = Math.min(1, Math.max(0, -r.top / Math.max(1, span * .8))); zimg.style.setProperty('--p', p.toFixed(4)); }
  if (words) { const r = words.getBoundingClientRect(); const p = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .35))); const n = Math.round(p * wspans.length); wspans.forEach((s, i) => s.classList.toggle('on', i < n)); }
};
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener('resize', onScroll); onScroll();
if (RM) wspans.forEach(s => s.classList.add('on'));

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

/* ---------- command palette ---------- */
const go = h => { $(h)?.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); };
const ACTIONS = [
  ['Go to About', 'section', () => go('#about')], ['Go to SayabiDevs services', 'section', () => go('#sayabidevs')], ['Try the live demos', 'section', () => go('#demos')],
  ['See the 2027 product roadmap', 'section', () => go('#road')], ['Go to Projects and stack', 'section', () => go('#work')], ['Go to Mentoring and Times Square', 'section', () => go('#mentoring')],
  ['Open the Hall of Fame', 'section', () => go('#fame')], ['Go to Travel photos', 'section', () => go('#travel')], ['Book a Topmate session', 'link', () => window.open('https://topmate.io/bilalahmer', '_blank')],
  ['Copy email address', 'contact', () => copyMail()], ['Start a project', 'contact', () => go('#contact')], ['Open resume PDF', 'contact', () => window.open('assets/Bilal_Ahmer_Resume.pdf', '_blank')],
  ['Open LinkedIn', 'link', () => window.open('https://www.linkedin.com/in/bilalahmer/', '_blank')], ['Open GitHub', 'link', () => window.open('https://github.com/BilalAhmerCS', '_blank')],
];
const pal = $('#pal'), palIn = $('#palIn'); let palSel = 0, palItems = [];
const drawPal = () => {
  const q = palIn.value.toLowerCase(); palItems = ACTIONS.filter(a => a[0].toLowerCase().includes(q) || a[1].includes(q)); palSel = Math.min(palSel, Math.max(0, palItems.length - 1));
  $('#palList').innerHTML = palItems.map((a, i) => `<li><button class="${i == palSel ? 'act' : ''}" data-i="${i}">${a[0]}<small>${a[1]}</small></button></li>`).join('') || '<li class="note" style="padding:14px">No matches. Try "contact" or "demos".</li>';
  $$('#palList button').forEach(b => b.onclick = () => doPal(+b.dataset.i));
};
const doPal = i => { const a = palItems[i]; if (!a) return; pal.close(); a[2](); };
const openPal = () => { palIn.value = ''; palSel = 0; drawPal(); pal.showModal(); palIn.focus(); };
$('#openPal').onclick = openPal;
palIn.oninput = () => { palSel = 0; drawPal(); };
palIn.onkeydown = e => {
  if (e.key == 'ArrowDown') { palSel = (palSel + 1) % Math.max(1, palItems.length); drawPal(); e.preventDefault(); }
  else if (e.key == 'ArrowUp') { palSel = (palSel - 1 + palItems.length) % Math.max(1, palItems.length); drawPal(); e.preventDefault(); }
  else if (e.key == 'Enter') { e.preventDefault(); doPal(palSel); }
};
pal.onclick = e => { if (e.target == pal) pal.close(); };

/* ---------- keys: palette ---------- */
addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() == 'k') { e.preventDefault(); pal.open ? pal.close() : openPal(); return; }
  if (e.key == '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); openPal(); }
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

console.log('%c Hey, fellow dev 👋 ', 'background:#f5f5f7;color:#000;font-weight:700;padding:4px 8px;border-radius:4px', '\nThanks for looking under the hood. Say hi: ' + EMAIL);
}
