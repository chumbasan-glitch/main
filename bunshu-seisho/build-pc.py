# PC版（HTML版）：PDFを作るしくみ（jsPDF 2.5.1, MITライセンス）と
# 書体 Klee One SemiBold（SIL Open Font License 1.1、学校のパソコンで使える字だけ）をファイルの中に入れる
import sys, re, base64
tpl, lib, font, ofl, out = sys.argv[1:6]
s = open(tpl, encoding='utf-8').read()
j = open(lib, encoding='utf-8').read()
j = re.sub(r'//# sourceMappingURL=.*', '', j)
assert '</script' not in j.lower()
s = s.replace('<script>/*JSPDF*/</script>', '<script>\n' + j + '\n</script>', 1)
b64 = base64.b64encode(open(font, 'rb').read()).decode('ascii')
lic = open(ofl, encoding='utf-8').read().replace('--', '- -')
face = ("\n/* Klee One SemiBold (subset). " + lic.splitlines()[0] + " -- SIL Open Font License 1.1 (full text in the comment at the end of this file) */\n"
        "@font-face{font-family:'KleeEmbed';font-weight:600;font-style:normal;font-display:block;src:url(data:font/woff2;base64," + b64 + ") format('woff2');}\n")
s = s.replace('/*FONTEMBED*/', face, 1)
k = s.rfind('</html>')                       # ファイルのいちばん最後の </html> の前に入れる
s = s[:k] + '<!--\n' + lic + '\n-->\n' + s[k:]
open(out, 'w', encoding='utf-8').write(s)
print(out, len(s))
