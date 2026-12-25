/* 鑊不單行：玩法程式。菜色與食材資料都在 data/，加菜時只要改 JSON。 */
{
const $ = (q, r = document) => r.querySelector(q), app = $('#app'), sheet = $('#sheet');
const KEY = 'wok-v1', calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const HEATS = ['小', '中', '大'];
let ING, DISH, NIGHTS, G = null, view = 'home';
let save = { best: {}, dishes: {}, open: 0, mute: false };
try { save = { ...save, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.random() * a.length | 0];
const stars = n => `<span class="stars" role="img" aria-label="${n} 顆星">${[1, 2, 3].map(i => i <= n ? '⭐' : '<i>⭐</i>').join('')}</span>`;
const heatTag = h => `<em class="h${h || '無'}">${h ? h + '火' : '離火'}</em>`;

/* ---- 聲音 ---- */
let ac;
function snd(kind) {
  if (save.mute) return;
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
    const t = ac.currentTime, tone = (f, at, d, type = 'sine', v = .16) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(.001, t + at + d); o.connect(g).connect(ac.destination); o.start(t + at); o.stop(t + at + d); };
    if (kind === 'sizzle') { const n = ac.sampleRate * .7, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 1.5; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'highpass'; f.frequency.value = 2600; g.gain.value = .2; s.buffer = b; s.connect(f).connect(g).connect(ac.destination); s.start(); }
    if (kind === 'tap') tone(520, 0, .07, 'triangle');
    if (kind === 'bell') { tone(1568, 0, .6); tone(2093, .09, .8); }
    if (kind === 'bad') { tone(170, 0, .22, 'square', .07); tone(120, .1, .25, 'square', .07); }
    if (kind === 'shake') { tone(2400, 0, .05, 'square', .05); tone(1700, .06, .05, 'square', .05); }
    if (kind === 'gold') [784, 988, 1319].forEach((f, i) => tone(f, i * .08, .3, 'triangle'));
  } catch {}
}

/* ---- 首頁 ---- */
function home() {
  view = 'home'; G = null; sheet.hidden = true; HUB.busy(false);
  const now = Math.min(save.open, NIGHTS.length - 1);
  app.innerHTML = `<div class="home"><div class="awning"></div>
  <section class="hero"><div class="text"><h1><span>鑊不</span><span>單行</span></h1><p>一單還沒炒完，下一單又來了 🔥</p></div><div class="chef">${chef('happy')}</div></section>
  <section class="floor"><div class="nights">${NIGHTS.map((n, i) => { const b = save.best[i], lock = i > save.open; return `<button class="night${i === now ? ' now' : ''}" id="night-${i}" data-night="${i}" ${lock ? 'disabled' : ''}><b>${lock ? '🔒 ' : ''}第 ${i + 1} 晚<br>${n.name}</b><small>${lock ? '撐過前一晚就開門' : b ? `最佳 ⭐ ${b.stars}／${n.orders * 3}　$${b.money}` : n.sub}</small></button>`; }).join('')}</div>
  <div class="row"><button class="big" id="go" data-night="${now}">🔥 開店，第 ${now + 1} 晚</button><button class="big plain" id="wall">📖 菜單牆，慢慢練</button><button class="big plain" id="exam">🎓 證照考場</button></div>
  <p class="fine">看單、備料、選做法、抓火候、按鈴出菜。客人等太久會走，愛心掉光就提早打烊。成績存在這台裝置的瀏覽器裡。</p></section></div>`;
}

