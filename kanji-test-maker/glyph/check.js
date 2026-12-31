const { chromium } = require('playwright-core'); const path = require('path'), fs = require('fs');
/* まちがいの字に、小さな消し残り（はなれた小さな黒いかけら）がないか調べる */
(async () => {
  const D = process.argv[2], b = await chromium.launch({executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
  const pg = await (await b.newContext()).newPage(); await pg.goto('file://' + path.resolve(D, 'edit.html'));
  await pg.addScriptTag({content: fs.readFileSync(path.resolve(D, 'recipes.js'), 'utf8') + ';window.R=R;'});
  const out = await pg.evaluate(async () => {
    const keys = Object.keys(R); const all = keys.map(k => k + (R[k].ch||'') + R[k].ops.filter(o=>o.part).map(o=>o.part).join('')).join('');
    await document.fonts.load('600 40px "Klee One"', all); await new Promise(r => setTimeout(r, 600));
    const res = [];
    for (const k of keys) { const c = make(R[k].ch, R[k].ops), d = c.getContext('2d').getImageData(0,0,400,400).data, W = 400, seen = new Uint8Array(W*W), small = [];
      for (let p = 0; p < W*W; p++) { if (seen[p] || d[p*4] > 200) continue; const q = [p]; seen[p] = 1; let n = 0, sx = 0, sy = 0;
        while (q.length) { const t = q.pop(), i = t % W, j = (t - i) / W; n++; sx += i; sy += j; for (const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]) { const ni=i+di,nj=j+dj; if (ni<0||nj<0||ni>=W||nj>=W) continue; const np=nj*W+ni; if (!seen[np] && d[np*4] <= 200) { seen[np]=1; q.push(np); } } }
        if (n < 260) small.push('(' + (sx/n/4).toFixed(0) + ',' + (sy/n/4).toFixed(0) + ' n' + n + ')'); }
      if (small.length) res.push(k + ': ' + small.join(' ')); }
    return res.join('\n') || 'none'; });
  console.log(out); await b.close();
})();
