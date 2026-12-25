/* 所有圖都是用程式畫的 SVG。食材大圖：icon(名稱)；鍋中小塊：pieces()；客人：guest()；主廚：chef() */
const INK = '#3b1d15';
const S = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
const s1 = `stroke="${INK}" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"`;
const NF = 'fill="none"';

const bottle = (liq, tag, ch, cap = '#d5281f', glass = '#fff') =>
  `<path d="M26 14h12v9c0 4 7 6 7 14v18c0 3-2 5-5 5H24c-3 0-5-2-5-5V37c0-8 7-10 7-14z" fill="${liq}" ${S}/>
   <path d="M24 38v15" stroke="${glass}" stroke-width="3" stroke-linecap="round" opacity=".45"/>
   <rect x="24.500" y="5" width="15" height="10" rx="2.500" fill="${cap}" ${S}/>
   <rect x="19" y="35" width="26" height="17" fill="${tag}" ${s1}/>
   <text x="32" y="48.500" text-anchor="middle" font-size="${ch.length > 1 ? 11.5 : 14}" font-weight="900" fill="${INK}">${ch}</text>`;
const jar = (liq, ch, lid) =>
  `<path d="M15 23h34c3 3 4 6 4 10v18c0 5-3 8-8 8H19c-5 0-8-3-8-8V33c0-4 1-7 4-10z" fill="${liq}" ${S}/>
   <rect x="14" y="11" width="36" height="12" rx="3" fill="${lid}" ${S}/><path d="M20 11v12M27 11v12M37 11v12M44 11v12" stroke="${INK}" stroke-width="1" opacity=".35"/>
   <rect x="17" y="32" width="30" height="17" rx="2" fill="#fff8e8" ${s1}/><text x="32" y="45" text-anchor="middle" font-size="12" font-weight="900" fill="${INK}">${ch}</text>`;
const sack = (c, ch, band, grit = '') =>
  `<path d="M14 24c-4 10-6 26 0 34 10 3 26 3 36 0 6-8 4-24 0-34z" fill="${c}" ${S}/>
   <path d="M12 24c2-7 6-9 9-9 7 3 15 3 22 0 3 0 7 2 9 9-12 5-28 5-40 0z" fill="#fff" ${S}/>${grit}
   <path d="M13 34c12 4 26 4 38 0l1.500 17c-13 4-28 4-41 0z" fill="${band}" ${s1}/>
   <text x="32" y="49" text-anchor="middle" font-size="${ch.length > 1 ? 12 : 15}" font-weight="900" fill="#fff">${ch}</text>`;
const beanDots = (pts, c, r = 5, line = '') => pts.map(([x, y, a = 0]) => `<g transform="translate(${x} ${y}) rotate(${a})"><ellipse rx="${r * 1.25}" ry="${r}" fill="${c}" ${s1}/>${line}</g>`).join('');
const heap = [[20, 46], [32, 48, 20], [44, 46], [26, 37, -20], [38, 37, 25], [32, 28, 10]];

