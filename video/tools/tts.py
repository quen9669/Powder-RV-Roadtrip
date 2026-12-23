import torch,time,soundfile as sf,sys,os,numpy as np
sys.path.insert(0,'work'); torch.set_num_threads(int(os.environ.get("NT","4")))
from qwen_tts import Qwen3TTSModel
mode=sys.argv[1]
if mode=='ref':
    m=Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign',device_map='cpu',dtype=torch.float32)
    T="Moins vingt degrés, six heures du matin. Quelque part dans les Rocheuses, la montagne a neigé toute la nuit. Et moi, je n'ai pas dormi. Parce que cette neige-là, je l'attends depuis toujours."
    I=["Narrateur de documentaire français, homme d'une quarantaine d'années, voix grave, chaude, légèrement voilée. Ton intime et passionné d'un montagnard qui raconte. Débit posé, silences maîtrisés, articulation claire. Français de France natif.",
       "Male French documentary narrator, mid forties, deep warm baritone with a slight rasp, calm and intimate, storytelling like a seasoned mountain guide by the fire. Native Parisian French accent, slow measured pace, cinematic."]
    for k,d in enumerate(I):
        for s in (1,2):
            torch.manual_seed(s); t=time.time(); w,sr=m.generate_voice_design(text=T,language='French',instruct=d); sf.write(f'voice/ref_{k}{s}.wav',w[0],sr); print(k,s,len(w[0])/sr,time.time()-t,flush=True)
else:
    from script import S
    m=Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-Base',device_map='cpu',dtype=torch.float32)
    T="Moins vingt degrés, six heures du matin. Quelque part dans les Rocheuses, la montagne a neigé toute la nuit. Et moi, je n'ai pas dormi. Parce que cette neige-là, je l'attends depuis toujours."
    if os.environ.get('Q8'):
        T0=time.time(); import torch.ao.quantization as Qn, gc
        torch.backends.quantized.engine='x86'
        for nm in ('talker',):
            mod=getattr(m.model,nm); Qn.quantize_dynamic(mod,{torch.nn.Linear},dtype=torch.qint8,inplace=True)
        gc.collect(); print('q8',round(time.time()-T0,1),flush=True)
    P=m.create_voice_clone_prompt(ref_audio=sys.argv[2],ref_text=T)
    want=sys.argv[4:]; seed=int(sys.argv[3])
    for i,t in S:
        fn=f'voice/{i}_{seed}{os.environ.get("SUF","")}.wav'
        if (want and i not in want) or os.path.exists(fn): continue
        torch.manual_seed(seed); a=time.time(); w,sr=m.generate_voice_clone(text=t,language='French',voice_clone_prompt=P); sf.write(fn,w[0],sr); print(i,round(len(w[0])/sr,1),round(time.time()-a),flush=True)
