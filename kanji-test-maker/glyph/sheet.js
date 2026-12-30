const { chromium } = require('playwright-core'); const path = require('path'), fs = require('fs');
/* 正しい字とまちがいの字を、1枚の画像にならべる（画面表示ではなく、画像のデータから作る） */
(async () => {
  const D = process.argv[2], list = JSON.parse(process.argv[3]), out = process.argv[4];
  const b = await chromium.launch({executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
  const pg = await (await b.newContext()).newPage(); await pg.goto('file://' + path.resolve(D, 'edit.html'));
  await pg.addScriptTag({content: fs.readFileSync(path.resolve(D, 'recipes.js'), 'utf8') + ';window.R=R;'});
  const u = await pg.evaluate(async list => {
    const all = list.map(([k]) => k + (R[k].ch || '') + R[k].ops.filter(o => o.part).map(o => o.part).join('')).join('');
    await document.fonts.load('600 40px "Klee One"', all); await document.fonts.load('500 20px "Klee One"', list.map(x => x[1]).join('')); await new Promise(r => setTimeout(r, 500));
    const cols = 3, cw = 430, chh = 250, rows = Math.ceil(list.length / cols), c = document.createElement('canvas'); c.width = cols * cw; c.height = rows * chh;
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    list.forEach(([k, label], i) => { const ox = (i % cols) * cw + 10, oy = Math.floor(i / cols) * chh + 8;
      const a = make(k, []), m = make(R[k].ch, R[k].ops);
      x.drawImage(a, ox, oy, 200, 200); x.drawImage(m, ox + 210, oy, 200, 200);
      x.strokeStyle = '#ccc'; x.strokeRect(ox, oy, 200, 200); x.strokeRect(ox + 210, oy, 200, 200);
      x.fillStyle = '#222'; x.font = '15px sans-serif'; x.textAlign = 'center'; x.fillText(label, ox + 205, oy + 222); });
    return c.toDataURL('image/png'); }, list);
  fs.writeFileSync(path.resolve(D, out), Buffer.from(u.split(',')[1], 'base64')); await b.close();
})();