const ICON = {
  水蓮: `<g ${NF} stroke="${INK}" stroke-width="7.500"><ellipse cx="32" cy="34" rx="22" ry="17"/><ellipse cx="33" cy="33" rx="13" ry="9"/></g><g ${NF} stroke="#6fbd45" stroke-width="4"><ellipse cx="32" cy="34" rx="22" ry="17"/><ellipse cx="33" cy="33" rx="13" ry="9"/></g><g ${NF} stroke="#b5e07f" stroke-width="1.500"><path d="M13 27c5-9 28-14 37-1M23 29c4-5 15-6 20-1"/></g><path d="M50 21c6-2 8-8 8-12" ${NF} stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M50 21c6-2 8-8 8-12" ${NF} stroke="#6fbd45" stroke-width="3" stroke-linecap="round"/>`,
  蒜頭: `<path d="M32 7c1 9 4 13 11 17 8 5 13 11 13 19 0 11-10 16-24 16S8 54 8 43c0-8 5-14 13-19 7-4 10-8 11-17z" fill="#fffaf0" ${S}/><path d="M32 17c-7 11-9 27-5 41M32 17c7 11 9 27 5 41" ${NF} stroke="#c9a9c0" stroke-width="2"/><path d="M14 40c1-5 3-8 7-11" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M25 59h14" ${S}/>`,
  蔥: `<path d="M17 58c2-16 8-30 10-51M30 58c0-16 2-34 8-52M42 58c-3-14 2-32 12-46" ${NF} stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M20 40c3-11 6-20 7-33M31 40c1-12 3-22 7-34M42 40c1-10 5-19 12-28" ${NF} stroke="#4fa83a" stroke-width="5.500" stroke-linecap="round"/><path d="M17 58c1-7 2-12 3-18M30 58c0-7 0-12 1-18M42 58c-1-7-1-12 0-18" ${NF} stroke="#f7fbe6" stroke-width="5.500" stroke-linecap="round"/><path d="M12 45c12 4 24 4 36 0" ${NF} stroke="#d5281f" stroke-width="4"/>`,
  辣椒: `<path d="M44 15c10 14 4 37-28 43-5 1-6-3-2-5 18-8 16-24 16-36z" fill="#e02a1f" ${S}/><path d="M42 22c3 9 0 18-6 24" stroke="#ff9b85" stroke-width="3" ${NF} stroke-linecap="round"/><path d="M28 18c4-5 13-6 17-3 0 5-3 6-8 6s-8 0-9-3z" fill="#4fa83a" ${S}/><path d="M37 13c0-4 2-6 5-8" ${NF} ${S}/>`,
  老薑: `<path d="M10 40c-4-8 4-15 11-12 0-8 6-13 12-10 1-8 12-9 13-1 1 5-2 8-4 10 8-2 15 4 12 11-2 5-8 6-12 4 1 9-6 14-13 10-3 5-12 5-14-2-2 0-4-4-5-10z" fill="#d9a955" ${S}/><path d="M17 34c3 2 3 6 1 9M30 24c4 1 6 4 5 8M43 31c-3 2-4 5-2 8M28 44c3 1 5 3 4 6" ${NF} stroke="#8d6428" stroke-width="2" stroke-linecap="round"/><circle cx="41" cy="16" r="3.500" fill="#f3d18a"/>`,
  嫩薑: `<path d="M8 46c0-8 8-11 14-8 0-7 7-9 11-6l8-20c2-3 6-2 6 2l-2 18 8-12c3-3 6 0 5 3l-7 18c4 10-5 16-13 13-4 5-12 4-14 0-8 3-16 0-16-8z" fill="#fff3cd" ${S}/><path d="M41 12c2-3 6-2 6 2l-1.500 10-7-2zM53 20c3-3 6 0 5 3l-3 8-6-4z" fill="#f59ab0" ${s1}/><path d="M17 45c4 0 7 2 8 5M33 40c4 1 6 4 6 8" ${NF} stroke="#d9b86a" stroke-width="2" stroke-linecap="round"/>`,
  九層塔: `<path d="M32 60C31 44 32 30 32 14" ${NF} stroke="#7b2f5e" stroke-width="4" stroke-linecap="round"/><g fill="#2f8a3a" ${S}><path d="M32 46C18 48 9 42 6 33c12-3 22 2 26 13z"/><path d="M32 46c14 2 23-4 26-13-12-3-22 2-26 13z"/><path d="M32 30c-10 0-17-6-18-14 10-1 17 4 18 14z"/><path d="M32 30c10 0 17-6 18-14-10-1-17 4-18 14z"/><path d="M32 16c-5-4-5-9 0-12 5 3 5 8 0 12z"/></g><path d="M11 35c8 1 14 5 19 10M53 35c-8 1-14 5-19 10M18 19c5 1 9 4 13 9M46 19c-5 1-9 4-13 9" ${NF} stroke="#8fd67e" stroke-width="1.500"/>`,
  乾辣椒: `<g fill="#9c1c16" ${S}><path d="M12 14c10 0 22 10 27 25-2 3-5 2-7 0C27 30 19 24 9 21c-2-3 0-6 3-7z"/><path d="M48 9c4 11 0 28-13 41-4 0-5-3-4-6 7-10 9-21 8-33 2-4 6-5 9-2z"/><path d="M57 34c-5 12-19 22-35 23-3-3-1-6 1-7 12-3 21-9 26-19 3-2 7-1 8 3z"/></g><path d="M18 19c7 3 12 8 16 14M43 15c1 10-2 19-7 27M52 37c-5 8-13 13-21 15" ${NF} stroke="#e4644f" stroke-width="2" stroke-linecap="round"/>`,
  蒜苗: `<path d="M14 57c10-8 18-20 24-36" ${NF} stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M34 28C36 16 32 9 24 5c-2 9 1 17 6 24zM37 24c5-9 13-14 22-14-1 9-9 16-20 19z" fill="#5fb04a" ${S}/><path d="M36 26c1-9 4-16 9-21 4 6 1 15-5 23z" fill="#86cf5c" ${S}/><path d="M23 48c6-7 11-16 15-26" ${NF} stroke="#a7da7c" stroke-width="9" stroke-linecap="round"/><path d="M14 57c4-3 7-6 10-10" ${NF} stroke="#fff" stroke-width="9" stroke-linecap="round"/>`,
  芹菜: `<path d="M22 60c0-15 0-23-4-33M32 60V24M42 60c0-15 0-23 4-33" ${NF} stroke="${INK}" stroke-width="10" stroke-linecap="butt"/><path d="M22 59c0-15 0-22-4-32M32 59V24M42 59c0-15 0-22 4-32" ${NF} stroke="#a5dc6b" stroke-width="6"/><g fill="#3f9a3c" ${S}><path d="M8 25c-3-6 2-11 7-9 1-6 9-7 11-1 5 2 5 9 0 12-6 3-14 3-18-2z"/><path d="M56 25c3-6-2-11-7-9-1-6-9-7-11-1-5 2-5 9 0 12 6 3 14 3 18-2z"/><path d="M23 19c-3-6 1-10 5-9 1-6 8-6 9 0 5-1 8 4 4 9-5 5-14 5-18 0z"/></g>`,
  韭菜花: `<path d="M16 60c2-16 4-28 6-42M28 60c0-16 2-30 3-46M39 60c0-16 2-28 5-42M49 60c-1-12 1-22 5-32" ${NF} stroke="${INK}" stroke-width="6"/><path d="M16 60c2-16 4-28 6-42M28 60c0-16 2-30 3-46M39 60c0-16 2-28 5-42M49 60c-1-12 1-22 5-32" ${NF} stroke="#4aa83c" stroke-width="3.500"/><g fill="#d7ef9a" ${s1}><path d="M22 20c-5-4-4-10 1-14 4 5 4 10-1 14zM31 16c-5-4-4-9 1-13 4 5 4 9-1 13zM44 20c-5-4-4-10 1-14 4 5 4 10-1 14zM54 30c-5-4-4-9 1-13 4 5 4 9-1 13z"/></g><path d="M11 47c14 4 28 4 42 0" ${NF} stroke="#d5281f" stroke-width="4"/>`,
  苦瓜: `<path d="M10 50C4 40 14 18 34 10c12-5 22 0 21 8-2 18-22 36-36 37-4 0-7-2-9-5z" fill="#c9e88a" ${S}/><g fill="#eef9c9" stroke="#86b84e" stroke-width="1.300"><circle cx="19" cy="43" r="4"/><circle cx="28" cy="34" r="4.500"/><circle cx="38" cy="25" r="4.500"/><circle cx="47" cy="17" r="3.500"/><circle cx="29" cy="46" r="3.500"/><circle cx="39" cy="37" r="3.500"/><circle cx="47" cy="28" r="3"/><circle cx="19" cy="32" r="3"/><circle cx="29" cy="22" r="3"/></g><path d="M53 13c3-1 5-4 5-8" ${NF} stroke="#4fa83a" stroke-width="4" stroke-linecap="round"/>`,
  酸菜: `<path d="M8 48c-2-10 4-16 10-18-1-9 7-15 14-12 6-7 17-3 17 6 8 2 11 14 6 24-9 9-37 10-47 0z" fill="#b5aa3f" ${S}/><path d="M16 48c1-9 5-15 13-19M30 53c-2-12 1-22 8-30M43 50c1-9 2-15 5-20" ${NF} stroke="#efe9a4" stroke-width="3" stroke-linecap="round"/><path d="M22 49c0-6 3-11 7-14M37 51c0-6 1-11 4-16" ${NF} stroke="#7a7120" stroke-width="1.500"/>`,
  鳳梨: `<path d="M32 60c-12 0-17-8-17-18s6-18 17-18 17 8 17 18-5 18-17 18z" fill="#ffc832" ${S}/><path d="M18 34l25 23M16 45l14 14M26 26l22 21M46 34L21 57M48 45L34 59M38 26L16 47" stroke="#c9831d" stroke-width="1.600"/><g fill="#4fa83a" ${S}><path d="M32 27c-9-2-14-8-16-16 7 0 12 4 14 8 0-7 0-12 2-16 2 4 2 9 2 16 2-4 7-8 14-8-2 8-7 14-16 16z"/></g>`,
  菜脯: `<path d="M9 30c10-8 36-8 46 0-2 16-8 26-23 26S11 46 9 30z" fill="#4aa3b8" ${S}/><path d="M9 30c10 7 36 7 46 0-8-8-38-8-46 0z" fill="#b57b2d" ${S}/>${[[18, 27], [26, 30], [35, 28], [44, 29], [22, 22], [31, 21], [40, 22], [30, 15]].map(([x, y], i) => `<rect x="${x - 4}" y="${y - 4}" width="8" height="7" rx="1.500" transform="rotate(${i * 37} ${x} ${y})" fill="${i % 2 ? '#d9a04d' : '#c08a3a'}" ${s1}/>`).join('')}`,
  豆豉: `<path d="M8 34c10-6 38-6 48 0-3 15-10 23-24 23S11 49 8 34z" fill="#fff" ${S}/><path d="M12 43c12 5 28 5 40 0" stroke="#2f6fb5" stroke-width="3" ${NF}/>${beanDots([[18, 32], [28, 34, 20], [38, 33, -15], [47, 32], [23, 25, -20], [33, 25, 10], [42, 25, 25], [32, 17]], '#2b1813', 4.6)}`,
  花生: `<g fill="#e3b26a" ${S}><path d="M12 16c7-7 16-2 18 5 1 4 6 5 9 9 5 7 0 17-9 16-7-1-8-8-11-12-5-4-12-12-7-18z"/><path d="M38 34c5-3 7-7 11-8 8-1 12 8 7 14-4 4-5 9-8 13-5 7-16 5-17-3-1-7 3-13 7-16z"/></g><path d="M16 21c4 0 7 2 9 6M27 34c3 0 6 2 7 5M49 32c-4 2-6 5-7 9M37 46c1 3 3 4 6 4" ${NF} stroke="#a8722d" stroke-width="2" stroke-linecap="round"/>`,
  雞蛋: `<path d="M23 20c9 0 15 12 15 21 0 9-6 15-15 15S8 50 8 41c0-9 6-21 15-21z" fill="#f2c39b" ${S}/><path d="M42 12c9 0 15 13 15 22s-6 15-15 15-14-6-14-15 5-22 14-22z" fill="#ffe3c9" ${S}/><path d="M34 32c0-6 2-10 5-13" ${NF} stroke="#fff" stroke-width="3.500" stroke-linecap="round"/>`,
  鹹蛋: `<path d="M32 8c13 0 21 16 21 28S44 58 32 58 11 48 11 36 19 8 32 8z" fill="#e8f3f3" ${S}/><path d="M12 39l7-6 6 6 7-7 7 7 6-6 7 6c-2 12-10 19-20 19s-18-7-20-19z" fill="#fff" ${s1}/><circle cx="32" cy="46" r="9" fill="#ff8f1f" ${s1}/><path d="M27 43c1-2 3-3 5-3" ${NF} stroke="#ffd08a" stroke-width="2.500" stroke-linecap="round"/>`,
  豆干: `<g ${S}><path d="M8 42l22-9 24 9-22 10z" fill="#d18b45"/><path d="M8 42v8l24 10v-8zM54 42v8L32 60v-8z" fill="#b06b2c"/><path d="M12 24l20-9 22 9-20 9z" fill="#dc9a55"/><path d="M12 24v9l22 9v-9zM54 24v9l-20 9v-9z" fill="#b06b2c"/></g><path d="M24 24l10-4M30 27l10-4" stroke="#8f4f1c" stroke-width="2"/>`,
  雞腿肉: `<path d="M8 26C10 12 30 8 41 17c9 7 9 18 3 25l7 8c4-1 7 2 6 5 1 3-3 6-6 4-1 3-6 3-7-1 0-2 1-3 1-4l-8-7C24 53 6 43 8 26z" fill="#f2b98c" ${S}/><path d="M44 42l7 8c4-1 7 2 6 5 1 3-3 6-6 4-1 3-6 3-7-1 0-2 1-3 1-4l-8-7z" fill="#fff6e6" ${S}/><path d="M15 28c1-7 8-11 15-10" ${NF} stroke="#ffe2c6" stroke-width="4" stroke-linecap="round"/><path d="M22 37c3 2 6 2 9 1M30 28c3 1 5 1 7 0" ${NF} stroke="#c97f4f" stroke-width="2" stroke-linecap="round"/>`,
  牛肉: `<path d="M9 30c0-13 14-20 27-17 14 3 22 12 19 23-3 12-13 13-20 17-9 5-26-6-26-23z" fill="#fff1e2" ${S}/><path d="M15 31c0-9 11-14 21-12 10 2 16 9 14 17-2 7-10 9-16 12-7 3-19-5-19-17z" fill="#c43a35"/><path d="M22 28c5-3 10 2 15-1M25 37c6-4 11 3 18-2M32 22c2 3 5 2 8 4M21 34l4 6" ${NF} stroke="#ffd9d2" stroke-width="2.500" stroke-linecap="round"/>`,
  五花肉: `<g ${S}><path d="M9 20h46v30c-15 5-31 5-46 0z" fill="#e9806f"/><path d="M9 20c0-6 46-6 46 0z" fill="#e2a878"/></g><path d="M10 27c15 4 29-3 44 1M10 38c15 4 29-3 44 1" ${NF} stroke="#fff3ea" stroke-width="5"/><path d="M9 20h46v30c-15 5-31 5-46 0z" ${NF} ${S}/>`,
  豬絞肉: `<path d="M8 44c0-6 4-9 8-10-1-7 5-12 11-10 3-7 13-7 15 0 6 0 9 5 8 10 6 2 8 6 6 11-8 8-40 8-48-1z" fill="#ef9a8d" ${S}/><path d="M17 42c3-4 8-3 9 1M28 34c3-4 8-3 9 1M36 45c3-4 8-3 9 1M30 25c2-2 5-2 7 0M43 36c2-2 4-1 5 1" ${NF} stroke="#c95d55" stroke-width="3" stroke-linecap="round"/><path d="M4 50h56" stroke="#7b8c92" stroke-width="4" stroke-linecap="round"/>`,
  大腸: `<path d="M12 48c-7-9 2-17 9-12 7 5 12-2 6-8-8-8 5-19 14-12 6 5 1 12 6 15 8 3 12 12 5 18" ${NF} stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M12 48c-7-9 2-17 9-12 7 5 12-2 6-8-8-8 5-19 14-12 6 5 1 12 6 15 8 3 12 12 5 18" ${NF} stroke="#edb799" stroke-width="11" stroke-linecap="round"/><path d="M11 45c-3-5 1-10 7-7M28 23c0-6 6-8 10-5M50 36c4 3 5 6 3 10" ${NF} stroke="#ffe2d2" stroke-width="3" stroke-linecap="round"/><circle cx="52" cy="50" r="3" fill="#b06a55"/><circle cx="13" cy="49" r="3" fill="#b06a55"/>`,
  海瓜子: `<g ${S}><path d="M6 34c2-12 14-18 26-10 4 4 4 12-1 16-9 5-22 4-25-6z" fill="#e6cda6"/><path d="M27 46c3-13 17-18 28-8 4 5 3 13-3 16-10 4-23 2-25-8z" fill="#d8b487"/><path d="M34 22c1-9 11-15 20-9 4 3 4 9 0 12-7 4-18 4-20-3z" fill="#f0dcbc"/></g><path d="M11 33c4-6 11-9 18-5M14 37c5-5 10-6 15-4M32 46c5-7 12-9 20-5M36 50c5-5 10-6 16-4M39 20c4-4 8-6 13-3" ${NF} stroke="#9a6b3d" stroke-width="1.600"/>`,
  鮮蚵: `<path d="M7 36C8 20 24 10 40 13c13 3 20 14 15 26-4 11-18 17-31 15C13 52 6 46 7 36z" fill="#8f9488" ${S}/><path d="M13 36c1-11 13-18 25-16 9 2 14 9 11 17-3 8-14 12-23 11-8-1-13-5-13-12z" fill="#eef0e6" ${s1}/><path d="M20 36c3-7 12-9 19-6M24 43c6 1 12-1 17-5" ${NF} stroke="#5d6259" stroke-width="3" stroke-linecap="round"/><circle cx="31" cy="34" r="4" fill="#fff"/>`,
  蝦仁: `<path d="M50 20C42 8 20 9 12 24c-7 14 2 30 18 31 8 0 12-4 12-8-12 2-18-5-16-13 2-7 13-9 18-3z" fill="#ff9a5c" ${S}/><path d="M16 23l9 6M11 35l13 1M17 48l9-7M31 54l1-10M28 13l3 10M41 13l-3 11" stroke="#c9552a" stroke-width="2" stroke-linecap="round"/><path d="M42 47c4 1 9 6 9 11-5 0-10-2-12-6z" fill="#e0602f" ${S}/><path d="M41 53c0 4-3 7-7 8-1-4 0-7 3-9z" fill="#ff7c45" ${S}/>`,
  乾魷魚: `<path d="M32 5l19 16-9 2v19H22V23l-9-2z" fill="#d18b68" ${S}/><path d="M24 42c-2 6-6 8-8 15M29 42c-1 7-3 10-3 18M35 42c1 7 3 10 3 18M40 42c2 6 6 8 8 15" ${NF} stroke="${INK}" stroke-width="5.500" stroke-linecap="round"/><path d="M24 42c-2 6-6 8-8 15M29 42c-1 7-3 10-3 18M35 42c1 7 3 10 3 18M40 42c2 6 6 8 8 15" ${NF} stroke="#c47a55" stroke-width="3" stroke-linecap="round"/><path d="M32 13v22M27 25v8M37 25v8" stroke="#8f4d31" stroke-width="2" stroke-linecap="round"/>`,
  粉圓: `<path d="M16 16h32l-5 40c-1 3-3 4-5 4H26c-2 0-4-1-5-4z" fill="#dba676" ${S}/><path d="M12 10h40v7H12z" fill="#fff" ${S}/><path d="M38 10l5-9" stroke="#d5281f" stroke-width="5" stroke-linecap="round"/>${beanDots([[26, 53], [34, 54], [40, 50], [24, 45], [32, 46], [40, 42]], '#2a1712', 3.6)}`,
  香蕉: `<path d="M10 14c6 0 7 4 8 9 5 15 17 22 34 20 5 0 6 5 2 8C38 61 15 50 11 28c-1-5-3-8-3-11z" fill="#ffd23f" ${S}/><path d="M20 27c6 13 16 19 30 19" ${NF} stroke="#fff0a0" stroke-width="3" stroke-linecap="round"/><path d="M50 43c4 1 6 4 4 8l-4 2z" fill="#6b4a1c"/>`,
  咖啡豆: `<g fill="#6b3e26" ${S}><ellipse cx="24" cy="26" rx="13" ry="17" transform="rotate(-25 24 26)"/><ellipse cx="42" cy="42" rx="13" ry="17" transform="rotate(35 42 42)"/></g><path d="M18 14c7 7 3 16 12 25M52 31c-9 5-7 14-19 23" ${NF} stroke="#e0b48c" stroke-width="2.500" stroke-linecap="round"/>`,
  米酒: bottle('#eef4e4', '#e8433a', '米酒', '#d5281f').replace(`fill="${INK}">米酒`, 'fill="#fff">米酒'),
  醬油: bottle('#4a2012', '#ffd23f', '醬油', '#d5281f'),
  醬油膏: jar('#3a180e', '油膏', '#d5281f'),
  麻油: bottle('#b8691b', '#fff3d0', '麻油', '#2f8a3a'),
  白醋: bottle('#fbf6d8', '#cfe6ff', '白醋', '#2f6fb5'),
  黃豆醬: jar('#c08a35', '豆醬', '#ffc83d'),
  美乃滋: `<path d="M27 16h10l3 8c8 4 9 12 9 22 0 9-3 14-8 14H23c-5 0-8-5-8-14 0-10 1-18 9-22z" fill="#fff6d0" ${S}/><path d="M28 16l2-10h4l2 10z" fill="#d5281f" ${S}/><rect x="15.500" y="33" width="33" height="16" fill="#d5281f" ${s1}/><text x="32" y="45.500" text-anchor="middle" font-size="11" font-weight="900" fill="#fff">美乃滋</text>`,
  鹽: sack('#f3f7f8', '鹽', '#2f6fb5'),
  糖: sack('#fdf3f3', '糖', '#d8457a'),
  太白粉: sack('#ffffff', '太白', '#6d8a2e'),
  地瓜粉: sack('#fdf0dd', '地瓜', '#b0561f', '<g fill="#d9b98a"><circle cx="24" cy="21" r="1.600"/><circle cx="31" cy="23" r="1.600"/><circle cx="38" cy="20" r="1.600"/><circle cx="43" cy="23" r="1.600"/></g>'),
};
const icon = n => `<svg viewBox="0 0 64 64" aria-hidden="true">${ICON[n] || ''}</svg>`;

