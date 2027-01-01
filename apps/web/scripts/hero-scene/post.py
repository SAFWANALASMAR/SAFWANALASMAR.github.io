# Clean the catcher shadow (drop the faint full-frame veil, tint it, fade it at the edges), then encode
import sys,glob,os,numpy as np
from PIL import Image
def clean(f):
    a=np.asarray(Image.open(f).convert('RGBA')).astype(np.float32)/255; H,W=a.shape[:2]; rgb,al=a[...,:3],a[...,3]
    w=np.clip(rgb.max(-1)/.10,0,1)
    y,x=np.mgrid[0:H,0:W]; d=np.minimum.reduce([x,y,W-1-x,H-1-y])/(W*.13); e=np.clip(d,0,1); e=e*e*(3-2*e)
    sh=np.clip((al-.13)*1.05,0,1)*.62*e; na=al*w+sh*(1-w); tint=np.array([.02,.20,.25]); rgb=rgb*w[...,None]+tint*(1-w[...,None])
    return Image.fromarray((np.dstack([rgb,na]).clip(0,1)*255+.5).astype(np.uint8))
if __name__=='__main__':
    src,dst=sys.argv[1],sys.argv[2]; fs=sorted(glob.glob(src+'/*.png')); ims=[clean(f) for f in fs]
    for name,size,q in (('m',560,48),('d',800,48)):
        os.makedirs(f'{dst}/{name}',exist_ok=True); t=0
        for i,im in enumerate(ims):
            o=f'{dst}/{name}/{i+1:02d}.avif'; im.resize((size,size),Image.LANCZOS).save(o,quality=q,speed=4); t+=os.path.getsize(o)
        print(name,len(ims),'frames',t//1024,'KB')
    ims[0].resize((440,440),Image.LANCZOS).save(f'{dst}/first.avif',quality=42,speed=3)
    for name,im in (('first',ims[0]),('last',ims[-1])): im.resize((560,560),Image.LANCZOS).save(f'{dst}/{name}.webp',quality=62,alpha_quality=80,method=6)
