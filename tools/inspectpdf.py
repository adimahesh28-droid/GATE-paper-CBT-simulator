from pathlib import Path
import pypdfium2 as pdf,re,json
files=sorted(p for p in (Path.home()/'Downloads').glob('*.pdf') if re.match(r'GATE201[45678]|2019_CS|GATE2021_QP|GATE-202[23]|CS[12]24S|GATE-CS-2025|735ufrep',p.name))
for i,f in enumerate(files):
 d=pdf.PdfDocument(f)
 def txt(j):
  p=d[j];return p.get_textpage().get_text_range().replace('\r','')
 print(i,f.stem[:15],len(d),repr(txt(0)[:95]),repr(txt(len(d)-1)[-55:]))
