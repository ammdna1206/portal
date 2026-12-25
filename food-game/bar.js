/* 鷹有盡有：四家店的切換、咖啡／調酒／茶的玩法，以及四家共用的證照考場。熱炒本店在 game.js。 */
{
const $ = (q, r = document) => r.querySelector(q), app = $('#app'), sheet = $('#sheet'), nav = $('#tabs');
const KEY = 'nest-v1', calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const stars = n => `<span class="stars" role="img" aria-label="${n} 顆星">${[1, 2, 3].map(i => i <= n ? '⭐' : '<i>⭐</i>').join('')}</span>`;
let SHOP, ITEM, TEAS, MAP, PAPERS, D, SETS, IBA, WOKX, QUIZ, B = null, view = 'home', tab = 'wok';
let save = { tab: 'wok', coffee: { best: {}, open: 0 }, bar: { best: {}, open: 0 }, tea: { best: {}, open: 0 }, items: {}, exam: {} };
try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); save = { ...save, ...o }; } catch {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };
const snd = k => window.WOK?.snd(k);
const TABS = [['wok', '🔥', '鑊不單行'], ['coffee', '☕', '豆留片刻'], ['bar', '🍸', '搖言惑眾'], ['tea', '🍵', '茶言觀色']];
const NAME = Object.fromEntries(TABS.map(t => [t[0], t[2]]));

