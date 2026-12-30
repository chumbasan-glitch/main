const { chromium } = require('playwright-core'); const path = require('path'), fs = require('fs');
(async () => {
  const D = process.argv[2], b = await chromium.launch({executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
  const pg = await (await b.newContext()).newPage(); await pg.goto('file://' + path.resolve(D, 'edit.html'));
  await pg.addScriptTag({content: fs.readFileSync(path.resolve(D, 'recipes.js'), 'utf8') + ';window.R=R;'});
  const u = await pg.evaluate(async k => { await document.fonts.load('600 40px "Klee One"', k + (R[k].ch||'') + R[k].ops.filter(o=>o.part).map(o=>o.part).join('')); await new Promise(r=>setTimeout(r,400)); return make(R[k].ch, R[k].ops).toDataURL(); }, process.argv[3]);
  fs.writeFileSync(path.resolve(D, process.argv[4]), Buffer.from(u.split(',')[1], 'base64')); await b.close();
})();
