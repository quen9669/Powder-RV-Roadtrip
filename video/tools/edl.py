import sys; sys.path[:0]=['tools','work']
from comp import *; from script import S as SC; import soundfile as sf
TX=dict(SC); SX='ia_yell-minute-out-in-it-six-days-along-the-northern-range'; ELK='ia_yell-elk-an-icon-of-the-west'; NR='ia_yell-in-depth-the-northern-range'; BI='ia_yell-in-depth-bison'; SD='ia_yell-snow-day'; BS='ia_yell-winter-backcountry-safety'; WOLF=290.95
PICK=json.load(open('work/pick.json')) if os.path.exists('work/pick.json') else {}
def vd(i):
    f=f'voice/{PICK.get(i,i+"_1")}.wav'
    if os.path.exists(f): x=sf.info(f); return x.frames/x.samplerate
    return len(TX[i].split())/2.45
def has(n): return bool([x for x in glob.glob(f'ph/{n}.*') if x[-3:].lower() in('jpg','peg','png')])
def Ph(n,fb=None,**k):
    if not has(n) and fb: n=fb
    return ('photo',n,lambda:Photo(n,**k))
def Cl(n,t,**k): return ('clip',f'{n}@{t}',lambda:Clip(n,t,**k))
def Fl(n,**k): return ('fly',n,lambda:Fly(n,**k))
def So(): return ('card','solid',lambda:Solid())
B=[]
def beat(id,pre,vo,post,shots,ov=(),**k): B.append(dict(id=id,pre=pre,vo=vo,post=post,shots=shots,ov=ov,**k))
# shot tuple: (source, seconds|None, {opts})   overlay: (factory, start, dur|None)   'v'-times are relative to VO start
# ---- 0 cold open
beat('open1',6.0,['a1'],1.2,[(Cl('ia_yell-snow-blowing',1),5.2,dict(fi=1.6,warm=.3)),(Fl('open'),None,dict(warm=.55,sat=.9,tr=.8))])
beat('open2',.1,['a2'],.8,[(Cl(BI,131,zoom=(1.04,1.08)),3.4,{}),(Cl(NR,187.5,zoom=(1.02,1.06)),3.3,{}),(Cl(BS,196.15,zoom=(1.02,1.06)),None,{})])
beat('open3',.2,['a3'],.7,[(Cl(BS,243.95,zoom=(1.,1.05)),None,dict(warm=.3))])
beat('title',0,[],8.2,[(Cl(ELK,373.35,zoom=(1.0,1.06)),8.2,dict(tr=.8,exp=.86,warm=.25,snow=.75))],[(lambda:Title(),.7,7.0)],cue='title')
# ---- concept
beat('b1',.7,['b1'],.6,[(Cl('cv_campervan-driving-on-snow',1),4.4,dict(tr=.5)),(Cl('cv_curvy-road-in-a-snow-covered-forest',1),4.2,{}),(Cl(SX,6.3,to=7.45),None,dict(warm=.3))],cue='concept')
beat('b2',.3,['b2'],.5,[(Fl('map0'),None,dict(kind='map',tr=.5))],[(lambda:Quote('Cinq itinéraires, un départ : Calgary','19 février – 1er mars 2027  ·  11 jours  ·  forfait Mountain Collective',y=850),.8,None)])
beat('b3',.3,['b3'],2.6,[(Cl(SD,22.1),3.6,dict(warm=.3)),(Cl(BI,143.4),3.4,{}),(Cl(SX,12.4),None,{})])
beat('breath',0,[],6.4,[(Cl('cv_cinematic-snowy-mountains',.5,zoom=(1.0,1.04)),None,dict(tr=.6))])
def chap(n,name,facts,vo,cue,post=1.1): beat(f'map{n}',.9,[vo],post,[(Fl(f'map{n}'),None,dict(kind='map',tr=.6))],[(lambda:Chapter(n,name,facts),.3,None)],cue=cue)
# ---- 1
chap(1,['DÉGÂTS DÉGÂTS,','MADAME LA DIRECTRICE'],[(3376,'km'),(8,'jours de ski'),(4,'légendes')],'c1','it1')
beat('c2',.5,['c2'],.6,[(Fl('bigsky_wide'),7.0,dict(tr=.5)),(Ph('bs_tram','s_bigsky2',z=(1.05,1.15)),None,{})],[(lambda:Lower('Big Sky','Montana  ·  Lone Peak, 3 403 m  ·  2 367 hectares skiables'),.8,5.4)])
beat('c3',.4,['c3'],2.0,[(Fl('bigcouloir'),9.9,{}),(Ph('bs_face','s_bigsky3',z=(1.04,1.18)),None,{})],[(lambda:RunTag('bigcouloir',0,1,'Big Couloir','jusqu’à 50°  ·  accès par le tram (en supplément)',1,-110,3.6),3.6,6.2)])
beat('c4',.3,['c4'],1.6,[(Cl(SX,45.2),2.9,{}),(Cl(SX,47.6),None,{})],[(lambda:Lower('Mouflon d’Amérique','Ovis canadensis  ·  canyon de la Gallatin et nord de Yellowstone'),.6,5.)])
beat('ski1',0,[],6.8,[(Cl(SD,26.75),2.5,{}),(Cl(SD,30.1),2.4,{}),(Cl(SD,31.12,zoom=(1.05,1.12),to=31.85),None,{})])
beat('c5',.2,['c5'],.6,[(Fl('targhee'),None,dict(warm=.2,tr=.5))],[(lambda:Lower('Grand Targhee','Wyoming  ·  1 270 cm de neige par an  ·  208 cm en février'),.8,5.4)])
beat('c6',.2,['c6'],.7,[(Cl('ia_yell-snow-falling-on-branch',1),4.4,{}),(Ph('gt_from','s_targhee1',z=(1.03,1.16),pan=((0,-.35),(0,-.6))),4.1,{}),(Ph('gt_trees','s_targhee3',z=(1.05,1.16)),None,dict(snow=.6))],[(lambda:Small('Nuit au pied des pistes : parking 2, 43 $'),.6,4.4)])
beat('ski2',0,[],6.6,[(Ph('al_halo','s_targhee2',z=(1.04,1.12)),2.6,dict(snow=.5)),(Cl(BS,192.85,zoom=(1.0,1.05)),None,{})])
CT0=.3+vd('c7')+.4-9.0
beat('c7',.3,['c7'],.4,[(Ph('jh_tram','s_jackson1',z=(1.04,1.14),pan=((-.3,0),(.1,0))),5.4,dict(tr=.5)),(Fl('hobacks',rate=2),3.6,{}),(Fl('corbets'),None,{})],[(lambda:Lower('Jackson Hole','Wyoming  ·  1 262 m de dénivelé  ·  réservation obligatoire'),.7,4.6),(lambda:RunTag('hobacks',2,1,'Les Hobacks','600 m de dénivelé, jamais damés',-1,-150,.6,2),5.7,3.2)])
beat('c8',.3,['c8'],2.0,[(Fl('corbets',t0=CT0),8.9,{}),(Ph('jh_corbet','s_jackson2',z=(1.02,1.2)),None,{})],[(lambda:RunTag('corbets',0,0,'Corbet’s Couloir','3 à 6 m de saut à l’entrée',1,-40,CT0+2.6),2.6,6.)])
beat('c9',.3,['c9'],1.4,[(Cl(ELK,362.5),4.35,{}),(Cl(SX,23.3),3.6,{}),(Cl(ELK,386),None,{})],[(lambda:Lower('National Elk Refuge','Jackson, Wyoming  ·  les wapitis y descendent chaque hiver'),.5,3.8)])
beat('elk',0,[],9.0,[(Cl(ELK,411.9,zoom=(1.0,1.05)),4.5,dict(tr=.5)),(Cl(ELK,431.9),None,{})],[(lambda:Lower('Wapiti','Cervus canadensis  ·  jusqu’à 350 kg pour un mâle'),.6,3.8)])
beat('c10',.3,['c10'],.6,[(Ph('al_baldy','s_alta1',z=(1.04,1.15)),4.6,dict(tr=.5)),(Ph('sb_jump','s_lcc',z=(1.04,1.16)),None,{})],[(lambda:Lower('Alta','Utah  ·  1 380 cm de neige par an  ·  skis uniquement'),.7,4.8)])
beat('c11',.3,['c11'],1.4,[(Fl('rustler'),6.4,{}),(Fl('snowbird'),3.6,{}),(Ph('sb_tram','s_snowbird1',z=(1.04,1.14)),None,{})],[(lambda:RunTag('rustler',0,1,'High Rustler','300 m d’un seul trait',1,-90,1.6),1.6,4.6),(lambda:Lower('Snowbird','Utah  ·  relié à Alta  ·  3 353 m au sommet du tram'),6.8,5.4)])
beat('solo',0,[],6.0,[(Cl('cv_solo-skiing',1.2,zoom=(1.12,1.2)),None,{})])
beat('c12',.4,['c12'],1.2,[(Ph('s_snowbird2',z=(1.03,1.13)),None,dict(tr=.5,exp=.95))],[(lambda:ProsCons(['Big Sky, Targhee, Jackson, Utah','Deux jours pour chaque montagne','Les wapitis de Jackson'],['Alta interdit aux snowboards','Retour rude : 1 103 km en 2 jours'],[0.1, 1.5, 2.6, 3.6],[5.2, 6.3, 8.7]),.1,None)])
# ---- 2
chap(2,['BENJAM PRÉJENT'],[(3211,'km'),(7,'jours de ski'),(1,'jour de safari')],'d1','it2',2.2)
beat('d2',.4,['d2'],1.8,[(Fl('lamar'),None,dict(warm=.35,tr=.5))],[(lambda:Lower('Lamar Valley','Parc national de Yellowstone  ·  « le Serengeti américain »'),.8,5.)])
beat('d3',.3,['d3'],1.4,[(Cl('ia_yell-bison-in-snow-close-up',2),4.2,{}),(Cl(BI,107.5),3.8,{}),(Cl(BI,119.2,zoom=(1.0,1.05)),None,{})],[(lambda:Lower('Bison d’Amérique','Bison bison  ·  jusqu’à 900 kg'),.6,4.6)])
beat('steam',0,[],10.2,[(Cl(BS,330.0),3.4,dict(tr=.5)),(Cl(BS,338.2),4.7,{}),(Cl(BS,327.6),None,{})],[(lambda:Lower('Yellowstone en hiver','Des sources chaudes fument au bord des rivières'),.6,5.4)])
beat('d4',.8,['d4'],11.4,[(Cl(SX,78.3,to=82.6),5.2,dict(tr=.8)),(Cl(SX,61.9,to=65.4),4.8,dict(tr=.8)),(Cl(BS,WOLF,zoom=(1.02,1.1)),None,dict(tr=.8,exp=.84))],[(lambda:Small('Son : loups de Yellowstone, enregistrés par le National Park Service'),4.4,8.)],sfx=[('howl','v+',.4)],cue='howl')
beat('d5',.2,['d5'],.7,[(Cl(NR,185.1),5.6,{}),(Cl(SX,69.4),3.6,{}),(Cl(ELK,837.7),None,{})],[(lambda:Lower('Loup gris','Canis lupus  ·  réintroduit à Yellowstone en 1995'),.6,5.)],cue='it2b')
beat('d6',.3,['d6'],1.4,[(Cl(SD,45.15,zoom=(1.02,1.1)),None,{})],[(lambda:Lower('Renard roux','Vulpes vulpes'),.5,4.)])
beat('wild',.0,[],15.5,[(Cl(SD,52.1),3.0,{}),(Cl(SX,55.5),3.0,{}),(Cl(SX,15.85),3.1,{}),(Cl(NR,194.7),3.4,{}),(Cl(BI,138.9),None,{})],[(lambda:Lower('Loutre de rivière','Lontra canadensis'),.4,5.2),(lambda:Lower('Coyote','Canis latrans'),6.3,2.6),(lambda:Lower('Puma','Puma concolor  ·  presque toujours là, presque jamais vu'),9.3,3.2)])
beat('d7',.4,['d7'],1.1,[(Cl('ia_yell-bison-in-snow-pair',1,speed=.5),None,dict(tr=.5,exp=.95))],[(lambda:ProsCons(['Une vraie journée sauvage','Sept jours de ski','689 km de marge'],['Pas d’Utah','Un seul jour à Jackson','Pass Yellowstone : 250 $'],[0.1, 1.0, 2.75, 4.4],[6.5, 7.6, 8.1, 10.2]),.1,None)])
# ---- 3
chap(3,['ALLONS, ALLONS'],[(3440,'km'),(8,'jours de ski'),(6,'stations américaines')],'e1','it3')
beat('e2',.3,['e2'],1.6,[(Ph('sn_blue','s_snowbasin1',z=(1.03,1.14)),5.0,dict(tr=.5)),(Fl('grizzly'),None,{})],[(lambda:Lower('Snowbasin','Utah  ·  descente des Jeux olympiques de 2002'),.7,4.2),(lambda:RunTag('grizzly',1,1,'Grizzly Downhill','la piste olympique de 2002',-1,-170,3.2),8.2,None)])
beat('e3',.3,['e3'],1.4,[(Fl('antelope'),5.4,dict(warm=.2)),(Cl('ia_yell-bison-migrating',1.5),None,{})],[(lambda:Lower('Antelope Island','Grand Lac Salé, Utah  ·  plus de 500 bisons'),.7,4.5),(lambda:Small('Bisons filmés à Yellowstone (National Park Service)'),5.9,5.4)])
beat('e4',.4,['e4'],1.1,[(Ph('sn_powder','s_ogden',z=(1.08,1.18)),None,dict(tr=.5,exp=.95))],[(lambda:ProsCons(['L’Utah en version longue','Parking gratuit à Snowbasin','La piste des Jeux'],['Un seul jour à Alta ou Snowbird','Aucune place pour le mauvais temps'],[0.1, 1.0, 3.0, 4.8],[6.2, 7.0, 9.5]),.1,None)])
# ---- 4
chap(4,['CANDICE BALOCHE'],[(3013,'km'),(8,'jours de ski'),(887,'km de marge')],'f1','it4')
beat('f2',.3,['f2'],.9,[(Cl('cv_campervan-driving-on-snow',7),2.6,{}),(Ph('su_div','s_sunshine2',z=(1.03,1.14)),None,{})])
beat('f3',.3,['f3'],1.8,[(Fl('delirium'),6.6,{}),(Cl(BS,198.6,zoom=(1.0,1.05)),2.5,{}),(Cl(BS,200.3),2.5,{}),(Ph('su_goat','s_sunshine1',z=(1.04,1.15)),None,{})],[(lambda:Lower('Banff Sunshine','Alberta, Canada  ·  2 730 m'),.5,3.),(lambda:RunTag('delirium',0,1,'Delirium Dive','DVA, pelle, sonde et partenaire obligatoires',1,-120,2.9),2.9,3.5)])
beat('f4',.3,['f4'],2.0,[(Fl('louise'),8.9,{}),(Ph('ll_lake','s_louise1',z=(1.03,1.14)),None,{})],[(lambda:Lower('Lake Louise','Alberta, Canada  ·  les combes arrière face au glacier Victoria'),.6,3.4),(lambda:RunTag('louise',1,1,'Paradise Bowl','le classique des combes arrière',1,-110,2.8),2.8,3.6)])
beat('f5',.4,['f5'],1.1,[(Ph('s_louise2',z=(1.03,1.12),pan=((-.5,0),(.3,0))),None,dict(tr=.5,exp=.95))],[(lambda:ProsCons(['887 km de marge','Dernière matinée sans stress','Deux joyaux canadiens'],['Pas d’Utah','Moins de neige qu’au sud','Jusqu’à –25 °C'],[0.1, 1.0, 3.3, 4.6],[5.4, 6.4, 7.3, 9.2]),.1,None)])
# ---- 5
chap(5,['WHY ARE YOU GAY?'],[(3489,'km'),(8,'jours de ski'),(7,'stations')],'g1','it5',.7)
beat('g2',.2,['g2'],.7,[(Cl('cv_skiing-downhill',3,zoom=(1.1,1.2),speed=1.5),2.2,dict(sat=.35,warm=.1)),(Cl('cv_curvy-road-in-a-snow-covered-forest',6,speed=1.6),2.2,{}),(Cl('ia_yell-bison-on-road',2),2.2,{}),(Cl(SD,31.12),2.0,{}),(Cl('ia_yell-snow-falling',1),1.8,{}),(Cl('cv_campervan-driving-on-snow',3,speed=1.4),None,dict(exp=.62,warm=-.5))])
beat('g3',.4,['g3'],1.1,[(Ph('s_jackson3',z=(1.03,1.13)),None,dict(tr=.4,exp=.95))],[(lambda:ProsCons(['Sept montagnes en un voyage','L’histoire de toute une vie'],['Aucune marge si la tempête arrive','Trois conducteurs indispensables','1 251 km en deux jours'],[0.1, 1.1, 3.8],[6.1, 6.9, 9.1, 10.2]),.1,None)])
# ---- verdict
beat('h1',2.0,['h1'],1.6,[(Cl(BI,376.7,zoom=(1.02,1.08)),None,dict(tr=1.))],cue='verdict')
ROWS=[('DÉGÂTS DÉGÂTS','3 376','8','4','OUI','524','La légende,\nsans courir'),('BENJAM PRÉJENT','3 211','7','4','NON','689','Les loups\net les bisons'),('ALLONS, ALLONS','3 440','8','6','OUI','460','L’Utah\nen grand'),('CANDICE BALOCHE','3 013','8','5','NON','887','Respirer,\ncôté Canada'),('WHY ARE YOU GAY?','3 489','8','7','OUI','411','La démesure,\net les cernes')]
beat('h23',.6,['h2','h3'],1.2,[(Cl('ia_yell-snow-blowing',2,speed=.35),None,dict(tr=.8))],[(lambda:Table(ROWS,0,.6+vd('h2')+.6),.1,None)],gap=.6)
beat('h4',.4,['h4'],.8,[(Cl(BS,206.15),3.6,dict(tr=.5)),(Cl(BS,288.5),2.9,{}),(Cl('ia_yell-snow-blowing',9),None,dict(warm=.3))])
beat('coda',0,[],12.6,[(Cl(BS,308.8),2.9,dict(tr=.6)),(Cl(BS,274.5),2.2,{}),(Cl(BS,276.9),2.6,{}),(Cl(BS,311.9),None,{})])
beat('h5',1.2,['h5'],4.4,[(Fl('close'),None,dict(warm=.5,sat=.92,tr=.8,fo=1.0))],[(lambda:Quote('À vous de tracer la ligne'),'v2.6',None)],cue='final')
beat('credits',0,[],15.5,[(So(),None,dict(kind='card',snow=.35))],[(lambda:credits(),.6,14.6)])
def credits():
    C=json.load(open('ph/credits.json')) if os.path.exists('ph/credits.json') else {}; U=json.load(open('work/used.json')) if os.path.exists('work/used.json') else []
    ls=[]
    for k in U:
        if k in C: c=C[k]; ls.append(f"{c['author'][:30]} – {c['lic']}")
    ls=sorted(set(ls)); h=(len(ls)+1)//2
    return Credits([(140,212,23,['*IMAGES','National Park Service (domaine public)','Yellowstone et Grand Teton','Coverr (licence libre)','','*RELIEFS ET CARTES','Copernicus Sentinel-2 et DEM GLO-30','USGS 3DEP (lidar)','OpenSkiMap et OpenStreetMap (ODbL)','Natural Earth','','*SONS','Loups : National Park Service','','*VOIX','Voix de synthèse']),(700,212,23,['*MUSIQUES','Scott Buckley – CC BY 4.0','www.scottbuckley.com.au','Path Through the Mountains, Discovery','Into the Wilds, Permafrost, Horizons','Pathfinder, Escape Velocity, First Snow','','Film indépendant, réalisé pour un voyage','entre amis. Sans lien avec les stations','ni les parcs cités.']),(1240,212,19,['*PHOTOGRAPHIES','Wikimedia Commons :']+ls+['','Autres vues : photothèque du site','Powder RV Roadtrip'])],'LA LIGNE BLANCHE')
