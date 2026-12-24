import concurrent.futures as cf, os, sys, urllib.request, urllib.parse
BASE="https://miraj-7ng.pages.dev"
paths=[p.strip() for p in open("live-paths.txt",encoding="utf-8") if p.strip()]
OUT="tree"
bad=[]
def get(p):
    url=BASE+"/"+urllib.parse.quote(p)
    req=urllib.request.Request(url,headers={"User-Agent":"miraj-preview-build/1.0"})
    try:
        with urllib.request.urlopen(req,timeout=30) as r:
            b=r.read()
            if r.status!=200: return (p,r.status)
    except Exception as e:
        return (p,str(e)[:40])
    fp=os.path.join(OUT,p)
    d=os.path.dirname(fp)
    if d: os.makedirs(d,exist_ok=True)
    open(fp,"wb").write(b)
    return (p,200)
with cf.ThreadPoolExecutor(max_workers=8) as ex:
    for p,code in ex.map(get,paths):
        if code!=200: bad.append((p,code))
print("ملفات:",len(paths),"| فشل:",len(bad))
if bad:
    print(bad[:20]); sys.exit(1)
