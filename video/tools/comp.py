"""Compositor: shots -> graded 1920x1080@24 frames with overlays."""
import cv2,numpy as np,json,os,sys,math,glob,functools
from PIL import Image,ImageDraw,ImageFont
cv2.setNumThreads(1); W,H,FPS=1920,1080,24
NAVY=(10,49,97); RED=(179,25,66); WHITE=(255,255,255)
def ease(x): x=min(max(x,0.),1.); return x*x*(3-2*x)
def out3(x): x=min(max(x,0.),1.); return 1-(1-x)**3
@functools.lru_cache(None)
def font(n,s): return ImageFont.truetype(f'fonts/{n}.ttf',s)
BC6,BC7,BC5,B4,B5,B6='barlow-condensed-600','barlow-condensed-700','barlow-condensed-500','barlow-400','barlow-500','barlow-600'
# ---------- sources ----------
SCN=json.load(open('work/scenes.json')) if os.path.exists('work/scenes.json') else {}
class Clip:
    """source footage: never crosses a cut of the source film; slows down (optical flow) when the scene is short"""
    def __init__(s,name,t,speed=None,zoom=(1.,1.),pan=(0,0),flip=False,sharp=.45,to=None,rot=0):
        s.v=cv2.VideoCapture(f'clips/{name}.mp4' if os.path.exists(f'clips/{name}.mp4') else glob.glob(f'ph/{name}.*')[0]); s.f=s.v.get(5); s.nm=name; s.t=t
        end=s.v.get(7)/s.f
        for a,z,c in SCN.get(name,[]):
            if a<=t<z: end=min([x for x in c if x>t+.05]+[z])
        s.end=min(end,to or 1e9); s.i0=int(round(t*s.f))+1; s.av=int(s.end*s.f)-s.i0-1; s.max=1. if speed is None else speed*s.f/FPS; s.step=None; s.z=zoom; s.p=pan; s.flip=flip; s.sharp=sharp; s.v.set(1,s.i0); s.cur=-1; s.a=s.b=None; s.fl=None; s.dis=None
    def setup(s,N): s.step=min(s.max,s.av/(N+1.)); s.ext=s.av/(N+1.); return s.step
    def _next(s):
        ok,im=s.v.read(); s.a=s.b; s.cur+=1; s.fl=None
        if ok: s.b=im
    def __call__(s,n,N):
        if s.step is None: s.setup(N)
        x=min(n*s.step,s.av-1); k=int(x); fr=x-k; need=k+(1 if fr>.03 else 0)
        if need-s.cur>40: s.v.set(1,s.i0+k); s.cur=k-1
        while s.cur<max(need,0): s._next()
        if fr>.03 and s.a is not None:
            if s.fl is None:
                s.dis=s.dis or cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); g=[cv2.cvtColor(cv2.resize(i,(960,540),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY) for i in (s.a,s.b)]
                h,w=s.a.shape[:2]; up=lambda F:cv2.resize(F,(w,h),interpolation=cv2.INTER_LINEAR)*np.float32([w/960,h/540]); s.fl=(up(s.dis.calc(g[0],g[1],None)),up(s.dis.calc(g[1],g[0],None))); s.g=np.dstack(np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32)))
            A=cv2.remap(s.a,s.g-s.fl[0]*fr,None,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); Bq=cv2.remap(s.b,s.g-s.fl[1]*(1-fr),None,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); im=cv2.addWeighted(A,1-fr,Bq,fr,0)
        else: im=s.b if need==k else s.a
        h,w=im.shape[:2]; e=n/max(N-1,1); z=s.z[0]+(s.z[1]-s.z[0])*e
        sc=max(W/w,H/h)*z; cx=w/2+s.p[0]*w*(.5-1/(2*z)); cy=h/2+s.p[1]*h*(.5-1/(2*z)); M=np.float32([[sc,0,W/2-cx*sc],[0,sc,H/2-cy*sc]])
        o=cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_CUBIC if sc>1 else cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)/255
        if s.sharp and sc>1.15: o=o+(o-cv2.GaussianBlur(o,(0,0),1.6))*s.sharp
        return o[:,::-1] if s.flip else o
