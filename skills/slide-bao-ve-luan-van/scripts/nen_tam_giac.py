"""Nền họa tiết tam giác cho trang mở đầu và trang cảm ơn (kiểu Bộ nhận diện Trường ĐH Bách khoa, ĐHQG-HCM, 04/2021).
python3 nen_tam_giac.py <file ra .png>"""
import random, math, sys
from PIL import Image, ImageDraw
K=160; SS=2; W,H=round(13.333*K),round(7.5*K)
PAL=[(150,212,232),(178,224,238),(196,232,242),(200,203,214),(214,218,227),(222,238,245),(255,255,255),(255,255,255)]
def inside(p,poly):
    x,y=p; c=False; j=len(poly)-1
    for i in range(len(poly)):
        (a,b),(d,e)=poly[i],poly[j]
        if (b>y)!=(e>y) and x<(d-a)*(y-b)/(e-b)+a: c=not c
        j=i
    return c
def luoi(dr,rng,ox,oy,side,poly,alpha):
    h=side*math.sqrt(3)/2
    for r in range(-2,int(7.5/h)+3):
        for k in range(-3,int(2*13.34/side)+4):
            x0=ox+k*side/2; y0=oy+r*h; up=(k+r)%2==0
            t=[(x0,y0+h),(x0+side,y0+h),(x0+side/2,y0)] if up else [(x0,y0),(x0+side,y0),(x0+side/2,y0+h)]
            c=(x0+side/2,y0+(2*h/3 if up else h/3))
            if inside(c,poly):
                col=rng.choice(PAL); a=alpha(c); dr.polygon([(x*K*SS,y*K*SS) for x,y in t],fill=tuple(round(255-(255-v)*a) for v in col))
S=0.976; im=Image.new('RGB',(W*SS,H*SS),'white'); d=ImageDraw.Draw(im); rng=random.Random(7)
luoi(d,rng,0,-0.42,S,[(-1,-1),(1.55,-1),(2.75,2.25),(-0.2,7.4),(-1,7.4)],lambda c:0.95-0.12*c[0])
luoi(d,rng,13.333-13*S,-0.42,S,[(14.5,-0.6),(13.0,-0.6),(10.4,4.9),(11.9,8.5),(14.5,8.5)],lambda c:0.95-0.12*(13.33-c[0]))
im.resize((W,H),Image.LANCZOS).save(sys.argv[1],optimize=True); print(sys.argv[1])
