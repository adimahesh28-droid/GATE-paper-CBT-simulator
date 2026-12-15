import subprocess,sys,os,time,urllib.request,tempfile
with tempfile.TemporaryDirectory() as tmp:
    p=subprocess.Popen([sys.executable,'-m','uvicorn','backend.main:app','--port','8821','--log-level','warning'],env={**os.environ,'GATE_DATA':tmp,'DATABASE_URL':''})
    try:
        for _ in range(40):
            if p.poll() is not None: raise RuntimeError('Server failed')
            try:
                urllib.request.urlopen('http://127.0.0.1:8821/',timeout=.5)
                break
            except OSError: time.sleep(.2)
        subprocess.run(['node','frontend/smoke.cjs'],check=True)
    finally:
        p.terminate()
        p.wait()
