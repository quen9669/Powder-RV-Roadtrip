import torch,glob,os,sys,cv2,numpy as np; torch.set_num_threads(int(os.environ.get('NT','1')))
from transformers import pipeline; from PIL import Image
os.makedirs('ph/depth',exist_ok=True); p=None
for f in sorted(glob.glob('ph/*.*')):
    n,e=os.path.splitext(os.path.basename(f)); o=f'ph/depth/{n}.png'
    if e.lower() not in('.jpg','.jpeg','.png') or os.path.exists(o): continue
    p=p or pipeline('depth-estimation','depth-anything/Depth-Anything-V2-Small-hf'); im=Image.open(f).convert('RGB'); im.thumbnail((1400,1400)); d=np.array(p(im)['predicted_depth']).astype('f4').squeeze(); d=(d-d.min())/(d.max()-d.min()); cv2.imwrite(o,(d*255).astype('u1')); print(n,flush=True)
