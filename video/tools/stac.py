import json,urllib.request,sys
from concurrent.futures import ThreadPoolExecutor
P={'bigsky':(45.278,-111.45),'targhee':(43.785,-110.93),'jackson':(43.595,-110.868),'alta':(40.578,-111.645),'snowbasin':(41.205,-111.87),'sunshine':(51.078,-115.78),'louise':(51.45,-116.13),'lamar':(44.90,-110.22),'antelope':(40.95,-112.2)}
def s(it):
    n,(la,lo)=it; out=[]
    for y in range(2018,2027):
        b=json.dumps(dict(collections=['sentinel-2-l2a'],intersects=dict(type='Point',coordinates=[lo,la]),datetime=f'{y}-02-01T00:00:00Z/{y}-03-12T00:00:00Z',query={'eo:cloud_cover':{'lt':12}},limit=30)).encode()
        try: d=json.load(urllib.request.urlopen(urllib.request.Request('https://earth-search.aws.element84.com/v1/search',b,{'Content-Type':'application/json'}),timeout=50))
        except Exception as e: continue
        for f in d['features']: p=f['properties']; out.append((round(p['eo:cloud_cover'],1),p.get('s2:nodata_pixel_percentage',0),f['id'],round(p.get('view:sun_elevation',0)),f['assets']['thumbnail']['href'] if 'thumbnail' in f['assets'] else '',f['assets']['red']['href']))
    out.sort(key=lambda x:x[0]+x[1]*.05); return n,out
with ThreadPoolExecutor(5) as e: R=dict(e.map(s,P.items()))
json.dump(R,open('geo/stac.json','w'))
for n,o in R.items(): print(n,len(o),[x[:4] for x in o[:4]])
