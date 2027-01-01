import numpy as np, json
from PIL import Image, ImageDraw, ImageFont, ImageFilter
G={}
for g in range(1,7):
    for l in open('/home/user/main/kanji-test-maker/units%d.txt'%g):
        for c in l.strip().split('：')[1].split(): G[c]=g
F=ImageFont.truetype('/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf',56)
def vec(c,blur):
    im=Image.new('L',(64,64),0); d=ImageDraw.Draw(im); d.text((4,0),c,font=F,fill=255)
    im=im.filter(ImageFilter.GaussianBlur(blur)); a=np.asarray(im,float).ravel(); a-=a.mean(); return a/np.linalg.norm(a)
cs=list(G)
V={b:np.array([vec(c,b) for c in cs]) for b in (1.5,)}
M=V[1.5]@V[1.5].T
out={}
for i,c in enumerate(cs):
    o=np.argsort(-M[i])
    L=[(cs[j],round(float(M[i,j]),3)) for j in o[1:9] if G[cs[j]]<=G[c]]
    out[c]=L[:6]
json.dump(out,open('cand.json','w'),ensure_ascii=False)
for c in "待間末券績復清官義講紙問持":
    print(c,G[c],out[c])
