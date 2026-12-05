# Word版（書体入り）：書体とPDFのしくみを、短い行に区切ってファイルの中に入れる
#  （Wordに貼っても1行がとても長くならないように）
import sys, re, base64
tpl, lib, font, ofl, out = sys.argv[1:6]
W = 1000                                     # 1行の長さ
s = open(tpl, encoding='utf-8').read()
def chunks(t): return [t[i:i + W] for i in range(0, len(t), W)]
# PDFを作るしくみ（jsPDF 2.5.1, MIT）：data: の中の改行は、ブラウザが読むときに取りのぞく
j = open(lib, encoding='utf-8').read()
j = re.sub(r'//# sourceMappingURL=.*', '', j)
jb = base64.b64encode(j.encode('utf-8')).decode('ascii')
s = s.replace('<script>/*JSPDF*/</script>', '<script src="data:text/javascript;base64,\n' + '\n'.join(chunks(jb)) + '\n"></script>', 1)
# 書体 Klee One SemiBold（SIL OFL 1.1、学校のパソコンで使える字）：CSSの文字列は「\」＋改行で続けられる
fb = base64.b64encode(open(font, 'rb').read()).decode('ascii')
lic = open(ofl, encoding='utf-8').read().replace('--', '- -')
face = ("\n/* Klee One SemiBold (subset). " + lic.splitlines()[0] + " -- SIL Open Font License 1.1 (full text in the comment at the end of this file) */\n"
        "@font-face{font-family:'KleeEmbed';font-weight:600;font-style:normal;font-display:block;src:url(\"data:font/woff2;base64,\\\n"
        + '\\\n'.join(chunks(fb)) + "\") format('woff2');}\n")
s = s.replace('/*FONTEMBED*/', face, 1)
k = s.rfind('</html>')
s = s[:k] + '<!--\n' + lic + '\n-->\n' + s[k:]
open(out, 'w', encoding='utf-8').write(s)
print(out, len(s), 'lines', s.count('\n'), 'longest', max(len(l) for l in s.split('\n')))