/* ---- 主廚換裝 ---- */
const GEAR = {
  wok: ['#d5281f', '#b71f18', ''],
  coffee: ['#1f5fa8', '#174a85', `<g transform="translate(-6 52)"><path d="M172 60h42l5 46c0 8-52 8-50 0z" fill="#cfd8dc" ${S}/><path d="M172 60l-9-8 3 16z" fill="#cfd8dc" ${S}/><ellipse cx="193" cy="60" rx="21" ry="6" fill="#fffaf0" ${S}/></g>`],
  bar: ['#4b2a86', '#351c66', `<g transform="translate(-10 46)"><path d="M178 74h34l-5 62c-1 6-24 6-25 0z" fill="#cfd8dc" ${S}/><path d="M180 74c0-14 6-20 15-20s15 6 15 20z" fill="#e4eaed" ${S}/><rect x="187" y="40" width="16" height="14" rx="4" fill="#b9c5c9" ${S}/></g>`],
  tea: ['#1f7a4d', '#155a38', `<g transform="translate(-8 52)"><path d="M170 86c0-16 12-24 26-24s26 8 26 24c0 18-8 30-26 30s-26-12-26-30z" fill="#b5522e" ${S}/><path d="M172 92c-10 0-10-14-18-20" ${NF} stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M172 92c-10 0-10-14-18-20" ${NF} stroke="#b5522e" stroke-width="5" stroke-linecap="round"/><circle cx="196" cy="58" r="5" fill="#9a4022" ${S}/></g>`],
};
const boss = mood => { const [a, b, tool] = GEAR[tab]; let s = chef(mood); return tab === 'wok' ? s : s.replace('fill="#d5281f"', `fill="${a}"`).replace('#b71f18', b).replace(/<g class="arm">[\s\S]*?(?=<path d="M140 138)/, `<g class="arm">${tool}`); };

/* ---- 品項 ---- */
const item = id => D[id] || ITEM.coffee[id] || ITEM.bar[id] || ITEM.tea[id];
const LV = { 丙: '飲料調製丙級 109/5/25 版', 乙: '飲料調製乙級 108/6/3 版' };
const METH = { 丙: ['搖盪法', '直接注入法', '攪拌法', '電動攪拌法', '注入法', '直接注入法、漂浮法'], 乙: ['搖盪法', '直接注入法', '攪拌法', '電動攪拌法', '分層法', '注入法', '壓榨法、直接注入法', '霜凍法'] };
const CUPS = { 丙: ['可林杯', '高飛球杯', '咖啡杯組', '寬口咖啡杯組', '拿鐵玻璃杯', '紅茶杯組', '蓋碗杯組'], 乙: ['可林杯', '高飛球杯', '古典酒杯', '馬丁尼杯', '雞尾酒杯', '大雞尾酒杯', '托地杯', '香甜酒杯', '高腳香檳杯', '烈酒杯', '酸酒杯'] };
const METHWHY = { 搖盪法: '加冰搖到外殼起霜。氣泡飲料不能進雪克杯。', 直接注入法: '直接在成品杯裡做，記得用吧叉匙拌一下。', 攪拌法: '用吧叉匙拌勻、拌涼，酒體才清澈。', 電動攪拌法: '馬達停了才能打開杯蓋。', 注入法: '順順倒進杯子就好。', 分層法: '重的先倒，輕的沿吧叉匙慢慢疊。', 霜凍法: '要打到冰沙狀。', 壓榨法: '先把薄荷、水果壓出味道。', 漂浮法: '最後一樣輕輕浮在上面。' };
const garnishText = d => d.g.length ? d.g.join('、') : '不加裝飾';
const hot = d => /^熱|熱咖啡|熱可|托地|尼加斯|法國佬|愛爾蘭/.test(d.zh) || (d.shop === 'coffee' && !/冰/.test(d.zh)), frozen = d => /電動攪拌法|霜凍法/.test(d.m.join());
/* 成品長相 */
function look(id, over = {}) {
  const d = item(id);
  if (!d.need) { const t = d.tea && TEAS[d.tea]; if (d.sec === '製茶') return { dish: 1, leaf: t.leaf, ball: /球/.test(t.look) }; return { gl: d.gl || '審茶杯', layers: [[t ? t.c : d.c, 1]], fill: .86, ice: d.ice || 0, steam: d.ice ? 0 : 1, ...over }; }
  if (d.shop === 'fruit') return { gl: '圓盤', layers: d.need.map(n => [TINT[n.n] || '#ffa62b', 1]), garnish: d.g };
  if (/拉花/.test(d.zh)) return { gl: d.gl, layers: [['#c98a4a', 1]], fill: .95, art: /心/.test(d.zh) ? 'heart' : 'leaf', steam: 1, ...over };
  const foamy = d.need.some(n => /奶泡|鮮奶油/.test(n.n)) && !/瑪奇朵/.test(d.zh), body = d.need.filter(n => !/^(泡沫鮮奶油|無糖液態鮮奶油|冰奶泡|奶泡)$/.test(n.n));
  const w = n => n.ml || (n.part ? 60 * n.part : /加滿|分滿|1\/2/.test(n.a) ? 100 : /咖啡粉/.test(n.n) ? 90 : /茶|菊|洛神|果粒|棗|龍眼|枸杞/.test(n.n) ? 150 : /抹茶/.test(n.n) ? 60 : TINT[n.n] ? 30 : 0);
  const pal = body.filter(n => TINT[n.n]).map(n => [TINT[n.n], w(n)]);
  let layers = [[pal.length ? blend(pal) : '#eef6f7', 1]];
  const L2 = (a, b, k = .35) => [[a, k], [b, 1 - k]];
  if (d.m[0] === '分層法') layers = d.need.map(n => [TINT[n.n] || '#f7f4ec', n.part || 1]);
  else if (/日出/.test(d.zh)) layers = L2('#d4143c', '#ffa62b', .22);
  else if (/白色俄羅斯/.test(d.zh)) layers = L2('#6b3f28', '#fbf0dc', .62);
  else if (/邁泰/.test(d.zh)) layers = L2('#f2cf7a', '#8a4422', .72);
  else if (/拿鐵/.test(d.zh) && /冰/.test(d.zh)) layers = L2(/抹茶/.test(d.zh) ? '#8ab84a' : /紅茶/.test(d.zh) ? '#d99a6a' : '#5a2f1c', '#fff4e2', .5);
  else if (d.m[1] === '漂浮法' && !foamy) layers = [[blend(pal.slice(0, -1).length ? pal.slice(0, -1) : pal), .8], [pal.at(-1)[0], .2]];
  return { gl: d.gl, layers, fill: .86, foam: foamy ? .17 : /泡沫綠茶/.test(d.zh) ? .1 : 0, ice: hot(d) || frozen(d) || /雞尾酒杯|馬丁尼|香檳|香甜|烈酒|葡萄酒|瑪格/.test(d.gl) ? 0 : 3 + d.zh.length, garnish: d.g, rim: d.g.find(g => /鹽口|糖口/.test(g)) || '', steam: hot(d), ...over };
}
function art(id, over) {
  const o = look(id, over);
  if (o.dish) { const q = seeded(9); let s = ''; for (let i = 0; i < 44; i++) { const a = q() * 6.28, r = Math.sqrt(q()), x = 80 + Math.cos(a) * r * 50, y = 100 + Math.sin(a) * r * 16 - (1 - r) * 20, c = o.leaf[i % 3 ? 0 : 1]; s += o.ball ? `<circle cx="${x}" cy="${y}" r="6.500" fill="${c}" ${s1}/>` : `<path transform="translate(${x} ${y}) rotate(${q() * 180})" d="M-14 0q14-7 28 0q-14 4-28 0z" fill="${c}" ${s1}/>`; } return `<svg viewBox="0 0 160 170" aria-hidden="true"><ellipse cx="80" cy="112" rx="72" ry="28" fill="#c98a4a" ${S}/><ellipse cx="80" cy="106" rx="66" ry="23" fill="#e9b877" ${S}/>${s}</svg>`; }
  return glass(o.gl, o);
}
/* 官方配方 → 遊戲步驟 */
const NUMS = [10, 15, 20, 25, 30, 40, 45, 60, 75, 90, 100, 120, 150, 180, 200, 240, 270, 480];
const near = v => mix(NUMS.filter(n => n !== v).sort((a, b) => Math.abs(a - v) - Math.abs(b - v)).slice(0, 5)).slice(0, 3);
function askAmount(n) {
  if (n.ml && /ml/.test(n.a)) return { k: 'one', t: `${n.n}放多少？`, o: [n.ml, ...near(n.ml)].map(v => v + ' ml'), a: n.ml + ' ml', c: '份量', why: `${n.n} ${n.a}。` };
  const g = /^(\d+) g$/.exec(n.a);
  if (g) { const v = +g[1], o = mix([2, 3, 5, 6, 8, 10, 12, 15, 20, 30].filter(x => x !== v).sort((a, b) => Math.abs(a - v) - Math.abs(b - v)).slice(0, 5)).slice(0, 3); return { k: 'one', t: `${n.n}放幾公克？`, o: [v, ...o].map(x => x + ' g'), a: v + ' g', c: '份量', why: `${n.n} ${n.a}。` }; }
}
function flow(id, exam) {
  const d = item(id); if (d.flow) return structuredClone(d.flow).map(p => p.o && p.k === 'one' ? { ...p, o: mix(p.o) } : p);
  const f = [], names = [...new Set(d.need.map(n => n.n))];
  if (d.shop === 'fruit') { const all = [...new Set(Object.values(D).filter(x => x.shop === 'fruit').flatMap(x => x.need.map(n => n.a)))]; for (const n of d.need) f.push({ k: 'one', t: `${n.n}怎麼切？`, o: mix([n.a, ...mix(all.filter(a => a !== n.a)).slice(0, 3)]), a: n.a, c: '切法', why: `${n.n}：${n.a}。` }); f.push({ k: 'one', t: '裝飾放什麼？', o: mix([garnishText(d), '薄荷枝', '檸檬皮', '不加裝飾']), a: garnishText(d), c: '杯飾', why: `官方裝飾：${garnishText(d)}。` }); return f; }
  const pool = [...new Set(Object.values(D).filter(x => x.lv === d.lv && x.shop !== 'fruit' && (x.shop === d.shop || Math.random() < .3)).flatMap(x => x.need.map(n => n.n)))].filter(n => !names.includes(n) && ICON[n]);
  f.push({ k: 'pick', t: '要放哪些材料？', need: names, pool: mix(pool).slice(0, 12) });
  const m = d.m.join('、'), g = garnishText(d);
  f.push({ k: 'one', t: '用哪種調製法？', o: mix([m, ...mix(METH[d.lv].filter(x => x !== m && !(m === '注入法' && x === '直接注入法') && !(m === '直接注入法' && x === '注入法'))).slice(0, 3)]), a: m, c: '手法', why: METHWHY[d.m[0]] });
  f.push({ k: 'one', t: '用哪個杯子？', o: mix([d.gl, ...mix(CUPS[d.lv].filter(x => x !== d.gl)).slice(0, 3)]), a: d.gl, c: '杯飾', cup: 1, why: `${d.zh}用${d.gl}。` });
  const esp = d.need.find(n => /^義式咖啡/.test(n.n)), dry = d.need.find(n => / g$/.test(n.a) && !/^義式咖啡/.test(n.n));
  if (exam) { const q = mix(d.need.map(askAmount).filter(Boolean)); if (q[0]) f.push(q[0]); }
  else {
    if (dry) f.push(askAmount(dry));
    if (esp) { const v = /60/.test(esp.a) ? 60 : 30; f.push({ k: 'watch', t: `萃取義式濃縮 ${v === 60 ? '雙份' : '一份'}，幾 ml 停？`, lo: v * .88, hi: v * 1.12, from: 0, to: v * 1.7, sec: 5, u: 'ml', prop: 'espresso', c: '份量', why: `${v === 60 ? '14 g 粉萃 60' : '7 g 粉萃 30'} ml。` }); }
    if (/虹吸/.test(d.zh)) f.push({ k: 'beat', t: '水上升後，用攪拌棒撥開咖啡粉', n: 3, w: .3, prop: 'siphon', why: '虹吸式屬於攪拌法，撥散粉層讓萃取均勻。' });
    if (/濾杯/.test(d.zh)) f.push({ k: 'one', t: '濾杯手沖磨多細？', o: mix(['中研磨', '極細研磨', '粗研磨，像岩鹽', '不用磨']), a: '中研磨', c: '手法', why: '手沖用中研磨（NCA）。' }, { k: 'hold', t: '悶蒸：15 g 粉先沖幾克水？', goal: 30, lo: 25, hi: 36, to: 60, u: '克', prop: 'dripper', why: '約粉重的 2 倍，等 30–45 秒再繼續（NCA）。' }, { k: 'hold', t: '總共沖到幾克水？', goal: 225, lo: 195, hi: 245, to: 380, u: '克', prop: 'dripper', why: '粉水比 1:13–1:16（NCA）。' });
    const by = {}; for (const n of d.need) if (n.ml && !/開水|水$/.test(n.n.replace('糖水', '糖'))) (by[n.ml] ||= []).push(n.n);
    const tol = d.lv === '乙' ? .1 : .2, foam = /卡布奇諾/.test(d.zh) && !/冰/.test(d.zh) ? 1 : /^熱.*拿鐵/.test(d.zh) ? 2 : 0;
    const pours = Object.entries(by).sort((a, b) => b[1].length - a[1].length || b[0] - a[0]).filter(([, ns]) => !(foam && ns.some(n => /奶泡/.test(n)))).slice(0, 3);
    for (const [v, ns] of pours) f.push({ k: 'hold', t: `${ns.length > 2 ? `${ns.slice(0, 2).join('、')}等 ${ns.length} 樣` : ns.join('、')}${ns.length > 1 ? '，各倒' : '倒'}多少？`, goal: +v, lo: v * (1 - tol), hi: v * (1 + tol), to: v * 1.75, u: 'ml', c: '份量', tint: blend(ns.map(n => [TINT[n] || '#f7f4ec', 1])), why: `${ns.length > 1 ? '各 ' : ''}${v} ml，容許 ±${tol * 100}%。` });
    if (foam) f.push({ k: 'hold', t: `打奶泡：${foam === 1 ? '卡布奇諾要多厚？' : '拿鐵要多厚？'}`, goal: foam === 1 ? 1.3 : .6, lo: foam === 1 ? 1 : .25, hi: foam === 1 ? 1.7 : 1, to: 2.4, u: '公分', prop: 'steam', c: '手法', why: foam === 1 ? '卡布奇諾的奶泡少於 1 公分會扣分。' : '拿鐵的奶泡多於 1 公分會扣分。' });
    if (/拉花/.test(d.zh)) f.push({ k: 'hold', t: '打奶泡：先打出細奶泡', goal: .8, lo: .5, hi: 1.1, to: 2, u: '公分', prop: 'steam', c: '手法', why: '沒打出細奶泡扣 20 分。' }, { k: 'beat', t: /心/.test(d.zh) ? '拉心形：晃動、往前收' : '拉葉形：左右晃出葉片', n: /心/.test(d.zh) ? 3 : 5, w: .26, why: /心/.test(d.zh) ? '心形要占杯面 1/3 以上。' : '葉片左右各至少 5 片。' });
    if (d.m[0] === '分層法') f.push({ k: 'order', t: '從最底層開始倒', o: d.need.map(n => n.n), why: d.need.map(() => '') });
    for (const x of d.m) {
      if (x === '搖盪法') f.push({ k: 'beat', t: '搖！抓節奏，搖到起霜', n: 4, w: .34, fast: 1, prop: 'shaker', why: '雪克杯外面起霜就對了。' });
      if (x === '攪拌法' && !/虹吸/.test(d.zh)) f.push({ k: 'beat', t: '吧叉匙貼著杯壁轉', n: 3, w: .34, prop: hot(d) ? 'pot' : 'mixing', why: '拌勻就停，別把冰打碎。' });
      if (x === '電動攪拌法' || x === '霜凍法') f.push({ k: 'watch', t: x === '霜凍法' || /冰沙/.test(d.zh) ? '打到冰沙狀，什麼時候停？' : '打到均勻，什麼時候停？', lo: 60, hi: 76, from: 0, to: 100, sec: 5, u: '%', prop: 'blender', c: '手法', why: '太早有顆粒，太晚就融了。馬達停了再開蓋。' });
      if (x === '壓榨法') f.push({ k: 'beat', t: '壓榨：把味道擠出來', n: 3, w: .3, why: '薄荷輕壓就好，太用力會出苦味。' });
      if (x === '漂浮法') f.push({ k: 'beat', t: '沿著吧叉匙，慢慢浮上去', n: 1, w: .2, slow: 1, why: '動作慢，層次才分明。' });
      if (x === '直接注入法' && d.m.length === 1 && !hot(d)) f.push({ k: 'beat', t: '用吧叉匙輕輕提拉', n: 2, w: .36, why: '直接注入法沒用吧叉匙，丙級要扣 30 分。' });
    }
  }
  const gs = [...new Set(Object.values(D).filter(x => x.lv === d.lv && x.shop !== 'fruit').map(garnishText))].filter(x => x !== g);
  f.push({ k: 'one', t: '最後放什麼裝飾？', o: mix([g, ...mix(gs).slice(0, 3)]), a: g, c: '杯飾', why: d.g.length ? `官方裝飾：${g}。` : '官方這一欄是空的，不加。' });
  return f;
}

/* ---- 上方切換列 ---- */
function drawTabs() { nav.innerHTML = `<b class="brand sign">鷹有盡有</b>${TABS.map(([k, e, n]) => `<button data-tab="${k}" id="tab-${k}" aria-pressed="${k === tab}"><span aria-hidden="true">${e}</span>${n}</button>`).join('')}`; }
function own(k) { document.documentElement.dataset.shop = tab; HUB.own = k; nav.hidden = false; }
function go(t) {
  tab = t; save.tab = t; keep(); B = null; sheet.hidden = true; drawTabs(); scrollTo(0, 0);
  if (t === 'wok') { own('wok'); view = ''; WOK.home(); } else { own('bar'); home(); }
}
window.HUB = { own: 'wok', go, lobby: () => lobby(), busy(on) { nav.hidden = on; document.body.classList.toggle('busy', on); } };

/* ---- 首頁 ---- */
function home() {
  own('bar'); view = 'home'; B = null; sheet.hidden = true; HUB.busy(false);
  const s = SHOP[tab], sv = save[tab], now = Math.min(sv.open, 3);
  app.innerHTML = `<div class="home"><div class="awning"></div>
  <section class="hero"><div class="text"><h1><span>${s.name[0]}</span><span>${s.name[1].replace('眾', '<em>眾</em>')}</span></h1><p>${s.line}</p></div><div class="chef">${boss('happy')}</div></section>
  <section class="floor"><div class="nights">${s.nights.map((n, i) => { const b = sv.best[i], lock = i > sv.open; return `<button class="night${i === now ? ' now' : ''}" id="n-${i}" data-n="${i}" ${lock ? 'disabled' : ''}><b>${lock ? '🔒 ' : ''}第 ${i + 1} 班<br>${n.name}</b><small>${lock ? '撐過前一班就開門' : b ? `最佳 ⭐ ${b.stars}／${n.orders * 3}　$${b.money}` : n.sub}</small></button>`; }).join('')}</div>
  <div class="row"><button class="big" data-n="${now}" id="b-go">${s.open}，第 ${now + 1} 班</button><button class="big plain" data-a="wall" id="b-wall">${s.wall}</button><button class="big plain" data-a="lobby" id="b-lobby">🎓 證照考場</button></div>
  <p class="fine">${s.tip}客人等太久會走，愛心掉光就提早打烊。成績存在這台裝置的瀏覽器裡。</p></section></div>`;
}
const SECT = {
  coffee: () => [['義式與熱咖啡', ['義式濃縮', ...of('coffee', d => hot(d))]], ['黑咖啡與杯測', ['法式濾壓', '冷萃咖啡', '杯測']], ['冰咖啡與冰沙', of('coffee', d => !hot(d))]],
  tea: () => [['清飲：聽描述選茶', keysOf('tea', '清飲')], ['評茶室', keysOf('tea', '評茶')], ['製茶工坊', keysOf('tea', '製茶')], ['丙級茶飲', of('tea')]],
  bar: () => [['直接注入、注入', bm(/^(直接)?注入法/)], ['攪拌', bm(/^攪拌法/)], ['搖盪', bm(/^搖盪法/)], ['壓榨、分層', bm(/^(壓榨|分層)法/)], ['霜凍、電動攪拌', bm(/^(霜凍|電動攪拌)法/)], ['0% 酒精區（丙級）', of('zero')]],
};
const of = (s, f = () => true) => Object.keys(D).filter(k => D[k].shop === s && f(D[k])), keysOf = (s, sec) => Object.keys(ITEM[s]).filter(k => ITEM[s][k].sec === sec), bm = r => of('bar', d => r.test(d.m[0]));
function wall() {
  own('bar'); view = 'wall'; B = null; sheet.hidden = true; HUB.busy(false);
  app.innerHTML = `<div class="page"><div class="top"><button class="back" data-a="home" id="b-home">← 回門口</button><h2>${{ coffee: '咖啡牆', bar: '酒單牆', tea: '茶單牆' }[tab]}</h2></div>${SECT[tab]().map(([t, ks]) => `<h3 class="sect">${t}<small>${ks.length} 款</small></h3><div class="menu">${ks.map(k => { const d = item(k); return `<button data-item="${k}" id="i-${k}">${art(k)}<b>${d.zh}</b><small>${d.en ? `<i lang="en">${d.en}</i>` : ''}${save.items[k]?.best ? stars(save.items[k].best) : '還沒做過'}</small></button>`; }).join('')}</div>`).join('')}</div>`;
}
/* 配方卡 */
function card(id, btn) {
  const d = item(id), x = d.iba && IBA.find(i => i.en === d.iba);
  const src = d.need ? `官方：${LV[d.lv]}，題組 ${d.sets.join('、')}。現行版 114/11/24 的內容還沒讀到，應考請用現行版核對。` : `資料：${d.src[0]}`;
  sheet.innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-label="${d.zh}配方"><div class="pic cup">${art(id)}</div><h2>${d.zh}</h2>${d.en ? `<p lang="en">${d.en}</p>` : d.ask ? `<p>客人會說：${d.ask}</p>` : ''}
  ${d.need ? `<h3>🧺 材料</h3><div class="chips">${d.need.map(n => `<span>${icon(n.n)}${n.n}<b>${n.a}</b></span>`).join('')}</div><h3>📋 做法</h3><dl class="facts"><dt>調製法</dt><dd>${d.m.join('、')}</dd><dt>杯具</dt><dd>${d.gl}</dd><dt>裝飾</dt><dd>${garnishText(d)}</dd></dl>` : `<h3>📋 重點</h3><dl class="facts">${d.facts.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`}
  ${x ? `<h3>🌍 IBA 官方酒譜怎麼做</h3><p class="left">${x.need.map(([n, a]) => `${n} ${/^[\d.]+$/.test(a) ? a + ' ml' : a}`).join('、')}。考乙級請照上面的檢定配方。</p>` : ''}
  <p class="src">${src}</p><div class="act">${btn}</div></div>`;
  sheet.hidden = false; $('.card', sheet).scrollTop = 0; $('.act .big:last-child', sheet)?.focus({ preventScroll: true });
}

/* ---- 開店 ---- */
const conf = () => B.mode === 'shift' ? SHOP[B.shop].nights[B.n] : { hint: B.mode === 'practice', decoys: 5, patience: 1, tables: 1 };
function openShift(i) {
  const n = SHOP[tab].nights[i], who = mix(Object.keys(GUEST)); let pool = [];
  while (pool.length < n.orders) { const m = mix(n.pool); if (pool.at(-1) === m[0]) m.push(m.shift()); pool.push(...m); }
  B = { shop: tab, mode: 'shift', n: i, hearts: 3, money: 0, uid: 1, gap: n.gap, pending: pool.slice(0, n.orders).map((id, j) => ({ id, who: who[j % who.length] })), tables: [], cur: null, C: null, log: [], paused: false, say: ['', '開店囉！先點一張單子。'] };
  for (let j = 0; j < n.first; j++) seat();
  view = 'shift'; sheet.hidden = true; HUB.busy(true); shift();
}
function practice(id) {
  B = { shop: tab, mode: 'practice', n: 0, hearts: 3, money: 0, uid: 2, pending: [], tables: [{ uid: 1, id, who: pick(Object.keys(GUEST)), pat: 1, max: 1 }], cur: 1, C: null, log: [], say: ['', '不計時，慢慢來。'] };
  view = 'shift'; sheet.hidden = true; HUB.busy(true); begin(1);
}
function seat() { const o = B.pending.shift(); if (!o) return; const p = conf().patience; B.tables.push({ uid: B.uid++, ...o, pat: p, max: p }); B.gap = conf().gap; }
const HELLO = { coffee: ['先給我咖啡，再跟我說話。', '會議還有三場，救我。', '今天不要告訴我卡路里。'], bar: ['今天可以慶祝，也可以忘記。', '老樣子，雖然我第一次來。', '酸一點，像我的人生。'], tea: ['茶要會說話，我聽得懂。', '先聞再喝，這我懂。', '昨天那泡回甘到今天。'] };
function begin(uid) {
  const t = B.tables.find(x => x.uid === uid), d = item(t.id);
  B.cur = uid; start(t.id);
  B.say = ['', d.ask ? `${GUEST[t.who].job}：「今天${d.ask}的。」` : `${GUEST[t.who].job}：「${pick(HELLO[B.shop])}」`];
  if (!save.items[t.id]?.seen && B.mode === 'shift') { B.C.wait = 1; shift(); card(t.id, '<button class="big" data-a="ready" id="b-ready">記住了，開始做</button>'); } else shift();
}
function start(id, redo) {
  const f = flow(id, B.mode === 'exam');
  B.C = { id, f, at: 0, marks: [], miss: 0, peek: redo?.peek || 0, redo: !!redo, poured: 0, phase: 'do' }; ready();
}
/* 進入一個步驟前的準備 */
function ready() {
  const C = B.C, p = C.f[C.at]; C.sel = []; C.out = []; C.lock = []; C.bad = 0; C.v = 0; C.run = 0; C.hits = 0; C.gone = []; C.next = 0; C.t = 0; C.rest = 0;
  if (p.k === 'pick') C.tray = mix([...p.need, ...p.pool.slice(0, B.mode === 'exam' ? clamp(14 - p.need.length, 5, 8) : clamp(conf().decoys, 3, 12 - Math.min(p.need.length, 8)))]);
  if (p.k === 'order') C.cards = mix(p.o.map((_, i) => i));
  if (p.k === 'watch') C.v = p.from;
}

/* ---- 畫面 ---- */
const head = { shift: () => `<b>第 ${B.n + 1} 班　${SHOP[B.shop].nights[B.n].name}</b><span class="hearts" role="img" aria-label="剩 ${B.hearts} 顆愛心">${'❤️'.repeat(B.hearts)}${'🤍'.repeat(3 - B.hearts)}</span><span>$${B.money}</span>`, practice: () => '<b>練習時間</b>', exam: () => `<b>${B.title}</b><span>第 ${B.qi + 1}／${B.queue.length} ${B.unit}</span>` };
function shift() {
  app.innerHTML = `<div class="shift"><header class="bar"><button data-a="pause" id="b-pause" aria-label="${B.mode === 'shift' ? '暫停' : '離開'}">${B.mode === 'shift' ? '⏸️' : '🚪'}</button>${head[B.mode]()}<button data-a="mute" id="b-mute" aria-label="${WOK.muted() ? '開聲音' : '關聲音'}">${WOK.muted() ? '🔇' : '🔊'}</button></header>
  <div class="rail" id="rail"></div><section class="stage" id="stage"></section><section class="panel" id="panel"></section></div>`;
  rail(); stage(); panel();
}
const mood = t => B.mode !== 'shift' ? 0 : t.pat / t.max > .55 ? 0 : t.pat / t.max > .25 ? 1 : 2;
function rail() {
  const el = $('#rail'); if (!el) return;
  if (B.mode === 'exam') { el.innerHTML = B.queue.map((q, i) => `<span class="dotq${i === B.qi ? ' on' : ''}${B.log[i] ? B.log[i].ok ? ' ok' : ' no' : ''}">${B.log[i] ? B.log[i].ok ? '✓' : '✗' : i + 1}</span>`).join(''); el.classList.add('exam'); return; }
  el.innerHTML = B.tables.length ? B.tables.map(t => { const d = item(t.id); return `<button class="slip${t.uid === B.cur ? ' on' : ''}${B.tables.length > 2 ? ' more' : ''}" id="slip-${t.uid}" data-slip="${t.uid}" ${B.C ? 'aria-disabled="true"' : ''}>${guest(t.who, mood(t))}<b>${d.ask && !(t.uid === B.cur && B.C?.phase === 'done') ? d.ask.replace(/^要/, '') : d.zh}</b>${B.mode === 'shift' ? `<em><i style="width:${100 * t.pat / t.max}%"></i></em>` : ''}</button>`; }).join('') : '<p class="empty">位子空著，擦擦桌面等客人 🧽</p>';
  tint();
}
function tint() { if (B.mode !== 'shift') return; for (const t of B.tables) { const e = $('#slip-' + t.uid); if (!e) continue; const m = mood(t); e.classList.toggle('warn', m === 1); e.classList.toggle('hot', m === 2); if (e.dataset.m !== String(m)) { e.dataset.m = m; e.firstElementChild.outerHTML = guest(t.who, m); } } }
/* 右邊那張圖：目前這一步的器具或杯子 */
function kit() {
  const C = B.C, p = C?.f?.[C.at];
  if (!C || B.quiz) return B.quiz ? `<div class="big-e" aria-hidden="true">${B.e}</div>` : prop(SHOP[B.shop]?.prop || 'cup', .2);
  if (B.wok) return stove({ ing: WOK.ing(), inside: [], heat: C.phase === 'do' ? 1 : 0, seed: 3 });
  if (C.phase !== 'do' || !p) return art(C.id);
  const o = look(C.id), frac = p.k === 'beat' ? C.hits / p.n : p.k === 'hold' ? C.v / p.to : p.k === 'watch' ? (C.v - p.from) / (p.to - p.from) : 0;
  if (p.prop) return prop(p.prop, p.prop === 'steam' ? C.v / 2 : p.prop === 'espresso' ? C.v / p.hi : frac, item(C.id).tea && !item(C.id).need ? TEAS[item(C.id).tea].c : o.layers?.[0]?.[0]);
  if (o.dish) return prop('pot', .5);
  if (p.k === 'hold') return glass(o.gl, { fill: Math.min(.95, .12 + C.poured * .16 + C.v / p.to * .5), layers: [[p.tint || '#eee', 1]] });
  const later = C.f.slice(0, C.at).some(x => x.k === 'hold' || x.k === 'beat' || x.k === 'watch');
  if (C.at === C.f.length - 1 && later) return glass(o.gl, { ...o, garnish: [] });
  if (C.f.slice(0, C.at).some(x => x.cup)) return glass(o.gl, { fill: C.poured * .2, layers: o.layers });
  return prop(SHOP[B.shop]?.prop || 'cup', 0);
}
function stage(fx = '') {
  const el = $('#stage'); if (!el) return; const C = B.C, [tone, txt] = B.say, done = C && C.phase !== 'do' && !B.quiz && !B.wok;
  el.className = 'stage ' + fx;
  el.innerHTML = `<div class="say ${tone}" role="status">${txt ? `<p class="${fx ? 'pop' : ''}">${txt}</p>` : ''}</div><div class="chef">${boss(tone === 'bad' ? 'shock' : tone === 'good' || C?.phase === 'done' ? 'happy' : 'idle')}</div><div class="stove kit${tone === 'bad' && fx ? ' jolt' : ''}${done ? ' pop' : ''}" id="kit">${kit()}</div>`;
}
const tell = (tone, txt, fx = 'pop') => { B.say = [tone, txt]; stage(fx); };
const fmt = (v, u) => (Math.abs(v) >= 20 || u === 'ml' && v >= 10 ? Math.round(v) : v.toFixed(v < 10 && /公克|克|公分/.test(u) ? 2 : 1)) + ' ' + u;
function meter(p) { const r = (p.to - (p.from || 0)), a = 100 * (p.lo - (p.from || 0)) / r, b = 100 * (p.hi - (p.from || 0)) / r; return `<div class="meter"><i class="fill" id="fill"></i>${conf().hint ? `<i class="zone" style="left:${a}%;width:${b - a}%"></i>` : ''}<b id="val">${fmt(B.C.v, p.u)}</b></div>`; }
function panel() {
  const el = $('#panel'), C = B.C; if (!el) return;
  if (!C) { el.innerHTML = `<h2>${B.tables.length ? '👆 點上面的單子，決定先做哪一杯' : '器具擦好了，客人快到了'}</h2>`; return; }
  if (C.wait) { el.innerHTML = '<h2>第一次做這杯，先看配方</h2>'; return; }
  const p = C.f[C.at], d = B.quiz || B.wok ? null : item(C.id), exam = B.mode === 'exam';
  const pk = exam ? '' : `<button class="back" data-a="peek" id="b-peek" aria-label="偷看配方，扣 10 分">👀 −10</button>`, title = t => `<div class="head"><h2>${t}</h2>${pk}</div>`;
  if (C.phase === 'do') {
    if (p.k === 'pick') el.innerHTML = `<h2>${C.name || d.zh}要放哪${exam ? '些材料？選齊再交' : ` ${p.need.length} 樣？`}</h2><div class="tray">${C.tray.map(n => `<button class="food-btn${C.lock.includes(n) ? ' lock' : ''}${C.out.includes(n) ? ' out' : ''}" data-food="${n}" id="f-${n}" aria-pressed="${C.sel.includes(n) || C.lock.includes(n)}" ${C.lock.includes(n) || C.out.includes(n) ? 'disabled' : ''}>${icon(n)}${n}</button>`).join('')}</div><div class="act">${pk ? pk.replace('class="back"', 'class="big plain"') : ''}<button class="big" data-a="prep" id="b-prep" ${C.sel.length + C.lock.length < (exam ? 1 : p.need.length) ? 'disabled' : ''}>材料齊了${exam ? `，交出 ${C.sel.length} 樣` : ` ${C.sel.length + C.lock.length}／${p.need.length}`}</button></div>`;
    if (p.k === 'one') el.innerHTML = (B.quiz ? `<h2 class="q">${p.t}</h2>` : title(p.t)) + `<div class="opts${p.cup ? ' cups' : ''}">${p.o.map((o, i) => `<button class="opt${C.gone.includes(i) ? ' out' : ''}" data-opt="${i}" id="o-${i}" ${C.gone.includes(i) ? 'disabled' : ''}>${p.cup ? glass(o, { fill: 0 }) : ''}<span>${o}</span></button>`).join('')}</div>`;
    if (p.k === 'order') el.innerHTML = title(`${p.t}（${C.next}／${p.o.length}）`) + `<div class="cards two${p.o.length > 6 ? ' many' : ''}">${C.cards.map(i => `<button class="step solo${C.gone.includes(i) ? ' out' : ''}${i < C.next ? ' ok' : ''}" data-ord="${i}" id="r-${i}" ${i < C.next ? 'disabled' : ''}><b>${i < C.next ? i + 1 : '？'}</b><span>${p.o[i]}</span></button>`).join('')}</div>`;
    if (p.k === 'hold') el.innerHTML = title(p.t) + meter(p) + `<div class="act"><button class="big plain" data-a="done" id="b-done">✅ 好了</button><button class="big" id="b-hold" data-hold="1">${p.prop === 'steam' ? '🫧 按住打' : /秤/.test(p.t) ? '⚖️ 按住加' : '🫗 按住倒'}</button></div><p class="lead">${conf().hint ? '放開就停，落在綠色區塊就按「好了」。' : '憑手感，可以分幾次補。'}</p>`;
    if (p.k === 'watch') el.innerHTML = title(p.t) + meter(p) + `<div class="act"><button class="big" data-a="stop" id="b-stop">✋ 停！</button></div><p class="lead">${conf().hint ? '走到綠色區塊就按。' : '自己抓時機。'}</p>`;
    if (p.k === 'beat') el.innerHTML = title(p.t) + (calm ? '' : `<div class="gauge beat"><i style="left:${50 - p.w * 50}%;width:${p.w * 100}%"></i><u id="needle"></u></div>`) + `<div class="act"><button class="big" data-a="hit" id="b-hit">👊 就是現在　${C.hits}／${p.n}</button></div><p class="lead">${calm ? '按滿次數就完成。' : '指針經過中間黃色區塊時按。'}</p>`;
    $('#b-stop,#b-hit')?.focus({ preventScroll: true });
  }
  if (C.phase === 'why') el.innerHTML = `<div class="done"><p class="verdict">${C.ok ? '⭕ 答對了' : `❌ 正解：${C.right}`}</p>${C.why ? `<p>${C.why}</p>` : ''}${C.url ? `<p class="srcw">出處：${host(C.url)}</p>` : ''}<div class="act" style="width:100%"><button class="big" data-a="qnext" id="b-qnext">${B.qi < B.queue.length - 1 ? '下一題' : '看成績'}</button></div></div>`;
  if (C.phase === 'serve') el.innerHTML = `<h2>${d.ask ? '出湯了' : d.zh + '做好了'}！</h2><div class="act"><button class="big" data-a="serve" id="b-serve">🛎️ 按鈴出杯</button></div>`;
  if (C.phase === 'spill') el.innerHTML = `<h2>這杯救不回來了 🫠</h2><p class="lead">倒掉重做，這杯最多兩顆星。</p><div class="act"><button class="big" data-a="redo" id="b-redo">🧽 洗杯子重來</button></div>`;
  if (C.phase === 'done') {
    const r = C.result;
    el.innerHTML = `<div class="done">${exam ? `<p class="score">${r.sum} 分${r.short ? '　材料短少' : ''}</p>` : stars(r.stars)}<p>${r.line}</p>${B.mode === 'shift' ? `<p class="pay">${r.pay ? `+$${r.pay}` : '退單，不收錢'}</p>` : ''}
    <div class="parts">${r.parts.map(([n, v]) => `<div>${n}<span><i style="width:${v}%"></i></span>${Math.round(v)}</div>`).join('')}</div>${r.miss?.length ? `<p class="fixes">${r.miss.slice(0, 4).join('<br>')}</p>` : ''}
    <div class="act" style="width:100%">${exam ? `<button class="big" data-a="qnext" id="b-qnext">${B.qi < B.queue.length - 1 ? '下一道' : '看成績'}</button>` : B.mode === 'practice' ? `<button class="big plain" data-a="wall" id="b-w2">📖 回牆面</button><button class="big" data-a="again" id="b-again">再做一次</button>` : `<button class="big" data-a="next" id="b-next">${B.pending.length || B.tables.length ? '下一單' : '打烊算帳'}</button>`}</div></div>`;
  }
  el.scrollTop = 0;
}
const host = u => { try { return new URL(u).hostname.replace('www.', ''); } catch { return ''; } };

/* ---- 動作 ---- */
const cur = () => B.tables.find(t => t.uid === B.cur);
const hurry = s => { const t = B.tables && cur(); if (t && B.mode === 'shift') t.pat = Math.max(.1, t.pat - s); };
function mark(c, s, miss) { B.C.marks.push([c, clamp(s, 0, 1), miss || '']); }
function oops(txt) { const C = B.C; C.miss++; hurry(5); snd('bad'); if (B.mode !== 'exam' && C.miss >= 5 && !C.redo) { C.phase = 'spill'; tell('bad', txt + '這杯已經亂掉了。'); panel(); return true; } tell('bad', txt); return false; }
function step(txt, tone = 'good') {
  const C = B.C; if (C.f[C.at].k === 'hold') C.poured++;
  C.at++; if (C.at < C.f.length) { ready(); tell(tone, txt, 'toss'); panel(); return; }
  if (B.wok || B.mode === 'exam') return serve(txt);
  C.phase = 'serve'; tell(tone, txt, 'toss'); panel();
}
function checkPick() {
  const C = B.C, p = C.f[C.at], wrong = C.sel.filter(n => !p.need.includes(n)), right = C.sel.filter(n => p.need.includes(n));
  if (B.mode === 'exam') { const miss = p.need.filter(n => !C.sel.includes(n)); if (miss.length) C.short = 1; mark('材料', (right.length - wrong.length) / p.need.length, [miss.length ? `少了：${miss.join('、')}` : '', wrong.length ? `多了：${wrong.join('、')}` : ''].filter(Boolean).join('；')); snd(miss.length || wrong.length ? 'bad' : 'gold'); return step(miss.length || wrong.length ? `正解：${p.need.join('、')}。` : '材料全對。', miss.length || wrong.length ? 'bad' : 'good'); }
  C.lock.push(...right); C.out.push(...wrong); C.sel = [];
  if (!wrong.length) { mark('材料', 1 - .18 * C.bad); snd('gold'); return step(C.bad ? '這次對了。' : '一樣都沒錯！'); }
  C.bad += wrong.length; if (!oops(`${wrong.join('、')}用不到，還差 ${p.need.length - C.lock.length} 樣。`)) panel();
}
function choose(i) {
  const C = B.C, p = C.f[C.at], ok = p.o[i] === p.a;
  if (B.quiz) { C.ok = ok; C.right = p.a; C.why = p.why; C.url = p.url; C.phase = 'why'; B.log[B.qi] = { ok, t: p.t, a: p.a, why: p.why, me: p.o[i] }; snd(ok ? 'gold' : 'bad'); B.say = [ok ? 'good' : 'bad', ok ? pick(['👏 記得很牢', '🦅 銳利', '👌 漂亮']) : '🤔 這題記起來']; rail(); stage('pop'); return panel(); }
  if (B.mode === 'exam') { mark(p.c, ok ? 1 : 0, ok ? '' : `${p.t.replace(/？$/, '')}：${p.a}`); snd(ok ? 'gold' : 'bad'); return step(ok ? p.why || '對。' : `正解是${p.a}。${p.why || ''}`, ok ? 'good' : 'bad'); }
  if (ok) { mark(p.c, [1, .5, .2, 0][C.bad]); snd('gold'); return step(p.why || '對了。'); }
  C.bad++; C.gone.push(i); if (!oops(p.c === '選茶' ? `${p.o[i]}不是這個味道。` : `不是「${p.o[i]}」。`)) panel();
}
function ord(i) {
  const C = B.C, p = C.f[C.at]; if (i < C.next) return;
  if (i !== C.next) { C.bad++; const m = C.next ? '還沒輪到這一步。' : '第一步不是這個。'; if (B.mode === 'exam') { snd('bad'); tell('bad', m); return; } if (!oops(m)) panel(); return; }
  C.next++; snd('tap'); const w = p.why?.[i];
  if (C.next === p.o.length) { mark('順序', 1 - .3 * C.bad, C.bad ? `步驟順序：${p.o.map((o, j) => `${j + 1}.${o}`).join(' ')}` : ''); return step(w || '順序全對。', C.bad ? '' : 'good'); }
  tell('good', w || '對，下一步？', ''); panel();
}
function judge() {
  const C = B.C, p = C.f[C.at], v = C.v, mid = (p.lo + p.hi) / 2, half = (p.hi - p.lo) / 2, off = Math.abs(v - mid) / half, s = off <= .5 ? 1 : off <= 1 ? .88 : off <= 2 ? .5 : .1, msg = fmt(v, p.u);
  mark(p.c || '份量', s);
  if (s >= .88) { snd('gold'); return step(`${off <= .5 ? '🎯 剛剛好！' : '👌 過關。'}${p.why}`); }
  C.miss++; hurry(4); snd('bad'); step(`${msg}，${v > mid ? '太多了' : '不夠'}。${p.why}`, 'bad');
}
function hit() {
  const C = B.C, p = C.f[C.at], off = calm ? 0 : Math.abs(C.x - .5) * 2, ok = off <= p.w;
  if (ok) { C.hits++; snd(p.prop === 'shaker' ? 'shake' : 'tap'); } else { C.bad++; snd('bad'); }
  if (C.hits >= p.n) { mark('手法', 1 - .18 * C.bad); snd('gold'); return step(p.why); }
  tell(ok ? 'good' : 'bad', ok ? pick(['就是這個節奏！', '漂亮，繼續。', '手感來了。']) : '拍子跑掉了。', 'toss'); const b = $('#b-hit'); if (b) b.textContent = `👊 就是現在　${C.hits}／${p.n}`;
}
function serve(last) {
  const C = B.C, exam = B.mode === 'exam', cats = {}; for (const [c, s] of C.marks) (cats[c] ||= []).push(s);
  const parts = Object.entries(cats).map(([c, a]) => [c, 100 * a.reduce((x, y) => x + y, 0) / a.length]);
  let sum = Math.round(clamp(100 * C.marks.reduce((a, m) => a + m[1], 0) / C.marks.length - 10 * C.peek, 0, 100)); if (C.short) sum = Math.min(sum, 59);
  let st = sum >= 88 ? 3 : sum >= 65 ? 2 : sum >= 40 ? 1 : 0; if (C.redo) st = Math.min(2, st);
  C.phase = 'done';
  if (exam) { const ok = sum >= 60; C.result = { sum, parts, short: C.short, miss: C.marks.map(m => m[2]).filter(Boolean), line: C.note ? `官方備註：${C.note}。` : ok ? '這道過關。' : '這道要再練。' }; B.log[B.qi] = { ok, sum, name: C.name || item(C.id).zh, miss: C.result.miss }; snd(ok ? 'gold' : 'bad'); B.say = [ok ? 'good' : 'bad', last || '']; rail(); stage(); return panel(); }
  const t = cur(), d = item(C.id), night = B.mode === 'shift', price = d.price || (d.lv === '乙' ? 260 : 90), rush = night ? t.pat / t.max : 0, pay = night && st ? Math.round(price * [0, .7, 1, 1.25][st] + (st > 1 ? 50 * rush : 0)) : 0, g = GUEST[t.who].job;
  C.result = { stars: st, sum, parts, pay, line: [`${g}抿了一口，默默推回來。`, `${g}：「可以喝，但我會記得。」`, `${g}：「不錯，再來一杯！」`, `${g}閉上眼睛，整間店安靜了三秒。`][st] };
  const rec = save.items[C.id] || {}; save.items[C.id] = { seen: 1, best: Math.max(rec.best || 0, st) }; keep();
  B.money += pay; B.log.push({ id: C.id, stars: st, pay, parts });
  if (night) { B.tables = B.tables.filter(x => x.uid !== t.uid); if (!st) B.hearts--; }
  snd('bell'); if (st === 3) setTimeout(() => snd('gold'), 350);
  B.say = [st > 1 ? 'good' : st ? '' : 'bad', d.tea && d.ask ? `這支是${d.zh}` : st === 3 ? '🎉 這杯可以上封面' : st === 2 ? '👍 穩穩的' : st ? '😅 下次會更好' : '😱 被退單了']; shift();
}
function leave(t) {
  B.tables = B.tables.filter(x => x !== t); B.hearts--; B.log.push({ id: t.id, lost: true }); snd('bad');
  if (B.cur === t.uid) { B.cur = null; B.C = null; sheet.hidden = true; }
  B.say = ['bad', `${GUEST[t.who].job}等不下去，走了 💔`];
  if (B.hearts <= 0) return finish(false); shift(); if (over()) finish(true);
}
const over = () => B.mode === 'shift' && !B.C && !B.tables.length && !B.pending.length;
function next() { B.C = null; B.cur = null; if (B.hearts <= 0) return finish(false); if (over()) return finish(true); if (!B.tables.length) seat(); B.say = ['', B.tables.length > 1 ? '好幾張單在等，看誰的臉最臭。' : '下一張單來了。']; shift(); }
function finish(ok) {
  view = 'end'; HUB.busy(false); sheet.hidden = true; const n = SHOP[B.shop].nights[B.n], done = B.log.filter(x => !x.lost), st = done.reduce((a, b) => a + b.stars, 0), max = n.orders * 3, i = B.n, sv = save[B.shop], b = sv.best[i];
  if (ok) { if (!b || st > b.stars || (st === b.stars && B.money > b.money)) sv.best[i] = { stars: st, money: B.money }; sv.open = Math.max(sv.open, Math.min(i + 1, 3)); keep(); }
  const cat = {}; done.forEach(x => x.parts.forEach(([c, v]) => (cat[c] ||= []).push(v))); const weak = Object.entries(cat).map(([c, a]) => [c, a.reduce((x, y) => x + y, 0) / a.length]).sort((a, c) => a[1] - c[1])[0], rate = st / max; B.C = null;
  app.innerHTML = `<div class="report"><div class="chef">${boss(ok ? 'happy' : 'shock')}</div><h2>${!ok ? '提早打烊' : rate > .9 ? '傳說誕生' : rate > .65 ? '生意興隆' : '平安收攤'}</h2><p style="font-size:19px;margin:8px 0 14px">${ok ? stars(rate > .85 ? 3 : rate > .55 ? 2 : 1) : '愛心掉光了，鐵門先拉下來。'}</p>
  <div class="bill"><ul>${B.log.map(x => `<li><span>${item(x.id).zh}</span><span>${x.lost ? '客人走了' : stars(x.stars)}</span><span>$${x.pay || 0}</span></li>`).join('')}<li class="sum"><span>這班收入</span><span>⭐ ${st}／${max}</span><span>$${B.money}</span></li></ul></div>
  ${weak ? `<p class="tip">${weak[1] > 93 ? '每一項都很穩 👏' : `最該練的是<b>${weak[0]}</b>，到牆面挑幾款慢慢做。`}</p>` : ''}
  <div class="row"><button class="big plain" data-a="home" id="b-home">回門口</button>${ok && i < 3 ? `<button class="big" data-n="${i + 1}" id="b-go">第 ${i + 2} 班，走！</button>` : `<button class="big" data-n="${i}" id="b-go">再開一次</button>`}</div></div>`; scrollTo(0, 0);
}
function pause() {
  if (B.mode === 'practice') return wall(); if (B.mode === 'shift') B.paused = true;
  sheet.innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-label="暫停"><h2>${B.mode === 'exam' ? '要離開考場嗎？' : '先喘口氣 🍺'}</h2><p>${B.mode === 'exam' ? '離開的話，這次作答不會留下來。' : '時間停住了，客人不會跑。'}</p><div class="act"><button class="big plain" data-a="${B.mode === 'exam' ? 'lobby' : 'home'}" id="b-quit">${B.mode === 'exam' ? '離開' : '不玩了'}</button><button class="big" data-a="resume" id="b-resume">繼續</button></div></div>`; sheet.hidden = false; $('#b-resume').focus();
}

/* ---- 證照考場 ---- */
function lobby() {
  own('bar'); view = 'lobby'; B = null; sheet.hidden = true; HUB.busy(false);
  const tagc = { 政府: 'gov', 國際: 'intl', 民間: 'priv' };
  app.innerHTML = `<div class="page"><div class="top"><button class="back" data-a="front" id="b-front">← 回門口</button><h2>證照考場</h2></div>
  <div class="papers">${PAPERS[tab].map((p, i) => { const r = save.exam[p.id]; return `<button data-paper="${i}" id="p-${i}"><i aria-hidden="true">${p.e}</i><b>${p.t}</b><small>${p.s}</small><em>${r ? `最佳 ${r.best}${r.of ? `／${r.of}` : ''}　考過 ${r.n} 次` : '還沒考過'}</em></button>`; }).join('')}</div>
  <h3 class="sect">🗺️ 證照地圖<small>${NAME[tab]}對得上哪幾張</small></h3><div class="map">${MAP[tab].map(m => `<div><h4>${m.n}<span class="tag ${tagc[m.tag] || 'none'}">${m.tag}</span></h4>${m.lv ? `<p class="lv">${m.lv}</p>` : ''}<p>${m.txt}</p>${m.url ? `<a href="${m.url}" target="_blank" rel="noopener">看出處：${host(m.url)}</a>` : ''}</div>`).join('')}</div>
  <p class="notice"><b>官方的部分：</b>題組、菜名、材料、刀工、烹調法、調製法、杯具、裝飾和份量。<b>遊戲簡化的部分：</b>計分方式、選項、60 分及格線和做法步驟的寫法。${tab === 'wok' ? '本店那 12 道熱炒是玩遊戲用的，不是考題；火候也不是官方資料。' : ''}資料查閱日 2026/12/25。</p></div>`; scrollTo(0, 0);
}
function openPaper(i) {
  const p = PAPERS[tab][i];
  if (p.type === 'quiz') return quiz(p, mix(QUIZ[p.bank]).slice(0, 10).map(q => ({ k: 'one', t: q.q, o: mix(q.o), a: q.o[q.a], why: q.why, url: q.url })));
  if (p.type === 'hyg') return quiz(p, mix(WOKX.hyg).slice(0, 10).map(q => ({ k: 'one', t: q.q, o: ['扣 15 分', '扣 20 分', '扣 30 分', '扣 41 分'], a: `扣 ${q.a} 分`, why: q.why })));
  if (p.type === 'iba') return quiz(p, mix(IBA).slice(0, 10).map(r => { const nums = r.need.filter(n => /^[\d.]+$/.test(n[1])), tk = { 直接注入: '直接注入', 攪拌: '攪拌', 搖盪: '搖盪', 電動攪拌: '電動攪拌', 壓搗: '壓搗' }; if (Math.random() < .55 && nums.length) { const [n, a] = pick(nums), v = +a, o = near(v); return { k: 'one', t: `IBA 的${r.zh} ${r.en}，${n}放多少？`, o: mix([v, ...o]).map(x => x + ' ml'), a: v + ' ml', why: r.need.map(([x, y]) => `${x} ${/^[\d.]+$/.test(y) ? y + ' ml' : y}`).join('、') + '。', url: r.url }; } return { k: 'one', t: `IBA 的${r.zh} ${r.en}，主要手法是？`, o: mix([r.tech, ...mix(Object.keys(tk).filter(x => x !== r.tech)).slice(0, 3)]), a: r.tech, why: r.need.map(x => x[0]).join('、') + '。', url: r.url }; }));
  if (p.type === 'wokb') { const [no, g] = pick(Object.entries(WOKX.b)), s = pick(Object.keys(g.sets)); return quiz({ ...p, t: `乙級 ${no}-${s}` }, g.main.map((m, j) => { const all = [...new Set(Object.values(g.sets).map(x => x[j]))], a = g.sets[s][j]; if (all.length < 3) return { k: 'one', t: `${no}-${s} 組，「${m}」要做哪一道？`, o: mix([a, '蜜汁腰果', '宮保腰果', '椒鹽腰果']), a, why: '五組都考這一道。' }; return { k: 'one', t: `${no}-${s} 組，「${m}」要做哪一道？`, o: mix([a, ...mix(all.filter(x => x !== a)).slice(0, 3)]), a, why: `${s} 組七道：${g.sets[s].join('、')}。` }; })); }
  /* 術科：選題組 */
  const wok = p.type === 'wokc', ks = wok ? [...new Set(WOKX.c.map(x => x.set))] : Object.keys(SETS[p.lv]), names = k => wok ? WOKX.c.filter(x => x.set === k).map(x => x.name) : SETS[p.lv][k].map(id => D[id].zh);
  view = 'sets'; own('bar');
  app.innerHTML = `<div class="page"><div class="top"><button class="back" data-a="lobby" id="b-lob">← 回考場</button><h2>${p.t}</h2></div><button class="big draw" data-set="${pick(ks)}" data-p="${i}" id="b-draw">🎲 抽題組，馬上考</button><div class="sets">${ks.map(k => { const r = save.exam[`${p.id}:${k}`]; return `<button data-set="${k}" data-p="${i}" id="s-${k}"><b>${k}</b><span>${names(k).join('、')}</span><em>${r ? `最佳 ${r.best}／${r.of}` : ''}</em></button>`; }).join('')}</div>
  <p class="notice">${wok ? '題組和材料組合出自技檢中心「中餐丙級（葷）第二階段測試過程烹調指引表」，109/1/1 起適用。官方規定材料種類不得短少，少一樣，那道菜就在 60 分以下。' : `出自${LV[p.lv]}。現行版（114/11/24）的內容還沒讀到，應考請用現行版核對。`}計分和及格線是遊戲簡化。</p></div>`; scrollTo(0, 0);
}
function quiz(p, qs) { B = { mode: 'exam', quiz: 1, shop: tab, title: p.t, pid: p.id, e: p.e, unit: '題', queue: qs, qi: 0, log: [], tables: [], say: ['', `${p.t}，開始。`] }; view = 'shift'; HUB.busy(true); load1(); }
function takeSet(i, k) {
  const p = PAPERS[tab][i], wok = p.type === 'wokc';
  const queue = wok ? WOKX.c.filter(x => x.set === k) : SETS[p.lv][k];
  B = { mode: 'exam', wok, shop: tab, title: `${wok ? '中餐丙級' : `飲調${p.lv}級`} ${k}`, pid: `${p.id}:${k}`, top: p.id, unit: wok ? '道' : '題', queue, qi: 0, log: [], tables: [], say: ['', wok ? '第一道，先把材料備齊。' : '第一題，看清楚題目。'], re: [i, k] }; view = 'shift'; HUB.busy(true); load1();
}
function load1() {
  const q = B.queue[B.qi];
  if (B.quiz) { B.C = { f: [q], at: 0, marks: [], miss: 0, phase: 'do' }; ready(); }
  else if (B.wok) {
    const all = [...new Set(WOKX.c.flatMap(x => x.need))], base = { 老薑: '薑', 薑: '老薑' }, dont = new Set([...q.need, ...q.need.map(n => base[n]), ...(q.name === '涼拌豆乾雞絲' ? ['薑'] : [])]);
    const ks = [...new Set(WOKX.c.map(x => x.knife))], hs = [...new Set(WOKX.c.map(x => x.how))], share = (a, b) => a.split('、').some(x => b.split('、').includes(x) || b.includes(x) || x.includes(b.split('、')[0]));
    const f = [{ k: 'pick', need: q.need, pool: mix(all.filter(n => !dont.has(n))) }, { k: 'one', t: '主要刀工是哪一種？', c: '刀工', o: mix([q.knife, ...mix(ks.filter(x => !share(x, q.knife))).slice(0, 3)]), a: q.knife, why: '' }, { k: 'one', t: '用哪一種烹調法？', c: '烹調法', o: mix([q.how, ...mix(hs.filter(x => !share(x, q.how))).slice(0, 3)]), a: q.how, why: '' }];
    if (q.steps.length > 1) f.push({ k: 'order', t: '照官方烹調規定排步驟', o: q.steps });
    B.C = { f, at: 0, marks: [], miss: 0, phase: 'do', name: q.name, note: q.note, peek: 0 }; ready();
  } else start(q);
  sheet.hidden = true; shift();
}
function qnext() { B.qi++; if (B.qi < B.queue.length) { B.say = ['', B.quiz ? '下一題。' : '下一道，手洗了嗎？ 🧼']; return load1(); } examEnd(); }
function examEnd() {
  view = 'end'; HUB.busy(false); const L = B.log, of = B.quiz ? L.length : 100 * L.length, got = B.quiz ? L.filter(x => x.ok).length : L.reduce((a, x) => a + x.sum, 0), pass = B.quiz ? got / of >= .6 : B.wok ? L.every(x => x.sum >= 60) : got >= of * .6;
  for (const id of [B.pid, B.top].filter(Boolean)) { const r = save.exam[id] || { best: 0, n: 0 }; save.exam[id] = { best: Math.max(r.best, got), of, n: r.n + 1 }; } keep();
  app.innerHTML = `<div class="report"><div class="chef">${boss(pass ? 'happy' : 'shock')}</div><h2>${pass ? '模擬過關' : '回去再練'}</h2><p class="total">${got}／${of}${B.quiz ? ' 題' : ' 分'}</p><p class="tip">${B.quiz ? '答對六成算過關（遊戲訂的）。' : B.wok ? '每道都要 60 分以上（遊戲訂的）。' : '六題合計六成算過關（遊戲訂的），參考官方總扣分 241 以上不及格。'}</p>
  <div class="bill"><ul>${L.map((x, i) => `<li class="ex"><span>${x.ok ? '⭕' : '❌'} ${B.quiz ? x.t : x.name}${!x.ok && B.quiz ? `<small>你選「${x.me}」，正解「${x.a}」</small>` : x.miss?.length ? `<small>${x.miss.join('<br>')}</small>` : ''}</span><span></span><span>${B.quiz ? '' : x.sum + ' 分'}</span></li>`).join('')}</ul></div>
  <div class="row"><button class="big plain" data-a="lobby" id="b-lob">回考場</button>${B.re ? `<button class="big" data-set="${B.re[1]}" data-p="${B.re[0]}" id="b-re">同一組再考</button>` : ''}</div></div>`; snd(pass ? 'gold' : 'bad'); scrollTo(0, 0);
}

/* ---- 時間 ---- */
let last = 0, held = false, paint = 0;
function tick(now) {
  requestAnimationFrame(tick);
  const dt = Math.min(.1, (now - last) / 1000 || 0); last = now;
  if (HUB.own !== 'bar' || view !== 'shift' || !B || B.paused || document.hidden || !sheet.hidden) return;
  const C = B.C, p = C?.phase === 'do' && !C.wait ? C.f[C.at] : null;
  if (p) {
    if (p.k === 'hold' && held && C.v < p.to) { C.v = Math.min(p.to, C.v + dt * p.goal / 1.9); live(p); if (C.v >= p.to) { held = false; judge(); } }
    if (p.k === 'watch') { C.rest += dt; if (C.rest > .5) { C.v = Math.min(p.to, C.v + dt * (p.to - p.from) / (p.sec * (calm ? 1.6 : 1))); live(p); if (C.v >= p.to) judge(); } }
    if (p.k === 'beat' && !calm) { C.t += dt * (p.fast ? 1.5 : p.slow ? .7 : 1.05) * (B.mode === 'practice' ? .85 : 1); const x = C.t % 2; C.x = x < 1 ? x : 2 - x; const u = $('#needle'); if (u) u.style.left = C.x * 100 + '%'; }
  }
  if (B.mode !== 'shift' || C?.phase === 'done' || C?.wait) return;
  for (const t of [...B.tables]) { t.pat -= dt * (t.uid === B.cur ? 1 : .5); if (t.pat <= 0) return leave(t); const bar = $(`#slip-${t.uid} em i`); if (bar) bar.style.width = 100 * t.pat / t.max + '%'; }
  tint();
  if (B.pending.length && B.tables.length < conf().tables && (B.gap -= dt) <= 0) { seat(); snd('tap'); rail(); if (!C) panel(); }
}
function live(p) { const C = B.C, f = $('#fill'), v = $('#val'); if (f) f.style.width = 100 * (C.v - (p.from || 0)) / (p.to - (p.from || 0)) + '%'; if (v) v.textContent = fmt(C.v, p.u); if (++paint % 4 === 0) { const k = $('#kit'); if (k) k.innerHTML = kit(); } }

/* ---- 操作 ---- */
nav.addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) { snd('tap'); go(b.dataset.tab); } });
const release = () => { held = false; $('#b-hold')?.classList.remove('press'); };
document.addEventListener('pointerdown', e => { const b = e.target.closest?.('#b-hold'); if (!b || HUB.own !== 'bar') return; e.preventDefault(); held = true; b.classList.add('press'); snd('tap'); });
for (const ev of ['pointerup', 'pointercancel', 'blur']) addEventListener(ev, release);
document.addEventListener('contextmenu', e => { if (e.target.closest?.('#b-hold')) e.preventDefault(); });
document.addEventListener('click', e => {
  if (HUB.own !== 'bar') return; const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset, C = B?.C, a = d.a;
  if (d.n) return snd('bell'), openShift(+d.n);
  if (d.item) return card(d.item, `<button class="big plain" data-a="close" id="b-close">關上</button><button class="big" data-try="${d.item}" id="b-try">${tab === 'tea' ? '🍵' : tab === 'bar' ? '🍸' : '☕'} 練這個</button>`);
  if (d.try) return practice(d.try);
  if (d.paper) return snd('tap'), openPaper(+d.paper);
  if (d.set) return snd('bell'), takeSet(+d.p, d.set);
  if (a === 'close') return sheet.hidden = true;
  if (a === 'home') return home(), scrollTo(0, 0);
  if (a === 'front') return go(tab);
  if (a === 'wall') return wall(), scrollTo(0, 0);
  if (a === 'lobby') return lobby();
  if (a === 'mute') { WOK.mute(); b.textContent = WOK.muted() ? '🔇' : '🔊'; return; }
  if (!B) return;
  if (a === 'pause') return pause();
  if (a === 'resume') { B.paused = false; sheet.hidden = true; if (C?.wait) card(C.id, '<button class="big" data-a="ready" id="b-ready">記住了，開始做</button>'); return; }
  if (d.slip) { if (!C) { snd('tap'); begin(+d.slip); } return; }
  if (!C) return;
  if (a === 'ready') { save.items[C.id] = { ...save.items[C.id], seen: 1 }; keep(); C.wait = 0; sheet.hidden = true; return panel(); }
  if (a === 'peek') { C.peek++; return card(C.id, '<button class="big" data-a="close" id="b-close">看好了，繼續</button>'); }
  if (C.phase === 'do') {
    const p = C.f[C.at];
    if (d.food && p.k === 'pick') { const n = d.food, i = C.sel.indexOf(n); if (i >= 0) C.sel.splice(i, 1); else if (B.mode === 'exam' || C.sel.length + C.lock.length < p.need.length) C.sel.push(n); else return tell('', '滿了，先拿掉一樣。'); snd('tap'); b.setAttribute('aria-pressed', i < 0); const q = $('#b-prep'), c = C.sel.length + C.lock.length; q.disabled = c < (B.mode === 'exam' ? 1 : p.need.length); q.textContent = B.mode === 'exam' ? `材料齊了，交出 ${c} 樣` : `材料齊了 ${c}／${p.need.length}`; return; }
    if (a === 'prep' && p.k === 'pick') return checkPick();
    if (d.opt && p.k === 'one') return choose(+d.opt);
    if (d.ord && p.k === 'order') return ord(+d.ord);
    if (a === 'done' && p.k === 'hold') { if (C.v <= 0) return tell('', '還沒倒呢，按住右邊的按鈕。'); return judge(); }
    if (a === 'stop' && p.k === 'watch') return judge();
    if (a === 'hit' && p.k === 'beat') return hit();
  }
  if (a === 'qnext') return qnext();
  if (a === 'serve') return serve();
  if (a === 'redo') { const o = { ...C }; start(C.id, o); B.say = ['', '杯子洗好了，再來！']; return shift(); }
  if (a === 'next') return next();
  if (a === 'again') return practice(C.id);
});
document.addEventListener('keydown', e => { const h = $('#b-hold'); if (h && document.activeElement === h && (e.key === ' ' || e.key === 'Enter') && HUB.own === 'bar') { e.preventDefault(); if (!e.repeat) { held = true; h.classList.add('press'); } } if (e.key === 'Escape' && !sheet.hidden && $('#b-close')) sheet.hidden = true; });
document.addEventListener('keyup', release);
document.addEventListener('visibilitychange', () => { release(); if (document.hidden && HUB.own === 'bar' && view === 'shift' && B?.mode === 'shift' && B.C?.phase !== 'done' && sheet.hidden) pause(); });

