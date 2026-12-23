import sys; sys.path[:0]=['tools','work']
import build,subprocess,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly,fftconvolve
from scipy.ndimage import uniform_filter1d,maximum_filter1d
from edl import PICK
SR=48000; T=build.timeline(); TOT=T[-1]['t']+T[-1]['dur']; N=int(TOT*SR)+SR; rng=np.random.default_rng(3)
db=lambda x:10**(x/20)
def dec(f,ss=0,d=None): 
    c=['ffmpeg','-v','error','-ss',str(ss)]+(['-t',str(d)] if d else [])+['-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-']; return np.frombuffer(subprocess.run(c,capture_output=True).stdout,np.float32).reshape(-1,2).copy()
def filt(x,lo=None,hi=None,o=2):
    if lo: x=sosfilt(butter(o,lo,'high',fs=SR,output='sos'),x,axis=0)
    if hi: x=sosfilt(butter(o,hi,'low',fs=SR,output='sos'),x,axis=0)
    return x
def peakq(x,f,g,q):
    A=10**(g/40); w=2*np.pi*f/SR; al=np.sin(w)/(2*q); b=np.array([1+al*A,-2*np.cos(w),1-al*A]); a=np.array([1+al/A,-2*np.cos(w),1-al/A]); return sosfilt(np.r_[b/a[0],a/a[0]][None],x,axis=0)
def fade(x,a,b):
    n=len(x); i,o=min(int(a*SR),n),min(int(b*SR),n); x=x.copy(); 
    if i: x[:i]*=(np.sin(np.linspace(0,np.pi/2,i))**2)[:,None]
    if o: x[-o:]*=(np.cos(np.linspace(0,np.pi/2,o))**2)[:,None]
    return x
def add(b,x,t,g=1.):
    i=int(t*SR); 
    if i<0: x=x[-i:]; i=0
    x=x[:max(0,len(b)-i)]; b[i:i+len(x)]+=x*g
VO=np.zeros((N,2)); ACT=np.zeros(N)
ir=rng.standard_normal(int(.32*SR))*np.exp(-np.arange(int(.32*SR))/(.055*SR)); ir=filt(ir,250,5200); ir/=np.sqrt((ir**2).sum())
for t in T:
    for v,vt in t['vo']:
        x,sr=sf.read(f'voice/{PICK.get(v,v+"_1")}.wav'); x=resample_poly(x,2,1) if sr==24000 else x; x=filt(x,65)
        x=peakq(peakq(peakq(x,140,1.8,.8),330,-1.6,1.),4200,2.2,.8)
        e=np.sqrt(np.maximum(uniform_filter1d(x**2,int(.03*SR)),0)); rms=np.sqrt((x[e>e.max()*.08]**2).mean()); x*=db(-19.5)/rms; e=e*db(-19.5)/rms
        L=20*np.log10(np.maximum(uniform_filter1d(e,int(.06*SR)),1e-5)); g=-np.maximum(L+20,0)*.45; x*=10**(g/20)
        w=fftconvolve(x,ir)[:len(x)+int(.25*SR)]; y=np.zeros(len(w)); y[:len(x)]=x; y=y+w*db(-25); add(VO,fade(np.c_[y,y],.01,.06),t['t']+vt); i=int((t['t']+vt)*SR); ACT[i:i+len(x)]=1
# music -------------------------------------------------------------
at={b['b']['id']:b['t'] for b in T}; end={b['b']['id']:b['t']+b['dur'] for b in T}
title=at['title']+.5
CUE=[('path-through-the-mountains',0,at['b1']+1.5,max(0,66.5-title),-1.),('discovery',at['b1']+.2,at['map1']+.8,0,-1.5),('into-the-wilds',at['map1'],end['c12']+.8,0,-1.5),('permafrost',at['map2']-.2,at['d4']+3.4,18,0.),('permafrost',at['d5']-1.2,at['map3']+1.,96,-1.),('horizons',at['map3'],at['map4']+1.,36,-1.5),('pathfinder',at['map4'],at['map5']+.6,2,-1.),('escape-velocity',at['map5']-.1,at['h1']+.9,161,-3.),('first-snow',at['h1']+.6,TOT+.5,max(0,138-(at['h5']-at['h1'])),-1.)]
MU=np.zeros((N,2))
for f,a,b,off,g in CUE:
    x=dec(f'music/{f}.mp3',off,b-a); r=np.sqrt((x**2).mean()); x*=db(-20.5)/r; x=fade(x,.05 if off==0 else 1.4,3. if b<TOT else 5.); add(MU,x,a,db(g))
