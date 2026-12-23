import cv2,json,sys,numpy as np,os
from concurrent.futures import ProcessPoolExecutor as E
cv2.setNumThreads(1)
def go(a):
    n,s,e=a; v=cv2.VideoCapture(f'clips/{n}.mp4'); f=v.get(5); D=v.get(7); e=min(e*f,D); v.set(1,int(s*f)); p=None; c=[]; k=int(s*f); ds=[]
    while k<e:
        ok,i=v.read()
        if not ok: break
        g=cv2.resize(i,(48,27),interpolation=cv2.INTER_AREA).astype(np.float32); 
        if p is not None: ds.append((k,float(np.abs(g-p).mean())))
        p=g; k+=1
    x=np.array([d for _,d in ds]); 
    for j,(k,d) in enumerate(ds):
        m=np.median(x[max(0,j-12):j+13]); 
        if d>9 and d>4*m+3: c.append(round(k/f,3))
    # slow dissolves: compare 0.6 s apart later by eye
    return n,s,e/f,c
J=[('ia_yell-minute-out-in-it-six-days-along-the-northern-range',0,999),('ia_yell-snow-day',0,999),('ia_yell-in-depth-bison',98,160),('ia_yell-in-depth-bison',372,395),('ia_yell-in-depth-the-northern-range',108,212),('ia_yell-in-depth-the-northern-range',290,345),('ia_yell-elk-an-icon-of-the-west',335,445),('ia_yell-elk-an-icon-of-the-west',836,900),('ia_yell-winter-backcountry-safety',186,345),('ia_yell-minute-out-in-it-the-chase',0,999)]+[(n,0,60) for n in ('ia_yell-bison-in-snow-close-up','ia_yell-bison-in-snow-pair','ia_yell-bison-on-road','ia_yell-snow-blowing','ia_yell-snow-falling','ia_yell-snow-falling-on-branch','cv_campervan-driving-on-snow','cv_curvy-road-in-a-snow-covered-forest','cv_cinematic-snowy-mountains')]
r={}
with E(2) as e:
    for n,s,t,c in e.map(go,J): r.setdefault(n,[]).append([s,round(t,2)]+[c]); print(n[-22:],s,round(t,1),c,flush=True)
json.dump(r,open('work/scenes.json','w'))
