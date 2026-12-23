import sys; sys.path[:0]=['tools','work']
import build,re
T=build.timeline(); out=[]
NUM=[('deux mille vingt-sept','2027'),('Trois mille trois cent soixante-seize','3 376'),('trois mille quatre cents','3 400'),('mille neuf cent quatre-vingt-quinze','1995'),('trois mille quatre cent quarante','3 440'),('deux mille deux','2002'),('Trois mille treize','3 013'),('Trois mille quatre cent quatre-vingt-neuf','3 489'),('six cent quarante-deux','642'),('six cent neuf','609'),('deux cent cinquante','250'),('neuf cents','900'),('Onze cents','1 100'),('douze cents','1 200'),('Trois cents mètres','300 mètres'),('moins vingt-cinq','–25'),('cinq cents bisons','500 bisons')]
f=lambda s:'%02d:%02d:%02d,%03d'%(s//3600,s//60%60,s%60,round(s*1000)%1000)
for t in T:
    for v,a in t['vo']:
        x=build.edl.TX[v]; d=build.vd(v)
        for p,q in NUM: x=x.replace(p,q)
        S=re.split(r'(?<=[.?!])\s+',x); L=[]
        for s in S:
            while len(s)>84:
                k=max(s.rfind(', ',20,84)+1,s.rfind(' : ',20,84)+2); k=k if k>20 else s.rfind(' ',0,80); L.append(s[:k].strip()); s=s[k:].strip()
            L.append(s)
        M=[]
        for s in L:
            if M and len(M[-1])+len(s)<60: M[-1]+=' '+s
            else: M.append(s)
        n=sum(len(s) for s in M); c=t['t']+a
        for s in M:
            e=c+d*len(s)/n
            if len(s)>44: k=min((abs(i-len(s)/2),i) for i,ch in enumerate(s) if ch==' ')[1]; s=s[:k]+'\n'+s[k+1:]
            out.append((c,e-.04,s)); c=e
open(sys.argv[1],'w').write('\n'.join(f'{i+1}\n{f(a)} --> {f(b)}\n{s}\n' for i,(a,b,s) in enumerate(out))); print(len(out),'cues')