k=int(.9*SR); act=maximum_filter1d(ACT,int(.5*SR)); act=uniform_filter1d(uniform_filter1d(act,k//2),k//2); MU*=(1-act*(1-db(-9.5)))[:,None]
MU=peakq(MU,2200,-1.5,.6)
# effects -----------------------------------------------------------
FX=np.zeros((N,2)); W=rng.standard_normal((N,2)); lf=lambda s:np.interp(np.arange(N),np.arange(0,N+int(s*SR),int(s*SR)),rng.random(len(np.arange(0,N+int(s*SR),int(s*SR)))))
wind=filt(W,130,650)*(.35+.9*lf(1.7)**2)[:,None]+filt(np.roll(W,999,0),500,1500)*(.55*lf(.9)**3)[:,None]; wind/=np.sqrt((wind**2).mean()); lev=np.full(N,-90.)
def boom(g=-13):
    t=np.arange(int(2.6*SR))/SR; x=np.sin(2*np.pi*(34*t+26*(1-np.exp(-t*7))/7*2))*np.exp(-t*1.9)*(1-np.exp(-t*260)); n=filt(rng.standard_normal(len(t)),40,240)*np.exp(-t*5)*.35; y=(x+n)*db(g); return np.c_[y,y]
def whoosh(d=1.1,g=-22,f=(500,2600)):
    n=int(d*SR); x=rng.standard_normal((n,2)); t=np.linspace(0,1,n); a=filt(x,f[0]*.5,f[0]*1.6); b=filt(x,f[1]*.5,f[1]*1.4); m=np.sin(np.pi*t**1.4)[:,None]; y=(a*(1-m)+b*m*1.1)*(np.sin(np.pi*t**.8)**2)[:,None]; return y/np.sqrt((y**2).mean())*db(g)
def carve(d,g=-23):   # ski turn in snow
    n=int(d*SR); x=rng.standard_normal((n,2)); y=filt(x,900,7500)+.8*filt(x,150,500); t=np.arange(n)/SR; y*=(.25+.75*np.abs(np.sin(np.pi*t/1.05+.3))**1.6)[:,None]; y=fade(y,.15,.3); return y/np.sqrt((y**2).mean())*db(g)
LV={'clip':-33,'fly':-35,'photo':-39,'card':-44}
for t in T:
    for s in t['shots']:
        a=t['t']+s[1]/24; b=t['t']+s[2]/24; nm=s[0][1]; k=LV['card'] if s[3].get('kind')=='map' else LV[s[0][0]]
        if t['b']['id']=='open1': k=-26
        elif 'snow-blowing' in nm: k=-35
        lev[int(a*SR):int(b*SR)]=k
        if any(q in nm for q in('snow-day@26','snow-day@30','snow-day@31','safety@192','safety@196')): add(FX,carve(b-a),a)
        if 'safety@206' in nm or 'safety@200' in nm: add(FX,carve(b-a,-30),a)
    i=t['b']['id']
    if i.startswith('map') : add(FX,boom(-12),t['t']+.35); add(FX,whoosh(1.3,-27),t['t']-.55)
    if i=='title': add(FX,boom(-9),t['t']+.55)
    if i in('d4',):
        ve=t['t']+t['ve']+.35; x=dec('sfx/YELLWolvesDec252013.mp3',0,14); x=filt(x,180,6000); x*=db(-17)/np.sqrt((x**2).mean()); add(FX,fade(x[:int((t['t']+t['dur']+1.2-ve)*SR)],.5,2.2),ve)
        lev[int(ve*SR):int((t['t']+t['dur'])*SR)]=-37
    if i=='h23': pass
lev=uniform_filter1d(lev,int(.8*SR)); FX+=wind*(10**(lev/20))[:,None]
mix=VO+MU+FX; mix=mix[:int(TOT*SR)]
for n,x in(('vo',VO),('mu',MU),('fx',FX)): print(n,'rms',round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1),'peak',round(float(np.abs(x).max()),2))
p=maximum_filter1d(np.abs(mix).max(1),int(.004*SR)); g=np.minimum(1,.89/np.maximum(p,1e-6)); g=uniform_filter1d(g,int(.004*SR)); mix*=g[:,None]
sf.write('work/mix_raw.wav',mix.astype(np.float32),SR,subtype='FLOAT')
r=subprocess.run(['ffmpeg','-hide_banner','-i','work/mix_raw.wav','-af','loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr; import json; j=json.loads(r[r.rindex('{'):r.rindex('}')+1]); print({k:j[k] for k in('input_i','input_tp','input_lra')})
G=-16-float(j['input_i'])
subprocess.run(['ffmpeg','-v','error','-y','-i','work/mix_raw.wav','-af',f"volume={G+.3:.2f}dB,aresample=192000,alimiter=limit=0.82:attack=4:release=90:level=false,aresample=48000",'-ar','48000','-c:a','pcm_s24le','work/mix.wav']); print('mix ok',round(TOT,1))
m=lambda x,a,b:round(20*np.log10(np.sqrt((x[int(a*SR):int(b*SR)]**2).mean())+1e-6),1)
for t in T: a,b=t['t'],t['t']+t['dur']; print(f"{t['b']['id']:8s}{a:7.1f} vo {m(VO,a,b):6} mu {m(MU,a,b):6} fx {m(FX,a,b):6}")
