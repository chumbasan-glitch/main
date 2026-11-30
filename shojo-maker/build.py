# 賞状メーカーを1つのHTMLファイルにまとめる
import json, pathlib
here = pathlib.Path(__file__).parent
t = (here / 'template.html').read_text(encoding='utf-8')
t = t.replace('/*FRAMES_JS*/', (here / 'frames.js').read_text(encoding='utf-8'))
for k, f in (('TATE', 'houou-tate.svg'), ('YOKO', 'houou-yoko.svg')):
    t = t.replace('/*HOUOU_%s*/""' % k, json.dumps((here / 'frames' / f).read_text(encoding='utf-8')))
(here / 'shojo-maker.html').write_text(t, encoding='utf-8')
print('ok', len(t))
