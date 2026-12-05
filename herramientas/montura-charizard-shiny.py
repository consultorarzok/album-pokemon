from PIL import Image, ImageDraw
import colorsys
D='/root/pokemon/images/monturas/'; U=1.85
X0={'frente':0,'lado':667,'espalda':1333}; Y0={'red':28,'may':620}
# polígonos que NO se tocan (jinete y llama), en coordenadas de la grilla de referencia
NO={('red','frente'):[[(236,34),(398,34),(398,150),(378,180),(345,216),(293,216),(262,180),(236,150)],[(498,232),(588,232),(588,358),(540,366),(498,340)]],
 ('red','lado'):[[(835,40),(1020,40),(1020,200),(972,215),(972,258),(920,272),(885,255),(868,215),(856,140),(835,135)],[(1205,152),(1296,152),(1296,286),(1205,286)]],
 ('red','espalda'):[[(1525,80),(1662,80),(1662,175),(1640,190),(1650,230),(1625,262),(1565,262),(1540,230),(1548,190),(1525,175)],[(1726,388),(1805,388),(1805,516),(1726,516)]],
 ('may','frente'):[[(232,660),(410,660),(410,795),(362,800),(362,830),(280,830),(262,795),(232,780)],[(515,856),(602,856),(602,986),(515,986)]],
 ('may','lado'):[[(838,625),(1000,625),(1000,800),(955,805),(955,858),(890,862),(862,800),(838,720)],[(1176,752),(1258,752),(1258,871),(1176,871)]],
 ('may','espalda'):[[(1540,692),(1692,692),(1692,778),(1622,788),(1627,846),(1576,849),(1563,788),(1540,778)],[(1766,983),(1848,983),(1848,1118),(1766,1118)]]}
def mezcla(a,b,t): return tuple(round(a[i]+(b[i]-a[i])*t) for i in range(3))
def rampa(l,pts):
    if l<=pts[0][0]: return pts[0][1]
    for (a,ca),(b,cb) in zip(pts,pts[1:]):
        if l<=b: return mezcla(ca,cb,(l-a)/(b-a))
    return pts[-1][1]
PIEL=[(25,(14,14,18)),(70,(34,34,42)),(110,(54,54,64)),(150,(82,83,95)),(185,(112,112,124))]
PANZA=[(140,(150,134,112)),(180,(190,175,150)),(215,(222,212,188))]
def pinta(r,g,b):
    h,s,v=colorsys.rgb_to_hsv(r/255,g/255,b/255); h*=360; l=.299*r+.587*g+.114*b
    if 170<=h<=225 and s>.35 and v>.15:            # membrana celeste -> roja
        c=colorsys.hsv_to_rgb(356/360,min(1,s*.95),min(1,v*1.35)); return tuple(round(x*255) for x in c)
    if 28<=h<62 and s>.3 and v>.8 and l>=160: return rampa(l,PANZA)   # panza y bajo de la cola
    if (h<34 or h>335) and s>.35:                  # piel naranja y sus sombras -> gris oscuro
        if v>.22: return rampa(l,PIEL)
        return (r//3+6,g//2+4,b//3+8) if v>.08 else (r,g,b)
    if 34<=h<62 and s>.3 and v>.45:                # panza -> crema apagado
        return rampa(l,PANZA)
    return (r,g,b)
for av in ('red','may'):
    for vista in ('frente','lado','espalda'):
        for capa in ('cuerpo','alas'):
            im=Image.open(f'{D}charizard-{av}-{vista}-{capa}.png').convert('RGBA'); m=Image.new('1',im.size,0)
            if capa=='cuerpo':
                d=ImageDraw.Draw(m)
                for k,pol in enumerate(NO[(av,vista)]): d.polygon([((x-X0[vista])/U,(y-Y0[av])/U) for x,y in pol],fill=1)
                llama=Image.new('1',im.size,0); ImageDraw.Draw(llama).polygon([((x-X0[vista])/U,(y-Y0[av])/U) for x,y in NO[(av,vista)][1]],fill=1)
            p=im.load(); mp=m.load()
            for y in range(im.height):
                for x in range(im.width):
                    r,g,b,a=p[x,y]
                    if not a: continue
                    if not mp[x,y]: p[x,y]=pinta(r,g,b)+(a,)
                    elif capa=='cuerpo' and not llama.getpixel((x,y)):   # restos de naranja del Charizard pegados al jinete
                        h,sa,v=colorsys.rgb_to_hsv(r/255,g/255,b/255)
                        if 18<=h*360<=32 and sa>.72 and v>.85: p[x,y]=pinta(r,g,b)+(a,)
            im.save(f'{D}charizardshiny-{av}-{vista}-{capa}.png',optimize=True)
# hoja de control
W,H=360,330; c=Image.new('RGBA',(W*3,H*2),(150,165,180,255))
for j,av in enumerate(('red','may')):
    for i,v in enumerate(('frente','lado','espalda')):
        for capa in ('alas','cuerpo'):
            im=Image.open(f'{D}charizardshiny-{av}-{v}-{capa}.png'); c.alpha_composite(im.crop((0,0,min(W,im.width),min(H,im.height))),(i*W+5,j*H+10))
c.resize((W*6,H*4),0).save('/tmp/claude-0/-root/0387d1c3-5890-441c-b5da-d751aab77837/scratchpad/shiny.png')