/* ---- 鍋裡、盤裡的小塊 ---- */
const t1 = `stroke="${INK}" stroke-width="1" stroke-linejoin="round"`;
const PIECE = {
  strip: p => `<path d="M-13 2C-7-8-2 7 4-1S11-5 14 2" ${NF} stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M-13 2C-7-8-2 7 4-1S11-5 14 2" ${NF} stroke="${p.c}" stroke-width="3" stroke-linecap="round"/>`,
  stick: p => `<path d="M-8 0h16" stroke="${INK}" stroke-width="4.800" stroke-linecap="round"/><path d="M-8 0h16" stroke="${p.c}" stroke-width="3" stroke-linecap="round"/>`,
  slice: p => `<ellipse rx="8" ry="5.500" fill="${p.c}" ${t1}/><ellipse rx="5" ry="3" ${NF} stroke="${p.c2}" stroke-width="1.200"/>`,
  ring: p => `<rect x="-6" y="-4" width="12" height="8" rx="3" fill="${p.c}" ${t1}/><ellipse cx="5" rx="2.600" ry="4" fill="${p.c2}" ${t1}/>`,
  leaf: p => `<path d="M-10 0C-5-8 5-8 10 0 5 7-5 7-10 0z" fill="${p.c}" ${t1}/><path d="M-8 0H8" stroke="#9ade88" stroke-width="1"/>`,
  dotg: p => `<rect x="-4" y="-2.500" width="8" height="5" rx="2" fill="${p.c}" ${t1}/><circle cx="3" r="1.200" fill="#cdf09a"/>`,
  dot: p => `<ellipse rx="5" ry="4" fill="${p.c}" ${t1}/><ellipse cx="-1.500" cy="-1.500" rx="1.500" ry="1" fill="#fff" opacity=".45"/>`,
  cube: p => `<path d="M-7-3L0-7l8 3v7L1 7l-8-3z" fill="${p.c}" ${t1}/><path d="M-7-3L0-7l8 3-7 3z" fill="${p.c2}"/>`,
  meat: p => `<path d="M-11 1c1-7 9-8 14-5 6 0 9 4 7 8-6 5-20 6-21-3z" fill="${p.c}" ${t1}/><path d="M-6 0c4-3 8 1 12-1" ${NF} stroke="${p.c2}" stroke-width="2" stroke-linecap="round"/>`,
  bacon: p => `<path d="M-12-4h24v9c-8 2-16 2-24 0z" fill="${p.c}" ${t1}/><path d="M-12-1c8 2 16-1 24 0M-12 3c8 2 16-1 24 0" ${NF} stroke="${p.c2}" stroke-width="2"/>`,
  blob: p => `<path d="M-8 1c0-6 6-7 10-5 5 0 7 5 4 8-4 4-14 4-14-3z" fill="${p.c}" ${t1}/><path d="M-4-1c1-2 4-2 5-1" ${NF} stroke="${p.c2}" stroke-width="2" stroke-linecap="round"/>`,
  tube: p => `<path d="M-9-5C-3-8 4-8 9-5v10C4 8-3 8-9 5z" fill="${p.c}" ${t1}/><ellipse cx="9" rx="3" ry="5" fill="${p.c2}" ${t1}/><ellipse cx="9" rx="1.300" ry="2.500" fill="#a5654c"/>`,
  shell: p => `<path d="M-11 2C-10-8 8-10 11 1 8 7-8 8-11 2z" fill="${p.c}" ${t1}/><path d="M-8 1C-5-5 5-6 8 0M-5 3c3-4 7-4 10-1" ${NF} stroke="${p.c2}" stroke-width="1"/>`,
  oyster: p => `<path d="M-10 1c0-7 9-9 15-6 6 2 6 9 0 11-7 2-15 2-15-5z" fill="${p.c2}" ${t1}/><path d="M-7 1c0-5 7-6 11-4 4 2 3 6-1 7-5 1-10 1-10-3z" fill="${p.c}"/>`,
  curl: p => `<path d="M8-5C2-11-10-7-9 1c1 8 12 9 14 3-5 1-8-2-6-5s6-3 9-4z" fill="${p.c}" ${t1}/><path d="M-6-3l4 2M-7 3l4-1M0-8l1 3" stroke="${p.c2}" stroke-width="1.600"/>`,
  cres: p => `<path d="M-10 4C-9-9 9-9 10 4 6-1-6-1-10 4z" fill="${p.c}" ${t1}/><path d="M-9 1C-6-8 6-8 9 1" ${NF} stroke="${p.c2}" stroke-width="2" stroke-dasharray="2 2"/>`,
};
const seeded = n => () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646;
function pieces(names, ing, { cx, cy, rx, ry, scale = 1, seed = 7, max = 99 }) {
  const out = [], r = seeded(seed * 97 + 13);
  for (const n of names) {
    const p = ing[n]?.p; if (!p) continue;
    for (let i = 0; i < Math.min(p.n, max); i++) {
      const a = r() * 6.283, d = Math.sqrt(r());
      const y = cy + Math.sin(a) * d * ry;
      out.push([y + r() * 8, `<g transform="translate(${(cx + Math.cos(a) * d * rx).toFixed(1)} ${y.toFixed(1)}) rotate(${(r() * 70 - 35 + (r() > .5 ? 180 : 0)).toFixed(0)}) scale(${(p.s * scale * (.88 + r() * .24)).toFixed(2)})">${PIECE[p.k](p)}</g>`]);
    }
  }
  return out.sort((a, b) => a[0] - b[0]).map(x => x[1]).join('');
}
/* 成品照 */
function plate(dish, ing, seed = 5) {
  const clay = dish.vessel === 'clay', c = { cx: 100, cy: clay ? 58 : 60, rx: clay ? 52 : 62, ry: clay ? 17 : 21, scale: 1.12, seed };
  const solids = dish.need.filter(n => ing[n].p && !dish.hide?.includes(n));
  let food = `<ellipse cx="100" cy="${c.cy + 4}" rx="${c.rx + 9}" ry="${c.ry + 6}" fill="${dish.sauce}"/>`;
  if (dish.look === 'omelet') {
    const r = seeded(11); let spots = '';
    for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = Math.sqrt(r()); spots += `<g transform="translate(${100 + Math.cos(a) * d * 56} ${50 + Math.sin(a) * d * 16}) rotate(${r() * 180}) scale(.5)">${i % 2 ? PIECE.cube(ing.菜脯.p) : PIECE.ring(ing.蔥.p)}</g>`; }
    food = `<path d="M34 53c0-14 28-24 66-24s66 10 66 24v8c0 13-28 22-66 22s-66-9-66-22z" fill="#d98a1f" ${S}/><ellipse cx="100" cy="51" rx="66" ry="23" fill="#ffcf45" ${S}/><path d="M52 47c12-10 40-13 62-10" ${NF} stroke="#fff0a8" stroke-width="5" stroke-linecap="round"/><path d="M70 60c18 5 44 5 62-2" ${NF} stroke="#d98a1f" stroke-width="4" stroke-linecap="round" opacity=".6"/>${spots}`;
  } else {
    food += pieces(solids, ing, c) + pieces(solids, ing, { ...c, cy: c.cy - 12, rx: c.rx * .62, ry: c.ry * .6, seed: seed + 9, max: 5 });
    if (dish.look === 'mayo') food += `<path d="M52 50c10-12 16 8 28-4s16 10 28-3 18 9 34-3" ${NF} stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M52 50c10-12 16 8 28-4s16 10 28-3 18 9 34-3" ${NF} stroke="#fffbe6" stroke-width="5" stroke-linecap="round"/>`;
  }
  const vessel = clay
    ? `<path d="M30 58c-1 32 20 48 70 48s71-16 70-48z" fill="#7a4a2f" ${S}/><path d="M24 60c-12-2-12 14 5 14M176 60c12-2 12 14-5 14" ${NF} stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M42 84c8 10 24 15 46 16" ${NF} stroke="#a8704c" stroke-width="5" stroke-linecap="round"/><ellipse cx="100" cy="58" rx="70" ry="26" fill="#94603f" ${S}/>`
    : `<ellipse cx="100" cy="76" rx="96" ry="32" fill="#2b120c" opacity=".18"/><path d="M8 62c4 26 40 40 92 40s88-14 92-40z" fill="#e9eef0" ${S}/><ellipse cx="100" cy="62" rx="92" ry="34" fill="#fff" ${S}/><ellipse cx="100" cy="62" rx="84" ry="29" ${NF} stroke="#2f6fb5" stroke-width="3"/>`;
  return `<svg viewBox="0 0 200 112" aria-hidden="true">${vessel}${food}</svg>`;
}

