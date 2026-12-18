import json, sys, urllib.request, os
BASE='https://frogface.figma.site/_json/346696cb-0879-430c-a0f6-af5f199d9bdf/'
SKIP_NAMES={'Frame 1/Default','Frame 4'}
def load(slug):
    p=f'/tmp/figsite/{slug}.json'
    if not os.path.exists(p):
        urllib.request.urlretrieve(BASE+slug+'.json', p)
    return json.load(open(p))
def extract(slug):
    d=load(slug); nb=d['nodeById']
    root=nb[d['roots'][0]]
    desk=[nb[c] for c in root['children'] if nb[c].get('name')=='Desktop'][0]
    ox,oy=desk['absoluteBoundingBox']['x'],desk['absoluteBoundingBox']['y']
    out=[]
    def walk(n):
        if not n.get('visible',True): return
        if n.get('name') in SKIP_NAMES and n['type'] in ('INSTANCE','COMPONENT'): return
        b=n.get('absoluteBoundingBox'); 
        box=None
        if b: box=[round(b['x']-ox,1),round(b['y']-oy,1),round(b['width'],1),round(b['height'],1)]
        fills=[f for f in n.get('fills',[]) if f.get('visible',True)]
        media=[f for f in fills if f['type'] in ('IMAGE','VIDEO')]
        rt=n.get('relativeTransform')
        if n['type']=='TEXT':
            st=n.get('style',{})
            out.append(dict(kind='text',id=n['id'],box=box,text=n.get('characters',''),size=st.get('fontSize'),weight=st.get('fontStyle'),align=st.get('textAlignHorizontal'),ls=st.get('letterSpacingValue')))
        elif n['type']=='SVG':
            out.append(dict(kind='svg',id=n['id'],box=box,hash=n.get('hash'),label=n.get('accessibleLabel') or n.get('name')))
        elif media:
            f=media[-1]
            out.append(dict(kind='video' if f['type']=='VIDEO' else 'img',id=n['id'],box=box,name=n.get('name'),label=n.get('accessibleLabel') or '',
              ref=f.get('imageRef'),video=f.get('videoRef'),mode=f.get('scaleMode'),xform=f.get('imageTransform'),rot=f.get('rotation',0),
              ow=f.get('originalImageWidth'),oh=f.get('originalImageHeight'),rt=rt,size=n.get('size')))
        for c in n.get('children',[]): walk(nb[c])
    for c in desk['children']: walk(nb[c])
    return dict(slug=slug,width=desk['size']['x'],height=desk['size']['y'],els=out)
if __name__=='__main__':
    for slug in sys.argv[1:]:
        r=extract(slug); json.dump(r,open(f'/tmp/pages/{slug}.json','w'),indent=1)
        print('==',slug,r['height'])
        for e in sorted(r['els'],key=lambda e:(e['box'][1],e['box'][0])):
            x,y,w,h=e['box']
            if e['kind']=='text': print(f"  T {y:7.0f} {x:5.0f} {w:4.0f}x{h:<4.0f} {e['size']} {e['weight']} {e['align']} | {e['text'][:60]!r}")
            else: print(f"  {e['kind'][0].upper()} {y:7.0f} {x:5.0f} {w:4.0f}x{h:<4.0f} {e.get('mode')} rot={e.get('rot')} {'VID' if e.get('video') else ''} {e.get('name') or e.get('label')}")
