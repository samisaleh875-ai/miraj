#!/usr/bin/env python3
"""Conservative duplicate-page marking.

Only mark a stale book page when BOTH normalized title and author exactly match
an indexed record. Title-only matching is unsafe: different authors/editions can
share a title. Ambiguous or incomplete records are left untouched.
"""
import argparse
import glob
import html
import json
import os
import re
import sys
import unicodedata


def norm(value):
    value = html.unescape(value or "").strip()
    value = unicodedata.normalize("NFKC", value)
    value = re.sub(r"[\u064B-\u065F\u0670\u0640\u200e\u200f\u202a-\u202e\u2066-\u2069]", "", value)
    value = value.translate(str.maketrans({"أ": "ا", "إ": "ا", "آ": "ا", "ٱ": "ا", "ى": "ي", "ة": "ه"}))
    value = re.sub(r"\s+", " ", value)
    return value.casefold().strip(" .،؛:—-_")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("out")
    ap.add_argument("--limit", type=int, default=50)
    ap.add_argument("--base-url", default="https://samisaleh875-ai.github.io/miraj")
    a = ap.parse_args()

    index = {}
    known = set()
    for path in sorted(glob.glob(os.path.join(a.out, "books-index*.json"))):
        try:
            data = json.load(open(path, encoding="utf-8"))
        except Exception as exc:
            print("تخطّي %s — %s" % (os.path.basename(path), str(exc)[:60]))
            continue
        if isinstance(data, dict):
            data = list(data.values())
        if not isinstance(data, list):
            continue
        for row in data:
            if not isinstance(row, list) or len(row) < 3:
                continue
            book_id, title, author = row[:3]
            known.add(str(book_id))
            key = (norm(title), norm(author))
            if all(key):
                index.setdefault(key, str(book_id))
    if not index:
        sys.exit("FAIL: مفيش فهرس موثوق بالعنوان والمؤلف")

    done = ambiguous = 0
    for page in sorted(glob.glob(os.path.join(a.out, "book", "*"))):
        if done >= a.limit:
            break
        pid = os.path.basename(page)
        if os.path.isfile(page):
            if not pid.endswith(".html"):
                continue
            html_path, pid = page, pid[:-5]
        else:
            html_path = os.path.join(page, "index.html")
        if not os.path.isfile(html_path) or pid in known:
            continue
        source = open(html_path, encoding="utf-8", errors="replace").read()
        if "data-dup-canonical" in source:
            continue
        title_match = re.search(r"<h1\b[^>]*>(.*?)</h1>", source, re.I | re.S)
        author_match = re.search(r'<p\b[^>]*class=["\'][^"\']*\bmut\b[^"\']*["\'][^>]*>(.*?)</p>', source, re.I | re.S)
        if not title_match or not author_match:
            ambiguous += 1
            continue
        title = re.sub(r"<[^>]+>", " ", title_match.group(1))
        author = re.sub(r"<[^>]+>", " ", author_match.group(1))
        canon = index.get((norm(title), norm(author)))
        if not canon or canon == pid:
            ambiguous += 1
            continue
        url = "%s/book/%s.html" % (a.base_url.rstrip("/"), canon)
        inject = ('<link rel="canonical" href="%s" data-dup-canonical="1">'
                  '<meta name="robots" content="noindex,follow" data-dup-canonical="1">' % url)
        if "</head>" in source:
            source = source.replace("</head>", inject + "</head>", 1)
        else:
            ambiguous += 1
            continue
        open(html_path, "w", encoding="utf-8").write(source)
        done += 1
    print("صفحات اتعلّمت canonical+noindex بتطابق العنوان والمؤلف: %d · صفحات ملتبسة تُركت كما هي: %d" % (done, ambiguous))


if __name__ == "__main__":
    main()
