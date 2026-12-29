#!/usr/bin/env python3
"""Link-only fixes: kill redirect hops and broken internal links.

Rules (links only — no text, no layout, no design):
  1. footer «تطبيقات» -> /apps/ instead of the /sami-apps/ stub that meta-refreshes
  2. «روابطي» footer -> trailing slash (directory without slash = 301)
  3. old domains (rawabti.pages.dev, sami-links.pages.dev) -> the live address
  4. per-repo: directory links that were missing their trailing slash
  5. drop <link rel=alternate hreflang=...> tags whose target file does not exist
Idempotent: running it twice changes nothing the second time.
"""
import glob, os, re, sys, collections
from urllib.parse import unquote

REPO = "."
REPO_NAME = os.environ.get("REPO_NAME") or os.environ.get("GITHUB_REPOSITORY", "/x").split("/")[-1]
HOST = "https://samisaleh875-ai.github.io"

EXTRAS = {
    "shatranj": [
        ('href="/encyclopedia"', 'href="/encyclopedia/"'),
        ('href="/en/encyclopedia"', 'href="/en/encyclopedia/"'),
        ('href="/en/search"', 'href="/en/search/"'),
        ('https://mawso3at-alshatranj.pages.dev/en/search"', 'https://mawso3at-alshatranj.pages.dev/en/search/"'),
        ("https://mawso3at-alshatranj.pages.dev/en/search'", "https://mawso3at-alshatranj.pages.dev/en/search/'"),
    ],
    "rawafed": [
        ('href="/eshtaghal/earn"', 'href="/eshtaghal/earn/"'),
        ('href="/eshtaghal/learn"', 'href="/eshtaghal/learn/"'),
        ('href="/eshtaghal/tools"', 'href="/eshtaghal/tools/"'),
        ('href="/rawafed/eshtaghal/earn"', 'href="/rawafed/eshtaghal/earn/"'),
        ('href="/rawafed/eshtaghal/learn"', 'href="/rawafed/eshtaghal/learn/"'),
        ('href="/rawafed/eshtaghal/tools"', 'href="/rawafed/eshtaghal/tools/"'),
    ],
    "rawabti": [
        ('href="' + HOST + '/app"', 'href="' + HOST + '/app/"'),
    ],
    "sanad": [],
    "withaq": [],
    "bawsala-tools": [],
    "main": [
        ('href="/privacy/"', 'href="/privacy.html"'),
        ('href="/terms/"', 'href="/terms.html"'),
        ('href="/contact/"', 'href="/contact.html"'),
        ('href="/copyright/"', 'href="/copyright.html"'),
        ('href="/ruqya/"', 'href="/ruqya.html"'),
        ('href="/apps.html"', 'href="/apps/"'),
        ('href="/hadith"', 'href="/hadith/"'),
        ('href="/radio"', 'href="/radio/"'),
        ('href="/eshtaghal-min-elbait/"', 'href="/rawafed/eshtaghal/"'),
        ('href="/mashro3ak/"', 'href="/rawafed/projects/"'),
        ('href="https://samisaleh875-ai.github.io/mawso3at-alshatranj/"', 'href="https://samisaleh875-ai.github.io/shatranj/"'),
        ('href="share.js"', 'href="/share.js"'),
        ('src="share.js"', 'src="/share.js"'),
        ('("https://rawabti.pages.dev","https://samisaleh875-ai.github.io/rawabti")', '("https://rawabti.pages.dev","https://samisaleh875-ai.github.io/rawabti/")'),
        ('"https://rawabti.pages.dev|https://samisaleh875-ai.github.io/rawabti"', '"https://rawabti.pages.dev|https://samisaleh875-ai.github.io/rawabti/"'),
    ],
    "miraj": [
        ('href="/miraj/authors"', 'href="/miraj/authors/"'),
        ('href="/miraj/libraries"', 'href="/miraj/libraries/"'),
        ('href="/miraj/library"', 'href="/miraj/library/"'),
        ('href="/miraj/sections"', 'href="/miraj/sections/"'),
        ('href="/miraj/series"', 'href="/miraj/series/"'),
        ('href="/miraj/withaq"', 'href="/miraj/withaq/"'),
        ('href="/miraj/withaq/index/"', 'href="/miraj/withaq/"'),
        ('href="/withaq/index.html"', 'href="/withaq/"'),
        ('href="/withaq/index"', 'href="/withaq/"'),
        ('href="/withaq/index/"', 'href="/withaq/"'),
        ('href="/miraj/withaq/index.html"', 'href="/miraj/withaq/"'),
    ],
    "withaq": [
        ('href="/miraj/withaq/index/"', 'href="/miraj/withaq/"'),
        ('href="/withaq/index.html"', 'href="/withaq/"'),
        ('href="/withaq/index"', 'href="/withaq/"'),
        ('href="/withaq/index/"', 'href="/withaq/"'),
        ('href="/miraj/withaq/index.html"', 'href="/miraj/withaq/"'),
        ('href="/miraj/withaq/index"', 'href="/miraj/withaq/"'),
    ],
}

