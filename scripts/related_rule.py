# -*- coding: utf-8 -*-
"""«اقرأ كمان» rule inferred from 15 live book pages (13/15 explained)."""
import json, re

SITE = '/workspace/miraj/site'
_b = json.load(open(SITE + '/books.json', encoding='utf-8'))
_hid = set(json.load(open(SITE + '/hidden.json', encoding='utf-8')))
VIS = [x for x in _b if x['id'] not in _hid]

def nt(t):
    t = str(t or '').lower()
    t = re.sub(r'[\u064B-\u0652\u0640]', '', t)
    t = re.sub(r'[أإآٱ]', 'ا', t).replace('ى', 'ي').replace('ة', 'ه')
    t = re.sub(r'[^\w\u0600-\u06FF]+', ' ', t)
    return re.sub(r'\s+', ' ', t).strip()

def related(x, limit=5):
    a = x.get('a')
    if not a or a == 'مؤلف غير معروف':
        return []
    same = [r for r in VIS if r['id'] != x['id'] and r.get('a') == a]
    if not same:
        return []
    rel, seen = [], set()
    for r in same:
        if len(rel) >= limit: break
        k = nt(r.get('t'))
        if k in seen: continue
        seen.add(k); rel.append(r)
    if len(rel) < limit:
        for r in VIS:
            if len(rel) >= limit: break
            if r.get('c') != x.get('c') or r['id'] == x['id']: continue
            if r.get('s') != x.get('s'): continue
            if any(r['id'] == q['id'] for q in rel): continue
            k = nt(r.get('t'))
            if k in seen: continue
            seen.add(k); rel.append(r)
    return [r['id'] for r in rel]
