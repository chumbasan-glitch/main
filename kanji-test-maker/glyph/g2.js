const { chromium } = require('playwright-core'); const path = require('path');
(async () => {
  const b = await chromium.launch({executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
  const pg = await (await b.newContext({viewport:{width:1640,height:1000}})).newPage();
  await pg.goto('file://' + path.resolve(process.argv[2], 'base.html'));
  await pg.evaluate(async s => { await document.fonts.load('600 40px "Klee One"', s); window.STEP=5; grid([...s]); }, process.argv[3]);
  await pg.waitForTimeout(500); await pg.screenshot({path: path.resolve(process.argv[2], process.argv[4]), fullPage: true}); await b.close();
})();
