"""Heightfield ray-marcher: real DEM + Sentinel-2 winter imagery. numba, CPU."""
import numpy as np, numba as nb, cv2, math, json, subprocess, sys
from pyproj import Transformer
G={}
def tone(rgb,wb=(1,1,1),lo=250,gain=1.0,gamma=.62,sat=1.12):
    x=np.clip((rgb[:3].astype(np.float32)-lo)/11500.,0,None)*gain
    x=x*np.array(wb,np.float32)[:,None,None]
    l=x.mean(0); s=l/(1+l*.55)*1.55          # filmic shoulder keeps snow texture
    s=np.clip(s,0,1.25)**gamma
    c=x/(l+1e-4); sh=np.clip(1-l*2.2,0,1)     # dark areas: tame blue
    c=1+(c-1)*(sat*(1-.62*sh)); c=c/np.maximum(c.max(0,keepdims=True)/1.22,1)
    o=np.clip(s*c,0,1.15).transpose(1,2,0)
    return o.astype(np.float32)
def load(name,hi=None,**k):
    key=(name,hi)
    if key in G: return G[key]
    z=np.load(f'geo/{name}.npz'); dem=z['dem'].astype(np.float32)
    if np.isnan(dem).any(): dem=np.where(np.isnan(dem),np.nanmin(dem),dem)
    rgb=tone(z['rgb'],**k)
    L=rgb.mean(2,keepdims=True); C=cv2.GaussianBlur(rgb-L,(0,0),1.6); b=cv2.GaussianBlur(L,(0,0),1.2)[...,None]
    rgb=np.clip(L+np.clip(L-b,-.1,.1)*.7+C*(1-.45*np.clip((L-.75)/.3,0,1)),0,1.1).astype(np.float32)
    # aircraft rainbow (Sentinel-2 band parallax): pixels whose hue leaves the neutral/blue family
    if name in('tetons','bigsky','alta','lamar'):
        l_=rgb.mean(2)+1e-3; c_=cv2.GaussianBlur(rgb,(0,0),1.5); r_,g_,b_=c_[...,0],c_[...,1],c_[...,2]
        bad=(((r_-g_)>.045)&(l_>.3)|((g_-b_)>.10)|((g_-np.maximum(r_,b_))>.05)).astype(np.uint8); bad=cv2.morphologyEx(bad,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
        bad=np.clip(cv2.GaussianBlur(cv2.dilate(bad,np.ones((25,25),np.uint8)).astype(np.float32),(0,0),5),0,1)[...,None]
        gl_=cv2.GaussianBlur(l_,(0,0),1)[...,None]
        rgb=(rgb*(1-bad)+np.minimum(gl_,.95)*np.array([.985,1.,1.02],np.float32)*bad).astype(np.float32); print(name,'neutralised %',round(float((bad>.5).mean()*100),2))
    g=dict(dem=cv2.GaussianBlur(dem,(0,0),.7),rgb=rgb,x0=float(z['x0']),y1=float(z['y1']),tf=Transformer.from_crs('EPSG:4326',f"EPSG:{int(z['epsg'])}",always_xy=True),p=None)
    if hi:
        h=np.load(f'geo/hi_{hi}.npz'); pd=h['dem'].astype(np.float32); N=pd.shape[0]; u0=(float(h['x0'])-g['x0'])/10; v0=(g['y1']-float(h['y1']))/10; n=N//4
        # colour: satellite tint upsampled + lidar micro-relief (slope, curvature, hillshade)
        iu,iv=int(round(u0)),int(round(v0)); c=cv2.resize(rgb[iv:iv+n,iu:iu+n],(N,N),interpolation=cv2.INTER_CUBIC)
        gx=cv2.Sobel(pd,cv2.CV_32F,1,0,ksize=3)/(8*2.5); gy=cv2.Sobel(pd,cv2.CV_32F,0,1,ksize=3)/(8*2.5)
        nn=1/np.sqrt(gx*gx+gy*gy+1); sun=np.array([.55,.60,.58]); sun/=np.linalg.norm(sun)   # SE-S winter sun; v axis = south
        hs=(-gx*sun[0]-gy*sun[1]+sun[2])*nn; hb=cv2.GaussianBlur(hs,(0,0),9); mic=np.clip(hs-hb,-.35,.35)
        slope=np.degrees(np.arctan(np.hypot(gx,gy))); cur=pd-cv2.GaussianBlur(pd,(0,0),3)
        rock=np.clip((slope-50)/11,0,1)*np.clip(.62+cur*.35,0,1); rng=np.random.default_rng(1); nz=cv2.GaussianBlur(rng.standard_normal((N,N)).astype(np.float32),(0,0),1.1)*2.2
        rock=np.clip(rock*(1+.35*nz),0,1)
        lum=c.mean(2); forest=np.clip((.52-lum)/.22,0,1)
        c=c*(1+mic*(.95-.6*forest))[...,None]
        rc=np.dstack([np.full((N,N),.31),np.full((N,N),.29),np.full((N,N),.285)])*(.75+.9*np.clip(hs,0,1))[...,None]
        w=(rock*.82*(1-forest))[...,None]; c=c*(1-w)+rc*w
        c=c*(1+forest*nz*.20)[...,None]                                     # tree grain
        e=np.minimum.reduce([np.arange(N)[None].repeat(N,0),np.arange(N)[None,::-1].repeat(N,0),np.arange(N)[:,None].repeat(N,1),np.arange(N)[::-1,None].repeat(N,1)])
        f=np.clip(e/160.,0,1).astype(np.float32); f=f*f*(3-2*f)
        big=cv2.resize(rgb[iv:iv+n,iu:iu+n],(N,N),interpolation=cv2.INTER_LINEAR); c=big*(1-f[...,None])+c*f[...,None]
        db=cv2.resize(g['dem'][iv:iv+n,iu:iu+n],(N,N),interpolation=cv2.INTER_CUBIC); pd=db*(1-f)+pd*f
        g['p']=(pd.astype(np.float32),np.clip(c,0,1.1).astype(np.float32),float(iu),float(iv)); g['pn']=N
    G[key]=g
    return g
@nb.njit(fastmath=True,inline='always')
def bil(a,u,v):
    h,w=a.shape; u=min(max(u,0.),w-1.001); v=min(max(v,0.),h-1.001); i=int(u); j=int(v); fu=u-i; fv=v-j
    return (a[j,i]*(1-fu)+a[j,i+1]*fu)*(1-fv)+(a[j+1,i]*(1-fu)+a[j+1,i+1]*fu)*fv
@nb.njit(fastmath=True,inline='always')
def hgt(dem,pd,pu,pv,pw,u,v):
    if u>pu+1 and v>pv+1 and u<pu+pw-1 and v<pv+pw-1: return bil(pd,(u-pu)*4,(v-pv)*4)
    return bil(dem,u,v)
@nb.njit(fastmath=True,inline='always')
def hsh(i,j):
    n=(i*374761393+j*668265263)&0xffffffff; n=((n^(n>>13))*1274126177)&0xffffffff; return ((n^(n>>16))&0xffff)/65535.
@nb.njit(fastmath=True,inline='always')
def vn(x,y):
    i=math.floor(x); j=math.floor(y); fx=x-i; fy=y-j; fx=fx*fx*fx*(fx*(fx*6-15)+10); fy=fy*fy*fy*(fy*(fy*6-15)+10); i=int(i); j=int(j)
    return (hsh(i,j)*(1-fx)+hsh(i+1,j)*fx)*(1-fy)+(hsh(i,j+1)*(1-fx)+hsh(i+1,j+1)*fx)*fy
@nb.njit(fastmath=True)
def snowh(x,y,fp):
    # wind-packed snow: elongated ridges, octave-limited by pixel footprint
    a=x*.819+y*.574; b=-x*.574+y*.819; h=0.
    for L,A in ((46.,3.4),(21.,1.5),(9.,.62),(4.,.26),(1.8,.10)):
        w=min(max(L/(2.2*fp)-1.,0.),1.)
        if w<=0: break
        h+=w*A*vn(a/L+17.3,b/(L*.55)+4.1)
    return h
@nb.njit(parallel=True,fastmath=True)
def march(dem,rgb,rgbb,pd,pc,pu,pv,ov,res,cam,R,f,W,H,zmax,ve,haze,hazecol,skyT,skyH,far,prog,lc,glow,out,dep,det):
    h,w=dem.shape; pn=pd.shape[0]; pw=pn/4.0; ow=ov.shape[1]
    for x in nb.prange(W):
        tp=0.
        for y in range(H-1,-1,-1):
            dx=(x+.5-W/2)/f; dy=(H/2-y-.5)/f
            X=R[0,0]+R[1,0]*dx+R[2,0]*dy; Y=R[0,1]+R[1,1]*dx+R[2,1]*dy; Z=R[0,2]+R[1,2]*dx+R[2,2]*dy
            n=1/math.sqrt(X*X+Y*Y+Z*Z); X*=n;Y*=n;Z*=n
            t=max(30.,tp*.92-60.); hit=False
            if cam[2]>zmax and Z<0: t=max(t,(zmax-cam[2])/Z)
            pt=t
            while t<far:
                pz=cam[2]+Z*t
                if pz>zmax and Z>=0: break
                u=(cam[0]+X*t)/res; v=(cam[1]-Y*t)/res   # v axis points south
                if u<1 or v<1 or u>w-2 or v>h-2: break
                g=hgt(dem,pd,pu,pv,pw,u,v)*ve; d=pz-g
                if d<0: hit=True; break
                pt=t; t+=max(d*.40,1.5+t*.0009)
            sky=min(max((Z+.02)*2.6,0.),1.)
            r=skyH[0]+(skyT[0]-skyH[0])*sky; gg=skyH[1]+(skyT[1]-skyH[1])*sky; b=skyH[2]+(skyT[2]-skyH[2])*sky
            if hit:
                a=pt; c=t
                for _ in range(9):
                    m=.5*(a+c); u=(cam[0]+X*m)/res; v=(cam[1]-Y*m)/res
                    if cam[2]+Z*m<hgt(dem,pd,pu,pv,pw,u,v)*ve: c=m
                    else: a=m
                t=c; u=(cam[0]+X*t)/res; v=(cam[1]-Y*t)/res
                inp=(u>pu+1 and v>pv+1 and u<pu+pw-1 and v<pv+pw-1)
                if inp: uu=(u-pu)*4; vv=(v-pv)*4; T=pc
                else: uu=u; vv=v; T=rgb
                i=int(uu); j=int(vv); fu=uu-i; fv=vv-j; a0=(1-fu)*(1-fv); a1=fu*(1-fv); a2=(1-fu)*fv; a3=fu*fv
                cr=T[j,i,0]*a0+T[j,i+1,0]*a1+T[j+1,i,0]*a2+T[j+1,i+1,0]*a3
                cg=T[j,i,1]*a0+T[j,i+1,1]*a1+T[j+1,i,1]*a2+T[j+1,i+1,1]*a3
                cb=T[j,i,2]*a0+T[j,i+1,2]*a1+T[j+1,i,2]*a2+T[j+1,i+1,2]*a3
                # normal-based relight adds local relief
                e=1.0
                gx=(bil(dem,u+e,v)-bil(dem,u-e,v))*ve/(2*res*e); gy=(bil(dem,u,v+e)-bil(dem,u,v-e))*ve/(2*res*e)
                nn=1/math.sqrt(gx*gx+gy*gy+1); l=(-gx*.45*1 -gy*.62*1+.64)*nn*1.0
                l=(.86+.24*l) if not inp else 1.0; cr*=l; cg*=l; cb*=l*1.0
                if not inp:
                    cg_=abs(X*(-gx)*nn-Y*(gy)*(-1)*(-1)*nn+Z*nn); fp=t/f/max(cg_,.12); lod=min(max((fp-res*.6)/(res*1.6),0.),1.)
                    if lod>0:
                        qr=rgbb[j,i,0]*a0+rgbb[j,i+1,0]*a1+rgbb[j+1,i,0]*a2+rgbb[j+1,i+1,0]*a3
                        qg=rgbb[j,i,1]*a0+rgbb[j,i+1,1]*a1+rgbb[j+1,i,1]*a2+rgbb[j+1,i+1,1]*a3
                        qb=rgbb[j,i,2]*a0+rgbb[j,i+1,2]*a1+rgbb[j+1,i,2]*a2+rgbb[j+1,i+1,2]*a3
                        cr+=(qr*l-cr)*lod; cg+=(qg*l-cg)*lod; cb+=(qb*l-cb)*lod
                # procedural close-range detail (snow surface, strata, trees)
                px=cam[0]+X*t; py=cam[1]-Y*t; pz=cam[2]+Z*t; fp0=t/f
                if inp:
                    e4=.5; ggx=(hgt(dem,pd,pu,pv,pw,u+e4,v)-hgt(dem,pd,pu,pv,pw,u-e4,v))*ve/(2*res*e4); ggy=(hgt(dem,pd,pu,pv,pw,u,v+e4)-hgt(dem,pd,pu,pv,pw,u,v-e4))*ve/(2*res*e4)
                else: ggx=gx; ggy=gy
                lum=(cr+cg+cb)/3; sl=math.sqrt(ggx*ggx+ggy*ggy); st=min(max((sl-1.0)/.7,0.),1.); fo=min(max((.55-lum)/.22,0.),1.)*(1-st)
                if fp0<14 and det>0:
                    d0=max(.8,fp0); h0=snowh(px,py,fp0); hx=(snowh(px+d0,py,fp0)-h0)/d0; hy=(snowh(px,py+d0,fp0)-h0)/d0
                    k0=(1-st*.7)*(1-fo)
                    n0=1/math.sqrt(ggx*ggx+ggy*ggy+1); ax=ggx+hx*k0; ay=ggy+hy*k0; n1=1/math.sqrt(ax*ax+ay*ay+1)
                    q0=(-ggx*.55-ggy*.60+.58)*n0; q1=(-ax*.55-ay*.60+.58)*n1; dl=1+.95*(q1-q0)
                    if st>0:   # rock strata in elevation space
                        sx=px*.7+py*.7; rk=0.
                        for LL,AA in ((38.,.5),(15.,.42),(6.,.36),(2.6,.28)):
                            ww=min(max(LL/(2.2*fp0)-1,0.),1.)
                            if ww<=0: break
                            rk+=ww*AA*(vn(sx/LL+pz/(LL*3.)+3.7,pz/(LL*.8)+9.2)-.5)
                        dl*=1+rk*.95*st*min(max((1.02-lum)/.35,0.25),1.)
                    if fo>0: dl*=1+fo*1.1*(vn(px/7.5,py/7.5)-.5)*min(max(7.5/(2*fp0)-.6,0.),1.)
                    cr*=dl; cg*=dl; cb*=(dl*.88+.12 if dl<1 else dl)
                if det>0: cr*=.90; cg*=.91; cb*=.925
                hz=1-math.exp(-max(t-1500,0)/haze); hz*=hz*(3-2*hz)*.0+1
                cr+=(hazecol[0]-cr)*hz; cg+=(hazecol[1]-cg)*hz; cb+=(hazecol[2]-cb)*hz
                if ow>4 and inp:
                    dist=bil(ov[:,:,0],uu,vv); p=ov[int(vv),int(uu),1]
                    if dist<60 and p<=prog:
                        wd=max(3.2,t*.0021); k=min(max(1.5-dist/wd,0.),1.); gl=math.exp(-(dist/(wd*2.6))**2)*glow
                        hot=math.exp(-((prog-p)*prog_scale(prog)))
                        cr=cr*(1-gl)+lc[0]*gl; cg=cg*(1-gl)+lc[1]*gl; cb=cb*(1-gl)+lc[2]*gl
                        q0=lc[0]+(1.1-lc[0])*hot; q1=lc[1]+(1.1-lc[1])*hot; q2=lc[2]+(1.1-lc[2])*hot
                        cr=cr*(1-k)+q0*k; cg=cg*(1-k)+q1*k; cb=cb*(1-k)+q2*k
                r=cr;gg=cg;b=cb; dep[y,x]=t
                tp=t
            else: dep[y,x]=1e9
            out[y,x,0]=b; out[y,x,1]=gg; out[y,x,2]=r
@nb.njit(inline='always')
def prog_scale(p): return 28.
def overlay(g,lines):
    N=g['pn']; pu,pv=g['p'][2:]; D=np.full((N,N),99,np.float32); P=np.zeros((N,N),np.float32); pts=[]
    for L in lines:
        L=np.asarray(L); x,y=g['tf'].transform(L[:,0],L[:,1]); p=np.c_[((x-g['x0'])/10-pu)*4,((g['y1']-y)/10-pv)*4]
        s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; m=int(s[-1]*1.5); t=np.linspace(0,s[-1],m); q=np.c_[np.interp(t,s,p[:,0]),np.interp(t,s,p[:,1])]
        kn=min(41,m//4*2+1); k=np.hanning(kn+2)[1:-1]; k/=k.sum(); pad=np.pad(q,((kn//2,)*2,(0,0)),'reflect',reflect_type='odd'); q=np.c_[np.convolve(pad[:,0],k,'valid'),np.convolve(pad[:,1],k,'valid')]
        R=24; yy,xx=np.mgrid[-R:R+1,-R:R+1]
        for i,(a,b) in enumerate(q):
            ia,ib=int(a),int(b)
            if not(R<ia<N-R-1 and R<ib<N-R-1): continue
            d=np.hypot(xx-(a-ia),yy-(b-ib))*2.5; sl=(slice(ib-R,ib+R+1),slice(ia-R,ia+R+1)); mk=d<D[sl]; D[sl][mk]=d[mk]; P[sl][mk]=i/len(q)
        z=np.array([g['p'][0][int(min(max(b,0),N-1)),int(min(max(a,0),N-1))] for a,b in q]); pts.append(np.c_[(q[:,0]/4+pu)*10,(q[:,1]/4+pv)*10,z])
    return np.dstack([D,P]).astype(np.float32),pts
NOOV=np.zeros((2,2,2),np.float32); NOP=np.zeros((8,8),np.float32); NOC=np.zeros((8,8,3),np.float32)
def look(cam,tgt,roll=0):
    f=np.array(tgt,float)-np.array(cam,float); f/=np.linalg.norm(f); r=np.cross(f,[0,0,1]); r/=np.linalg.norm(r); u=np.cross(r,f)
    c,s=math.cos(roll),math.sin(roll); return np.array([f,r*c+u*s,u*c-r*s])
def render(g,cam,tgt,W=1920,H=1080,fov=42,ve=1.12,haze=42000,hazecol=(.70,.80,.92),skyT=(.10,.24,.50),skyH=(.74,.84,.95),ov=None,prog=1.,lc=(.86,.10,.18),glow=.35,roll=0,far=60000,det=1.):
    """cam/tgt: local metres (E from x0, N as -v => we use y = -(v*10)), z metres (before ve)"""
    f=(W/2)/math.tan(math.radians(fov)/2); dem=g['dem']
    c=np.array([cam[0],cam[1],cam[2]*ve]); t=np.array([tgt[0],tgt[1],tgt[2]*ve])
    # y axis: north positive; march uses v=(cam_v - Y*t)
    R=look((c[0],-c[1],c[2]),(t[0],-t[1],t[2]),roll)
    out=np.zeros((H,W,3),np.float32); dep=np.zeros((H,W),np.float32)
    P=g['p'] or (NOP,NOC,-1e6,-1e6)
    march(dem,g['rgb'],g.setdefault('rgbb',cv2.GaussianBlur(g['rgb'],(0,0),2.2)),P[0],P[1],P[2],P[3],NOOV if ov is None else ov,10.,np.array([c[0],c[1],c[2]]),R,f,W,H,float(dem.max()*ve+5),ve,haze,np.array(hazecol),np.array(skyT),np.array(skyH),far,prog,np.array(lc),glow,out,dep,det)
    return out,dep,(c,R,f)
def project(P,cp,W=1920,H=1080,ve=1.12):
    c,R,f=cp; d=np.array([P[0]-c[0],-(P[1]-c[1]),P[2]*ve-c[2]]); z=d@R[0]
    return (W/2+f*(d@R[1])/z,H/2-f*(d@R[2])/z,z)
def loc(g,lat,lon,dz=0):
    x,y=g['tf'].transform(lon,lat); u=(x-g['x0']); v=(g['y1']-y); i,j=int(u/10),int(v/10)
    return np.array([u,v,g['dem'][min(max(j,0),g['dem'].shape[0]-1),min(max(i,0),g['dem'].shape[1]-1)]+dz])
