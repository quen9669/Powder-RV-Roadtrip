import os,time,numpy as np,urllib.request,urllib.parse,sys,rasterio,io
from pyproj import Transformer
# focus centres, size km ; 2.5 m
F={'bigsky':(45.281,-111.440,6),'targhee':(43.785,-110.930,6),'jackson':(43.590,-110.858,6),'alta':(40.573,-111.640,6),'snowbasin':(41.203,-111.868,6),'grand':(43.741,-110.802,6)}
def go(k):
    if os.path.exists(f'geo/hi_{k}.npz'): return
    la,lo,km=F[k]; e=32612; tf=Transformer.from_crs(4326,e,always_xy=True); x,y=tf.transform(lo,la); x=round(x/10)*10; y=round(y/10)*10; h=km*500; q=h/2
    N=int(km*1000/2.5); o=np.zeros((N,N),np.float32); n2=N//4
    for a in range(4):
        for b in range(4):
            bb=(x-h+a*q,y+h-(b+1)*q,x-h+(a+1)*q,y+h-b*q)
            u='https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage?'+urllib.parse.urlencode(dict(bbox=','.join(map(str,bb)),bboxSR=e,imageSR=e,size=f'{n2},{n2}',format='tiff',pixelType='F32',interpolation='RSP_BilinearInterpolation',f='image'))
            for t in range(9):
                try: d=urllib.request.urlopen(u,timeout=80).read(); o[b*n2:(b+1)*n2,a*n2:(a+1)*n2]=rasterio.open(io.BytesIO(d)).read(1); break
                except Exception as ex: err=ex; time.sleep(3)
            else: print(k,err)
    np.savez(f'geo/hi_{k}.npz',dem=o,x0=x-h,y1=y+h); print(k,o.min(),o.max(),flush=True)
from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor(3) as ex: list(ex.map(go,F))
