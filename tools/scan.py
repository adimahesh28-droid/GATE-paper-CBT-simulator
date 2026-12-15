exec(open('inspectpdf.py').read().split('for i,f')[0])
from PIL import Image
import numpy as np
out=Image.new('L',(43*26,850),230)
for i,f in enumerate(files):
 d=pdf.PdfDocument(f);a=[]
 for j in range(len(d)):
  p=d[j];t=p.get_textpage();x0,y0,x1,y1=p.get_bbox()
  if i==1:
   im=p.render(scale=842/p.get_height()).to_pil().convert('L')
   out.paste(im.crop((93,0,117,842)),(j*26,0))
   continue
  search=t.search('Question Number' if i==16 else 'Q')
  while (r:=search.get_next()):
   x,y,*_=t.get_charbox(r[0]);s=t.get_text_range(r[0],min(45,t.count_chars()-r[0]))
   m=re.match(r'(?:Q\s*\.?\s*|Question Number : )(\d+)',s)
   if m and x-x0<150 and not re.search('carry',s[:28],re.I):a.append((j,round(y1-y),round(x-x0),int(m[1])))
 a.sort()
 Path(f'm{i}.json').write_text(json.dumps(a))
 print(i,len(a),a[:1],','.join(str(n) for j,y,x,n in a))
out.save('strip.png')
