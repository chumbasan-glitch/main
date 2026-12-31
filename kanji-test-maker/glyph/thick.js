const { chromium } = require('playwright-core'); const path = require('path'), fs = require('fs');
/* まちがいの字の中の、決めた所の線の太さを測る（たて・横に線を引いて、黒い長さを数える） */
(async () => {
  const D = process.argv[2], k = process.argv[3], probes = JSON.parse(process.argv[4]);
  const b = await chromium.launch({executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
  const pg = await (await b.newContext()).newPage(); await pg.goto('file://' + path.resolve(D, 'edit.html'));
  await pg.addScriptTag({content: fs.readFileSync(path.resolve(D, 'recipes.js'), 'utf8') + ';window.R=R;'});
  console.log(await pg.evaluate(async ([k, probes]) => { await document.fonts.load('600 40px "Klee One"', k + (R[k].ch||'') + R[k].ops.filter(o=>o.part).map(o=>o.part).join('')); await new Promise(r=>setTimeout(r,400));
    const c = make(R[k].ch, R[k].ops), d = c.getContext('2d').getImageData(0,0,400,400).data, dk = (i,j) => d[(j*400+i)*4] < 128;
    return probes.map(([dir, a, b0, b1]) => { let runs = [], s = -1; for (let t = b0*4; t <= b1*4; t++) { const v = dir === 'v' ? dk(Math.round(a*4), t) : dk(t, Math.round(a*4)); if (v && s < 0) s = t; if (!v && s >= 0) { runs.push(((t - s)/4).toFixed(1) + '@' + (s/4).toFixed(1)); s = -1; } } return dir + a + ': ' + runs.join(' '); }).join('\n'); }, [k, probes]));
  await b.close();
})();