stats = collections.Counter()
changed = []
dropped = []


def sub(s, old, new, tag):
    n = s.count(old)
    if n:
        stats[tag] += n
        s = s.replace(old, new)
    return s


def fix_text(s):
    for q in ('"', "'"):
        s = sub(s, HOST + "/sami-apps/" + q, HOST + "/apps/" + q, "sami-apps->apps")
        s = sub(s, HOST + "/rawabti" + q, HOST + "/rawabti/" + q, "rawabti+slash")
    s = sub(s, "https://rawabti.pages.dev/", HOST + "/rawabti/", "rawabti.pages.dev")
    s = sub(s, "https://rawabti.pages.dev", HOST + "/rawabti/", "rawabti.pages.dev")
    s = sub(s, "https://sami-links.pages.dev/", HOST + "/rawabti/", "sami-links.pages.dev")
    s = sub(s, "https://sami-links.pages.dev", HOST + "/rawabti/", "sami-links.pages.dev")
    for old, new in EXTRAS.get(REPO_NAME, []):
        s = sub(s, old, new, REPO_NAME)
    return s


LINKTAG = re.compile(r'<link\b[^>]*hreflang=["\'](?:ar|en|x-default)["\'][^>]*>\s*', re.I)
HREF = re.compile(r'href=["\']([^"\']+)["\']', re.I)


def target_path(url):
    u = unquote(url.split("#")[0].split("?")[0])
    prefix = HOST + "/" + REPO_NAME + "/"
    if u.startswith(prefix):
        rel = u[len(prefix):]
    elif u.rstrip("/") == HOST + "/" + REPO_NAME:
        rel = ""
    else:
        return None
    if rel == "" or rel.endswith("/"):
        return os.path.join(rel, "index.html") if rel else "index.html"
    if os.path.splitext(rel)[1]:
        return rel
    return rel + ".html"



# --- remove stray copies of this fixer from earlier upload attempts ---
KEEP = {"linkfix3-miraj.py", "linkfix3-miraj.yml"}
for f in glob.glob(".github/workflows/linkfix*"):
    if os.path.basename(f) not in KEEP:
        os.remove(f)
        stats["removed-stray"] += 1

for f in sorted(glob.glob("**/*.html", recursive=True)):
    if "/.git/" in f or f.startswith(".git/"):
        continue
    try:
        s = open(f, encoding="utf-8").read()
    except Exception:
        continue
    o = s
    s = fix_text(s)

    def drop(m):
        tag = m.group(0)
        h = HREF.search(tag)
        if not h:
            return tag
        p = target_path(h.group(1))
        if p is None:
            return tag
        if os.path.exists(p):
            return tag
        stats["hreflang-dropped"] += 1
        dropped.append((f, h.group(1)))
        return ""
    s = LINKTAG.sub(drop, s)
    if s != o:
        changed.append(f)
        open(f, "w", encoding="utf-8").write(s)


# --- patch the miraj build workflow: nav links injected without a trailing slash ---
WF = ".github/workflows/gh-pages.yml"
if os.path.exists(WF):
    s = open(WF, encoding="utf-8").read(); o = s
    for name in ("libraries", "library", "sections", "authors", "series", "withaq"):
        for q in ('"', "'"):
            s = sub(s, q + "/miraj/" + name + q, q + "/miraj/" + name + "/" + q, "wf-" + name)
    if s != o:
        open(WF, "w", encoding="utf-8").write(s)
        changed.append(WF)

print("repo:", REPO_NAME)
for k, v in sorted(stats.items()):
    print(f"  {k}: {v}")
print("  files changed:", len(changed))
for f, u in dropped[:15]:
    print("   dropped:", f, "->", u)
if len(dropped) > 15:
    print(f"   ... and {len(dropped)-15} more dropped alternates")
