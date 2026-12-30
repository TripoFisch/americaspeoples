"""Cache open Mapzen terrain and verify USGS 3DEP one-metre windows, UTM 12N."""
from pathlib import Path
import json, runpy, hashlib, io, concurrent.futures, sys, time
from urllib.request import urlopen, Request
import tifffile
import numpy as np

root = Path(sys.argv[1])
root.mkdir(parents=True, exist_ok=True)
lzw=runpy.run_path('scripts/prepare-hovenweep-3d.py')['lzw_decompress_tiff']
co='CO_Southwest_NRCS_2018_D18'
ut='UT_StatewideCenSouth_2020_A20'
# Tile ID, project, rectangular windows (west, south, east, north)
regions=[
 ('x66y413','UT_StatewideSouth_2020_A20',[(660300,4128800,661700,4130000)]),
 ('x66y414',ut,[(669400,4138600,670000,4139900)]),
 ('x67y414',ut,[(670000,4138600,670900,4139900)]),
 ('x67y415',co,[(672800,4140300,675500,4142700),(677700,4145300,679200,4146800)]),
 ('x70y415',co,[(700000,4141900,701400,4143400)])]

def fetch(url,file,start=0,count=None,sha=None):
    if not file.exists():
        headers={'User-Agent':'AmericasPeoples atlas topography'}
        if count:headers['Range']=f'bytes={start}-{start+count-1}'
        for attempt in range(4):
            try:
                with urlopen(Request(url,headers=headers),timeout=50) as reply:
                    if count and not reply.headers.get('Content-Range','').startswith(f'bytes {start}-'):
                        raise ValueError('Server did not honor range')
                    data=reply.read()
                if count and len(data)!=count:raise ValueError('Truncated block')
                if sha and hashlib.sha256(data).hexdigest()!=sha:raise ValueError('Source changed')
                file.write_bytes(data)
                break
            except Exception:
                if attempt==3:raise
                time.sleep(1+attempt)
    data=file.read_bytes()
    if sha and hashlib.sha256(data).hexdigest()!=sha:raise ValueError(file)
    return data

def mapzen(t):
    fetch(t['url'],root/'-'.join(t['url'].split('/')[-3:]),sha=t['sha256'])
tiles=next(m['tiles'] for m in json.loads(Path('data/guide-terrain/sources.json').read_text(encoding='utf8'))['maps'] if m['id']=='hovenweep')
with concurrent.futures.ThreadPoolExecutor(5) as pool:list(pool.map(mapzen,tiles))

for tile,project,windows in regions:
    url=f'https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1m/Projects/{project}/TIFF/USGS_1M_12_{tile}_{project}.tif'
    header=fetch(url,root/(tile+'.header'),0,65536)
    source=tifffile.TiffFile(io.BytesIO(header))
    page=source.pages[0]
    print(tile,source.geotiff_metadata.get('ProjectedCSTypeGeoKey'),page.compression,page.predictor,flush=True)
    assert int(source.geotiff_metadata['ProjectedCSTypeGeoKey']) in (26912,6341)
    assert tuple(page.tags[33550].value[:2])==(1,1)
    assert page.tilewidth==page.tilelength==512 and page.compression==5 and page.predictor==3
    x0,y0=map(round,page.tags[33922].value[3:5])
    tasks=[]
    for i,offset in enumerate(page.dataoffsets):
        x=x0+(i%20)*512
        y=y0-(i//20)*512
        if any(x+512>w and x<e and y>s and y-512<n for w,s,e,n in windows):
            tasks.append((i,x,y,offset,page.databytecounts[i]))
    def block(task):
        i,x,y,start,count=task
        dst=root/f'dem-{x}-{y}.npy'
        if dst.exists():return
        data=fetch(url,root/f'{tile}-{i}.lzw',start,count)
        planes=np.frombuffer(lzw(data),dtype='u1').reshape(512,2048).cumsum(axis=1,dtype='u1')
        values=np.frombuffer(planes.reshape(512,4,512).transpose(0,2,1)[:,:,::-1].tobytes(),'<f4').reshape(512,512)
        if np.any((values>0)&(values<4000)):np.save(dst,values)
    with concurrent.futures.ThreadPoolExecutor(5) as pool:list(pool.map(block,tasks))
    print(len(tasks),'blocks',flush=True)
