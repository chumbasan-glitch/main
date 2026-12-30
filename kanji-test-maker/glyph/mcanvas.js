const { chromium } = require('playwright-core'); const fs = require('fs'), path = require('path');
const APP = '/home/user/main/kanji-test-maker/kanji-test-pc.html', OUT = process.argv[2];
const A = [["友だちに","手糸","を書く。","手紙"],["夏休みが","楽い","。","楽しい"],["","暑い","お茶を飲む。","熱い"],["毎朝","早く","起きる。","〇"],["図書館で本を","読だ","。","読んだ"],["今日は","暑い","日だ。","〇"],["かぜで","病員","に行く。","病院"],["公園の","池","で遊ぶ。","〇"],["みんなで","刀","を合わせる。","力"],["先生に","会た","。","会った"]];
const B = [["友だちに",["手紙","手糸"],"を書く。",0],["夏休みが",["楽い","楽しい"],"。",1],["",["暑い","熱い"],"お茶を飲む。",1],["かぜで",["病員","病院","病飲"],"に行く。",1],["図書館で本を",["読んだ","読だ"],"。",0],["みんなで",["刀","力"],"を合わせる。",1],["毎日",["日記","日計"],"を書く。",0],["先生に",["会た","会った"],"。",1],["",["明るい","明い"],"へやで読む。",0],["かべに",["絵","給"],"をかざる。",0]];
(async () => {
  const b = await chromium.launch({executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
  const pg = await (await b.newContext({viewport:{width:1180,height:900}})).newPage();
  await pg.goto('file://' + APP); await pg.waitForTimeout(2500);
  for (const [kind, ans] of [["A",0],["A",1],["B",0],["B",1]]) {
    const url = await pg.evaluate(([kind, ans, A, B]) => {
      const W = 297, H = 210, px = 4, c = document.createElement('canvas'); c.width = W*px; c.height = H*px;
      const x = c.getContext('2d'), P = v => v*px, INK = "#1a1a1a", RED = "#D0271D";
      x.fillStyle = "#fff"; x.fillRect(0,0,c.width,c.height); x.textAlign = "center"; x.textBaseline = "middle";
      const sf = (mm,w) => x.font = (w||600) + " " + P(mm) + "px " + FONT;
      const ROTs = new Set([..."ー（）「」・"]), SM = new Set([..."ぁぃぅぇぉっゃゅょ"]), PU = new Set([..."、。"]);
      const vc = (ch,cx,cy,f) => { if(ROTs.has(ch)){x.save();x.translate(P(cx),P(cy));x.rotate(Math.PI/2);x.fillText(ch,0,0);x.restore();} else if(PU.has(ch)) x.fillText(ch,P(cx+f*.55),P(cy-f*.55)); else if(SM.has(ch)) x.fillText(ch,P(cx+f*.1),P(cy-f*.1)); else x.fillText(ch,P(cx),P(cy)); };
      const vt = (s,cx,y,f) => { for(const ch of s){ vc(ch,cx,y+f/2,f); y+=f; } return y; };
      const line = (a,b2,c2,d,w) => { x.lineWidth=P(w); x.beginPath(); x.moveTo(P(a),P(b2)); x.lineTo(P(c2),P(d)); x.stroke(); };
      const rect = (a,b2,w,h) => { x.lineWidth=P(.35); x.strokeRect(P(a),P(b2),P(w),P(h)); };
      x.fillStyle = INK; x.strokeStyle = INK;
      const M = 10, hw = 34;
      // header
      const title = "まちがい探しテスト", tf = 8.2; sf(tf); vt(title, W-M-9, M, tf);
      let y = M + tf*title.length + 4;
      if (ans) { x.fillStyle = RED; sf(6.5); vt("答え", W-M-9, y, 6.5); x.fillStyle = INK; }
      sf(5.5); vt("名前", W-M-25, H/2-20, 5.5); rect(W-M-30, H/2-6, 10, H/2-4-M+10);
      rect(W-M-16, H-M-24, 15, 24); sf(4); x.textAlign="right"; x.fillText("／10", P(W-M-2), P(H-M-2)); x.textAlign="center";
      // instruction
      const ins = kind==="A" ? "――の言葉にまちがいがあれば、正しく直して書きましょう。まちがいがなければ〇を書きましょう。" : "（　）の中から正しい言葉をえらんで、記号に〇をつけましょう。";
      const ix = W-M-hw-4; sf(3.6,500); let iy = M, col = 0; for (const ch of ins) { if (iy > H-M-4) { col++; iy = M; } vc(ch, ix - col*4.6, iy+1.8, 3.6); iy += 3.6; }
      x.strokeStyle="#999"; line(ix-12, M, ix-12, H-M, .2); x.strokeStyle=INK;
      const x1 = ix-14, x0 = M, cw = (x1-x0)/10, fs = 6.2;
      (kind==="A"?A:B).forEach((q,i) => {
        const cx = x1 - cw*i - cw/2;
        x.lineWidth=P(.25); x.beginPath(); x.arc(P(cx),P(M+3),P(3),0,7); x.stroke(); sf(3.6); x.fillText(String(i+1),P(cx),P(M+3.2));
        let yy = M+9; sf(fs);
        if (kind==="A") {
          yy = vt(q[0], cx, yy, fs); const s0 = yy; yy = vt(q[1], cx, yy, fs); line(cx+fs*.62, s0, cx+fs*.62, yy, .45); vt(q[2], cx, yy, fs);
          const bh = 62, bw = cw*.8; rect(cx-bw/2, H-M-bh, bw, bh);
          if (ans) { x.fillStyle = RED; const a = q[3], f2 = Math.min(bw*.7, bh*.85/[...a].length); sf(f2); vt(a, cx, H-M-bh+(bh-f2*[...a].length)/2, f2); x.fillStyle = INK; }
        } else {
          yy = vt(q[0], cx, yy, fs); yy = vt("（", cx, yy, fs);
          q[1].forEach((w,j) => { const k = "アイウ"[j], f3 = fs*.75; sf(f3,700);
            if (ans && j===q[3]) { x.strokeStyle=RED; x.lineWidth=P(.4); x.beginPath(); x.arc(P(cx),P(yy+f3/2),P(f3*.62),0,7); x.stroke(); x.strokeStyle=INK; }
            vt(k, cx, yy, f3); yy += f3*1.15; sf(fs); yy = vt(w, cx, yy, fs); if (j < q[1].length-1) { yy = vt("・", cx, yy, fs); } });
          yy = vt("）", cx, yy, fs); vt(q[2], cx, yy, fs);
        }
      });
      return c.toDataURL('image/png');
    }, [kind, ans, A, B]);
    fs.writeFileSync(path.resolve(OUT, 'mc_' + kind + (ans ? '_ans' : '') + '.png'), Buffer.from(url.split(',')[1], 'base64'));
  }
  await b.close(); console.log('done');
})();
