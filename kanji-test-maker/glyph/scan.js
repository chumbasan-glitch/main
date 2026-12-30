const { chromium } = require('playwright-core'); const path = require('path');
(async () => {
  const b = await chromium.launch({executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
  const pg = await (await b.newContext()).newPage(); await pg.goto('file://' + path.resolve(process.argv[2], 'edit.html'));
  const out = await pg.evaluate(async ([ch, rows]) => { await document.fonts.load('600 40px "Klee One"', ch); const c = make(ch, []), x = c.getContext('2d'), d = x.getImageData(0,0,400,400).data;
    return rows.map(y => { const runs = []; let s = -1; for (let i = 0; i <= 400; i++) { const dark = i < 400 && d[(Math.round(y*4)*400 + i)*4] < 128; if (dark && s < 0) s = i; if (!dark && s >= 0) { runs.push((s/4).toFixed(1) + '-' + (i/4).toFixed(1)); s = -1; } } return y + ': ' + runs.join(' '); }); }, [process.argv[3], JSON.parse(process.argv[4])]);
  console.log(out.join('\n')); await b.close();
})();
