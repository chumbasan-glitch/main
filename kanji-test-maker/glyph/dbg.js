const { chromium } = require('playwright-core'); const path = require('path'), fs = require('fs');
(async () => {
  const D = process.argv[2], b = await chromium.launch({executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
  const pg = await (await b.newContext()).newPage(); await pg.goto('file://' + path.resolve(D, 'edit.html'));
  await pg.addScriptTag({content: fs.readFileSync(path.resolve(D, 'recipes.js'), 'utf8') + ';window.R=R;'});
  console.log(await pg.evaluate(async () => { await document.fonts.load('600 40px "Klee One"', '南'); await new Promise(r=>setTimeout(r,300));
    const c = make('南', R['南'].ops), d = c.getContext('2d').getImageData(0,0,400,400).data;
    const rows=[]; for (const y of [55,57,59,61,63,65,67,69,71]) { let s=''; for (let x=40; x<=60; x+=1) s += d[(y*4*400 + x*4)*4] < 128 ? '#' : '.'; rows.push(y+' '+s); } return rows.join('\n'); }));
  await b.close();
})();
