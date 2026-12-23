#!/usr/bin/env python3 -I
"""Download CC0 glTF models from Poly Haven into public/models/<id>/ (2k textures)."""
import json, os, sys, urllib.request, hashlib
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'models')
def get(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'mirror-rooms-fetch/1.0'})
    with urllib.request.urlopen(req, timeout=120) as r: return r.read()
def fetch(aid, res='2k'):
    out = os.path.join(ROOT, aid)
    if os.path.exists(os.path.join(out, aid + '.gltf')):
        print('have', aid); return
    try: files = json.loads(get(f'https://api.polyhaven.com/files/{aid}'))
    except Exception as e: print('FAIL meta', aid, e); return
    g = files.get('gltf', {})
    r = g.get(res) or g.get('1k') or g.get('4k')
    if not r: print('FAIL no gltf', aid); return
    entry = r['gltf']
    os.makedirs(out, exist_ok=True)
    items = [(aid + '.gltf', entry['url'])] + [(k, v['url']) for k, v in entry.get('include', {}).items()]
    for rel, url in items:
        p = os.path.join(out, rel); os.makedirs(os.path.dirname(p), exist_ok=True)
        if os.path.exists(p): continue
        try: open(p, 'wb').write(get(url))
        except Exception as e: print('FAIL file', aid, rel, e)
    print('ok', aid, len(items), 'files')
if __name__ == '__main__':
    ids = sys.argv[1:] or [l.strip() for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'models.txt')) if l.strip() and not l.startswith('#')]
    for a in ids: fetch(a)