/* ---- 啟動 ---- */
const load = f => fetch(f).then(r => { if (!r.ok) throw new Error(f); return r.json(); });
function start0(old) {
  drawTabs(); requestAnimationFrame(tick);
  if (old?.own === 'bar' && old.B && old.view === 'shift') { tab = old.tab; B = old.B; view = 'shift'; drawTabs(); own('bar'); HUB.busy(true); shift(); if (B.C?.wait) card(B.C.id, '<button class="big" data-a="ready" id="b-ready">記住了，開始做</button>'); else if (B.mode === 'shift') pause(); return; }
  if (old?.wok?.view === 'shift') { tab = 'wok'; drawTabs(); own('wok'); return WOK.restore(old.wok); }
  go(old?.tab || (NAME[save.tab] ? save.tab : 'wok'));
}
Promise.all([WOK.ready, load('data/shops.json'), load('data/drinks.json'), load('data/wok-exam.json'), load('data/quiz.json')]).then(([, s, d, w, q]) => {
  ({ shops: SHOP, items: ITEM, teas: TEAS, map: MAP, papers: PAPERS } = s); D = d.drinks; SETS = d.sets; IBA = d.iba; WOKX = w; QUIZ = q;
  const hot = window.claude?.hot; hot?.snapshot?.(() => ({ own: HUB.own, tab, view, B, wok: WOK.snap() }));
  hot?.ready ? hot.ready(start0) : start0(hot?.data);
}).catch(e => { console.error(e); app.innerHTML = '<p class="boot">菜單沒載到 😵 請重新整理一次。</p>'; });
}