/* ---- 菜單牆、食譜卡 ---- */
function wall() {
  view = 'wall'; G = null; HUB.busy(false);
  app.innerHTML = `<div class="page"><div class="top"><button class="back" id="home">← 回門口</button><h2>菜單牆</h2></div>
  <div class="menu">${Object.entries(DISH).map(([k, d]) => `<button data-open="${k}" id="dish-${k}">${plate(d, ING)}<b>${d.name}</b><small>${save.dishes[k]?.best ? stars(save.dishes[k].best) : '還沒炒過'}　${['', '入門', '進階', '功夫'][d.level]}</small></button>`).join('')}</div></div>`;
}
function recipe(k, btn) {
  const d = DISH[k];
  sheet.innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-label="${d.name}食譜"><div class="pic">${plate(d, ING)}</div><h2>${d.name}</h2><p>${d.nick}</p>
  <h3>🧺 材料 ${d.need.length} 樣</h3><div class="chips">${d.need.map(n => `<span>${icon(n)}${n}</span>`).join('')}</div>
  <h3>🍳 做法</h3><ol class="how">${d.steps.map(s => `<li><b>${s.tech}</b><span>${s.t}<small>${s.why}</small></span>${heatTag(s.heat)}</li>`).join('')}</ol>
  <h3>🏠 別家也會放</h3><p style="text-align:left">${d.also.join('、')}</p>
  <div class="act">${btn}</div></div>`;
  sheet.hidden = false; $('.card', sheet).scrollTop = 0; $('.act .big:last-child', sheet)?.focus({ preventScroll: true });
}

/* ---- 開店 ---- */
function open(i) {
  const n = NIGHTS[i], who = mix(Object.keys(GUEST)); let pool = [];
  while (pool.length < n.orders) { const m = mix(n.pool); if (pool.at(-1) === m[0]) m.push(m.shift()); pool.push(...m); }
  /* 前幾單優先出這一晚的新菜 */
  const fresh = n.pool.slice(0, 4); if (i < 3) pool = [...mix(fresh), ...mix(n.pool.slice(4).length ? n.pool.slice(4) : fresh)];
  G = { mode: 'night', n: i, hearts: 3, money: 0, lost: 0, uid: 1, gap: n.gap, pending: pool.slice(0, n.orders).map((d, j) => ({ dish: d, who: who[j % who.length] })), tables: [], cur: null, C: null, log: [], paused: false, say: ['', '開店囉！先點一張單子。'] };
  for (let j = 0; j < n.first; j++) seat();
  view = 'shift'; sheet.hidden = true; shift();
}
function practice(k) {
  G = { mode: 'practice', n: 0, hearts: 3, money: 0, uid: 2, gap: 1e9, pending: [], tables: [{ id: 1, dish: k, who: pick(Object.keys(GUEST)), pat: 1, max: 1 }], cur: 1, C: null, log: [], paused: false, say: ['', '不計時，慢慢來。'] };
  view = 'shift'; sheet.hidden = true; begin(1);
}
const conf = () => G.mode === 'practice' ? { speed: .62, guide: true, decoys: 5, traps: 2, patience: 1 } : NIGHTS[G.n];
function seat() { const o = G.pending.shift(); if (!o) return; const p = conf().patience; G.tables.push({ id: G.uid++, ...o, pat: p, max: p }); G.gap = conf().gap; }

function begin(id) {
  const t = G.tables.find(x => x.id === id), d = DISH[t.dish], c = conf();
  const decoy = mix(Object.keys(ING).filter(n => !d.need.includes(n) && !d.also.includes(n)));
  const silly = decoy.find(n => ING[n].kind === '走錯棚'), rest = decoy.filter(n => ING[n].kind !== '走錯棚');
  G.cur = id;
  G.C = { dish: t.dish, who: t.who, phase: 'prep', tray: mix([...d.need, silly, ...rest.slice(0, c.decoys - 1)]), sel: [], lock: [], out: [], bad: 0, peek: 0, miss: 0, fails: 0, redo: false, at: 0,
    cards: mix([...d.steps.keys(), ...mix(d.traps.keys()).slice(0, c.traps).map(i => 't' + i)]), gone: [], heats: [], inside: [], pot: null, tint: null, lid: false, heat: 0 };
  G.say = ['', `${GUEST[t.who].job}：「${GUEST[t.who].say}」`];
  if (!save.dishes[t.dish]?.seen && G.mode === 'night') { G.C.phase = 'show'; shift(); firstCard(); } else shift();
}
const firstCard = () => recipe(G.C.dish, `<button class="big" id="ready">記住了，開始備料</button>`);

/* ---- 畫面 ---- */
function shift() {
  HUB.busy(true);
  const C = G.C, night = G.mode === 'night';
  app.innerHTML = `<div class="shift"><header class="bar"><button id="pause" aria-label="${night ? '暫停' : '離開'}">${night ? '⏸️' : '🚪'}</button><b>${night ? `第 ${G.n + 1} 晚　${NIGHTS[G.n].name}` : '練菜時間'}</b>${night ? `<span class="hearts" role="img" aria-label="剩 ${G.hearts} 顆愛心">${'❤️'.repeat(G.hearts)}${'🤍'.repeat(3 - G.hearts)}</span><span>$${G.money}</span>` : ''}<button id="mute" aria-label="${save.mute ? '開聲音' : '關聲音'}">${save.mute ? '🔇' : '🔊'}</button></header>
  <div class="rail" id="rail"></div><section class="stage" id="stage"></section><section class="panel" id="panel"></section></div>`;
  rail(); stage(); panel();
}
function rail() {
  const el = $('#rail'); if (!el) return;
  el.innerHTML = G.tables.length ? G.tables.map(t => `<button class="slip${t.id === G.cur ? ' on' : ''}${G.tables.length > 2 ? ' more' : ''}" id="slip-${t.id}" data-slip="${t.id}" ${G.C ? 'aria-disabled="true"' : ''}>${guest(t.who, mood(t))}<b>${DISH[t.dish].name}</b>${G.mode === 'night' ? `<em><i style="width:${100 * t.pat / t.max}%"></i></em>` : ''}</button>`).join('') : `<p class="empty">桌子空著，擦一下桌面等客人 🧽</p>`;
  tint();
}
const mood = t => G.mode === 'practice' ? 0 : t.pat / t.max > .55 ? 0 : t.pat / t.max > .25 ? 1 : 2;
function tint() { for (const t of G.tables) { const e = $('#slip-' + t.id); if (!e) continue; const m = mood(t); e.classList.toggle('warn', m === 1); e.classList.toggle('hot', m === 2 && G.mode === 'night'); if (e.dataset.m !== String(m)) { e.dataset.m = m; e.firstElementChild.outerHTML = guest(t.who, m); } } }
function stage(fx = '') {
  const el = $('#stage'); if (!el) return; const C = G.C, d = C && DISH[C.dish], [tone, txt] = G.say;
  const served = C && (C.phase === 'serve' || C.phase === 'done');
  el.className = 'stage ' + fx;
  el.innerHTML = `<div class="say ${tone}" role="status">${txt ? `<p class="${fx ? 'pop' : ''}">${txt}</p>` : ''}</div><div class="wallmenu" aria-hidden="true">${(G.mode === 'night' ? NIGHTS[G.n].pool : Object.keys(DISH)).slice(0, 6).map(k => `<span>${DISH[k].name}<i style="font-style:normal">${DISH[k].price}</i></span>`).join('')}</div><div class="chef">${chef(tone === 'bad' ? 'shock' : tone === 'good' || C?.phase === 'done' ? 'happy' : 'idle')}</div>` +
    (served ? `<div class="dish pop">${plate(d, ING)}</div>` : `<div class="stove${tone === 'bad' && fx ? ' jolt' : ''}">${stove({ ing: ING, inside: C?.phase === 'prep' ? [] : C?.inside || [], pot: C?.pot, tint: C?.tint, lid: C?.lid, heat: C?.heat || 0, seed: 3 + (C?.at || 0), smoke: tone === 'bad' && C && C.phase !== 'prep' })}</div>`);
}
const tell = (tone, txt, fx = 'pop') => { G.say = [tone, txt]; stage(fx); };

function panel() {
  const el = $('#panel'), C = G.C; if (!el) return;
  if (!C) { el.innerHTML = `<h2>${G.tables.length ? '👆 點上面的單子，決定先炒哪一道' : '備好鍋鏟，客人快到了'}</h2>`; return; }
  const d = DISH[C.dish], next = d.steps[C.at];
  if (C.phase === 'show') el.innerHTML = `<h2>第一次做這道菜，先看食譜</h2>`;
  if (C.phase === 'prep') {
    el.innerHTML = `<h2>${d.name}要放哪 ${d.need.length} 樣？</h2><div class="tray">${C.tray.map(n => `<button class="food-btn${C.lock.includes(n) ? ' lock' : ''}${C.out.includes(n) ? ' out' : ''}" data-food="${n}" id="food-${n}" aria-pressed="${C.sel.includes(n) || C.lock.includes(n)}" ${C.lock.includes(n) || C.out.includes(n) ? 'disabled' : ''}>${icon(n)}${n}</button>`).join('')}</div>
    <div class="act"><button class="big plain" id="peek">👀 偷看 −10</button><button class="big" id="prep" ${C.sel.length + C.lock.length < d.need.length ? 'disabled' : ''}>備料好了 ${C.sel.length + C.lock.length}／${d.need.length}</button></div>`;
  }
  if (C.phase === 'step') el.innerHTML = `<div class="head"><h2>第 ${C.at + 1} 步要做什麼？（共 ${d.steps.length} 步）</h2><button class="back" id="peek" aria-label="偷看食譜，扣 10 分">👀 −10</button></div><div class="cards">${C.cards.map(c => { const s = typeof c === 'string' ? d.traps[c.slice(1)] : d.steps[c]; return typeof c === 'number' && c < C.at ? '' : `<button class="step${C.gone.includes(c) ? ' out' : ''}" data-step="${c}" id="step-${c}" ${C.gone.includes(c) ? 'disabled' : ''}><b>${s.tech}</b><span>${s.t}</span></button>`; }).join('')}</div>`;
  if (C.phase === 'heat') {
    const g = conf().guide;
    el.innerHTML = `<h2>${next.tech}要用什麼火？</h2>` + (calm
      ? `<div class="heat3">${HEATS.map((h, i) => `<button class="big" data-heat="${i}" id="heat-${i}">${h}火</button>`).join('')}</div>`
      : `<div class="gauge" id="gauge">${HEATS.map(h => `<div class="${g && h === next.heat ? 'aim' : ''}">${h}火</div>`).join('')}<u id="needle"></u></div><div class="act"><button class="big" id="fire">🔥 就是現在！</button></div>`) + `<p class="lead">${calm ? '想想這步是要慢慢逼香，還是要搶時間。' : g ? '指針走到白框正中間就按。' : '自己判斷火候，停在那一格的正中間最漂亮。'}</p>`;
    $('#fire')?.focus({ preventScroll: true });
  }
  if (C.phase === 'serve') { el.innerHTML = `<h2>${d.name}起鍋了！</h2><div class="act"><button class="big" id="serve">🛎️ 按鈴出菜</button></div>`; }
  if (C.phase === 'burnt') el.innerHTML = `<h2>這鍋燒焦了 🖤</h2><p class="lead">客人還在等。倒掉重炒，這道最多兩顆星。</p><div class="act"><button class="big" id="redo">🧽 洗鍋重來</button></div>`;
  if (C.phase === 'done') {
    const r = C.result;
    el.innerHTML = `<div class="done">${stars(r.stars)}<p>${r.line}</p>${G.mode === 'night' ? `<p class="big" style="box-shadow:none;color:var(--ink);min-height:0;padding:4px 18px">${r.pay ? `+$${r.pay}` : '退菜，不收錢'}</p>` : ''}
    <div class="parts">${[['備料', r.prep, 40], ['順序', r.order, 30], ['火候', r.heat, 30]].map(([n, v, m]) => `<div>${n}<span><i style="width:${100 * v / m}%"></i></span>${Math.round(v)}/${m}</div>`).join('')}</div>
    <div class="act" style="width:100%">${G.mode === 'practice' ? `<button class="big plain" id="wall">📖 菜單牆</button><button class="big" id="again">再炒一次</button>` : `<button class="big" id="next">${G.pending.length || G.tables.length ? '下一單' : '打烊算帳'}</button>`}</div></div>`;
  }
  el.scrollTop = 0;
}

/* ---- 動作 ---- */
const cur = () => G.tables.find(t => t.id === G.cur);
const hurry = s => { const t = cur(); if (t && G.mode === 'night') t.pat = Math.max(.1, t.pat - s); };
function checkPrep() {
  const C = G.C, d = DISH[C.dish], wrong = C.sel.filter(n => !d.need.includes(n));
  C.lock.push(...C.sel.filter(n => d.need.includes(n))); C.out.push(...wrong); C.sel = [];
  if (!wrong.length) { C.phase = 'step'; C.sel = []; snd('sizzle'); tell('good', C.bad ? '這次對了，開火！' : '一樣都沒錯，開火！'); panel(); return; }
  C.bad += wrong.length; hurry(4 * wrong.length); snd('bad');
  const w = wrong[0], why = ING[w].kind === '走錯棚' ? `${w}走錯棚了，隔壁是飲料店。` : ING[w].note && d.need.some(n => n.at(-1) === w.at(-1)) ? `${w}${ING[w].note}，這道不是用它。` : `${wrong.join('、')}用不到。`;
  tell('bad', `${why}還差 ${d.need.length - C.lock.length} 樣。`); panel();
}
function tapStep(c) {
  const C = G.C, d = DISH[C.dish];
  if (typeof c === 'string') { C.gone.push(c); return slip(d.traps[c.slice(1)].why); }
  if (c !== C.at) return slip(c === d.steps.length - 1 ? '這步是壓軸，還沒輪到它。' : '這步會用到，但前面還有事沒做。');
  const s = d.steps[c];
  C.inside = s.pot ? [...s.add] : [...new Set([...C.inside, ...s.add])]; C.pot = s.pot || null; C.lid = !!s.lid;
  if (!s.pot && s.add.some(n => ING[n].tint)) C.tint = d.sauce;
  if (!C.stash) C.stash = [];
  if (s.heat) { C.phase = 'heat'; C.heat = HEATS.indexOf(s.heat) && conf().guide ? HEATS.indexOf(s.heat) + 1 : 2; C.t0 = 0; snd('sizzle'); tell('', s.t + '。', 'toss'); panel(); }
  else { snd('tap'); C.heat = 0; tell('good', s.why, 'toss'); advance(); }
}
function slip(why) {
  const C = G.C; C.miss++; C.fails++; hurry(6); snd('bad');
  if (C.fails >= 3) { C.phase = 'burnt'; C.heat = 3; tell('bad', why); } else tell('bad', why + (C.fails === 2 ? '再錯一次就焦了！' : ''));
  panel();
}
function setHeat(zone, off) {
  const C = G.C, s = DISH[C.dish].steps[C.at], want = HEATS.indexOf(s.heat), gap = Math.abs(zone - want);
  C.heat = zone + 1;
  if (gap === 2) { C.heats.push(0); const m = zone > want ? '火太大了！這步要小火，差點燒焦。' : '火太小，香氣出不來。這步要大火。'; C.miss++; C.fails++; hurry(6); snd('bad'); if (C.fails >= 3) { C.phase = 'burnt'; tell('bad', m); return panel(); } tell('bad', m); }
  else if (gap === 1) { C.heats.push(.45); snd('tap'); tell('', `${zone > want ? '火大了一點' : '火小了一點'}，這步用${s.heat}火比較好。${s.why}`, 'toss'); }
  else { const gold = off < .32; C.heats.push(gold ? 1 : .85); snd(gold ? 'gold' : 'sizzle'); tell('good', `${gold ? '🔥 鑊氣滿分！' : '👌 火候對了。'}${s.why}`, 'toss'); }
  advance();
}
function advance() {
  const C = G.C, d = DISH[C.dish], s = d.steps[C.at];
  C.at++;
  const wasPot = !!s.pot;
  if (C.at >= d.steps.length) { C.phase = 'serve'; setTimeout(() => { if (G?.C === C && C.phase === 'serve') { stage(); panel(); } }, calm ? 0 : 750); $('#panel').innerHTML = `<h2>起鍋！</h2>`; return; }
  C.phase = 'step'; panel();
  /* 撈起或倒回碗裡之後，鍋子回到乾淨狀態 */
  if (wasPot || s.out) C.after = 1;
}
function settle() { const C = G.C; if (C?.after) { C.after = 0; C.inside = []; C.pot = null; C.lid = false; } }
function serve() {
  const C = G.C, d = DISH[C.dish], t = cur(), night = G.mode === 'night';
  const prep = Math.max(0, 40 - 8 * C.bad - 10 * C.peek), order = Math.max(0, (C.redo ? 12 : 30) - 9 * C.miss), heat = 30 * C.heats.reduce((a, b) => a + b, 0) / Math.max(1, C.heats.length);
  const sum = prep + order + heat; let st = sum >= 88 ? 3 : sum >= 65 ? 2 : sum >= 40 ? 1 : 0; if (C.redo) st = Math.min(2, st);
  const rush = night ? t.pat / t.max : 0, pay = night && st ? Math.round(d.price * [0, .7, 1, 1.25][st] + (st > 1 ? 60 * rush : 0)) : 0;
  const g = GUEST[t.who].job, line = [`${g}夾了一口，默默放下筷子。`, `${g}：「能吃，但我阿嬤會皺眉。」`, `${g}：「好吃，再來一碗飯！」`, `${g}站起來鼓掌，全店都在看。`][st];
  C.result = { stars: st, prep, order, heat, pay, line }; C.phase = 'done';
  const rec = save.dishes[C.dish] || {}; save.dishes[C.dish] = { ...rec, seen: true, best: Math.max(rec.best || 0, st), times: (rec.times || 0) + 1 }; keep();
  G.money += pay; G.log.push({ dish: C.dish, stars: st, pay, prep: prep / 40, order: order / 30, heat: heat / 30 });
  if (night) { G.tables = G.tables.filter(x => x.id !== t.id); if (!st) G.hearts--; }
  snd('bell'); if (st === 3) setTimeout(() => snd('gold'), 350);
  G.say = [st > 1 ? 'good' : st ? '' : 'bad', st === 3 ? '🎉 這盤會被講三年' : st === 2 ? '👍 穩穩的' : st ? '😅 下次會更好' : '😱 被退菜了'];
  shift();
}
function leave(t) {
  G.tables = G.tables.filter(x => x !== t); G.hearts--; G.lost++; G.log.push({ dish: t.dish, lost: true }); snd('bad');
  if (G.cur === t.id) { G.cur = null; G.C = null; }
  G.say = ['bad', `${GUEST[t.who].job}等不下去，走了 💔`];
  if (G.hearts <= 0) return finish(false);
  shift(); if (over()) finish(true);
}
const over = () => G.mode === 'night' && !G.C && !G.tables.length && !G.pending.length;
function next() { G.C = null; G.cur = null; if (G.hearts <= 0) return finish(false); if (over()) return finish(true); if (!G.tables.length) seat(); G.say = ['', G.tables.length > 1 ? '兩張單以上在等，看誰的臉最臭。' : '下一張單來了。']; shift(); }

/* ---- 打烊 ---- */
function finish(ok) {
  view = 'end'; HUB.busy(false); sheet.hidden = true; const n = NIGHTS[G.n], done = G.log.filter(x => !x.lost), st = done.reduce((a, b) => a + b.stars, 0), max = n.orders * 3, i = G.n;
  G.C = null; G.ok = ok; const b = save.best[i];
  if (ok) { if (!b || st > b.stars || (st === b.stars && G.money > b.money)) save.best[i] = { stars: st, money: G.money }; save.open = Math.max(save.open, Math.min(i + 1, NIGHTS.length - 1)); keep(); }
  const avg = k => done.reduce((a, x) => a + x[k], 0) / Math.max(1, done.length), weak = [['備料', avg('prep'), '到菜單牆把材料再看一遍。'], ['順序', avg('order'), '先想辛香料，再想主角，怕熱的最後放。'], ['火候', avg('heat'), '記住一個原則：煸香慢慢來，快炒開大火。']].sort((a, c) => a[1] - c[1])[0];
  const rate = st / max;
  app.innerHTML = `<div class="report"><div class="chef">${chef(ok ? 'happy' : 'shock')}</div><h2>${!ok ? '提早打烊' : rate > .9 ? '鑊氣封神' : rate > .65 ? '生意興隆' : '平安收攤'}</h2><p style="font-size:19px;margin:8px 0 14px">${ok ? stars(rate > .85 ? 3 : rate > .55 ? 2 : 1) : '愛心掉光了，鐵門先拉下來。'}</p>
  <div class="bill"><ul>${G.log.map(x => `<li><span>${DISH[x.dish].name}</span><span>${x.lost ? '客人走了' : stars(x.stars)}</span><span>$${x.pay || 0}</span></li>`).join('')}<li class="sum"><span>今晚收入</span><span>⭐ ${st}／${max}</span><span>$${G.money}</span></li></ul></div>
  ${done.length ? `<p style="background:var(--paper);border-radius:12px;padding:8px 14px;margin-bottom:16px">${weak[1] > .93 ? '備料、順序、火候都很穩 👏' : `最該練的是<b>${weak[0]}</b>。${weak[2]}`}</p>` : ''}
  <div class="row"><button class="big plain" id="home">回門口</button>${ok && i < NIGHTS.length - 1 ? `<button class="big" id="go" data-night="${i + 1}">第 ${i + 2} 晚，走！</button>` : `<button class="big" id="go" data-night="${i}">再開一次</button>`}</div></div>`;
  scrollTo(0, 0);
}
function pause() {
  if (G.mode === 'practice') return wall();
  G.paused = true;
  sheet.innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-label="暫停"><h2>先喘口氣 🍺</h2><p>時間停住了，客人不會跑。</p><div class="act"><button class="big plain" id="quit">不玩了</button><button class="big" id="resume">回去炒</button></div></div>`;
  sheet.hidden = false; $('#resume').focus();
}

