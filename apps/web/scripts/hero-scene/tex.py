# Paper and tile textures (no text, so one render serves both languages)
import random
from playwright.sync_api import sync_playwright
T='#0b7285';G='#c9a227';INK='#33474f';L='#8fa6ae';L2='#bccdd3';RED='#c2483a';BLUE='#2f5fa8'
W,H=630,880
def lines(y,n,gap,ws,c=L,h=11,x1=560):
    return ''.join(f'<rect x="{x1-ws[i%len(ws)]}" y="{y+i*gap}" width="{ws[i%len(ws)]}" height="{h}" rx="{h/2}" fill="{c}"/>' for i in range(n))
def table(y,rows,cols,rh=46,head=T):
    s=f'<rect x="70" y="{y}" width="490" height="{rh}" fill="{head}"/>'
    for r in range(1,rows+1):
        s+=f'<rect x="70" y="{y+r*rh}" width="490" height="{rh}" fill="{"#f3f7f8" if r%2 else "#fff"}" stroke="{L}" stroke-width="2"/>'
        for c in range(cols):
            w=490/cols; s+=f'<rect x="{70+c*w+w*.2}" y="{y+r*rh+rh/2-5}" width="{w*(.35+.25*((r*3+c)%3)/2)}" height="10" rx="5" fill="{L}"/>'
    for c in range(1,cols): s+=f'<line x1="{70+c*490/cols}" x2="{70+c*490/cols}" y1="{y}" y2="{y+(rows+1)*rh}" stroke="{L}" stroke-width="2"/>'
    return s
