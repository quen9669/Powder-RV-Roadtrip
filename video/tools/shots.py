"""3D flyover shots. python tools/shots.py test NAME | render NAME a b step"""
import sys,os; sys.path.insert(0,'tools')
from terra import *
R=json.load(open('geo/runs.json'))
def run(k,n,i=0,mn=0): 
    l=[np.array(x[3])[:,:2] for x in R[k] if x[0]==n and x[2]=='LineString' and len(x[3])>mn]; return l[i]
# target: lat,lon,z ; cam: azimuth (compass, camera seen from target), dist m, z ; keys at t=0,1 (or more)
S={
'bigsky_wide':dict(t='bigsky',hi='bigsky',sec=7,k=[((45.2783,-111.4505,3150),75,5200,3300,40),((45.2783,-111.4505,3180),30,4300,3560,40)]),
'bigcouloir':dict(t='bigsky',hi='bigsky',sec=10,runs=[('bigsky','Big Couloir')],k=[((45.2796,-111.4490,3130),62,2300,3560,42),((45.2796,-111.4480,3140),88,1650,3330,42)],prog=(.18,.80)),
'targhee':dict(t='tetons',hi='grand',sec=10.6,k=[((43.7415,-110.8025,3000),285,13500,3130,40),((43.7415,-110.8025,3560),277,10800,3760,36)]),
'corbets':dict(t='tetons',hi='jackson',sec=11.6,runs=[('jackson',"Corbet's Couloir")],k=[((43.5960,-110.8676,3080),80,1500,3420,42),((43.5960,-110.8676,3060),56,980,3270,42)],prog=(.42,.86)),
'hobacks':dict(t='tetons',hi='jackson',sec=7,runs=[('jackson','Rendezvous Trail'),('jackson','North Hoback',1),('jackson','Middle Hoback'),('jackson','South Hoback')],k=[((43.5900,-110.8640,2750),112,5600,3150,40),((43.5900,-110.8630,2800),135,4600,3500,40)],prog=(.1,.9)),
'rustler':dict(t='alta',hi='alta',sec=8,runs=[('alta',"Alf's High Rustler")],k=[((40.5835,-111.6335,2830),24,1750,3150,42),((40.5835,-111.6333,2860),2,1300,3060,44)],prog=(.2,.8)),
'snowbird':dict(t='alta',hi='alta',sec=6,k=[((40.5610,-111.6455,3050),2,4700,3420,40),((40.5610,-111.6455,3080),22,3700,3560,40)]),
'grizzly':dict(t='snowbasin',hi='snowbasin',sec=10,runs=[('snowbasin','Grizzly Start'),('snowbasin','Grizzly Downhill'),('snowbasin','Grizzly Finish')],off=[0,.12,.62],k=[((41.2060,-111.8745,2450),62,4200,2850,42),((41.2060,-111.8740,2470),95,3300,3000,42)],prog=(.1,.85)),
'lamar':dict(t='lamar',hi=None,sec=10,k=[((44.8600,-110.1500,2330),302,15200,2380,42),((44.8600,-110.1500,2330),300,12200,2480,42)]),
'antelope':dict(kw=dict(haze=16000),t='antelope',hi=None,sec=7,k=[((40.9600,-112.2150,1500),335,11500,2300,40),((40.9600,-112.2150,1550),315,9500,2700,40)]),
'delirium':dict(t='sunshine',hi='fake:51.0755,-115.7535',sec=9,runs=[('sunshine','Delirium')],k=[((51.0762,-115.7525,2560),-24,1900,2900,42),((51.0762,-115.7525,2570),2,1450,2820,44)],prog=(.2,.8)),
'louise':dict(t='louise',hi='fake:51.4600,-116.1270',sec=9,runs=[('louise','E.R. 3'),('louise','Paradise Bowl',2),('louise','Whitehorn 1')],k=[((51.4600,-116.1290,2430),58,3850,2930,42),((51.4600,-116.1290,2410),50,3250,2960,42)],prog=(.1,.85)),
'open':dict(t='tetons',hi='grand',sec=10,k=[((43.7415,-110.8025,2950),104,12600,2500,36),((43.7415,-110.8025,3250),122,9000,3050,38)]),
'close':dict(t='tetons',hi='grand',sec=12,k=[((43.7415,-110.8025,3500),188,7000,4150,40),((43.7415,-110.8025,3300),165,10500,4650,40)]),
}
def fake(g,lat,lon,n=600,seed=3):
    c=loc(g,lat,lon); iu,iv=int(c[0]/10)-n//2,int(c[1]/10)-n//2; N=n*4
    d=cv2.resize(g['dem'][iv:iv+n,iu:iu+n],(N,N),interpolation=cv2.INTER_CUBIC); r=cv2.resize(g['rgb'][iv:iv+n,iu:iu+n],(N,N),interpolation=cv2.INTER_CUBIC)
    rng=np.random.default_rng(seed); nz=sum(cv2.GaussianBlur(rng.standard_normal((N,N)).astype(np.float32),(0,0),s)*s*w for s,w in((1.2,1.),(3,.9),(7,.8)))
    lum=r.mean(2); fo=np.clip((.52-lum)/.22,0,1); r=r*(1+nz*(.03+.07*fo))[...,None]
    g['p']=(d.astype(np.float32),np.clip(r,0,1.1).astype(np.float32),float(iu),float(iv)); g['pn']=N
