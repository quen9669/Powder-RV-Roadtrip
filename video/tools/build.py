import sys; sys.path[:0]=['tools','work']
import edl; from comp import *; from edl import B,vd
SNOW=Snow()
def timeline():
    t=0.; T=[]
    for b in B:
        g=b.get('gap',.35); vt=b['pre']; vs=[]
        for v in b['vo']: vs.append((v,vt)); vt+=vd(v)+g
        ve=(vt-g) if b['vo'] else b['pre']; dur=round((ve+b['post'])*FPS)/FPS; sh=[]; fx=sum(s[1] or 0 for s in b['shots']); fr=[s for s in b['shots'] if s[1] is None]; rem=max(dur-fx,0)/max(len(fr),1); x=0
        if fr and rem<1.6: k=max(dur-1.6*len(fr),1)/max(fx,.1) if fx else 1; rem=1.6 if fx else rem
        else: k=1
        for i,s in enumerate(b['shots']):
            d=s[1]*k if s[1] else rem; e=dur if i==len(b['shots'])-1 else x+d; sh.append((s[0],round(x*FPS),round(e*FPS),s[2])); x=e
        ov=[]
        for o in b['ov']:
            f,a,d=o; a=(b['pre']+float(a[1:])) if isinstance(a,str) else a; ov.append((f,a,(dur-a) if d is None else min(d,dur-a)))
        T.append(dict(b=b,t=t,dur=dur,vo=vs,ve=ve,shots=sh,ov=ov)); t+=dur
    return T
class Shot:
    def __init__(s,sh):
        s.src,s.a,s.b,s.o=sh; s.f=s.src[2](); s.N=s.b-s.a; s.k=s.src[0]
        if s.k=='clip': s.f.setup(s.N+(20 if s.f.av/(s.N+21.)>=.42 else 0))
    def __call__(s,n,gn):
        a=s.f(n,s.N); o=s.o; a=grade(a,gn,o.get('exp',1),o.get('sat',1),o.get('warm',0),{'map':.5,'fly':.9}.get(o.get('kind',s.k),1.),'card' if s.k=='card' else 'clip')
        if o.get('snow'): a=SNOW(a,gn/FPS,o['snow'])
        if o.get('fi'): a=a*ease(n/FPS/o['fi'])
        return a
def frames(T,i,idx=None):
    t=T[i]; g0=round(t['t']*FPS); n=round(t['dur']*FPS); ov=[(f(),a,d) for f,a,d in t['ov']]; cur=None; prev=None; ps=(T[i-1]['shots'][-1] if i else None)
    for k in (idx if idx is not None else range(n)):
        j=next(j for j,s in enumerate(t['shots']) if k<s[2] or j==len(t['shots'])-1); s=t['shots'][j]
        if cur is None or cur[0]!=j:
            tr=s[3].get('tr',0); q=t['shots'][j-1] if j else ps
            old=cur; cur=(j,Shot(s)); prev=None
            if tr and q is not None and (k-s[1])<tr*FPS: prev=(old[1] if (old and j) else Shot(q))
        sh=cur[1]; m=k-s[1]; a=sh(m,g0+k); tr=s[3].get('tr',0)*FPS
        if prev is not None:
            if m<tr: e=ease((m+1)/(tr+1)); a=a*e+prev(prev.N+m,g0+k)*(1-e)
            else: prev=None
        for o,st,d in ov:
            u=k/FPS-st
            if 0<=u<d: a=o(a,u,d)
        fo=s[3].get('fo')
        if fo: a=a*ease((n-k)/FPS/fo)
        yield k,(np.clip(a,0,1)*255+.5).astype(np.uint8)
def render(i):
    import subprocess
    T=timeline(); b=T[i]['b']['id']; out=f'chunks/{i:02d}_{b}.mp4'
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1920x1080','-r','24','-i','-','-c:v','libx264','-preset','veryfast','-crf','13','-threads','1','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=out_color_matrix=bt709:out_range=tv',out+'.tmp.mp4'],stdin=subprocess.PIPE)
    for k,a in frames(T,i): p.stdin.write(a.tobytes())
    p.stdin.close(); p.wait(); os.rename(out+'.tmp.mp4',out); print('done',i,b,round(T[i]['dur'],1),flush=True)
def sheet(i,step=1.5):
    T=timeline(); n=round(T[i]['dur']*FPS); idx=list(range(8,n,int(step*FPS))); r=[]
    for k,a in frames(T,i,idx): c=cv2.resize(a,(480,270),interpolation=cv2.INTER_AREA); cv2.putText(c,f"{T[i]['b']['id']} {k/FPS:.1f}",(6,16),0,.45,(0,255,255),1); r.append(c)
    return r
if __name__=='__main__':
    m=sys.argv[1]; T=timeline()
    if m=='chk':
        for t in T:
            for s in t['shots']:
                if s[0][0]=='clip':
                    c=s[0][2](); n=s[2]-s[1]; st=c.av/(n+21.); print(t['b']['id'],s[0][1][-30:],'dur',round(n/FPS,1),'scene→',round(c.end,1),'step',round(min(c.max,st),2),'***' if st<.42 else '')
    elif m=='tl':
        for i,t in enumerate(T): print(i,t['b']['id'],f"{t['t']:.1f}",f"{t['dur']:.1f}",[(s[0][1][-22:],round((s[2]-s[1])/FPS,1)) for s in t['shots']])
        print('TOTAL',T[-1]['t']+T[-1]['dur'])
    else:
        from concurrent.futures import ProcessPoolExecutor as E; nw=int(os.environ.get('NW','4')); ids=[i for i,t in enumerate(T) if m=='all' or t['b']['id'] in sys.argv[3:] or len(sys.argv)<4]
        with E(nw) as e:
            if m=='sheet':
                r=sum(e.map(sheet,ids),[]); 
                while len(r)%4: r.append(np.zeros((270,480,3),np.uint8))
                cv2.imwrite(sys.argv[2],np.vstack([np.hstack(r[k:k+4]) for k in range(0,len(r),4)]),[1,82])
            else: os.makedirs('chunks',exist_ok=True); list(e.map(render,ids))
