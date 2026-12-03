// 「前週の単元の続きを入れる」で入った単元を消せるか（単元計画のない教科も）。消したコマは、もう一度押しても入らないか
// スマート週案簿とスマート専科用週案の両方を確かめる
// 使い方: NODE_PATH=$(npm root -g) node unit_clear.js
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const SHUAN = path.join(ROOT, 'shuan-maker', fs.readdirSync(path.join(ROOT, 'shuan-maker')).filter(f => /^スマート週案簿_v[\d.]+\.html$/.test(f)).sort((a, b) => { const v = f => f.match(/v(\d+)\.(\d+)/).slice(1).map(Number); const [x, y] = [v(a), v(b)]; return x[0] - y[0] || x[1] - y[1]; }).pop());
const SENKA = path.join(ROOT, 'senka-shuan', 'スマート専科用週案.html');
const TESTDATA = path.join(ROOT, 'shuan-maker', 'スマート週案簿_v9.4_テストデータ.html');
let bad = 0; const ok = (name, c, info = '') => { if (!c) bad++; console.log((c ? '○ ' : '× ') + name + (info ? '  ' + info : '')); };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1300, height: 900 } });
  const errs = [];
  const newPage = async file => { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(path.basename(file) + ': ' + e.message)); p.on('dialog', d => d.accept()); await p.goto('file://' + file); return p; };
  const data = JSON.parse(fs.readFileSync(TESTDATA, 'utf8').match(/<script id="shuan-data" type="application\/json">([\s\S]*?)<\/script>/)[1]);
  console.log('スマート週案簿：' + path.basename(SHUAN));
  // ---- スマート週案簿：単元計画のない「体育」 ----
  const w = await newPage(SHUAN);
  await w.evaluate(data => { D = normalize(JSON.parse(JSON.stringify(data))); D.cls.sheet = 'classic'; delete D.units['体育']; const x = ensureSlots('2026-11-16')[4]; x.unit = 'マット運動'; x.no = '1'; curWeek = '2026-11-30'; changed(); }, data);
  await w.click('#wCont'); await w.waitForTimeout(100);
  const f1 = await w.evaluate(() => [['2026-11-30', 4], ['2026-12-03', 3], ['2026-12-04', 5]].map(([d, i]) => slotsOf(d)[i].s + ':' + (slotsOf(d)[i].unit || '') + (slotsOf(d)[i].no || '')));
  ok('週案簿：単元計画のない教科（体育）も、前の続きが入る', f1.join(' ') === '体育:マット運動2 体育:マット運動3 体育:マット運動4', f1.join(' '));
  ok('週案簿：単元計画のない教科にも、単元の一覧（「なし」）がある', await w.evaluate(() => { const dl = document.getElementById('ul-体育'); return !!dl && Array.from(dl.options).some(o => o.value === 'なし'); }));
  const sel = (d, i) => `.slot[data-d="${d}"][data-i="${i}"] input.un`;
  await w.click(sel('2026-11-30', 4)); await w.fill(sel('2026-11-30', 4), 'なし'); await w.press(sel('2026-11-30', 4), 'Enter'); await w.waitForTimeout(80);
  ok('週案簿：「なし」で単元を消せる', await w.evaluate(() => { const x = slotsOf('2026-11-30')[4]; return x.s === '体育' && !x.unit && !x.no; }));
  await w.click(sel('2026-12-03', 3)); await w.press(sel('2026-12-03', 3), 'Delete'); await w.waitForTimeout(80);
  ok('週案簿：空のまま Delete キーでも消せる', await w.evaluate(() => { const x = slotsOf('2026-12-03')[3]; return x.s === '体育' && !x.unit && !x.no; }));
  await w.click(sel('2026-12-04', 5)); await w.press(sel('2026-12-04', 5), 'Backspace'); await w.waitForTimeout(80); await w.click('#wPrev'); await w.click('#wNext'); await w.waitForTimeout(80);
  ok('週案簿：Backspace だけでは消えない（うっかり消さないように）', await w.evaluate(() => slotsOf('2026-12-04')[5].unit === 'マット運動'));
  await w.click('#wCont'); await w.waitForTimeout(100);
  ok('週案簿：消したコマは、もう一度「前週の単元の続きを入れる」を押しても入らない', await w.evaluate(() => !slotsOf('2026-11-30')[4].unit && !slotsOf('2026-12-03')[3].unit));
  await w.fill(sel('2026-11-30', 4), 'とび箱運動'); await w.press(sel('2026-11-30', 4), 'Enter'); await w.waitForTimeout(80);
  ok('週案簿：消したコマにも、あとから単元を入れ直せる', await w.evaluate(() => { const x = slotsOf('2026-11-30')[4]; return x.unit === 'とび箱運動' && x.no === '1' && x.t === undefined; }));
  // 単元計画のある教科（国語）も同じ
  const kk = await w.evaluate(() => { for (const d of weekDays('2026-11-30')) for (let i = 1; i <= P(); i++) { const x = slotsOf(d)[i]; if (x.s === '国語' && x.unit) return [d, i]; } return null; });
  await w.click(sel(...kk)); await w.press(sel(...kk), 'Delete'); await w.waitForTimeout(80); await w.click('#wCont'); await w.waitForTimeout(100);
  ok('週案簿：単元計画のある教科（国語）も消せて、もう一度押しても入らない', await w.evaluate(([d, i]) => !slotsOf(d)[i].unit, kk), kk.join(' '));
  // ---- 専科用 ----
  const s = await newPage(SENKA);
  await s.evaluate(() => {
    D = normalize(newData()); D.school.year = 2026; D.me.subject = '音楽'; D.me.sheet = 'classic';
    const cs = [3, 4].map(g => addClass(g, '1', '音楽')); cs.forEach(loadPresetFor);
    D.timetable[1] = ['', cs[0].id, cs[1].id, '', '', '', '']; D.timetable[3] = ['', cs[0].id, cs[1].id, '', '', '', ''];
    for (let m = '2026-11-02'; m <= '2026-11-23'; m = addDays(m, 7)) fillWeek(m);
    curWeek = '2026-11-30'; changed();
  });
  await s.click('#wFill'); await s.waitForTimeout(100);
  const sel2 = (d, i) => `.slot[data-d="${d}"][data-i="${i}"] input.un`;
  ok('専科用：前の続きが入る', await s.evaluate(() => !!slotsOf('2026-11-30')[1].unit && !!slotsOf('2026-12-02')[1].unit));
  await s.click(sel2('2026-11-30', 1)); await s.fill(sel2('2026-11-30', 1), 'なし'); await s.press(sel2('2026-11-30', 1), 'Enter'); await s.waitForTimeout(80);
  await s.click(sel2('2026-12-02', 1)); await s.press(sel2('2026-12-02', 1), 'Delete'); await s.waitForTimeout(80);
  ok('専科用：「なし」でも Delete キーでも消せる', await s.evaluate(() => !slotsOf('2026-11-30')[1].unit && !slotsOf('2026-12-02')[1].unit));
  await s.click('#wFill'); await s.waitForTimeout(100);
  ok('専科用：消したコマは、もう一度押しても入らない', await s.evaluate(() => !slotsOf('2026-11-30')[1].unit && !slotsOf('2026-12-02')[1].unit && !!slotsOf('2026-11-30')[2].unit));
  ok('エラーが出ない', !errs.length, errs.join(' / '));
  await b.close();
  console.log(bad ? `\n${bad}件 だめ` : '\nすべて合格');
  process.exit(bad ? 1 : 0);
})();
