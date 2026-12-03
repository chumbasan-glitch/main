#!/bin/sh
# PC版を2つ作る：pc.html（PDFのしくみと書体を中に入れたHTML版）と pc-web.html（ネットから読む短い版・Wordで渡す用）
LIB="$1"
python3 build-pc.py pc-template.html "$LIB" fonts/KleeOne-SemiBold-subset.woff2 fonts/OFL.txt pc.html
python3 - <<'PY'
s=open('pc-template.html',encoding='utf-8').read()
s=s.replace('<script>/*JSPDF*/</script>','<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>',1)
s=s.replace('<style id="embedfont">/*FONTEMBED*/</style>\n','',1)
s=s.replace('PDFを作るしくみが読みこめませんでした。ページを開き直してください。','PDFを作るしくみが読みこめませんでした。インターネットにつながっているか確かめて、ページを開き直してください。',1)
open('pc-web.html','w',encoding='utf-8').write(s)
print('pc-web.html', len(s))
PY
