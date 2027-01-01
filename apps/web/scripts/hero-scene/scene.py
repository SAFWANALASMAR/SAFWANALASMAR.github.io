# Papers scattered in the air gather into a stack, then land as the tiles of one dashboard. Transparent film + shadow catcher.
import bpy,math,sys,os,random
from mathutils import Vector,Euler
out,SZ,S,N=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]); which=[int(x) for x in sys.argv[5].split(',')] if len(sys.argv)>5 else range(N)
D=os.path.dirname(os.path.abspath(__file__))+'/tex/'
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; cy=sc.cycles; cy.device='CPU'; cy.samples=S; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.05
cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.max_bounces=5; cy.diffuse_bounces=3; cy.glossy_bounces=3; cy.transparent_max_bounces=16; cy.sample_clamp_indirect=3; cy.caustics_reflective=False
sc.render.resolution_x=sc.render.resolution_y=SZ; sc.render.film_transparent=True; sc.render.image_settings.color_mode='RGBA'; sc.render.use_persistent_data=True; sc.view_settings.view_transform='Standard'; sc.view_settings.look='None'
lin=lambda h: tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in [int(h[i:i+2],16)/255 for i in (0,2,4)])
ease=lambda x:x*x*(3-2*x); cl=lambda x:max(0.,min(1.,x)); seg=lambda p,a,b:ease(cl((p-a)/(b-a))); lp=lambda a,b,t:a+(b-a)*t
def pbr(n,col,rough=.5,metal=0,coat=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*lin(col),1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.12; return m
TEAL=pbr('teal','067a92',.34,0,.35); GOLD=pbr('gold','dcb13c',.24,1); WHITE=pbr('white','ffffff',.42,0,.2); TEAL2=pbr('teal2','12a0b4',.3,0,.4); TRACK=pbr('track','dfeef1',.5)
stage=bpy.data.objects.new('stage',None); sc.collection.objects.link(stage)
def rbox(n,w,h,d,r,mat,segs=8,bev=.02):
    V=[];
    for cx,cy_,a0 in ((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for i in range(segs+1): a=math.radians(a0+90*i/segs); V.append((cx+r*math.cos(a),cy_+r*math.sin(a)))
    k=len(V); me=bpy.data.meshes.new(n); me.from_pydata([(x,y,0) for x,y in V]+[(x,y,d) for x,y in V],[],[tuple(range(k))[::-1],tuple(range(k,2*k))]+[(i,(i+1)%k,(i+1)%k+k,i+k) for i in range(k)]); me.update()
    o=bpy.data.objects.new(n,me); sc.collection.objects.link(o); me.materials.append(mat); o.parent=stage
    b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=3; b.limit_method='ANGLE'; b.angle_limit=math.radians(50)
    for q in me.polygons: q.use_smooth=len(q.vertices)==4
    o.modifiers.new('wn','WEIGHTED_NORMAL'); return o
PW,PH=3.86,2.72
rim=rbox('rim',PW+.09,PH+.09,.10,.25,GOLD,10,.03); panel=rbox('panel',PW,PH,.16,.21,TEAL,10,.03); panel.location.z=.0
TW,TH=1.14,.935; GX,GY=1.235,1.03
tpos=[(GX*(1-c),.16-GY*r+.16,.16) for r in range(2) for c in range(3)]; tpos=[(x,y-.02,z) for x,y,z in tpos]
head=rbox('head',1.5,.2,.03,.1,pbr('h','2f93a4',.4),8,.008); head.location=(.0,PH/2-.28,.16)
dots=[]
for i,m in enumerate((GOLD,WHITE,WHITE)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.06,segments=32,ring_count=16,location=(PW/2-.3-i*.2,PH/2-.28,.18)); d=bpy.context.object; d.scale.z=.5; d.data.materials.append(m); d.parent=stage; dots.append(d); bpy.ops.object.shade_smooth()
ava=rbox('ava',.26,.26,.05,.13,GOLD,10,.01); ava.location=(-PW/2+.34,PH/2-.28,.16)
furniture=[head,ava,*dots]
tiles=[]
for i,(x,y,z) in enumerate(tpos): o=rbox(f'tile{i}',TW,TH,.07,.13,WHITE,8,.012); o.location=(x,y,z); tiles.append(o)
# papers
NX,NY=14,18
class Paper: pass
random.seed(11); papers=[]
scat=[(-1.75,1.35,1.3),(1.85,1.5,.9),(.15,.2,2.25),(-2.05,-.6,.75),(1.95,-.75,1.55),(.35,-1.75,.9),(-.75,1.95,2.3),(1.0,.95,2.9),(-1.1,-.1,1.55),(.95,-.55,.55),(-.9,-1.75,1.9),(2.35,.35,2.35)]
for i in range(12):
    q=Paper(); q.tile=i%6; q.order=i; me=bpy.data.meshes.new('pp'); vs=[(0,0,0)]*((NX+1)*(NY+1)); fs=[(r*(NX+1)+c,r*(NX+1)+c+1,(r+1)*(NX+1)+c+1,(r+1)*(NX+1)+c) for r in range(NY) for c in range(NX)]
    me.from_pydata(vs,[],fs); uv=me.uv_layers.new(name='u')
    for l in me.loops: r,c=divmod(l.vertex_index,NX+1); uv.data[l.index].uv=(c/NX,r/NY)
    for f in me.polygons: f.use_smooth=True
    q.me=me; q.o=bpy.data.objects.new('pp',me); sc.collection.objects.link(q.o); q.o.parent=stage
    m=bpy.data.materials.new('pp'); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.55
    def img(f): t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(D+f,check_existing=True); t.interpolation='Cubic'; t.extension='EXTEND'; return t
    a=img(f'p{i%6}.png'); z=img(f't{i%6}.png'); mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; ma=nt.nodes.new('ShaderNodeMix'); ma.data_type='FLOAT'; ma.inputs[2].default_value=1
    nt.links.new(a.outputs[0],mx.inputs[6]); nt.links.new(z.outputs[0],mx.inputs[7]); nt.links.new(mx.outputs[2],b.inputs['Base Color']); nt.links.new(z.outputs[1],ma.inputs[3]); nt.links.new(ma.outputs[0],b.inputs['Alpha']); q.mx=(mx.inputs[0],ma.inputs[0]); me.materials.append(m)
    q.p0=Vector((scat[i][0]*.9,scat[i][1]*.86,scat[i][2]*.88)); q.r0=Euler((random.uniform(-.75,.75),random.uniform(-.7,.7),random.uniform(-1.3,1.3))); q.curl=random.uniform(.10,.26)*random.choice((1,1,-1)); q.ax=random.uniform(0,math.pi); q.ph=random.uniform(0,6.28); papers.append(q)
def shape(q,w,h,curl):
    ca,sa=math.cos(q.ax),math.sin(q.ax); co=[]
    for r in range(NY+1):
        for c in range(NX+1):
            u,v=c/NX-.5,r/NY-.5; d=u*ca+v*sa; e=-u*sa+v*ca; co+=[u*w,v*h,curl*(d*d*3.2+.35*math.sin(e*5+q.ph)*abs(d))-curl*.3]
    q.me.vertices.foreach_set('co',co); q.me.update()
# 3D bars and ring that grow at the end
bars=[]
for i in range(5):
    o=rbox(f'bar{i}',.125,.125,1,.03,GOLD if i==4 else TEAL2,4,.008); o.location=(tpos[1][0]+.38-.19*i,tpos[1][1]-.33,.235); bars.append(o)
bh=[.16,.25,.21,.36,.52]
def arc(n,a0,a1,mat,R=.235,w=.055):
    c=bpy.data.curves.new(n,'CURVE'); c.dimensions='3D'; c.bevel_depth=w; c.bevel_resolution=6; c.use_fill_caps=True; s=c.splines.new('POLY'); k=72; s.points.add(k-1); o=bpy.data.objects.new(n,c); sc.collection.objects.link(o); o.parent=stage; c.materials.append(mat); o.scale.z=.8
    def put(t):
        for i in range(k): a=a0+(a1-a0)*t*i/(k-1); s.points[i].co=(R*math.cos(a),R*math.sin(a),0,1)
    o['x']=0; return o,put
rx,ry=tpos[2][0],tpos[2][1]-.13
ringb,pb=arc('rb',0,2*math.pi,TRACK,.235,.045); ringb.location=(rx,ry,.25); pb(1)
ring,pr=arc('ra',math.pi/2,math.pi/2-2*math.pi*.78,TEAL2); ring.location=(rx,ry,.262)
ring2,pr2=arc('rg',math.pi/2-2*math.pi*.82,math.pi/2-2*math.pi*.96,GOLD); ring2.location=(rx,ry,.262)
# catcher, light, camera
bpy.ops.mesh.primitive_plane_add(size=40,location=(0,0,-.62)); fl=bpy.context.object; fl.is_shadow_catcher=True
def area(loc,tgt,size,e,col):
    l=bpy.data.lights.new('a','AREA'); l.energy=e; l.size=size; l.color=col; o=bpy.data.objects.new('a',l); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
area((-4,-2.5,7),(0,0,0),2.6,285,(1,.965,.90)); area((5,-2,4),(0,0,.4),4,60,(.88,.96,1)); area((0,6,4),(0,0,.5),4,70,(1,.95,.85))
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']; bg.inputs[0].default_value=(.86,.94,1,1); bg.inputs[1].default_value=.46
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; cam.lens=62
def state(p):
    for i,q in enumerate(papers):
        k=(i*5)%12/12; g=seg(p,.05+.13*k,.30+.16*k); f=seg(p,.46+.20*(q.order%6)/6+.03*(q.order//6),.68+.20*(q.order%6)/6+.03*(q.order//6))
        t=p*6.28; fl_=Vector((.05*math.sin(t+q.ph),.04*math.cos(t*1.2+q.ph),.10*math.sin(t*1.1+q.ph*2)))*(1-g)
        st=Vector((.02*math.sin(i*2.4),.02*math.cos(i*1.7),.42+.045*(11-q.order)+.25)); tp=Vector(tpos[q.tile])+Vector((0,0,.0735 if q.order<6 else .072-.02))
        a=q.p0.lerp(st,g)+Vector((0,0,.5*math.sin(math.pi*g)))+fl_; pos=a.lerp(tp,f)+Vector((0,0,.55*math.sin(math.pi*f)))
        r0=Vector(q.r0)*(1-g)+Vector((0,0,.06*math.sin(i*3)*(1-f))); q.o.location=pos; q.o.rotation_euler=(r0.x+.25*math.sin(math.pi*f),r0.y,r0.z)
        m=ease(cl((f-.15)/.6)); shape(q,lp(1.02,TW,ease(f)),lp(1.42,TH,ease(f)),q.curl*(1-g)*1.5)
        for s in q.mx: s.default_value=m
        q.o.hide_render=q.order>=6 and f>.995
    e=seg(p,.30,.52); ov=e*(1+.06*math.sin(math.pi*e))
    for o in (rim,panel): o.scale=(max(ov,.001),max(ov,.001),max(e,.001)); o.hide_render=e<.01
    h=seg(p,.50,.60)
    for o in furniture: o.hide_render=h<.01; b=.5 if o in dots else 1; o.scale=(max(h,.001),max(h,.001),max(h,.001)*b)
    for i,o in enumerate(tiles): f=seg(p,.60+.20*i/6,.68+.20*i/6); o.hide_render=f<.02; o.scale.z=max(f,.01)
    for i,o in enumerate(bars): g=seg(p,.84+.018*i,.93+.018*i); o.hide_render=g<.01; o.scale.z=max(bh[i]*g*(1+.10*math.sin(math.pi*g)),.001)
    g=seg(p,.86,.99); g0=seg(p,.82,.88); ringb.hide_render=g0<.05; ringb.scale=(g0,g0,.5*g0); ring.hide_render=g<.02; pr(max(g,.02)); g2=seg(p,.95,1); ring2.hide_render=g2<.05; pr2(max(g2,.05))
    stage.rotation_euler=(0,0,lp(.42,-.20,ease(p))); stage.location=(0,0,.06*math.sin(p*6))
    el=math.radians(lp(40,56,ease(p))); d=lp(10.6,9.0,ease(p)); tz=lp(.75,.12,ease(p)); co.location=(0,-d*math.cos(el),d*math.sin(el)+tz); co.rotation_euler=(Vector((0,0,tz))-co.location).to_track_quat('-Z','Y').to_euler()
import time
for i in which:
    f=f'{out}/{i:03d}.png'
    if os.path.exists(f): continue
    t=time.time(); state(i/(N-1)); sc.render.filepath=f; bpy.ops.render.render(write_still=True); print('FRAME',i,round(time.time()-t,1),flush=True)
