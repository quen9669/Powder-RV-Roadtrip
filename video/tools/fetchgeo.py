import json,sys,numpy as np,rasterio,math
from rasterio.warp import reproject,Resampling,transform
from rasterio.transform import from_origin
from concurrent.futures import ThreadPoolExecutor
import os; os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',GDAL_HTTP_MULTIRANGE='YES',CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif',GDAL_HTTP_MAX_RETRY='4')
S=json.load(open('geo/stac.json')); H={x[2]:x[5] for v in S.values() for x in v}
# name: lat,lon (centre), half size km, epsg, scenes
C={'bigsky':(45.285,-111.42,15,32612,['S2A_12TVR_20230209_0_L2A']),
'tetons':(43.68,-110.88,20,32612,['S2A_12TWP_20230216_1_L2A','S2A_12TVP_20230216_0_L2A','S2A_12TVP_20230216_1_L2A','S2C_12TVP_20250228_0_L2A']),
'alta':(40.578,-111.66,14,32612,['S2B_12TVK_20220206_0_L2A','S2B_12TVL_20220206_0_L2A']),
'snowbasin':(41.205,-111.88,13,32612,['S2B_12TVL_20220206_0_L2A']),
'sunshine':(51.09,-115.75,14,32611,['S2B_11UNS_20200219_1_L2A','S2B_11UNT_20200219_1_L2A']),
'louise':(51.43,-116.17,14,32611,['S2B_11UNT_20200219_1_L2A','S2B_11UNS_20200219_1_L2A']),
'lamar':(44.90,-110.22,14,32612,['S2B_12TWQ_20210303_1_L2A']),
'antelope':(40.96,-112.2,17,32612,['S2B_12TUL_20220219_0_L2A'])}
def one(n):
    la,lo,h,ep,sc=C[n]; (x,),(y,)=transform('EPSG:4326',f'EPSG:{ep}',[lo],[la]); x=round(x/10)*10;y=round(y/10)*10
    N=h*200; T=from_origin(x-h*1000,y+h*1000,10,10); crs=f'EPSG:{ep}'
    rgb=np.zeros((4,N,N),np.uint16)
    def band(b):
        o=np.zeros((N,N),np.uint16)
        for s in sc:
            if s not in H: continue
            u=H[s].replace('B04.tif',b+'.tif')
            with rasterio.open(u) as d:
                t=np.zeros((N,N),np.uint16); reproject(rasterio.band(d,1),t,dst_transform=T,dst_crs=crs,resampling=Resampling.nearest)
            o=np.where(o==0,t,o)
            if (o==0).mean()<.002: break
        return o
    for i,b in enumerate(('B04','B03','B02','B08')): rgb[i]=band(b)
    dem=np.full((N,N),np.nan,np.float32)
    if la<49:
        for a in range(math.ceil(la-.2),math.ceil(la+.2)+1):
            for w in range(math.floor(-lo-.25)+1-1,math.floor(-lo+.25)+2):
                k=f'n{a:02d}w{w:03d}'; u=f'https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/13/TIFF/current/{k}/USGS_13_{k}.tif'
                try:
                    with rasterio.open(u) as d:
                        t=np.full((N,N),np.nan,np.float32); reproject(rasterio.band(d,1),t,dst_transform=T,dst_crs=crs,resampling=Resampling.cubic,dst_nodata=np.nan)
                    dem=np.where(np.isnan(dem),t,dem)
                except Exception as e: pass
    else:
        for a in range(math.floor(la-.2),math.floor(la+.2)+1):
            for w in range(math.floor(-lo-.25)+1,math.floor(-lo+.25)+2):
                k=f'Copernicus_DSM_COG_10_N{a:02d}_00_W{w:03d}_00_DEM'
                try:
                    with rasterio.open(f'https://copernicus-dem-30m.s3.amazonaws.com/{k}/{k}.tif') as d:
                        t=np.full((N,N),np.nan,np.float32); reproject(rasterio.band(d,1),t,dst_transform=T,dst_crs=crs,resampling=Resampling.cubic,dst_nodata=np.nan)
                    dem=np.where(np.isnan(dem),t,dem)
                except Exception as e: print(k,e)
    np.savez(f'geo/{n}.npz',rgb=rgb,dem=dem,x0=x-h*1000,y1=y+h*1000,epsg=ep)
    print(n,N,'rgb0',(rgb[0]==0).mean().round(4),'demnan',np.isnan(dem).mean().round(4),np.nanmin(dem),np.nanmax(dem),np.percentile(rgb[0],[5,50,99]),flush=True)
with ThreadPoolExecutor(3) as e: list(e.map(one,sys.argv[1:] or C))