def sig(x,y,c=BLUE): return f'<path d="M{x} {y}c20-60 44-50 30-6s-14 40 8 10 30-46 34-10 18 26 40-10 30-10 46-6" fill="none" stroke="{c}" stroke-width="6" stroke-linecap="round"/>'
def stamp(x,y,r=58,c=T): return f'<g transform="rotate(-14 {x} {y})" fill="none" stroke="{c}" opacity=".75"><circle cx="{x}" cy="{y}" r="{r}" stroke-width="7"/><circle cx="{x}" cy="{y}" r="{r*.68}" stroke-width="4"/><path d="M{x-r*.34} {y}l{r*.24} {r*.26} {r*.46}-{r*.5}" stroke-width="8"/></g>'
def scribble(x,y,w,c=RED): return f'<path d="M{x} {y}q{w*.25} -14 {w*.5} 0t{w*.5} -2" fill="none" stroke="{c}" stroke-width="7" stroke-linecap="round"/>'
def logo(): return f'<circle cx="520" cy="96" r="36" fill="{T}"/><rect x="330" y="76" width="130" height="14" rx="7" fill="{INK}"/><rect x="370" y="104" width="90" height="10" rx="5" fill="{L}"/>'
P=[
 logo()+f'<rect x="200" y="176" width="230" height="20" rx="10" fill="{INK}"/>'+lines(240,7,34,[490,470,490,440,480,300,0])+table(500,4,4,40)+sig(90,790)+stamp(480,780),
 f'<rect x="70" y="70" width="490" height="70" fill="{T}"/>'+table(180,11,5,50,'#5c7f89')+scribble(90,420,150)+scribble(380,620,140),
 logo()+''.join(f'<rect x="528" y="{200+i*78}" width="32" height="32" rx="5" fill="#fff" stroke="{INK}" stroke-width="4"/>'+lines(206+i*78,1,0,[[330,280,360,240][i%4]],L,12,505)+f'<rect x="70" y="{236+i*78}" width="435" height="3" fill="{L2}"/>' for i in range(8))+f'<path d="M530 215l10 12 24-34M530 293l10 12 24-34M530 449l10 12 24-34" stroke="{BLUE}" stroke-width="7" fill="none"/>',
 lines(90,20,36,[490,480,490,460,490,330,490,470])+scribble(210,320,220)+f'<circle cx="150" cy="500" r="62" fill="none" stroke="{RED}" stroke-width="7"/>',
 logo()+f'<rect x="70" y="180" width="490" height="250" fill="#eef5f7"/>'+''.join(f'<rect x="{110+i*88}" y="{400-h}" width="48" height="{h}" fill="{[T,"#6fb1be"][i%2]}"/>' for i,h in enumerate([90,150,120,190,160]))+lines(480,8,34,[490,470,490,420]),
 f'<rect x="70" y="70" width="230" height="230" fill="none" stroke="{L}" stroke-width="5"/>'+lines(86,6,38,[210,180,210,150])+lines(350,5,36,[490,440,490])+table(560,4,3,44,G)+stamp(150,185,60,RED),
]
def tile(body): return f'<svg xmlns="http://www.w3.org/2000/svg" width="800" height="656"><rect width="800" height="656" rx="74" fill="#fff"/>{body}</svg>'
chip=lambda c,ic: f'<rect x="636" y="60" width="104" height="104" rx="30" fill="{c}"/><g transform="translate(660 84) scale(2.33)" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">{ic}</g>'
ttl=lambda w: f'<rect x="{606-w}" y="82" width="{w}" height="24" rx="12" fill="{INK}"/><rect x="{606-w*.6}" y="124" width="{w*.6}" height="16" rx="8" fill="{L}"/>'
row=lambda y,w,c: f'<rect x="60" y="{y}" width="680" height="100" rx="26" fill="#dfecf0"/><circle cx="690" cy="{y+50}" r="24" fill="{c}"/><path d="M679 {y+51}l8 9 15-18" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="{644-w}" y="{y+40}" width="{w}" height="20" rx="10" fill="{L}"/><rect x="92" y="{y+30}" width="120" height="40" rx="20" fill="{c}" opacity=".4"/>'
TL=[
 tile(chip(T,'<path d="M4 6h16M4 12h16M4 18h10"/>')+ttl(230)+row(212,300,T)+row(332,240,T)+row(452,330,G)),
 tile(chip(G,'<path d="M4 20V10M12 20V4M20 20v-7"/>')+ttl(190)+f'<rect x="60" y="590" width="680" height="8" rx="4" fill="{L2}"/>'),
 tile(chip(T,'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>')+ttl(210)),
 tile(chip(G,'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>')+ttl(200)+''.join(f'<rect x="{60+c*99}" y="{214+r*99}" width="83" height="83" rx="22" fill="{T if (r,c) in ((0,4),(2,2)) else G if (r,c)==(1,5) else "#d3e6ec"}"/>' for r in range(4) for c in range(7))),
 tile(chip(T,'<path d="M6 3h8l4 4v14H6zM14 3v4h4"/>')+ttl(240)+''.join(f'<rect x="{60+c*238}" y="220" width="204" height="270" rx="26" fill="#dfecf0"/><rect x="{60+c*238+34}" y="262" width="136" height="16" rx="8" fill="{[T,G,T][c]}"/>'+''.join(f'<rect x="{60+c*238+34+(0 if k%2 else 30)}" y="{304+k*34}" width="{136-(0 if k%2 else 30)}" height="12" rx="6" fill="{L}"/>' for k in range(4))+f'<rect x="{60+c*238+30}" y="524" width="144" height="18" rx="9" fill="{L2}"/>' for c in range(3))),
 tile(chip(T,'<path d="M3 17l6-6 4 4 8-9"/>')+ttl(180)+f'<path d="M60 560C170 540 190 430 300 440S440 360 520 330 660 250 740 220V580H60z" fill="{T}" opacity=".25"/><path d="M60 560C170 540 190 430 300 440S440 360 520 330 660 250 740 220" fill="none" stroke="{T}" stroke-width="16" stroke-linecap="round"/><circle cx="520" cy="330" r="22" fill="{G}" stroke="#fff" stroke-width="8"/>'),
]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page(viewport={'width':800,'height':900})
    for i,s in enumerate(P):
        pg.set_content(f'<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}"><rect width="{W}" height="{H}" fill="#fffdf8"/>{s}</svg>'); pg.screenshot(path=f'tex/p{i}.png',clip=dict(x=0,y=0,width=W,height=H))
    for i,s in enumerate(TL):
        pg.set_content(f'<body style="margin:0;background:transparent">{s}'); pg.screenshot(path=f'tex/t{i}.png',clip=dict(x=0,y=0,width=800,height=656),omit_background=True)
    b.close()
