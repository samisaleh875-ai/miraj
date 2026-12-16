#!/usr/bin/env python3
"""Compare every servable file of a local Miraj tree with the live site (byte-exact sha256).
usage: verify-live.py <site-dir> [base-url]"""
import hashlib, os, sys, urllib.parse, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
ROOT = sys.argv[1] if len(sys.argv) > 1 else "./site"
BASE = sys.argv[2] if len(sys.argv) > 2 else "https://miraj-7ng.pages.dev"
UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) Chrome/131.0", "Accept": "*/*"}
SKIP = {"_worker.js", "_routes.json", "_redirects", "_headers"}
def url_for(rel):
    if rel == "index.html": return "/"
    if rel.endswith(".html"): return "/" + urllib.parse.quote(rel[:-5])
    return "/" + urllib.parse.quote(rel)
def work(rel):
    p = os.path.join(ROOT, rel)
    h = hashlib.sha256(open(p, "rb").read()).hexdigest()
    if rel in SKIP or rel.startswith("book/"): return rel, "not_served"
    try:
        r = urllib.request.urlopen(urllib.request.Request(BASE + url_for(rel), headers=UA), timeout=60)
        return rel, ("match" if hashlib.sha256(r.read()).hexdigest() == h else "DIFF")
    except urllib.error.HTTPError as e:
        return rel, "http%d" % e.code
    except Exception:
        return rel, "err"
files = sorted(os.path.relpath(os.path.join(dp, f), ROOT).replace(os.sep, "/")
               for dp, _, fs in os.walk(ROOT) for f in fs)
res = {}
with ThreadPoolExecutor(max_workers=12) as ex:
    for rel, cls in ex.map(work, files): res[rel] = cls
from collections import Counter
c = Counter(res.values())
print(dict(c), "of", len(files), "files")
for rel, cls in res.items():
    if cls not in ("match", "not_served"): print(" ", cls, rel)
