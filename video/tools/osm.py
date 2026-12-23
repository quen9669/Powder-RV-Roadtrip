import json,urllib.request,urllib.parse,time
B={'bigsky':(45.23,-111.50,45.32,-111.36),'targhee':(43.765,-110.965,43.81,-110.90),'jackson':(43.57,-110.91,43.63,-110.81),'alta':(40.55,-111.69,40.60,-111.60),'snowbasin':(41.18,-111.90,41.23,-111.82),'sunshine':(51.05,-115.82,51.12,-115.70),'louise':(51.42,-116.18,51.48,-116.05)}
import os
for n,b in B.items():
    if os.path.exists(f'geo/osm_{n}.json'): continue
    q=f'[out:json][timeout:50];(way["piste:type"]({",".join(map(str,b))});relation["piste:type"]({",".join(map(str,b))});way["aerialway"]({",".join(map(str,b))}););out geom;'
    for h in ('https://overpass.kumi.systems/api/interpreter',)*6:
        try: d=json.load(urllib.request.urlopen(h,urllib.parse.urlencode({'data':q}).encode(),timeout=60)); break
        except Exception as e: d=None; time.sleep(3)
    if d: json.dump(d,open(f'geo/osm_{n}.json','w')); print(n,len(d['elements']),flush=True)
    time.sleep(2)
