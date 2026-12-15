"""Run from the project folder. Use start.py --open to launch a browser too."""
import os
import sys
from pathlib import Path
import threading
import webbrowser

root = Path(__file__).resolve().parent
os.chdir(root)
if (root/'.deps').exists() and sys.prefix==sys.base_prefix:
    sys.path.insert(0,str(root/'.deps'))

if __name__=='__main__':
    import uvicorn
    if not (root/'dist/app.js').is_file():
        sys.exit('Run npm ci and npm run build first.')
    if '--open' in sys.argv:
        threading.Timer(2,webbrowser.open,args=('http://127.0.0.1:8015',)).start()
    uvicorn.run('backend.main:app',host='127.0.0.1',port=8015)

