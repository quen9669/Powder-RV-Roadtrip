import sys,os; sys.path.insert(0,'tools')
from rmap import *
IT=['barbecue-xxl-supreme','bison-gay','loup-receveur','aigle-chauve','why-are-you-gay']
PL={1:['CALGARY','GREAT FALLS','BIG SKY','GRAND TARGHEE','JACKSON HOLE','ALTA · SNOWBIRD'],2:['CALGARY','SUNSHINE','LAMAR VALLEY','BIG SKY','GRAND TARGHEE','JACKSON HOLE'],3:['CALGARY','BIG SKY','GRAND TARGHEE','JACKSON HOLE','ALTA · SNOWBIRD','SNOWBASIN'],4:['CALGARY','BIG SKY','GRAND TARGHEE','JACKSON HOLE','SUNSHINE','LAKE LOUISE'],5:['CALGARY','SUNSHINE','BIG SKY','GRAND TARGHEE','JACKSON HOLE','ALTA · SNOWBIRD','SNOWBASIN'],0:['CALGARY']}
PLACES['LAMAR VALLEY']=(-110.22,44.895); PLACES['SNOWBASIN']=(-111.857,41.19)
AN={'BIG SKY':'l','GRAND TARGHEE':'r','JACKSON HOLE':'l','SUNSHINE':'r','LAKE LOUISE':'l','CALGARY':'l','SNOWBASIN':'l','ALTA · SNOWBIRD':'l','LAMAR VALLEY':'l','GREAT FALLS':'l'}
BG=(.030,.095,.205); SEC={'0':10,'1':13,'2':10,'3':11,'4':14,'5':12.5}.get(sys.argv[1],10); N_=int(SEC*24)
def go(k,frames,W=1920,H=1080,test=False):
    g=build(); segs=[]; e=np.minimum(np.arange(N),np.arange(N)[::-1])/330.; e=np.clip(e,0,1); e=e*e*(3-2*e); e=np.minimum(e[:,None],e[None])[...,None].astype(np.float32)
    P_=list(g['p']); P_[1]=P_[1]*e+np.array(BG,np.float32)*(1-e); P_[0]=P_[0]*e[...,0]; g['p']=tuple(P_)
    if k: segs,_=route(IT[k-1])
    else:
        for n in (4,3,2,1,0): segs+=route(IT[n])[0]
    ov,q,_=ovl(g,segs); al=np.vstack([np.vstack(route(i)[0]) for i in IT]); lo,hi=q.min(0)*2.5,q.max(0)*2.5; sc=max(.72,(hi[1]-lo[1])/7170)
    cx=al.mean(0)[0]*2.5; cy=(lo[1]+hi[1])/2; out=[]; at={}
    for n in PL[k]:
        p=cell(*PLACES[n])[0]; d=np.hypot(*(q-p).T); at[n]=float(np.argmax(d<max(28,d.min()+3)))/len(q)
    print(k,{a:round(b,2) for a,b in at.items()},flush=True); fo=font('barlow-condensed-600',round(34*W/1920))
    k_=np.hanning(int(len(q)*.10)|1); k_/=k_.sum(); pd_=len(k_)//2; HS=np.c_[[np.convolve(np.pad(q[:,j],(pd_,pd_),'edge'),k_,'valid') for j in (0,1)]].T
    ease_=lambda x:min(max(x,0),1)*.5+.5*ease(x)
    for i in frames:
        fn=f'fly/map{k}/{i:04d}.jpg'
        if not test and os.path.exists(fn): continue
        t=i/(N_-1); pr=ease_(t/.76)*1.02 if t>0 else -1
        u=np.clip(pr-.02,0,1); w=1. if k==0 else ease((t-.20)/.46); h=[np.interp(u*(len(q)-1),np.arange(len(q)),HS[:,j])*2.5 for j in (0,1)]
        dr=1-t; ox,oy=cx-1250*sc,cy+430*sc
        tx=h[0]*(1-w)+ox*w-900*(1-w); ty=h[1]*(1-w)+oy*w+150*(1-w); bk=(3700+300*t)*(1-w)+(6300-600*dr)*sc*w; hz_=(5600+400*t)*(1-w)+(15600-1200*dr)*sc*w
        c=(tx,ty+bk,hz_); tg=(tx,ty,0)
        o,d,cp=render(g,c,tg,W=W,H=H,fov=42,ve=1.,haze=60000,hazecol=BG,skyT=BG,skyH=BG,ov=ov,prog=pr,lc=(.93,.10,.20),glow=.55,det=0.)
        im=Image.fromarray((np.clip(o[:,:,::-1],0,1)*255).astype(np.uint8)).convert('RGBA')
        for n in PL[k]:
            a,b=cell(*PLACES[n])[0]; z=g['p'][0][int(b),int(a)]; x,y,_=project((a*2.5,b*2.5,z),cp,W,H,1.)
            al_=1 if n=='CALGARY' else ease((pr-at[n]+.01)/.05); label(im,(x,y),n,fo,al_,AN[n],sp=3*W/1920)
        im=np.array(im.convert('RGB'))[:,:,::-1]
        if test: out.append(im)
        else: os.makedirs(f'fly/map{k}',exist_ok=True); cv2.imwrite(fn+'.tmp.jpg',im,[1,95]); os.rename(fn+'.tmp.jpg',fn)
    return out
if __name__=='__main__':
    if sys.argv[1]=='test': cv2.imwrite('work/maps.jpg',np.vstack([np.hstack(go(k,[int(q*N_) for q in (.08,.25,.45,.65,.98)],640,360,True)) for k in map(int,sys.argv[2:])]))
    else: go(int(sys.argv[1]),range(N_)); print('map',sys.argv[1],'done')
