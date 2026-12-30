#!/usr/bin/env python3
"""Fix broken internal links in the built Miraj site (run against the built out/ tree).

Dry run:  python3 fix_miraj_links.py /path/to/out
Apply:    python3 fix_miraj_links.py /path/to/out --apply

Every replacement target was HTTP-checked on the live site on 2026-12-30 and returns 200.
Targets keep the /miraj/ prefix on purpose: the bare host serves a different site
(/sections/ exists at the host root but is NOT Miraj's sections page).

Rules:
  1. /miraj/book/<id>/            -> /miraj/book/<id>        (book pages are files; the slash 404s)
  2. /withaq/withaq/...           -> /withaq/...             (double prefix, 404)
  3. /sections.html               -> /miraj/sections/
     /libraries.html              -> /miraj/libraries/
     /search.html                 -> /miraj/search/
     /periodicals.html            -> /miraj/cat/dawriyat/    (/periodicals/ itself is 404)
     /documentary.html            -> /miraj/withaq/documentary.html
  4. /qiraa, /qiraa/, /pdf, /pdf/ (and the /miraj/ forms) -> /miraj/library/   (all 404)
  5. <link>/<script>/<img> pointing at /assets/css|js|img/ -> removed (never existed)
"""
import os, re, sys

RULES = [
    ("/sections.html", "/miraj/sections/"),
    ("/libraries.html", "/miraj/libraries/"),
    ("/search.html", "/miraj/search/"),
    ("/periodicals.html", "/miraj/cat/dawriyat/"),
    ("/documentary.html", "/miraj/withaq/documentary.html"),
    ("/miraj/qiraa/", "/miraj/library/"),
    ("/miraj/qiraa", "/miraj/library/"),
    ("/miraj/pdf/", "/miraj/library/"),
    ("/miraj/pdf", "/miraj/library/"),
    ("/qiraa/", "/miraj/library/"),
    ("/qiraa", "/miraj/library/"),
    ("/pdf/", "/miraj/library/"),
    ("/pdf", "/miraj/library/"),
]

BOOKSLASH = re.compile(r'(href\s*=\s*["\'])(/miraj/book/[^"\'/]+)/+(["\'])', re.I)
TAG = re.compile(r'<(?:link|script|img)\b[^>]*(?:href|src)\s*=\s*["\'][^"\']*(?:\.\./|\./|/)?assets/(?:css|js|img)/[^"\']*["\'][^>]*>(?:</script>)?', re.I)
HREF = re.compile(r'(href\s*=\s*["\'])([^"\']*?)(["\'])', re.I)


def fix_text(t):
    changed = 0

    # 1. trailing slash on book links
    t, n = BOOKSLASH.subn(r'\1\2\3', t)
    changed += n

    # 2. collapse the double withaq prefix
    n = t.count("/withaq/withaq/")
    if n:
        t = t.replace("/withaq/withaq/", "/withaq/")
        changed += n

    # 3. drop dead /assets/ tags
    t, n = TAG.subn("", t)
    changed += n

    # 4. rewrite the dead paths
    def repl(m):
        nonlocal changed
        url = m.group(2)
        frag = ""
        if "#" in url:
            url, frag = url.split("#", 1)
            frag = "#" + frag
        for bad, good in RULES:
            bare = bad.lstrip("/")
            if url == bad or url == bare or url.endswith(bad) or url.endswith("/" + bare):
                changed += 1
                return m.group(1) + good + frag + m.group(3)
        return m.group(0)

    t = HREF.sub(repl, t)
    return t, changed


def main():
    root = sys.argv[1]
    apply = "--apply" in sys.argv
    files = changes = 0
    touched = []
    for dp, dn, fn in os.walk(root):
        for f in fn:
            low = f.lower()
            if low.endswith((".html", ".htm")):
                pass
            elif "." in low:
                continue
            else:
                # extensionless files are HTML pages on this site (e.g. /miraj/book/<id>)
                pass
            p = os.path.join(dp, f)
            try:
                s = open(p, encoding="utf-8", errors="surrogateescape").read()
            except Exception:
                continue
            new, n = fix_text(s)
            if n:
                files += 1
                changes += n
                touched.append((os.path.relpath(p, root), n))
                if apply:
                    with open(p, "w", encoding="utf-8", errors="surrogateescape") as fh:
                        fh.write(new)
    print(f"{'APPLIED' if apply else 'DRY RUN'}: {changes} changes in {files} files")
    for rel, n in sorted(touched, key=lambda x: -x[1])[:12]:
        print(f"  {n:5d}  {rel}")


if __name__ == "__main__":
    main()