/* ---- 客人：台灣山海鄰居 ---- */
const eyes = (x, y, m, c = INK, r = 3.6) => [40 - x, 40 + x].map((cx, i) => m === 0
  ? `<path d="M${cx - 4.5} ${y + 1}q4.500-6 9 0" ${NF} stroke="${c}" stroke-width="2.800" stroke-linecap="round"/>`
  : `<circle cx="${cx}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${cx + 1.2}" cy="${y - 1.2}" r="1.200" fill="#fff"/>${m === 2 ? `<path d="M${cx - 5} ${y - (i ? 4 : 8)}l10 ${i ? -4 : 4}" stroke="${c}" stroke-width="3" stroke-linecap="round"/>` : ''}`).join('');
const mouth = (y, m, c = INK) => m === 0 ? `<path d="M33 ${y}q7 9 14 0z" fill="#d5281f" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>` : m === 1 ? `<path d="M36 ${y + 2}h8" stroke="${c}" stroke-width="2.500" stroke-linecap="round"/>` : `<path d="M34 ${y + 5}q6-7 12 0" ${NF} stroke="${c}" stroke-width="2.500" stroke-linecap="round"/>`;
const GUEST = {
  石虎: { job: '夜班工程師', say: '會議開到現在，我需要能下飯的。', art: m => `<path d="M12 80c2-14 12-20 28-20s26 6 28 20z" fill="#3b6ea5" ${S}/><path d="M16 26L14 8l16 9zM64 26l2-18-16 9z" fill="#c9995c" ${S}/><path d="M40 13c18 0 29 11 28 27-1 15-12 25-28 25S13 55 12 40c-1-16 10-27 28-27z" fill="#dcae6c" ${S}/><path d="M34 14l-2 18M46 14l2 18" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M40 14v14" stroke="#7a4d24" stroke-width="4" stroke-linecap="round"/><path d="M16 36l7 2M16 46l8-1M64 36l-7 2M64 46l-8-1" stroke="#7a4d24" stroke-width="3.500" stroke-linecap="round"/><path d="M28 50c0-6 24-6 24 0s-4 12-12 12-12-6-12-12z" fill="#fff3e0"/><path d="M36 46h8l-4 5z" fill="#e0796b" ${s1}/>${eyes(12, 39, m)}${mouth(53, m)}` },
  黑熊: { job: '搬家師傅', say: '剛扛完三樓鋼琴，碗公先來。', art: m => `<path d="M10 80c2-14 13-20 30-20s28 6 30 20z" fill="#2b2523" ${S}/><path d="M27 65l13 11 13-11" ${NF} stroke="#fff4cf" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="17" cy="19" r="9" fill="#2b2523" ${S}/><circle cx="63" cy="19" r="9" fill="#2b2523" ${S}/><path d="M40 11c18 0 29 11 28 27-1 16-12 26-28 26S13 54 12 38c-1-16 10-27 28-27z" fill="#3a3230" ${S}/><path d="M26 49c0-8 28-8 28 0s-5 14-14 14-14-6-14-14z" fill="#d9ab7c"/><ellipse cx="40" cy="46" rx="5" ry="3.500" fill="${INK}"/>${eyes(12, 35, m, '#fff')}${mouth(52, m)}<path d="M12 27c18-9 38-9 56 0" ${NF} stroke="#ffc83d" stroke-width="6"/>` },
  藍鵲: { job: '美食網紅', say: '先別動筷，讓我拍三十張。', art: m => `<path d="M12 80c2-14 12-20 28-20s26 6 28 20z" fill="#2f6fd0" ${S}/><path d="M40 10c17 0 27 11 27 27S57 65 40 65 13 53 13 37s10-27 27-27z" fill="#26324f" ${S}/><path d="M25 14c-3-6-1-9 3-11 1 4 5 5 9 7" fill="#26324f" ${S}/><circle cx="27" cy="35" r="7.500" fill="#ffd23f"/><circle cx="53" cy="35" r="7.500" fill="#ffd23f"/>${eyes(13, 35, m)}<path d="M29 45c4-5 18-5 22 0-2 8-7 13-11 16-4-3-9-8-11-16z" fill="#e8392c" ${S}/><path d="M31 48c6 ${m === 0 ? 5 : m === 2 ? -3 : 1} 12 ${m === 0 ? 5 : m === 2 ? -3 : 1} 18 0" ${NF} stroke="${INK}" stroke-width="2"/>` },
  穿山甲: { job: '會計師', say: '可以打統編嗎？肉要分開列。', art: m => `<path d="M12 80c2-14 12-20 28-20s26 6 28 20z" fill="#5c6f4a" ${S}/><path d="M40 8c18 0 28 13 27 29-1 14-11 28-27 28S14 51 13 37C12 21 22 8 40 8z" fill="#a8764a" ${S}/><g fill="#8a5a33" ${s1}><path d="M32 9q8 10 16 0M20 17q8 10 16 0M44 17q8 10 16 0M32 21q8 10 16 0M14 28q6 8 12 1M54 29q6 7 12-1"/></g><path d="M22 41c0-9 36-9 36 0 0 13-8 23-18 23s-18-10-18-23z" fill="#f0d2ab" ${s1}/><ellipse cx="40" cy="49" rx="4" ry="3" fill="${INK}"/>${eyes(11, 41, m)}<g ${NF} stroke="${INK}" stroke-width="2"><circle cx="29" cy="41" r="7"/><circle cx="51" cy="41" r="7"/><path d="M36 41h8"/></g>${mouth(54, m)}` },
  水鹿: { job: '登山嚮導', say: '剛從三千公尺下來，餓到想啃樹。', art: m => `<path d="M12 80c2-14 12-20 28-20s26 6 28 20z" fill="#d5281f" ${S}/><path d="M29 17C24 12 22 7 23 1M25 9l-9-4M51 17c5-5 7-10 6-16M55 9l9-4" ${NF} stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M29 17C24 12 22 7 23 1M25 9l-9-4M51 17c5-5 7-10 6-16M55 9l9-4" ${NF} stroke="#c9a36b" stroke-width="3.500" stroke-linecap="round"/><path d="M20 30C12 32 5 28 3 21c8-3 15 0 19 5zM60 30c8 2 15-2 17-9-8-3-15 0-19 5z" fill="#9a6640" ${S}/><path d="M40 14c14 0 22 9 21 22 0 6-4 10-6 15-2 8-7 14-15 14s-13-6-15-14c-2-5-6-9-6-15-1-13 7-22 21-22z" fill="#9a6640" ${S}/><path d="M28 52c0-6 24-6 24 0 0 7-5 12-12 12s-12-5-12-12z" fill="#e0bb93"/><ellipse cx="40" cy="49" rx="6" ry="4" fill="${INK}"/>${eyes(12, 36, m)}${mouth(55, m)}` },
  獼猴: { job: '房仲王牌', say: '這間店的鑊氣，開價很甜。', art: m => `<path d="M12 80c2-14 12-20 28-20s26 6 28 20z" fill="#2b3a55" ${S}/><path d="M34 61l6 8 6-8z" fill="#fff"/><path d="M40 68l-4 12h8z" fill="#ffc83d"/><circle cx="12" cy="38" r="8" fill="#f0b49a" ${S}/><circle cx="68" cy="38" r="8" fill="#f0b49a" ${S}/><path d="M40 10c17 0 27 10 27 27S57 65 40 65 13 54 13 37s10-27 27-27z" fill="#8d7a66" ${S}/><path d="M40 28c4-7 21-6 20 7 0 5-3 7-4 11-1 10-7 17-16 17s-15-7-16-17c-1-4-4-6-4-11-1-13 16-14 20-7z" fill="#f3b8a0" ${s1}/><path d="M37 47h1M42 47h1" stroke="${INK}" stroke-width="2.500" stroke-linecap="round"/>${eyes(10, 38, m)}${mouth(53, m)}` },
  白海豚: { job: '退休船長', say: '海裡什麼沒吃過？你嚇不倒我。', art: m => `<path d="M12 80c2-14 12-20 28-20s26 6 28 20z" fill="#fff" ${S}/><path d="M14 72h52" stroke="#2f6fb5" stroke-width="4"/><path d="M40 14c18 0 27 11 27 26 0 14-10 25-27 25S13 54 13 40c0-15 9-26 27-26z" fill="#f7b6bf" ${S}/><path d="M20 53c0-7 8-10 20-10s20 3 20 10-9 11-20 11-20-4-20-11z" fill="#ffd9dd" ${s1}/>${eyes(16, 37, m)}${mouth(51, m)}<path d="M16 20C20 8 60 8 64 20c-14 6-34 6-48 0z" fill="#fff" ${S}/><path d="M15 21c15 7 35 7 50 0l-3 6c-14 5-30 5-44 0z" fill="#26324f" ${S}/><circle cx="40" cy="15" r="3.500" fill="#ffc83d" ${s1}/>` },
};
const guest = (n, m = 1) => `<svg viewBox="0 0 80 80" aria-hidden="true">${GUEST[n].art(m)}</svg>`;

