import re, json
D='/home/user/main/kanji-test-maker/'
def hira(s): return ''.join(chr(ord(c)-0x60) if 'ァ'<=c<='ヶ' else c for c in s)
G={};U={}
for g in range(1,7):
    for l in open(D+'units%d.txt'%g):
        n,rest=l.strip().split(' ',1); name,ks=rest.split('：')
        for c in ks.split(): G[c]=g; U[c]=(int(n),name)
ON={};KUN={}
for g in range(1,7):
    for t in open(D+'readings%d.txt'%g).read().split('\n'):
        for m in re.finditer(r'(\S):([^:]*?)(?=\s\S:|$)',t):
            k=m.group(1); rs=m.group(2).split()
            ON[k]=set(); KUN[k]=set()
            for r in rs:
                if g==1:
                    (KUN if r in ('ひとつ',) else ON)[k]  # placeholder
                if re.match(r'^[ァ-ヶー]+$',r): ON[k].add(hira(r))
                else: KUN[k].add(r)
SENT={}
for g in range(1,7):
    for l in open(D+'sent%d.txt'%g):
        l=l.rstrip('\n')
        if l.strip(): p=l.split('\t'); SENT[p[0]]=p[1:]
def iskana(c): return '\u3041'<=c<='\u309f'
def parse(s):
    items=[];tgt=False
    for m in re.finditer(r'\{([^{}|]+)\|([^{}|]+)\}|\[|\]|([^{}\[\]])',s):
        if m.group(0)=='[': tgt=True; continue
        if m.group(0)==']': tgt=False; continue
        if m.group(1): items.append({'b':m.group(1),'r':m.group(2),'t':tgt})
        elif m.group(3)=='/': continue
        else: items.append({'x':m.group(3),'t':tgt})
    return items
def plain(items): return ''.join(i.get('b',i.get('x','')) for i in items)
def tword(items): return ''.join(i.get('b',i.get('x','')) for i in items if i['t'])
DICT=set()
for k,ss in SENT.items():
    for s in ss: DICT.add(tword(parse(s)))
cand=json.load(open('cand.json'))
KEIMAP=json.load(open('keimap.json'))
ONKEEP=set(open('onkeep.txt').read().replace(' ','').replace('\n',''))
KYOYO=set('表わす 著わす 現われる 行なう 断わる 賜わる 浮ぶ 生れる 産れる 押える 捕える 積る 聞える 起る 落す 暮す 当る 終る 変る 代る 分る 晴る 入いる 下る 持て 分れる 起す 生る 早る 反す 合す 降す'.split())
OBS_S={};OBS_F={};OBS_P={}
for kk,ss in SENT.items():
    for s_ in ss:
        it=parse(s_)
        for i,x in enumerate(it):
            b=x.get('b')
            if not b or len(b)!=1: continue
            r=hira(x['r']); OBS_S.setdefault(b,set()).add(r)
            ok='';j=i+1
            while j<len(it) and it[j].get('x') and iskana(it[j]['x']): ok+=it[j]['x']; j+=1
            if ok: OBS_F.setdefault(b,set()).add(r+ok); OBS_P.setdefault(b,set()).add((r,ok))
SURF=set()
for c_,ps in OBS_P.items():
    for r_,o_ in ps: SURF.add(c_+o_)
for c in list(ON):
    OBS_S.setdefault(c,set()).update(ON[c]); OBS_S[c].update(x for x in KUN[c])
    OBS_F.setdefault(c,set()).update(KUN[c])
GLY=set(re.findall(r'^ "(.)":\{',open('/tmp/claude-0/s/242268012119/scratchpad/glyph/recipes.js').read(),flags=re.M))
out=[]
for k,ss in SENT.items():
    g=G[k]; rec={'k':k,'g':g,'u':U[k][0],'un':U[k][1],'p':{}}
    P=[parse(s) for s in ss]
    ONC=[]
    # 形
    for si,it in enumerate(P):
        idx=[i for i,x in enumerate(it) if x['t'] and x.get('b')==k]
        if not idx: continue
        tw=tword(it)
        if k in KEIMAP and KEIMAP[k] not in tw and 'kei' not in rec['p']: rec['p']['kei']={'s':si,'i':idx[0],'w':KEIMAP[k]}
        # 使い方（同じ読み）：3つの文から候補を集め、いちばんよいものをえらぶ
        x=it[idx[0]]; r=hira(x['r'])
        ok=''; j=idx[0]+1
        while j<len(it) and it[j]['t'] and it[j].get('x') and iskana(it[j]['x']): ok+=it[j]['x']; j+=1
        rs=[r]
        if r.endswith('っ'): rs+= [r[:-1]+e for e in 'つくちき']
        for c in G:
            if c==k or G[c]>g or c in tw: continue
            if ok: hit=(r,ok) in OBS_P.get(c,())
            else: hit=any(q in OBS_S.get(c,()) for q in rs)
            if hit:
                w=tw.replace(k,c)
                if not ok and w not in DICT: continue
                sc=(0 if ok else 1, 0 if w in DICT else 1, G[c])
                ONC.append((sc,si,idx[0],c,w in DICT))
        # 送りがな
        if 'oku' not in rec['p']:
            x=it[idx[0]]; r=x['r']; ok=''; j=idx[0]+1
            while j<len(it) and it[j]['t'] and it[j].get('x') and iskana(it[j]['x']): ok+=it[j]['x']; j+=1
            more = j<len(it) and it[j]['t']
            def okbad(wk):
                sf=k+wk
                return sf in SURF or sf in KYOYO or k in '一五七九'
            if ok and not more and not (len(ok)>=2 and okbad(ok[1:])) and not (len(ok)<2 and len(r)>=2 and okbad(r[-1]+ok)):
                if len(ok)>=2: rec['p']['oku']={'s':si,'i':idx[0],'ok':ok,'w':ok[1:],'kind':'under'}
                elif len(r)>=2: rec['p']['oku']={'s':si,'i':idx[0],'ok':ok,'w':r[-1]+ok,'kind':'over'}
    if ONC and k in ONKEEP:
        ONC.sort(); sc,si,ii,c,real=ONC[0]
        alts=[]
        for q in ONC[1:]:
            if q[3]!=c and q[3] not in alts: alts.append(q[3])
        rec['p']['on']={'s':si,'i':ii,'w':c,'alt':alts[:4],'real':real}
    # 先生の見直しで決めたもの
    if k=='小' and 'oku' in rec['p']: rec['p']['oku']['w']='いさい'
    if k=='多':
        for si_,it_ in enumerate(P):
            ii=[i for i,x in enumerate(it_) if x['t'] and x.get('b')=='多']
            if ii: rec['p']['on']={'s':si_,'i':ii[0],'w':'大','alt':[],'real':False}; break
    if k in GLY: rec['p']['ji']={'s':0,'i':[i for i,x in enumerate(P[0]) if x['t'] and x.get('b')==k][0]}
    out.append(rec)
json.dump({'recs':out,'sent':SENT},open('gen.json','w'),ensure_ascii=False)
from collections import Counter
print(Counter(t for r in out for t in r['p']))
