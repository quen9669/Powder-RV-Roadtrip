"""Animated 3-D route map (navy / white / red). usage rmap.py out scenario seconds"""
import sys; sys.path.insert(0,'tools')
from terra import *
from PIL import Image,ImageDraw,ImageFont
R=json.load(open('geo/routes.json')); P='+proj=lcc +lat_1=42 +lat_2=50 +lat_0=46 +lon_0=-112.6 +ellps=WGS84'; tf=Transformer.from_crs('EPSG:4326',P,always_xy=True)
CELL=425.; N=3200; VE=5.2
def cell(lo,la): x,y=tf.transform(np.asarray(lo,float),np.asarray(la,float)); return np.c_[np.atleast_1d(x)/CELL+N/2,-np.atleast_1d(y)/CELL+N/2]
def ribbon(A,pts,col,w,al=1.):
    q=(pts*16).astype(np.int32).reshape(-1,1,2); m=np.zeros(A.shape[:2],np.uint8); cv2.polylines(m,[q],False,255,w,cv2.LINE_AA,4); m=(m/255.*al)[...,None]; A[:]=A*(1-m)+np.array(col)*m
def build():
    D=np.load('geo/map_dem.npy'); lk=np.zeros((N,N),np.uint8)
    for f in json.load(open('geo/ne_10m_lakes.json'))['features']:
        g=f['geometry']; 
        if not g: continue
        for p in (g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]):
            c=np.array(p[0]); 
            if c[:,0].max()<-123 or c[:,0].min()>-103 or c[:,1].max()<39 or c[:,1].min()>53: continue
            cv2.fillPoly(lk,[cell(c[:,0],c[:,1]).astype(np.int32)],255)
    d=cv2.GaussianBlur(D,(0,0),.9); z=d/CELL*2.5*VE
    gx=cv2.Sobel(z,cv2.CV_32F,1,0,ksize=3)/(8*2.5); gy=cv2.Sobel(z,cv2.CV_32F,0,1,ksize=3)/(8*2.5); nn=1/np.sqrt(gx*gx+gy*gy+1)
    s=np.array([-.62,-.48,.62]); s/=np.linalg.norm(s); hs=np.clip((-gx*s[0]-gy*s[1]+s[2])*nn,0,1)
    e=np.clip((d-1150)/2100,0,1)**1.25
    lowc=np.array([.045,.135,.275]); hic=np.array([.93,.96,1.0]); c=lowc*(1-e[...,None])+hic*e[...,None]
    c=c*(.28+1.05*hs[...,None]); c=c+np.array([.0,.02,.06])*(1-hs[...,None])
    c[lk>0]=[.10,.25,.45]
    c=c.astype(np.float32)
    for f in json.load(open('geo/ne_50m_admin_1_states_provinces_lines.json'))['features']:
        g=f['geometry']; 
        for l in (g['coordinates'] if g['type']=='MultiLineString' else [g['coordinates']]):
            l=np.array(l)
            if l[:,0].max()<-123 or l[:,0].min()>-103 or l[:,1].max()<39 or l[:,1].min()>53: continue
            ribbon(c,cell(l[:,0],l[:,1]),(1,1,1),2,.30)
    b=np.c_[np.linspace(-123,-101,120),np.full(120,49.)]; ribbon(c,cell(b[:,0],b[:,1]),(1,1,1),4,.75)
    return dict(dem=cv2.resize(z,(N//4,N//4),interpolation=cv2.INTER_AREA).astype(np.float32),rgb=cv2.resize(c,(N//4,N//4),interpolation=cv2.INTER_AREA).astype(np.float32),x0=0,y1=0,p=(z.astype(np.float32),np.clip(c,0,1.1).astype(np.float32),0.,0.),pn=N)
def route(k,simplify=True):
    a=[]; day=[]
    for d in range(1,12):
        q=R.get(f'{k}-d{d}'); 
        if q: q=np.array(q); a.append(cell(q[:,1],q[:,0])); day.append(d)
    return a,day
def ovl(g,segs):
    p=np.vstack(segs); s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; m=int(s[-1]*1.0); t=np.linspace(0,s[-1],m); q=np.c_[np.interp(t,s,p[:,0]),np.interp(t,s,p[:,1])]
    k=np.hanning(13)[1:-1];k/=k.sum(); pad=np.pad(q,((5,5),(0,0)),'edge'); q=np.c_[np.convolve(pad[:,0],k,'valid'),np.convolve(pad[:,1],k,'valid')]
    D=np.full((N,N),99,np.float32); Pp=np.zeros((N,N),np.float32); W=26; yy,xx=np.mgrid[-W:W+1,-W:W+1]
    for i,(a,b) in enumerate(q):
        ia,ib=int(a),int(b); d=np.hypot(xx-(a-ia),yy-(b-ib))*2.5; sl=(slice(ib-W,ib+W+1),slice(ia-W,ia+W+1)); mk=(d<D[sl]-.01)&~((D[sl]<9)&(i/len(q)-Pp[sl]>.02)); D[sl][mk]=d[mk]; Pp[sl][mk]=i/len(q)
    e=np.cumsum([0]+[len(x) for x in segs]); ends=[s[min(j,len(s)-1)]/s[-1] for j in e[1:]-1]
    return np.dstack([D,Pp]).astype(np.float32),q,ends
PLACES={'CALGARY':(-113.99,51.05),'BANFF':(-115.57,51.18),'BIG SKY':(-111.40,45.285),'BOZEMAN':(-111.04,45.68),'YELLOWSTONE':(-110.25,44.90),'GRAND TARGHEE':(-110.958,43.789),'JACKSON HOLE':(-110.82,43.583),'ALTA · SNOWBIRD':(-111.64,40.58),'SNOWBASIN':(-111.857,41.205),'GREAT FALLS':(-111.30,47.50),'LAKE LOUISE':(-116.17,51.43),'SUNSHINE':(-115.78,51.08),'IDAHO FALLS':(-112.03,43.49)}
STATES={'ALBERTA':(-113.2,50.0),'MONTANA':(-109.6,47.1),'IDAHO':(-114.6,44.2),'WYOMING':(-108.3,43.0),'UTAH':(-111.7,39.9)}
def font(n,s): return ImageFont.truetype(f'fonts/{n}.ttf',s)
def label(im,xy,t,f,a,anchor='l',dot=True,col=(255,255,255),sp=2):
    if a<=.01: return
    L=Image.new('RGBA',im.size,(0,0,0,0)); d=ImageDraw.Draw(L); x,y=xy
    w=sum(d.textlength(c,font=f)+sp for c in t); tx={'l':x+20,'r':x-20-w,'c':x-w/2}[anchor]; ty=y-f.size*.62
    for blur in (1,):
        s=Image.new('RGBA',im.size,(0,0,0,0)); ds=ImageDraw.Draw(s); xx=tx
        ds.rounded_rectangle((tx-10,ty-2,tx+w+8,ty+f.size*1.22),4,fill=(6,22,52,170) if dot else (0,0,0,0)); im.alpha_composite(Image.eval(s,lambda v:v) if a>.99 else fade(s,a))
    xx=tx
    for c in t: d.text((xx,ty),c,font=f,fill=col+(255,)); xx+=d.textlength(c,font=f)+sp
    if dot: d.ellipse((x-9,y-9,x+9,y+9),fill=(255,255,255,255)); d.ellipse((x-5,y-5,x+5,y+5),fill=(179,25,66,255))
    im.alpha_composite(fade(L,a))
def fade(L,a):
    if a>.99: return L
    A=np.array(L); A[...,3]=(A[...,3]*a).astype(np.uint8); return Image.fromarray(A)
def ease(x): x=min(max(x,0),1); return x*x*(3-2*x)
