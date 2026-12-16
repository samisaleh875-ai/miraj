#!/usr/bin/env python3
"""Guard Miraj Pages releases against rebuilding from an obsolete tree."""
import argparse, hashlib, json, os, re, shutil, subprocess
from pathlib import Path
from gen_sitemap import BASE, build
from gen_miraj_book_records import build as build_book_records

BASE_DIR=Path('/downloads/miraj')
SITE=BASE_DIR/'site'
STAMP=BASE_DIR/'release'/'production.json'
KEYS=('index.html','app.js','style.css','sw.js','books-index.json','hidden.json','counts.json','sitemap.xml','robots.txt','about.html')
CF='https://api.cloudflare.com/client/v4/accounts/b78b62cb0dfd886b0eea19e52f3c6f06/pages/projects/miraj'

def get(url, secret=None):
    args=['curl','-fsS','--max-time','12',url]
    if secret: args+=['-H',f'Authorization: Bearer {secret}']
    return subprocess.check_output(args)

def deployment():
    token=Path('/home/sandbox/.vault/cloudflare-api-token-pages-deploy-94a0b7/password').read_text().strip()
    obj=json.loads(get(CF,token)); current=obj['result']['canonical_deployment']
    if not obj['success'] or current['environment']!='production' or current['latest_stage']['status']!='success':
        raise SystemExit('No successful canonical Miraj production deployment')
    return current['id'],current['url']

def digest(b):return hashlib.sha256(b).hexdigest()
def manifest(root):
    return {str(p.relative_to(root)):digest(p.read_bytes()) for p in sorted(root.rglob('*')) if p.is_file()}

def check_exact(canonical_url, root):
    for n in KEYS:
        route='/' if n=='index.html' else '/about' if n=='about.html' else '/'+n
        expected=(root/n).read_bytes()
        if get(canonical_url+route)!=expected or get(BASE+route)!=expected:
            raise SystemExit(f'Production synchronization check failed: {route}')

def stamp():
    ident,url=deployment()
    check_exact(url,SITE)
    STAMP.parent.mkdir(exist_ok=True)
    data={'deployment_id':ident,'deployment_url':url,'files':manifest(SITE)}
    STAMP.write_text(json.dumps(data,indent=2,sort_keys=True)+'\n')
    print(f'Synced with {url} ({len(data["files"])} files in checked release tree)')

def preflight(stage=None):
    if not STAMP.is_file():raise SystemExit('Production baseline missing. Sync before staging or deploying.')
    prod=json.loads(STAMP.read_text()); ident,url=deployment()
    if ident!=prod['deployment_id'] or url!=prod['deployment_url']:
        raise SystemExit(f'Production advanced to {url}. Sync the tree before staging or deploying.')
    if manifest(SITE)!=prod['files']:raise SystemExit('Local production tree differs from its synchronized baseline. Use a separate staged copy.')
    if stage:
        base=stage/'base.json'
        if not base.is_file() or json.loads(base.read_text())!=prod:raise SystemExit('This stage was not created from the current production baseline.')
        if not (stage/'site'/'_worker.js').is_file():raise SystemExit('Stage is missing the production worker.')
    return prod

def main():
    parser=argparse.ArgumentParser(); parser.add_argument('action',choices=['stamp','check','stage','seal','attest-preview','assert-preview']); parser.add_argument('stage',nargs='?',type=Path);parser.add_argument('--preview');args=parser.parse_args();action=args.action;stage=args.stage
    if action=='stamp':stamp();return
    if action=='stage':
        if not stage or stage.exists():raise SystemExit('Supply a new stage directory')
        prod=preflight();shutil.copytree(SITE,stage/'site');(stage/'base.json').write_text(json.dumps(prod,indent=2,sort_keys=True)+'\n');return
    preflight(stage)
    if action=='check':return
    if not stage:raise SystemExit('A staged site is required')
    root=stage/'site'; seal=stage/'preview-seal.json'
    build(root)
    build_book_records(root)
    if os.environ.get('MIRAJ_NO_STATIC_BOOKS') != '1':
        subprocess.run(['node', '/downloads/gen_static_books.mjs', str(root)], check=True)
    tree=manifest(root)
    if action=='seal':
        if seal.exists():seal.unlink()
    elif action=='attest-preview':
        url=args.preview or ''
        if not re.fullmatch(r'https://[0-9a-f]{8}\.miraj-7ng\.pages\.dev',url):raise SystemExit('Use the immutable preview URL')
        for n in KEYS+('audiobooks.json','sitemap-pages.xml','sitemap-books-001.xml','sitemap-books-002.xml'):
            file=root/n
            if not file.is_file():continue
            route='/' if n=='index.html' else '/about' if n=='about.html' else '/'+n
            if get(url+route)!=file.read_bytes():raise SystemExit(f'Preview differs from stage on {route}')
        seal.write_text(json.dumps({'url':url,'files':tree},indent=2,sort_keys=True)+'\n')
        print(f'Preview bytes verified at {url}')
    elif not seal.is_file() or json.loads(seal.read_text())['files']!=tree:
        raise SystemExit('Staged files differ from the verified preview. Release and attest a fresh preview first.')

if __name__=='__main__':main()