class Fly:
    def __init__(s,name,t0=0.,rate=1.): s.d=f'fly/{name}'; s.n=len(glob.glob(s.d+'/????.jpg')); s.t0=int(t0*FPS); s.r=rate; s.last=0
    def __call__(s,n,N):
        if not s.n: return np.full((H,W,3),.4,np.float32)
        x=s.t0+n*s.r; i=min(int(x),s.n-1); s.last=i; a=cv2.imread(f'{s.d}/{i:04d}.jpg').astype(np.float32)/255
        fr=x-int(x)
        if fr>.02 and i+1<s.n: a=a*(1-fr)+cv2.imread(f'{s.d}/{i+1:04d}.jpg').astype(np.float32)/255*fr
        if x>s.n-1:   # keep breathing if narration outlasts the flight
            z=1+.012*(x-s.n+1)/FPS; M=np.float32([[z,0,W/2*(1-z)],[0,z,H/2*(1-z)]]); a=cv2.warpAffine(a,M,(W,H),flags=cv2.INTER_LINEAR)
        return a
class Photo:
    """2.5-D move through a monocular depth map"""
    def __init__(s,name,z=(1.06,1.14),pan=((0,0),(0,0)),par=16,dirn=(1,0),center=(.5,.5)):
        f=[x for x in glob.glob(f'ph/{name}.*') if x[-3:].lower() in('jpg','peg','png')][0]; im=cv2.imread(f); h,w=im.shape[:2]
        sc=max(W/w,H/h)*1.0; tw=int(max(w*sc,W)*1.25); th=int(tw*h/w); im=cv2.resize(im,(tw,th),interpolation=cv2.INTER_AREA if tw<w else cv2.INTER_CUBIC); s.im=im.astype(np.float32)/255
        d=cv2.imread(f'ph/depth/{name}.png',0); d=cv2.resize(d,(tw,th),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255 if d is not None else np.zeros((th,tw),np.float32)
        d=cv2.dilate(d,np.ones((9,9))); s.d=cv2.GaussianBlur(d,(0,0),5); s.z,s.pan,s.par,s.dr,s.c=z,pan,par,dirn,center; s.tw,s.th=tw,th
        s.gx,s.gy=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
    def __call__(s,n,N):
        e=n/max(N-1,1); e=.7*e+.3*ease(e); z=s.z[0]+(s.z[1]-s.z[0])*e; base=max(W/s.tw,H/s.th)*z; vw,vh=W/base,H/base
        px=s.pan[0][0]+(s.pan[1][0]-s.pan[0][0])*e; py=s.pan[0][1]+(s.pan[1][1]-s.pan[0][1])*e
        cx=s.tw*s.c[0]+px*(s.tw-vw)/2; cy=s.th*s.c[1]+py*(s.th-vh)/2; cx=min(max(cx,vw/2),s.tw-vw/2); cy=min(max(cy,vh/2),s.th-vh/2)
        X=(s.gx-W/2)/base+cx; Y=(s.gy-H/2)/base+cy; D=cv2.remap(s.d,X,Y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)-.35
        k=(e-.5)*2*s.par/base; X=X-D*k*s.dr[0]-(s.gx-W/2)/base*D*.03*(e-.5)*2; Y=Y-D*k*s.dr[1]-(s.gy-H/2)/base*D*.03*(e-.5)*2
        return cv2.remap(s.im,X,Y,cv2.INTER_LINEAR if base<1.3 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
class Solid:
    def __init__(s,c=(6,22,48)):
        yy,xx=np.mgrid[0:H,0:W].astype(np.float32); r=np.hypot((xx-W*.5)/W,(yy-H*.45)/H); s.a=(np.array(c[::-1],np.float32)/255)[None,None]*(1.25-r[...,None]*1.1)
    def __call__(s,n,N): return s.a.copy()
# ---------- look ----------
_yy,_xx=np.mgrid[0:H,0:W].astype(np.float32); VIG=(1-.30*np.clip(np.hypot((_xx-W/2)/(W*.62),(_yy-H/2)/(H*.72)),0,1.3)**2.6)[...,None]
_r=np.random.default_rng(7); GR=[cv2.GaussianBlur(_r.standard_normal((H+64,W+64)).astype(np.float32),(0,0),.7)[...,None] for _ in range(3)]
def grade(a,n,exp=1.,sat=1.,warm=0.,con=1.,kind='clip'):
    if exp!=1: a=a*exp
    L=(a[...,0]*.11+a[...,1]*.59+a[...,2]*.30)[...,None]
    if sat!=1: a=L+(a-L)*sat
    if warm: a=a*np.array([1-.10*warm,1.,1+.09*warm],np.float32)
    a=np.clip(a,0,1.6); a=np.where(a>.82,.82+.18*(1-np.exp(-(a-.82)/.18)),a)          # highlight shoulder
    x=a; a=x+(x*x*(3-2*x)-x)*.34*con                                                    # gentle S
    L=np.clip(L,0,1); sh=(1-L)**2.2; hi=L**2
    a=a+sh*np.array([.030,.006,-.012],np.float32)+hi*np.array([-.014,.0,.010],np.float32)  # navy shadows, warm snow
    if kind!='card':
        s=cv2.resize(a,(W//8,H//8),interpolation=cv2.INTER_AREA); b=cv2.GaussianBlur(np.clip(s-.72,0,1),(0,0),9); a=a+cv2.resize(b,(W,H),interpolation=cv2.INTER_LINEAR)*.16
    a=a*VIG; g=GR[n%3]; ox,oy=(n*37)%64,(n*53)%64; return a+g[oy:oy+H,ox:ox+W]*.0125*(1.15-L)
class Snow:
    def __init__(s,k=170,seed=1,wind=1.):
        r=np.random.default_rng(seed); s.p=r.random((k,2)); s.z=r.random(k)**2.2; s.ph=r.random(k)*6.28; s.w=wind
    def __call__(s,a,t,al=1.):
        m=np.zeros((H//2,W//2),np.float32)
        for (x,y),z,p in zip(s.p,s.z,s.ph):
            v=.05+.16*z; X=((x+s.w*(.03+.06*z)*t+.012*math.sin(p+t*(.6+z)))%1.1-.05)*W/2; Y=((y+v*t)%1.1-.05)*H/2; r=.7+3.4*z**3
            cv2.circle(m,(int(X*16),int(Y*16)),int(r*16),.30+.45*(1-z),-1,cv2.LINE_AA,4)
        m=cv2.resize(cv2.GaussianBlur(m,(0,0),1.0),(W,H),interpolation=cv2.INTER_LINEAR)[...,None]*al; return a*(1-m)+m*np.array([1,.985,.96],np.float32)
# ---------- overlays (PIL RGBA -> premultiplied float) ----------
def spaced(d,x,y,t,f,fill,sp=0,anchor='l'):
    w=sum(d.textlength(c,font=f)+sp for c in t)-sp
    if anchor=='c': x-=w/2
    if anchor=='r': x-=w
    for c in t: d.text((x,y),c,font=f,fill=fill); x+=d.textlength(c,font=f)+sp
    return w
def layer(): L=Image.new('RGBA',(W,H),(0,0,0,0)); return L,ImageDraw.Draw(L)
def put(a,L,al=1.,dx=0,dy=0,sh=.55):
    if al<=.003: return a
    A=np.asarray(L).astype(np.float32)/255; al_=A[...,3]; ys=np.where(al_.max(1)>0)[0]
    if len(ys)==0: return a
    xs=np.where(al_.max(0)>0)[0]; m=26; y0,y1,x0,x1=max(ys[0]-m,0),min(ys[-1]+m,H),max(xs[0]-m,0),min(xs[-1]+m,W); C=A[y0:y1,x0:x1]; c=C[...,:3][...,::-1]; k=C[...,3]
    if dx or dy: M=np.float32([[1,0,dx],[0,1,dy]]); c=cv2.warpAffine(c,M,c.shape[1::-1]); k=cv2.warpAffine(k,M,k.shape[1::-1])
    R=a[y0:y1,x0:x1]
    if sh: s=cv2.GaussianBlur(k,(0,0),9)[...,None]*sh*al; R=R*(1-s)+np.array([.10,.05,.02],np.float32)*s*.5
    k=(k*al)[...,None]; a[y0:y1,x0:x1]=R*(1-k)+c*k; return a
def star(d,x,y,r,fill=(255,255,255,255)): d.polygon([(x+(r if k%2==0 else r*.40)*math.sin(k*math.pi/5),y-(r if k%2==0 else r*.40)*math.cos(k*math.pi/5)) for k in range(10)],fill=fill)
BLUE=(72,128,214); REDL=(222,42,78)
def tri(L,x,y,w,h,al=255,mode=None):
    """accent: star between a blue and a red rule (h small) / star over a red bar (vertical)"""
    S=3; ww,hh=(int(w+90),int(max(h*3+8,40)+40)); T=Image.new('RGBA',(ww*S,hh*S),(0,0,0,0)); d=ImageDraw.Draw(T); o=20
    if h>w: d.rectangle((o*S,(o+24)*S,(o+w)*S-1,(o+h*3+6)*S),fill=RED+(al,)); star(d,(o+w/2)*S,(o+8)*S,10*S)
    elif mode=='l' or w<100: star(d,(o+13)*S,(o+13)*S,13*S); d.rectangle(((o+36)*S,(o+11)*S,(o+36+w*.5)*S,(o+15)*S),fill=BLUE+(al,)); d.rectangle(((o+36+w*.5)*S,(o+11)*S,(o+36+w)*S,(o+15)*S),fill=REDL+(al,)) 
    else: c=w/2; star(d,(o+c)*S,(o+13)*S,14*S); d.rectangle((o*S,(o+11)*S,(o+c-26)*S,(o+15)*S),fill=BLUE+(al,)); d.rectangle(((o+c+26)*S,(o+11)*S,(o+w)*S,(o+15)*S),fill=REDL+(al,))
    L.alpha_composite(T.resize((ww,hh),Image.LANCZOS),(int(x-o),int(y-o)))
def fio(t,T,a=.6,b=.5): return ease(t/a)*ease((T-t)/b)
_lg=(np.clip((_yy-H*.62)/(H*.38),0,1)**1.3*np.clip(1.25-_xx/(W*.72),0,1))[...,None]
_lr=(np.clip((_yy-H*.78)/(H*.22),0,1)*np.clip((_xx-W*.45)/(W*.4),0,1))[...,None]
def scrim(a,m,al,k): k=m*(k*al); return a*(1-k)+np.array([.16,.07,.02],np.float32)*k
class Lower:
    """lower third: place + fact"""
    def __init__(s,title,sub,x=110,y=868):
        s.L,d=layer(); tri(s.L,x,y+6,7,26); spaced(d,x+30,y-8,title.upper(),font(BC6,64),WHITE+(255,),2.5); spaced(d,x+31,y+62,sub,font(B5,30),(236,242,250,255),.6)
    def __call__(s,a,t,T): e=out3(t/.8); a=scrim(a,_lg,fio(t,T),.62); return put(a,s.L,fio(t,T),dx=-22*(1-e))
class Quote:
    def __init__(s,l1,l2='',y=840):
        s.L,d=layer(); spaced(d,W/2,y,l1.upper(),font(BC6,58),WHITE+(255,),5,'c'); 
        if l2: spaced(d,W/2,y+76,l2,font(B5,28),(226,234,245,255),.8,'c')
    def __call__(s,a,t,T): a=scrim(a,np.clip((_yy-H*.6)/(H*.4),0,1)[...,None],fio(t,T,1,.8),.6); return put(a,s.L,fio(t,T,1,.8))
class RunTag:
    """label pinned to a run line in a flyover"""
    def __init__(s,fly,line,q,title,sub,side=1,dy=-90,t0=0.,r=1):
        s.r=r
        s.P={}; 
        pf=f'fly/{fly}/pts.jsonl'
        for l in (open(pf) if os.path.exists(pf) else ['[0,'+str([[960,540,1]]*12)+']']): i,L=json.loads(l); s.P[i]=L[line*3+q] if not isinstance(L[0][0],list) else L[line][q]
        s.ti,s.su,s.sd,s.dy,s.t0,s.n=title,sub,side,dy,int(t0*FPS),max(s.P); s.w=None
        L,d=layer(); f=font(BC6,46); g=font(B5,25); s.w=int(max(sum(d.textlength(c,font=f)+2 for c in title.upper()),d.textlength(sub,font=g)))+36
        s.C=Image.new('RGBA',(s.w,104),(8,30,66,205)); d=ImageDraw.Draw(s.C); d.rectangle((0,0,6,104),fill=RED+(255,)); spaced(d,22,4,title.upper(),f,WHITE+(255,),2); d.text((23,62),sub,font=g,fill=(214,226,242,255))
    def __call__(s,a,t,T,i=0):
        i=min(s.t0+int((t*FPS+i)*s.r),s.n); p=s.P.get(i); al=fio(t,T,.5,.5)
        if p is None or al<=0: return a
        x,y=p[0],p[1]; bx=x+s.sd*120; by=y+s.dy; L,d=layer(); e=out3(t/.6)
        d.line((x,y,x+(bx-x)*e,y+(by-y)*e),fill=WHITE+(235,),width=2); d.ellipse((x-7,y-7,x+7,y+7),fill=WHITE+(255,)); d.ellipse((x-4,y-4,x+4,y+4),fill=RED+(255,))
        cx=int(bx if s.sd>0 else bx-s.w); 
        if e>.5: L.alpha_composite(s.C,(max(20,min(W-s.w-20,cx)),max(20,int(by-52))))
        return put(a,L,al,sh=.3)
class Chapter:
    """map opener: number, code name, key numbers counting up"""
    def __init__(s,n,name,facts): s.n,s.name,s.f=n,name,facts
    def __call__(s,a,t,T):
        L,d=layer(); x=120; al=fio(t,T,.7,.5)
        tri(L,x,232,64,7); spaced(d,x,276,f'ITINÉRAIRE',font(BC5,40),(200,214,234,255),9); spaced(d,x-6,300,str(s.n),font(BC7,230),WHITE+(255,),0)
        y=566
        for l in s.name: spaced(d,x,y,l,font(BC6,64),WHITE+(255,),1.5); y+=70
        y+=26; e=out3((t-.8)/2.2)
        for v,u in s.f:
            tx=f'{int(round(v*e)):,}'.replace(',',' '); w=spaced(d,x,y,tx,font(BC7,60),WHITE+(255,),1); spaced(d,x+w+14,y+25,u,font(B5,27),(200,214,234,255),.4); y+=72
        return put(a,L,al,sh=.25)
_pcm=(.62*np.clip((W*.92-_xx)/(W*.34),0,1)**.8+.06)[...,None].astype(np.float32)
class ProsCons:
    def __init__(s,pro,con,tp=.6,tc=None): s.p,s.c,s.tp,s.tc=pro,con,tp,tc
    def __call__(s,a,t,T):
        al=fio(t,T,.6,.5); xL,xR=130,850; y0=300
        q=_pcm*al; a=a*(1-q)+np.array([.17,.075,.02],np.float32)*q
        for x,ti,it,c,t0 in((xL,'LES PLUS',s.p,BLUE,s.tp),(xR,'LES MOINS',s.c,REDL,s.tc)):
            t0=[x_+.3 for x_ in t0]; e=out3((t-t0[0])/.7)
            if e<=0: continue
            L,d=layer(); d.rectangle((x,y0,x+84,y0+9),fill=c+(255,)); spaced(d,x,y0+26,ti,font(BC7,92),WHITE+(255,),4)
            a=put(a,L,al*e,dy=int(18*(1-e)),sh=.4); y=y0+172
            for k,i in enumerate(it):
                e2=out3((t-t0[1+k]+.15)/.6)
                if e2>0:
                    L,d=layer(); cy=y+27; d.rectangle((x+2,cy-2,x+30,cy+2),fill=c+(255,)) if c==REDL else (d.rectangle((x+2,cy-2,x+30,cy+2),fill=c+(255,)),d.rectangle((x+14,cy-14,x+18,cy+14),fill=c+(255,)))
                    d.text((x+54,y),i,font=font(B5,40),fill=WHITE+(255,)); a=put(a,L,al*e2,dx=int(-14*(1-e2)),sh=.4)
                y+=78
        return a
class Title:
    def __call__(s,a,t,T):
        al=fio(t,T,1.2,.9); L,d=layer(); sp=26-8*out3(t/6); tri(L,W/2-130,346,260,7); spaced(d,W/2,398,'LA LIGNE BLANCHE',font(BC7,190),WHITE+(255,),sp,'c'); a=put(a,L,al,sh=.5)
        L,d=layer(); spaced(d,W/2,640,'Cinq routes pour la poudreuse des Rocheuses',font(B5,44),(232,240,250,255),2,'c'); return put(a,L,al*ease((t-1.3)/1),sh=.6)
class Table:
    H=['','KM','JOURS DE SKI','STATIONS','UTAH','MARGE KM','POUR QUI ?']
    def __init__(s,rows,hl=None,thl=0): s.r,s.hl,s.thl=rows,hl,thl
    def __call__(s,a,t,T):
        al=fio(t,T,.6,.6); a=a*(1-.62*al)+np.array([.19,.085,.022],np.float32)*(.62*al); X=[150,810,985,1185,1345,1490,1640]; y=214
        L,d=layer(); tri(L,150,118,64,7); spaced(d,150,150-4,'CINQ ROUTES, UN SEUL CHOIX',font(BC7,54),WHITE+(255,),3)
        for x,h in zip(X[1:],s.H[1:]): spaced(d,x,y+44,h,font(BC5,27),(180,198,224,255),1.6)
        a=put(a,L,al,sh=.2); y=312
        for k,r in enumerate(s.r):
            e=out3((t-.5-.38*k)/.6)
            if e<=0: continue
            L,d=layer(); h=s.hl==k; u=ease((t-s.thl)/.6) if h else 0
            if u: d.rounded_rectangle((126,y-16,W-110,y+92),6,fill=RED+(int(225*u),))
            else: d.line((150,y+98,W-130,y+98),fill=(255,255,255,50),width=1)
            d.text((150,y-6),str(k+1),font=font(BC7,74),fill=WHITE+(255,)); d.text((212,y+14),r[0],font=font(BC6,46),fill=WHITE+(255,))
            for x,v in zip(X[1:],r[1:]): d.text((x,y+18),v,font=font(BC6 if x<1600 else B5,42 if x<1600 else 27),fill=WHITE+(255,)) if x<1600 else d.multiline_text((x,y+8),v,font=font(B5,26),fill=(228,236,247,255),spacing=4)
            a=put(a,L,al*e,dx=int(-20*(1-e)),sh=0); y+=122
        return a
class Credits:
    def __init__(s,cols,head): s.c,s.h=cols,head
    def __call__(s,a,t,T):
        al=fio(t,T,.8,.8); L,d=layer(); tri(L,140,96,64,7); spaced(d,140,122,s.h,font(BC7,46),WHITE+(255,),3)
        for (x,y,sz,ls) in s.c:
            for l in ls:
                b=l.startswith('*'); d.text((x,y),l.lstrip('*'),font=font(BC6 if b else B4,sz+5 if b else sz),fill=(WHITE if b else (205,218,236))+(255,)); y+=int(sz*(1.62 if b else 1.42))
        return put(a,L,al,sh=0)
class Small:
    def __init__(s,t,x=W-80,y=996): s.L,d=layer(); spaced(d,x,y,t,font(B5,26),(255,255,255,235),.4,'r')
    def __call__(s,a,t,T): a=scrim(a,_lr,fio(t,T,.8,.6),.6); return put(a,s.L,fio(t,T,.8,.6)*.9,sh=.4)
