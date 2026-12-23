# motion QA: python tools/qa.py out.jpg step file...   → contact sheet + frozen/black/jump report
import cv2,sys,numpy as np
cv2.setNumThreads(1); R=[]; st=float(sys.argv[2])
for f in sys.argv[3:]:
    v=cv2.VideoCapture(f); p=None; k=0; d=[]; lum=[]; n=int(v.get(7))
    while 1:
        ok,i=v.read()
        if not ok: break
        s=cv2.resize(i,(160,90),interpolation=cv2.INTER_AREA).astype('f4'); lum.append(s.mean())
        if p is not None: d.append(np.abs(s-p).mean())
        p=s
        if k%int(st*24)==int(st*12): c=cv2.resize(i,(384,216),interpolation=cv2.INTER_AREA); cv2.putText(c,f"{f.split('/')[-1][:-4]} {k/24:.1f}",(6,16),0,.45,(0,255,255),1); R.append(c)
        k+=1
    d=np.array(d); m=np.median(d); fr=d<.12; run=best=0
    for q in fr: run=run+1 if q else 0; best=max(best,run)
    print(f.split('/')[-1],'frames',k,'med motion',round(float(m),2),'longest freeze',best,'fr | cuts at',[round(j/24,1) for j in range(1,len(d)) if d[j]>6 and d[j]>4*np.median(d[max(0,j-10):j+10])],'| clipped/black frames',sum(l<3 for l in lum),'| lum',round(float(np.mean(lum))))
while len(R)%5: R.append(R[0]*0)
cv2.imwrite(sys.argv[1],np.vstack([np.hstack(R[k:k+5]) for k in range(0,len(R),5)]),[1,85])
