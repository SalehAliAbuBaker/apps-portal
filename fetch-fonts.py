"""Vendor official Tajawal WOFF2 assets and OFL; no runtime Google Fonts dependency."""
import hashlib, json, re, urllib.request
from pathlib import Path
folder=Path(__file__).resolve().parent/'fonts'
folder.mkdir(exist_ok=True)
css_url='https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700&display=swap'
agent='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
def get(url):
    with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':agent}),timeout=30) as response:
        return response.read(2_000_000)
css=get(css_url).decode()
blocks=re.findall(r'/\*\s*(.*?)\s*\*/\s*(@font-face\s*\{.*?\})',css,re.S)
assert len(blocks)==6, 'Expected Arabic/Latin subsets for 400, 500, 700'
faces=[];sources=[];weights=set()
for subset,block in blocks:
    weight=int(re.search(r'font-weight:\s*(\d+)',block)[1]);weights.add(weight)
    url=re.search(r'url\((https://fonts.gstatic.com/[^)]+)\)',block)[1]
    payload=get(url)
    assert payload[:4]==b'wOF2' and weight in (400,500,700)
    name=f'Tajawal-{weight}-{subset}.woff2'
    (folder/name).write_bytes(payload)
    faces.append(f'/* Tajawal {weight}, {subset}; SIL OFL 1.1, see fonts/OFL.txt. */\n'+block.replace(url,f'fonts/{name}'))
    sources.append({'file':name,'weight':weight,'subset':subset,'url':url,'sha256':hashlib.sha256(payload).hexdigest(),'bytes':len(payload)})
assert weights=={400,500,700}
license_url='https://raw.githubusercontent.com/google/fonts/main/ofl/tajawal/OFL.txt'
license_text=get(license_url)
assert b'SIL OPEN FONT LICENSE' in license_text
(folder/'OFL.txt').write_bytes(license_text)
(folder/'faces.css').write_text('\n'.join(faces)+'\n',encoding='utf-8')
(folder/'sources.json').write_text(json.dumps({'source':css_url,'license_source':license_url,'assets':sources},indent=2)+'\n',encoding='utf-8')
print(json.dumps({'weights':sorted(weights),'woff2_files':len(sources),'total_bytes':sum(x['bytes'] for x in sources),'license':'SIL OFL 1.1'}))
