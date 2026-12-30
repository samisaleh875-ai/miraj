#!/usr/bin/env python3
"""Fix broken internal links in the built Miraj site (run against the built out/ tree).

Dry run:  python3 fix_miraj_links.py /path/to/out
Apply:    python3 fix_miraj_links.py /path/to/out --apply

Rules (measured against the live site, 2026-12-30):
  /sections.html        -> /sections/          (live 200)
  /libraries.html       -> /libraries/         (live 200)
  /search.html          -> /search/            (live 200)
  /periodicals.html     -> /cat/dawriyat/      (live 200; /periodicals/ itself is 404)
  /documentary.html     -> /withaq/documentaries/  (live 200)
  /qiraa                -> /library/           (live 200; /qiraa and /qiraa/ are 404)
  /pdf                  -> /library/           (live 200; /pdf and /pdf/ are 404)
  /assets/css/app.css, /assets/js/*.js, /assets/img/*  -> remove the tag (files never existed on the site)
"""
import os, re, sys

SIMPLE = {
    "/sections.html": "/sections/",
    "/libraries.html": "/libraries/",
    "/search.html": "/search/",
    "/periodicals.html": "/cat/dawriyat/",
    "/documentary.html": "/withaq/documentaries/",
    "/qiraa": "/library/",
    "/pdf": "/library/",
}

TAG = re.compile(r'<(?:link|script|img)\b[^>]*(?:href|src)\s*=\s*["\'][^"\']*(?:\.\./|\./|/)?assets/(?:css|js|img)/[^"\']*["\'][^>]*>(?:</script>)?', re.I)
HREF = re.compile(r'(href\s*=\s*["\'])([^"\']*?)(["\'])', re.I)

JSFIX = [
    ("/documentary.html?id=", "/withaq/documentary.html?id="),
]

def fix_text(t):
    changed = 0
    for bad, good in JSFIX:
        n = t.count(bad)
        if n:
            t = t.replace(bad, good)
            changed += n
    t, n = TAG.subn("", t)
    changed += n
    def repl(m):
        nonlocal changed
        url = m.group(2)
        frag = ""
        if "#" in url:
            url, frag = url.split("#", 1)
            frag = "#" + frag
        for bad, good in SIMPLE.items():
            bare = bad.lstrip("/")
            if url == bad or url.endswith(bad) or url == bare or url.endswith("/" + bare) or url.lstrip("./") == bare:
                changed += 1
                return m.group(1) + good + frag + m.group(3)
        return m.group(0)
    t = HREF.sub(repl, t)
    return t, changed

def main():
    root = sys.argv[1]
    apply = "--apply" in sys.argv
    total_files = 0
    total_changes = 0
    touched = []
    for dp, dn, fn in os.walk(root):
        for f in fn:
            if not f.lower().endswith((".html", ".htm")):
                continue
            p = os.path.join(dp, f)
            try:
                s = open(p, encoding="utf-8", errors="surrogateescape").read()
            except Exception:
                continue
            new, n = fix_text(s)
            if n:
                total_files += 1
                total_changes += n
                touched.append((os.path.relpath(p, root), n))
                if apply:
                    with open(p, "w", encoding="utf-8", errors="surrogateescape") as fh:
                        fh.write(new)
    mode = "APPLIED" if apply else "DRY RUN"
    print(f"{mode}: {total_changes} changes in {total_files} files")
    for rel, n in sorted(touched, key=lambda x: -x[1])[:15]:
        print(f"  {n:5d}  {rel}")

if __name__ == "__main__":
    main()
