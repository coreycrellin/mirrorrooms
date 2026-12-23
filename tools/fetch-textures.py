#!/usr/bin/env python3 -I
"""Download CC0 PBR floor textures from Poly Haven into public/textures/<id>/ (diff, nor_gl, arm at 2k)."""
import json, os, sys, urllib.request
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'textures')
def get(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'mirror-rooms-fetch/1.0'})
    with urllib.request.urlopen(req, timeout=120) as r: return r.read()
def fetch(tid, res='2k'):
    out = os.path.join(ROOT, tid); os.makedirs(out, exist_ok=True)
    try: files = json.loads(get(f'https://api.polyhaven.com/files/{tid}'))
    except Exception as e: print('FAIL meta', tid, e); return
    for key, name in [('Diffuse', 'diff'), ('nor_gl', 'nor_gl'), ('arm', 'arm'), ('Displacement', 'disp')]:
        p = os.path.join(out, f'{name}.jpg')
        if os.path.exists(p): continue
        try:
            url = files[key][res]['jpg']['url']
            open(p, 'wb').write(get(url))
        except Exception as e: print('FAIL', tid, key, e)
    print('ok', tid)
if __name__ == '__main__':
    ids = sys.argv[1:] or [l.strip() for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'textures.txt')) if l.strip() and not l.startswith('#')]
    for t in ids: fetch(t)