/* ---- 時間 ---- */
let last = 0, pos = 0;
function tick(now) {
  requestAnimationFrame(tick);
  const dt = Math.min(.1, (now - last) / 1000 || 0); last = now;
  if (window.HUB?.own !== 'wok' || view !== 'shift' || !G || G.paused || document.hidden || !sheet.hidden) return;
  const C = G.C;
  if (C?.phase === 'heat' && !calm) { C.t0 += dt * conf().speed; const x = C.t0 % 2; pos = x < 1 ? x : 2 - x; const u = $('#needle'); if (u) u.style.left = pos * 100 + '%'; }
  if (G.mode !== 'night' || C?.phase === 'done' || C?.phase === 'show') return;
  for (const t of [...G.tables]) {
    t.pat -= dt * (t.id === G.cur ? 1 : .55);
    if (t.pat <= 0) return leave(t);
    const bar = $(`#slip-${t.id} em i`); if (bar) bar.style.width = 100 * t.pat / t.max + '%';
  }
  tint();
  if (G.pending.length && G.tables.length < conf().tables && (G.gap -= dt) <= 0) { seat(); snd('tap'); rail(); if (!C) panel(); }
}
function strike() { const z = Math.min(2, pos * 3 | 0), off = Math.abs(pos * 3 - z - .5) * 2; setHeat(z, off); }

