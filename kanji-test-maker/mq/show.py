import json,sys
d=json.load(open('gen.json'))
import re
def parse(s):
    items=[];tgt=False
    for m in re.finditer(r'\{([^{}|]+)\|([^{}|]+)\}|\[|\]|([^{}\[\]])',s):
        if m.group(0)=='[': tgt=True; continue
        if m.group(0)==']': tgt=False; continue
        if m.group(1): items.append({'b':m.group(1),'r':m.group(2),'t':tgt})
        elif m.group(3)=='/': continue
        else: items.append({'x':m.group(3),'t':tgt})
    return items
typ=sys.argv[1]; g=int(sys.argv[2])
for r in d['recs']:
    if r['g']!=g or typ not in r['p']: continue
    p=r['p'][typ]; it=parse(d['sent'][r['k']][p['s']])
    out=''
    for i,x in enumerate(it):
        t=x.get('b',x.get('x'))
        if i==p['i']:
            if typ in('kei','on'): t=p['w']
        if x['t'] and (i==0 or not it[i-1]['t']): out+='【'
        out+=t
        if x['t'] and (i==len(it)-1 or not it[i+1]['t']): out+='】'
    if typ=='oku':
        out=out  # handled below
    print(r['k'],out,''.join(p.get('alt',[])) if typ=='on' else '')
