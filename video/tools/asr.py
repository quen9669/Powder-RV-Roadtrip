import sys,re,unicodedata,difflib,soundfile as sf,numpy as np
from faster_whisper import WhisperModel
sys.path.insert(0,'work'); from script import S
m=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=int(sys.argv[1]))
REF="Moins vingt degrés, six heures du matin. Quelque part dans les Rocheuses, la montagne a neigé toute la nuit. Et moi, je n'ai pas dormi. Parce que cette neige-là, je l'attends depuis toujours."
D=dict(S)
def n(t): return re.sub(r'[^a-z0-9 ]','',''.join(c for c in unicodedata.normalize('NFD',t.lower().replace('-',' ').replace("'",' ').replace('’',' ')) if unicodedata.category(c)!='Mn')).split()
from scipy.signal import resample_poly
def f0(x,sr):
    r=[]
    for k in range(0,len(x)-2048,1024):
        s=x[k:k+2048]*np.hanning(2048)
        if np.abs(s).max()<.05: continue
        a=np.fft.irfft(np.abs(np.fft.rfft(s,8192))**2)[:sr//60]; lo=sr//300; j=lo+a[lo:].argmax()
        if a[j]>.4*a[0]: r.append(sr/j)
    return np.percentile(r,[10,50,90]).round() if r else 0
for fn in sys.argv[2:]:
    b=fn.split('/')[-1]; t=REF if b.startswith('ref') else D[b.split('_')[0]]
    x,sr=sf.read(fn); s,_=m.transcribe(resample_poly(x,2,3).astype('f4') if sr==24000 else x.astype('f4'),language='fr',beam_size=2); h=' '.join(q.text for q in s)
    r=difflib.SequenceMatcher(None,n(t),n(h)).ratio(); print(b,round(len(x)/sr,1),'match',round(r,2),'wps',round(len(n(t))/(len(x)/sr),2),'f0',f0(x,sr),'peak',round(abs(x).max(),2),'|',h if r<.93 else 'ok',flush=True)
