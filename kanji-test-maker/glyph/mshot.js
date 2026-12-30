const { chromium } = require('playwright-core'); const path = require('path');
(async () => {
  const b = await chromium.launch({executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
  const pg = await (await b.newContext({viewport:{width:1123,height:794}})).newPage();
  for (const n of process.argv.slice(3)) { await pg.goto('file://' + path.resolve(process.argv[2], n + '.html')); await pg.waitForTimeout(300); await pg.screenshot({path: path.resolve(process.argv[2], n + '.png')}); }
  await b.close();
})();