/* ---- 操作 ---- */
document.addEventListener('click', e => {
  if (HUB.own !== 'wok') return;
  const b = e.target.closest('button,#gauge'); if (!b || b.disabled) return; const id = b.id, C = G?.C, D = b.dataset;
  if (D.night) return snd('bell'), open(+D.night);
  if (D.open) return recipe(D.open, `<button class="big plain" id="close">關上</button><button class="big" id="try" data-k="${D.open}">🍳 練這道</button>`);
  if (id === 'exam') return e.stopImmediatePropagation(), HUB.lobby();
  if (id === 'try') return practice(D.k);
  if (id === 'close') return sheet.hidden = true;
  if (id === 'wall') return wall(), scrollTo(0, 0);
  if (id === 'home' || id === 'quit') return home(), scrollTo(0, 0);
  if (id === 'mute') { save.mute = !save.mute; keep(); b.textContent = save.mute ? '🔇' : '🔊'; return; }
  if (!G) return;
  if (id === 'pause') return pause();
  if (id === 'resume') { G.paused = false; sheet.hidden = true; if (C?.phase === 'show') firstCard(); return; }
  if (D.slip) { if (!C) { snd('tap'); begin(+D.slip); } return; }
  if (id === 'ready') { save.dishes[C.dish] = { ...save.dishes[C.dish], seen: true }; keep(); sheet.hidden = true; C.phase = 'prep'; panel(); return; }
  if (D.food && C.phase === 'prep') { const n = D.food, i = C.sel.indexOf(n), need = DISH[C.dish].need.length; if (i >= 0) C.sel.splice(i, 1); else if (C.sel.length + C.lock.length < need) C.sel.push(n); else return tell('', '籃子滿了，先拿掉一樣。'); snd('tap'); b.setAttribute('aria-pressed', i < 0); const p = $('#prep'), c = C.sel.length + C.lock.length; p.disabled = c < need; p.textContent = `備料好了 ${c}／${need}`; return; }
  if (id === 'prep') return checkPrep();
  if (id === 'peek') { C.peek++; return recipe(C.dish, `<button class="big" id="close">看好了，繼續</button>`); }
  if (D.step && C.phase === 'step') { settle(); return tapStep(/^t/.test(D.step) ? D.step : +D.step); }
  if (C?.phase === 'heat' && (id === 'fire' || id === 'gauge')) return strike();
  if (C?.phase === 'heat' && D.heat) return setHeat(+D.heat, 0);
  if (id === 'serve') return serve();
  if (id === 'redo') { const keepMiss = C; begin(G.cur); G.C.redo = true; G.C.bad = keepMiss.bad; G.C.peek = keepMiss.peek; G.C.lock = [...DISH[C.dish].need]; G.C.phase = 'step'; tell('', '材料還在，鍋子洗好了，再來！'); return panel(); }
  if (id === 'next') return next();
  if (id === 'again') { const k = G.tables[0].dish; return practice(k); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden && $('#close')) sheet.hidden = true; });
document.addEventListener('visibilitychange', () => { if (document.hidden && window.HUB?.own === 'wok' && view === 'shift' && G?.mode === 'night' && G.C?.phase !== 'done' && sheet.hidden) pause(); });

/* ---- 啟動 ---- 由 bar.js 的切換列決定先開哪一家 */
function restore(old) { G = old.G; view = 'shift'; shift(); if (G.C?.phase === 'show') firstCard(); else if (G.mode === 'night') pause(); }
const load = f => fetch(f).then(r => { if (!r.ok) throw new Error(f); return r.json(); });
window.WOK = {
  ready: Promise.all([load('data/ingredients.json'), load('data/dishes.json')]).then(([i, d]) => { ING = i; DISH = d.dishes; NIGHTS = d.nights; requestAnimationFrame(tick); }),
  home, restore, snd, snap: () => ({ G, view }), ing: () => ING, muted: () => save.mute, mute() { save.mute = !save.mute; keep(); },
};
}
