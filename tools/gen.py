# Turn extracted Figma-site page layouts into site blocks + web-ready assets.
import json, sys, os, subprocess, hashlib
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
sys.path.insert(0,'/tmp/tools')
SITE='https://frogface.figma.site'
SRC='/tmp/site/_src/figsite'; OUT='/tmp/site/public/assets'
os.makedirs(SRC,exist_ok=True)

def fetch(url,path):
    if not os.path.exists(path) or os.path.getsize(path)==0:
        subprocess.run(['curl','-sfL','-o',path,url],check=True)
    return path

def asset_path(page,ref):
    a=page['assets'].get(ref)
    url=a['url'] if a else ref+'.png'
    return fetch(f'{SITE}/_assets/v11/{url}',f'{SRC}/{url}')

def region(e,iw,ih):
    """visible crop (x0,y0,x1,y1) in source pixels for node box"""
    W,H=e['box'][2],e['box'][3]
    x=e.get('xform')
    if x and e['mode'] in ('STRETCH','CROP'):
        (a,b,c),(d,f_,g)=x
        u0,v0=c,g; u1,v1=a+c,f_+g
        cl=lambda v:min(max(v,0),1)
        return (cl(u0)*iw,cl(v0)*ih,cl(u1)*iw,cl(v1)*ih)
    if e['mode']=='FILL':
        r=W/H
        if iw/ih>r: nw=ih*r; return ((iw-nw)/2,0,(iw+nw)/2,ih)
        nh=iw/r; return (0,(ih-nh)/2,iw,(ih+nh)/2)
    return (0,0,iw,ih)  # STRETCH w/o transform / FIT approx

def render_img(page,e,scale=2):
    im=Image.open(asset_path(page,e['ref']))
    im=im.convert('RGBA')
    x=e.get('xform')
    if x and e['mode'] in ('STRETCH','CROP') and (x[0][0]>1.0001 or x[1][1]>1.0001 or x[0][2]<0 or x[1][2]<0):
        (a,b,c),(d,f_,g)=x
        W,H=e['box'][2]*scale,e['box'][3]*scale
        iw,ih=round(W/a),round(H/f_)
        canvas=Image.new('RGBA',(round(W),round(H)),(0,0,0,0))
        canvas.alpha_composite(im.resize((iw,ih),Image.LANCZOS),(round(-c/a*W),round(-g/f_*H))) if (-c/a*W)>=0 and (-g/f_*H)>=0 else canvas.paste(im.resize((iw,ih),Image.LANCZOS),(round(-c/a*W),round(-g/f_*H)))
        return canvas
    x0,y0,x1,y1=region(e,*im.size)
    im=im.crop((round(x0),round(y0),round(x1),round(y1)))
    W,H=e['box'][2],e['box'][3]
    tw=round(W*scale); th=round(H*scale)
    # never upscale beyond source
    if tw>im.size[0]: k=im.size[0]/tw; tw=im.size[0]; th=round(th*k)
    return im.resize((max(tw,1),max(th,1)),Image.LANCZOS)

def save_jpg(im,path,maxw=1600):
    if im.size[0]>maxw: im=im.resize((maxw,round(im.size[1]*maxw/im.size[0])),Image.LANCZOS)
    bg=Image.new('RGB',im.size,(0,0,0)); bg.paste(im,mask=im.split()[3] if im.mode=='RGBA' else None)
    bg.save(path,'JPEG',quality=82,optimize=True,progressive=True); return bg.size