/* ---- 主廚：禿鷹 ---- mood: idle happy shock */
function chef(mood = 'idle') {
  const eye = mood === 'happy'
    ? `<path d="M74 62q8-10 16 0M108 60q8-10 16 0" ${NF} stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`
    : `<ellipse cx="82" cy="60" rx="${mood === 'shock' ? 11 : 9}" ry="${mood === 'shock' ? 12 : 9}" fill="#fff" ${S}/><ellipse cx="116" cy="58" rx="${mood === 'shock' ? 11 : 9}" ry="${mood === 'shock' ? 12 : 9}" fill="#fff" ${S}/><circle cx="85" cy="61" r="${mood === 'shock' ? 2.5 : 4.5}" fill="${INK}"/><circle cx="118" cy="59" r="${mood === 'shock' ? 2.5 : 4.5}" fill="${INK}"/>${mood === 'idle' ? `<path d="M71 49l18 1M108 48l18-3" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>` : ''}`;
  return `<svg viewBox="0 0 220 230" aria-hidden="true">
  <path d="M34 230c-10-46-2-92 34-110h70c38 16 50 62 42 110z" fill="#3a2a2e" ${S}/>
  <path d="M46 150c-8 22-10 50-7 80h16c-6-26-7-52-3-76z" fill="#574047"/>
  <path d="M70 146h74l10 84H60z" fill="#d5281f" ${S}/><path d="M84 176h46v26c-14 7-32 7-46 0z" fill="#b71f18" ${S}/><path d="M92 132l-10 16M122 132l10 16" stroke="${INK}" stroke-width="5"/>
  <text x="107" y="168" text-anchor="middle" font-size="19" font-weight="900" fill="#ffc83d" class="sign">禿鷹</text>
  <g fill="#fffaf0" ${S}><path d="M54 122c-10-3-9-17 2-17-4-11 10-17 17-9 4-9 18-9 21-1 5-8 18-7 20 2 7-7 21-3 19 8 12-1 15 14 5 18 4 10-9 17-16 10-5 9-18 8-21 0-6 8-18 7-21-2-7 7-24 3-26-9z"/></g>
  <path d="M100 18c26 0 42 18 40 44-1 24-14 44-38 44s-40-18-42-42c-2-28 14-46 40-46z" fill="#f2a08e" ${S}/>
  <path d="M72 80c4 10 12 17 22 20" ${NF} stroke="#d97766" stroke-width="5" stroke-linecap="round"/>
  <path d="M94 19c-2-8-7-12-12-13M102 18c0-8 2-13 7-16M110 19c4-6 9-8 14-7" ${NF} stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
  <path d="M61 44c24-13 53-15 79 1l-1 11c-25-14-52-13-79 0z" fill="#fff" ${S}/><path d="M66 45c22-9 46-10 70 1" ${NF} stroke="#2f6fb5" stroke-width="3"/><path d="M139 45c10-6 18-4 22 2-7 5-14 7-22 4zM140 52c8 2 13 8 13 15-8-1-13-6-15-12z" fill="#fff" ${S}/>
  ${eye}
  <path d="M86 72c8-8 26-9 33-1 6 8 3 22-9 34-2-7-6-10-13-12-9-3-15-12-11-21z" fill="#ffc83d" ${S}/><path d="M88 ${mood === 'happy' ? '86c9 6 20 5 31-6' : '84c9 1 20 0 31-3'}" ${NF} stroke="${INK}" stroke-width="2.500"/><path d="M96 75c5-3 11-3 15-1" ${NF} stroke="#fff0b5" stroke-width="4" stroke-linecap="round"/>
  <g class="arm"><path d="M176 158l22-86" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M176 158l22-86" stroke="#c98a4a" stroke-width="5" stroke-linecap="round"/><path d="M186 74l6-32c10-5 20-2 25 5l-8 32c-8 2-16 1-23-5z" fill="#cfd8dc" ${S}/><path d="M197 48l-4 22" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
  <path d="M140 138c14-2 30 4 44 20 6 8-6 18-14 12 2 8-8 13-14 7-9 0-22-10-26-22z" fill="#4a363c" ${S}/><path d="M158 172l-8-10M170 168l-9-11" stroke="${INK}" stroke-width="2.500" stroke-linecap="round"/></g></svg>`;
}

