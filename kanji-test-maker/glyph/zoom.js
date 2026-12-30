const { chromium } = require('playwright-core'); const path = require('path'), fs = require('fs');
/* 1字を大きくかいて、まちがいの字の一部分をさらに拡大して保存する */
(async () => {
  const [D, k, out, cx, cy, cw, ch] = process.argv.slice(2), b = await chromium.launch({executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
  const pg = await (await b.newContext()).newPage(); await pg.goto('file://' + path.resolve(D, 'edit.html'));
  await pg.addScriptTag({content: fs.readFileSync(path.resolve(D, 'recipes.js'), 'utf8') + ';window.R=R;'});
  const u = await pg.evaluate(async ([k, cx, cy, cw, ch]) => { await document.fonts.load('600 40px "Klee One"', k + (R[k].ch||'') + R[k].ops.filter(o=>o.part).map(o=>o.part).join('')); await new Promise(r=>setTimeout(r,400));
    const a = make(R[k].ch, R[k].ops), z = document.createElement('canvas'), Z = 800 / cw; z.width = 800; z.height = Math.round(ch * Z); const x = z.getContext('2d'); x.imageSmoothingEnabled = false;
    x.drawImage(a, cx*4, cy*4, cw*4, ch*4, 0, 0, z.width, z.height); x.strokeStyle = 'rgba(0,120,255,.4)'; for (let i = Math.ceil(cx); i <= cx+cw; i++) { if (i % 5) continue; x.beginPath(); x.moveTo((i-cx)*Z, 0); x.lineTo((i-cx)*Z, z.height); x.stroke(); x.fillStyle='#06c'; x.fillText(i, (i-cx)*Z+2, 10); }
    for (let j = Math.ceil(cy); j <= cy+ch; j++) { if (j % 5) continue; x.beginPath(); x.moveTo(0, (j-cy)*Z); x.lineTo(800, (j-cy)*Z); x.stroke(); x.fillStyle='#06c'; x.fillText(j, 2, (j-cy)*Z-2); }
    return z.toDataURL(); }, [k, +cx, +cy, +cw, +ch]);
  fs.writeFileSync(path.resolve(D, out), Buffer.from(u.split(',')[1], 'base64')); await b.close();
})();
