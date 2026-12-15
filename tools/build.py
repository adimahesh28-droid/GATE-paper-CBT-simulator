exec(open('inspectpdf.py').read().split('for i,f')[0])
from PIL import Image
import numpy as np
ranges="""1 161 233 337 568
2 130 238 370 461
3 130 223 330 422
4 130 440 478 740
5 305 740
6 298 401
8 165 313 482 612
9 130 234 315 439 505 621
10 130 196 248 324 391 508
11 130 326 405 481 533 740
12 365 415 480 556
13 130 236 392 484
14 271 334
15 296 388
17 130 210 383 441
18 130 181 499 575
19 314 433
20 130 181 321 357 486 640
21 130 278 433 522
22 130 241 428 740
23 130 208 330 432
24 130 274 531 740
25 130 195 358 448
26 130 274 537 740
27 130 195 432 575
29 130 358 501 564
30 130 341
31 187 356
32 499 740
33 130 221 287 472
34 229 344 617 740
35 130 135 460 562
36 298 374 545 740
37 130 135 307 409 578 740
38 130 135 367 536
40 130 341
41 130 168 234 323
42 130 208 429 558"""
scans=["220 493,156 436,167 474,167 464,167 458,178 424,180 452,180,165 262 518 629,125 256 452 562,125 298,166,125,125 487,125,125,125 452,125 399,153,124,125,139,165 514,139 518,125 438,125,125,165 374 603,152 452 596,122 384","214 555,124 482,125,126 461,126 407,126,152 487,126 406,125,151 310 557 675,125 245 416 536,125 218,219,125,126,125,125,125,125 494,125,125,125 433,126 489,152 506,125,125,126,125,125,126,177 452,126 245 542,126 462,125"]
Path('../questions').mkdir(exist_ok=True)
import sys
for i in [1,6,7,2,3,4,5,18,19,0,*range(8,18)]:
 if len(sys.argv)>1 and str(i) not in sys.argv:continue
 d=pdf.PdfDocument(files[i]);a=json.load(open(f'm{i}.json'));pieces=[]
 if i==1:
  for line in ranges.splitlines():
   j,*v=map(int,line.split())
   for y,b in zip(v[::2],v[1::2]):
    if j in [23,25,27,33,35,37,38] and y==130: 
     if b>140:pieces[-1].append((j,y,b))
    else:pieces.append([(j,y,b)])
 else:
  if i==4:a=[r for r in a if r[2] not in [94,128]]
  if i==5:a=[r for k,r in enumerate(a) if k and (k==1 or r[3]!=1)]
  if i==8:del a[41:43]
  if i==14:del a[6:10];a.insert(42,[12,585,57,33])
  if i>=18:
   a=a[2:7]+a[9:14]
   for j,g in enumerate(scans[i-18].split(','),10 if i==18 else 9):
    for y in g.split():a.append([j,int(y),78,0])
  for k,(j,y,x,n) in enumerate(a):
   end,b=(a[k+1][:2] if k+1<len(a) else [len(d),0])
   pieces.append([(j,y-(17 if i!=16 else 22),b-(17 if i!=16 else 22) if end==j else None)]+[(z,78,None) for z in range(j+1,end)])
  if i==16:pieces=pieces[55:]+pieces[:55]
 print(i,len(pieces),flush=True)
 if len(pieces)!=65:continue
 cache={}
 for k,parts in enumerate(pieces):
  imgs=[]
  for j,y,b in parts:
   if j not in cache:
    p=d[j];scale=2.4 if i!=1 else 2.4*842/p.get_height()
    cache={j:p.render(scale=scale).to_pil().convert('L')}
   im=cache[j];w,h=im.size
   if i==1:scale=2.4
   x=round(scale*(89 if i==1 else 2 if i==16 else 39))
   box=(x,round(y*scale),w-x,round(b*scale) if b else h-round(scale*(5 if i==16 else 66 if i in [2,3,5,6,7] else 48)))
   crop=im.crop(box);arr=np.asarray(crop);rows=np.where((arr<155).sum(1)>3)[0]
   if len(rows):imgs.append(crop.crop((0,max(0,rows[0]-8),crop.width,rows[-1]+9)))
  if not imgs:print('blank',i,k+1);continue
  out=Image.new('L',(max(im.width for im in imgs),sum(im.height for im in imgs)),255);y=0
  for im in imgs:out.paste(im,(0,y));y+=im.height
  out.save(f'../questions/{i}-{k+1}.jpg',quality=91)
