import json,re,openpyxl
from openpyxl.styles import Font,PatternFill,Alignment,Border,Side
d=json.load(open('gen.json'))
def parse(s):
    items=[];tgt=False
    for m in re.finditer(r'\{([^{}|]+)\|([^{}|]+)\}|\[|\]|([^{}\[\]])',s):
        if m.group(0)=='[': tgt=True; continue
        if m.group(0)==']': tgt=False; continue
        if m.group(1): items.append({'b':m.group(1),'r':m.group(2),'t':tgt})
        elif m.group(3)=='/': continue
        else: items.append({'x':m.group(3),'t':tgt})
    return items
NAME={'kei':'形','on':'使い方','oku':'送りがな','ji':'字の形'}
def render(it,p,typ,k):
    out='';right=''
    for i,x in enumerate(it):
        t=x.get('b',x.get('x'))
        if x['t'] and (i==0 or not it[i-1]['t']): out+='【'
        if x['t']: right+=t
        if i==p['i']:
            if typ in('kei','on'): t=p['w']
        out+=t
        if x['t'] and (i==len(it)-1 or not it[i+1]['t']): out+='】'
    if typ=='oku':
        a=k+p['ok']; b=k+p['w']
        m=re.search(r'【([^】]*)】',out); w=m.group(1).replace(a,b,1)
        out=out[:m.start()]+'【'+w+'】'+out[m.end():]
    m=re.search(r'【([^】]*)】',out)
    return out,right,m.group(1)
wb=openpyxl.Workbook(); ws0=wb.active; ws0.title='使い方'
notes=['まちがい探しテストの問題の一覧です（たたき台）。',
'','【見てほしいこと】',
'1. 「問題の文」の【　】の中が、まちがいの言葉です。',
'2. 使えない問題は、「使う」の列の○を消してください（空にする）。',
'3. 直したいときは、「直したいこと」の列に書いてください。',
'4. 種類：形＝形がにている別の漢字　使い方＝読み方が同じ別の漢字　送りがな＝送りがなのまちがい　字の形＝線や点が多い・少ない字',
'5. 字の形の問題は、Excelでは正しい字のまま出ています。プリントでは、前に見てもらった「まちがいの字」が入ります。',
'','【決まり】',
'・まちがいの字は、その学年までに習う漢字だけを使っています。',
'・まちがえても正しい文になってしまうもの（例：「林へいく」→「村へいく」）は、外してあります。',
'・「起る」「終る」など、一般には使われることがある書き方（許容）は、送りがなの問題に入れていません。']
for i,t in enumerate(notes,1): ws0.cell(i,1,t).font=Font(size=12,bold=(t.startswith('【')))
ws0.column_dimensions['A'].width=110
thin=Side(style='thin',color='BBBBBB')
fills={'kei':'E8F1FB','on':'FFF4E0','oku':'EAF7EA','ji':'FBE9F0'}
tot=0
for g in range(1,7):
    ws=wb.create_sheet('%d年'%g)
    H=['番号','単元','漢字','種類','問題の文（【　】がまちがい）','正しい言葉','まちがいの言葉','使う','直したいこと']
    ws.append(H)
    for c in ws[1]: c.font=Font(bold=True,color='FFFFFF'); c.fill=PatternFill('solid',fgColor='4A6FA5'); c.alignment=Alignment(horizontal='center',vertical='center')
    n=0
    for r in d['recs']:
        if r['g']!=g: continue
        for typ in ('kei','on','oku','ji'):
            if typ not in r['p']: continue
            p=r['p'][typ]; it=parse(d['sent'][r['k']][p['s']])
            s,right,wrong=render(it,p,typ,r['k'])
            if typ=='ji': wrong=right+'（字の形）'
            n+=1
            ws.append([n,'%d %s'%(r['u'],r['un']),r['k'],NAME[typ],s,right,wrong,'○',''])
            for c in ws[ws.max_row]:
                c.fill=PatternFill('solid',fgColor=fills[typ]); c.border=Border(top=thin,bottom=thin,left=thin,right=thin)
                c.alignment=Alignment(vertical='center',wrap_text=(c.column in (2,5,9)))
    tot+=n
    for col,w in zip('ABCDEFGHI',(6,24,6,10,48,14,16,6,30)): ws.column_dimensions[col].width=w
    for row in ws.iter_rows(min_row=2):
        row[2].font=Font(size=14); row[4].font=Font(size=12)
    ws.freeze_panes='A2'; ws.auto_filter.ref='A1:I%d'%ws.max_row
    print(g,n)
print('tot',tot)
wb.save('/home/user/main/kanji-test-maker/まちがい探し_問題一覧_たたき台.xlsx')