/* ---- 爐台 ---- */
function stove({ inside = [], ing, pot = null, tint = null, lid = false, heat = 0, seed = 3, smoke = false, done = null }) {
  const bowl = pot === 'bowl', f = [0, .55, .8, 1.1][heat];
  const flame = heat && !bowl ? `<g class="fire" style="--f:${f}"><path class="f1" d="M96 208c-16-22 6-30 2-52 18 10 14 22 24 30 2-18 14-26 12-44 20 14 20 30 24 42 8-8 8-20 18-28-2 20 20 32 6 52z" fill="#ff7a1f"/><path class="f2" d="M112 208c-8-14 6-20 6-32 12 8 10 14 16 20 4-10 8-14 8-24 12 10 12 22 26 36z" fill="#ffd23f"/><path class="f1" d="M176 208c-14-20 4-28 4-46 16 8 14 20 22 28 6-10 8-18 8-30 16 14 14 32 8 48z" fill="#ff7a1f"/><path class="f2" d="M184 208c-6-12 4-16 6-26 10 8 10 18 16 26z" fill="#ffd23f"/></g>` : '';
  const liquid = pot === 'oil' ? '#f2b632' : pot === 'water' ? '#a9d9e8' : tint;
  const food = pieces(inside, ing, { cx: 160, cy: bowl ? 108 : 104, rx: bowl ? 66 : 92, ry: bowl ? 17 : 20, scale: 1.25, seed });
  const bub = pot === 'oil' || pot === 'water' ? `<g fill="#fff" opacity=".8">${[[90, 104, 4], [120, 116, 5], [160, 96, 4], [200, 116, 5], [232, 106, 4], [178, 120, 3]].map(([x, y, r], i) => `<circle class="bub" style="animation-delay:${i * .17}s" cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>` : '';
  const vessel = bowl
    ? `<path d="M74 106c2 50 34 74 86 74s84-24 86-74z" fill="#d7e0e3" ${S}/><path d="M92 128c8 22 26 36 50 40" ${NF} stroke="#fff" stroke-width="7" stroke-linecap="round"/><ellipse cx="160" cy="106" rx="86" ry="27" fill="#eef3f4" ${S}/>${tint ? `<ellipse cx="160" cy="110" rx="72" ry="20" fill="${tint}" opacity=".55"/>` : ''}`
    : `<path d="M270 92l52-24c8-3 13 8 6 12l-50 28z" fill="#8a4b2a" ${S}/><path d="M38 100c6 58 50 86 122 86s116-28 122-86z" fill="#3b3f45" ${S}/><path d="M62 128c10 26 34 42 66 48" ${NF} stroke="#6d757d" stroke-width="7" stroke-linecap="round"/><ellipse cx="160" cy="100" rx="122" ry="35" fill="#565d65" ${S}/><ellipse cx="160" cy="104" rx="108" ry="28" fill="#2c2f34"/>${liquid ? `<ellipse cx="160" cy="108" rx="99" ry="23" fill="${liquid}" opacity="${pot ? 1 : .6}"/>` : ''}`;
  const steam = (inside.length && !bowl) || smoke ? `<g class="steam${smoke ? ' smoke' : ''}"><path d="M118 74c-10-12 10-18 0-32"/><path d="M160 66c-10-12 10-18 0-34"/><path d="M202 74c-10-12 10-18 0-32"/></g>` : '';
  const cover = lid ? `<g><path d="M50 98c4-44 50-62 110-62s106 18 110 62c-30 20-190 20-220 0z" fill="#c3ced3" ${S}/><path d="M78 82c10-20 32-30 58-34" ${NF} stroke="#fff" stroke-width="7" stroke-linecap="round"/><rect x="146" y="22" width="28" height="15" rx="5" fill="#d5281f" ${S}/></g>` : '';
  return `<svg viewBox="22 0 320 236" aria-hidden="true"><path d="M70 236l12-34h156l12 34z" fill="#7c888d" ${S}/><path d="M84 202h152" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>${flame}${vessel}<g class="food">${food}</g>${bub}${cover}${steam}</svg>`;
}