def video(page,e,outbase):
    src=fetch(f"{SITE}/_videos/v1/{e['video']}",f"{SRC}/{e['video']}.mp4")
    W,H=e['box'][2],e['box'][3]
    probe=subprocess.run(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=width,height','-of','csv=p=0',src],capture_output=True,text=True).stdout.strip().split(',')
    iw,ih=int(probe[0]),int(probe[1])
    x0,y0,x1,y1=region(e,iw,ih)
    cw=int((x1-x0)//2*2); ch=int((y1-y0)//2*2)
    dur=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',src],capture_output=True,text=True).stdout.strip() or 0)
    long_=dur>30
    tw=min(960 if long_ else 1280, int(W*2)//2*2, cw)
    vf=f"crop={cw}:{ch}:{int(x0)}:{int(y0)},scale={tw}:-2"
    if not os.path.exists(outbase+'.mp4') or os.path.getsize(outbase+'.mp4')==0:
        subprocess.run(['ffmpeg','-loglevel','error','-y','-i',src,'-an','-vf',vf,'-c:v','libx264','-preset','medium','-crf','28' if long_ else '26','-pix_fmt','yuv420p','-movflags','+faststart',outbase+'.mp4'],check=True)
    if not os.path.exists(outbase+'.jpg'):
        subprocess.run(['ffmpeg','-loglevel','error','-y','-ss','0.5','-i',outbase+'.mp4','-frames:v','1','-q:v','4',outbase+'.jpg'],check=True)

def inter(a,b):
    ax,ay,aw,ah=a; bx,by,bw,bh=b
    w=min(ax+aw,bx+bw)-max(ax,bx); h=min(ay+ah,by+bh)-max(ay,by)
    return max(w,0)*max(h,0)

def build(slug, meta_override=None):
    page=json.load(open(f'/tmp/figsite/{slug}.json'))
    lay=json.load(open(f'/tmp/pages/{slug}.json'))
    els=sorted(lay['els'],key=lambda e:(e['box'][1],e['box'][0]))
    texts=[e for e in els if e['kind']=='text']
    head=[e for e in texts if e['box'][1]<240 and e['size'] in (64.0,18.0)]
    title=[e for e in head if e['size']==64.0]
    p=dict(title='',year='',metaLeft=[],metaRight=[],description='',blocks=[])
    if title:
        t=sorted(title,key=lambda e:e['box'][0]); p['title']=t[0]['text'].strip(); p['year']=t[-1]['text'].strip() if len(t)>1 else ''
    def lines(es): 
        out=[]
        for e in sorted(es,key=lambda e:e['box'][1]):
            out+= [l.strip() for l in e['text'].replace('\u2028','\n').split('\n') if l.strip()]
        return out
    p['metaLeft']=lines([e for e in head if e['size']==18.0 and e['box'][0]<800])
    p['metaRight']=lines([e for e in head if e['size']==18.0 and e['box'][0]>=800])
    rest=[e for e in els if e not in head]
    os.makedirs(f'{OUT}/{slug}',exist_ok=True)
    # group media rows
    rows=[]
    for e in rest:
        if e['kind']=='text':
            rows.append([e]); continue
        if e['kind']=='svg' and slug=='clothing' and e['box'][1]<200: continue  # title svg handled by override
        r=rows[-1] if rows and rows[-1][0]['kind']!='text' else None
        if r:
            y0=min(x['box'][1] for x in r); y1=max(x['box'][1]+x['box'][3] for x in r)
            ov=min(y1,e['box'][1]+e['box'][3])-max(y0,e['box'][1])
            if ov>0.4*min(e['box'][3],y1-y0): r.append(e); continue
        rows.append([e])
    n=0
    for r in rows:
        if r[0]['kind']=='text':
            e=r[0]; txt=e['text'].replace('\u2028','\n').strip()
            if not txt: continue
            if e['weight']=='Bold' and e['size']<=16: p['blocks'].append(dict(type='label',text=txt))
            else:
                p['blocks'].append(dict(type='text',text=txt))
                if not p['description']: p['description']=txt
            continue
        overl=any(inter(a['box'],b['box'])>0.05*min(a['box'][2]*a['box'][3],b['box'][2]*b['box'][3]) for i,a in enumerate(r) for b in r[i+1:])
        if overl and not any(x['kind']=='video' for x in r):
            # composite the cluster into one image
            X0=min(x['box'][0] for x in r); Y0=min(x['box'][1] for x in r)
            X1=max(x['box'][0]+x['box'][2] for x in r); Y1=max(x['box'][1]+x['box'][3] for x in r)
            s=2; canvas=Image.new('RGBA',(round((X1-X0)*s),round((Y1-Y0)*s)),(0,0,0,255))
            for x in r:  # paint order = Figma order (already list order by y); keep larger first
                pass
            for x in sorted(r,key=lambda x:-x['box'][2]*x['box'][3]):
                im=render_img(page,x,s).resize((round(x['box'][2]*s),round(x['box'][3]*s)),Image.LANCZOS)
                canvas.alpha_composite(im,(round((x['box'][0]-X0)*s),round((x['box'][1]-Y0)*s)))
            n+=1; name=f'{slug}-{n:02d}.jpg'; save_jpg(canvas,f'{OUT}/{slug}/{name}')
            w=X1-X0; p['blocks'].append(dict(type='img',src=f'assets/{slug}/{name}',alt=r[0].get('label') or p['title'],width=round(min(w,760)) if w<740 else None))
            continue
        items=[]
        for x in sorted(r,key=lambda x:x['box'][0]):
            n+=1; base=f'{OUT}/{slug}/{slug}-{n:02d}'
            alt=(x.get('label') or p['title']).strip()
            if x['kind']=='video':
                video(page,x,base); items.append(dict(video=f'assets/{slug}/{slug}-{n:02d}.mp4',poster=f'assets/{slug}/{slug}-{n:02d}.jpg',alt=alt,w=x['box'][2],h=x['box'][3]))
            elif x['kind']=='img':
                save_jpg(render_img(page,x),base+'.jpg'); items.append(dict(src=f'assets/{slug}/{slug}-{n:02d}.jpg',alt=alt,w=x['box'][2],h=x['box'][3]))
            elif x['kind']=='svg':
                fetch(f"{SITE}/_assets/v11/{x['hash']}.svg",base+'.svg'); items.append(dict(src=f'assets/{slug}/{slug}-{n:02d}.svg',alt=alt,w=x['box'][2],h=x['box'][3]))
        if len(items)==1:
            it=items[0]; w=it['w']
            b=dict(type='video',src=it['video'],poster=it['poster'],alt=it['alt'],ratio=f"{round(it['w'])}/{round(it['h'])}") if 'video' in it else dict(type='img',src=it['src'],alt=it['alt'])
            if w<740: b['width']=round(w)
            p['blocks'].append(b)
        else:
            land=all(i['w']/i['h']>1.2 for i in items)
            p['blocks'].append(dict(type='grid',stackMobile=land,cols=[round(i['w']) for i in items],items=[dict(type='video',src=i['video'],poster=i['poster'],alt=i['alt'],ratio=f"{round(i['w'])}/{round(i['h'])}") if 'video' in i else dict(type='img',src=i['src'],alt=i['alt']) for i in items]))
    if meta_override: p.update(meta_override)
    json.dump(p,open(f'/tmp/site/src/pages/{slug}.json','w'),indent=1,ensure_ascii=False)
    print(slug,len(p['blocks']),'blocks',p['title'],p['year'])
if __name__=='__main__':
    os.makedirs('/tmp/site/src/pages',exist_ok=True)
    for s in sys.argv[1:]: build(s)
