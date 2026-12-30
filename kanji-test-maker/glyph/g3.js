const { chromium } = require('playwright-core'); const path = require('path'), fs = require('fs');
(async () => {
  const D = process.argv[2], b = await chromium.launch({executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
  const pg = await (await b.newContext({viewport:{width:1400,height:600}})).newPage();
  await pg.goto('file://' + path.resolve(D, 'edit.html'));
  await pg.addScriptTag({content: fs.readFileSync(path.resolve(D, 'recipes.js'), 'utf8') + ';window.R=R;'});
  const labels = JSON.parse(process.argv[3]);
  await pg.evaluate(async labels => { const all = labels.map(([k]) => k + (R[k].ch || '') + R[k].ops.filter(o => o.part).map(o => o.part).join('')).join(''); await document.fonts.load('600 40px "Klee One"', all); await new Promise(r => setTimeout(r, 300)); show(labels.map(([k, t]) => [t, k, R[k]])); }, labels);
  await pg.waitForTimeout(400); await pg.screenshot({path: path.resolve(D, process.argv[4]), fullPage: true}); await b.close();
})();