def smooth(t): return t*t*(3-2*t)
def setup(n):
    s=S[n]; hi=s['hi']; fk=hi and hi.startswith('fake'); g=load(s['t'],None if fk else hi)
    if n=='antelope':
        r=g['rgb']; w=np.clip((r[...,1]-np.maximum(r[...,0],r[...,2]))/.05,0,1); w=cv2.GaussianBlur(w,(0,0),2)[...,None]; r[:]=r*(1-w)+np.array([.20,.36,.52],np.float32)*w
        z=(r.mean(2)<.03).astype(np.float32); z=cv2.GaussianBlur(cv2.dilate(z,np.ones((9,9))),(0,0),4)[...,None]; r[:]=r*(1-z)+np.array([.66,.76,.88],np.float32)*z
    if fk: fake(g,*map(float,hi[5:].split(',')))
    ov=None; pts=[]
    if s.get('runs'):
        L=[run(*r) for r in s['runs']]
        if n=='grizzly': L[2]=np.r_[L[1][-1:],L[2]]
        ov,pts=overlay(g,L)
        if 'off' in s:
            ov=None; o=s['off']+[1.]
            for i,l in enumerate(L):
                v,_=overlay(g,[l]); v[...,1]=o[i]+v[...,1]*(o[i+1]-o[i])
                if ov is None: ov=v
                else: m=v[...,0]<ov[...,0]; ov[m]=v[m]
    return s,g,ov,pts
def cam(s,g,t):
    e=.65*t+.35*smooth(t); a,b=s['k']; m=lambda p,q:p+(q-p)*e
    la,lo,z=[m(p,q) for p,q in zip(a[0],b[0])]; T=loc(g,la,lo); T[2]=z; az=math.radians(m(a[1],b[1])); d=m(a[2],b[2])
    C=np.array([T[0]+math.sin(az)*d,T[1]-math.cos(az)*d,m(a[3],b[3])]); return C,T,m(a[4],b[4])
def clear(s,g):
    r=[]
    for t in np.linspace(0,1,40):
        C,_,_=cam(s,g,t); j,i=int(C[1]/10),int(C[0]/10); h=g['dem'].shape[0]
        r.append(C[2]-g['dem'][j,i] if 0<=i<h and 0<=j<h else 9999)
    return min(r)
def frame(st,t,W=1920,H=1080):
    s,g,ov,p=st; C,T,f=cam(s,g,t); a,b=s.get('prog',(0,1)); pr=np.clip((t-a)/(b-a),0,1); pr=pr*1.03 if t>a else -1
    kw=s.get('kw',{}); return render(g,C,T,W=W,H=H,fov=f,ov=ov,prog=pr,**kw)
if __name__=='__main__':
    if sys.argv[1]=='test':
        rows=[]
        for n in sys.argv[3:]:
            st=setup(n); print(n,'clearance',round(float(clear(st[0],st[1]))),flush=True)
            rows.append(np.hstack([frame(st,t,640,360)[0] for t in (0,.5,1)])); G.clear()
        cv2.imwrite(sys.argv[2],np.clip(np.vstack(rows)*255,0,255).astype(np.uint8),[1,88])
    else:
        n=sys.argv[2]; a,b=int(sys.argv[3]),int(sys.argv[4]); st=setup(n); N=int(st[0]['sec']*24); os.makedirs(f'fly/{n}',exist_ok=True)
        for i in range(a,min(b,N)):
            fn=f'fly/{n}/{i:04d}.jpg'
            if os.path.exists(fn): continue
            o,d,_=frame(st,i/(N-1),2304,1296); o=cv2.resize(o,(1920,1080),interpolation=cv2.INTER_AREA); C,T,f=cam(st[0],st[1],i/(N-1)); c=(np.array([C[0],C[1],C[2]*1.12]),look((C[0],-C[1],C[2]*1.12),(T[0],-T[1],T[2]*1.12)),960/math.tan(math.radians(f)/2)); cv2.imwrite(fn+'.tmp.jpg',np.clip(o*255,0,255).astype(np.uint8),[1,95]); os.rename(fn+'.tmp.jpg',fn)
            L=[[round(v,1) for v in project(p[int(len(p)*q)],c)] for p in st[3] for q in (0,.5,.98)]
            open(f'fly/{n}/pts.jsonl','a').write(json.dumps([i,L])+'\n')
        print(n,'done')

