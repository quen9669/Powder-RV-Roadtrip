import numpy as np,urllib.request,cv2,json,re,math
from concurrent.futures import ThreadPoolExecutor
from pyproj import Transformer
Z=8; lon0,lon1,lat0,lat1=-121,-105.5,39.2,52.6
def tx(lo): return (lo+180)/360*2**Z
def ty(la): r=math.radians(la); return (1-math.log(math.tan(r)+1/math.cos(r))/math.pi)/2*2**Z
x0,x1,y0,y1=int(tx(lon0)),int(tx(lon1)),int(ty(lat1)),int(ty(lat0))
def g(p):
    x,y=p; d=urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png',timeout=60).read(); a=cv2.imdecode(np.frombuffer(d,np.uint8),1)[:,:,::-1].astype(np.float32); return p,a[:,:,0]*256+a[:,:,1]+a[:,:,2]/256-32768
M=np.zeros(((y1-y0+1)*256,(x1-x0+1)*256),np.float32)
with ThreadPoolExecutor(12) as e:
    for (x,y),a in e.map(g,[(x,y) for x in range(x0,x1+1) for y in range(y0,y1+1)]): M[(y-y0)*256:(y-y0+1)*256,(x-x0)*256:(x-x0+1)*256]=a
# LCC square grid, 400 m, centred
P='+proj=lcc +lat_1=42 +lat_2=50 +lat_0=46 +lon_0=-112.6 +ellps=WGS84'; inv=Transformer.from_crs(P,'EPSG:4326',always_xy=True); N=3200; r=425.
xs=(np.arange(N)-N/2)*r; X,Y=np.meshgrid(xs,-xs); lo,la=inv.transform(X,Y); t=2**Z*256
mx=((lo+180)/360*t-x0*256).astype(np.float32); rr=np.radians(la); my=((1-np.log(np.tan(rr)+1/np.cos(rr))/np.pi)/2*t-y0*256).astype(np.float32)
D=cv2.remap(M,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); np.save('geo/map_dem.npy',D); print(D.shape,D.min(),D.max(),lo.min(),lo.max(),la.min(),la.max())
s=open('/home/user/Powder-RV-Roadtrip/src/data/routeGeometries.ts').read(); j=re.search(r'ROUTE_GEOMETRIES[^=]*= (\{.*?\});?\n',s,re.S).group(1); json.dump(json.loads(j),open('geo/routes.json','w')); R=json.loads(j)
print({k:len(v) for k,v in R.items()})
for n in ('ne_50m_admin_1_states_provinces_lines','ne_10m_lakes'): open(f'geo/{n}.json','wb').write(urllib.request.urlopen(f'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/{n}.geojson',timeout=80).read())
