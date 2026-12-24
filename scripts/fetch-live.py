import concurrent.futures as cf, os, sys, time, urllib.request, urllib.parse
BASE="https://miraj-7ng.pages.dev"
UA=("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/126.0 Safari/537.36")
SKIP=("_book-render/","ocr/","meta/","u/","cat/","i18n/","novels/","download/","vendor/","pdfjs/","ms/")
paths=[p.strip() for p in open("live-paths.txt",encoding="utf-8") if p.strip() and not p.startswith(SKIP) and "/" in p.strip()]
OUT="tree"
def get(p):
    url=BASE+"/"+urllib.parse.quote(p)
    last=None
    for attempt in range(4):
        req=urllib.request.Request(url,headers={
            "User-Agent":UA,
            "Accept":"*/*",
            "Accept-Language":"ar,en;q=0.9",
            "Referer":BASE+"/"})
        try:
            with urllib.request.urlopen(req,timeout=40) as r:
                b=r.read()
                if r.status==200:
                    fp=os.path.join(OUT,p)
                    d=os.path.dirname(fp)
                    if d: os.makedirs(d,exist_ok=True)
                    open(fp,"wb").write(b)
                    return (p,200)
                last=r.status
        except Exception as e:
            last=str(e)[:40]
        time.sleep(0.6*(attempt+1))
    return (p,last)
bad=[]
with cf.ThreadPoolExecutor(max_workers=6) as ex:
    for p,code in ex.map(get,paths):
        if code!=200: bad.append((p,code))
print("ملفات:",len(paths),"| فشل:",len(bad))
if bad:
    print(bad[:15]); sys.exit(1)
