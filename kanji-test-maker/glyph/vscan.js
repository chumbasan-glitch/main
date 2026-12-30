const { chromium } = require('playwright-core'); const path = require('path');
(async () => {
  const b = await chromium.launch({executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
  const pg = await (await b.newContext()).newPage(); await pg.goto('file://' + path.resolve(process.argv[2], 'edit.html'));
  const out = await pg.evaluate(async ([ch, cols]) => { await document.fonts.load('600 40px "Klee One"', ch); const c = make(ch, []), x = c.getContext('2d'), d = x.getImageData(0,0,400,400).data;
    return cols.map(X => { const runs = []; let s = -1; for (let j = 0; j <= 400; j++) { const dark = j < 400 && d[(j*400 + Math.round(X*4))*4] < 128; if (dark && s < 0) s = j; if (!dark && s >= 0) { runs.push((s/4).toFixed(1) + '-' + (j/4).toFixed(1)); s = -1; } } return 'x' + X + ': ' + runs.join(' '); }); }, [process.argv[3], JSON.parse(process.argv[4])]);
  console.log(out.join('\n')); await b.close();
})();
