import re,json
B={'bigsky':(45.23,-111.50,45.32,-111.36),'targhee':(43.765,-110.965,43.81,-110.90),'jackson':(43.57,-110.91,43.63,-110.81),'alta':(40.55,-111.69,40.60,-111.60),'snowbasin':(41.18,-111.90,41.23,-111.82),'sunshine':(51.05,-115.82,51.12,-115.70),'louise':(51.42,-116.18,51.48,-116.05)}
O={k:[] for k in B}
d=json.load(open('osk/runs.geojson'))
def first(c):
    while isinstance(c[0],list): c=c[0]
    return c
for f in d['features']:
    g=f['geometry']; lo,la=first(g['coordinates'])[:2]
    for k,b in B.items():
        if b[0]<la<b[2] and b[1]<lo<b[3]: O[k].append((f['properties'].get('name'),f['properties'].get('difficulty'),g['type'],g['coordinates']))
json.dump(O,open('geo/runs.json','w'))
for k,v in O.items():
    print(k,len(v),'|',', '.join(sorted({x[0] for x in v if x[0]}))[:1500])
