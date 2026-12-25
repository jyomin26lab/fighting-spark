"""ATELIER D'IMAGES. Tout part de catalogue.json : consigne, références, découpe et emploi de chaque image.
  python assets/atelier.py generer [id…]   demande à Codex ImageGen les originaux qui manquent (assets/originaux/)
  python assets/atelier.py preparer        fabrique les versions du jeu (assets/jeu/), art-data.js et MANIFESTE.md
  python assets/atelier.py formes          refait seulement la planche des effets de combat, sans toucher aux autres images
Il faut Pillow et numpy, et scipy pour les formes d'effets. Aucun appel réseau pendant une partie : le jeu ne lit que art-data.js."""
import json,os,sys,subprocess,glob,shutil,concurrent.futures as cf
from pathlib import Path
A=Path(__file__).resolve().parent;CODEX=Path.home()/'.codex'
CAT=json.loads((A/'catalogue.json').read_text('utf8'))
def generer(a):
    out=A/'originaux'/(a['id']+'.webp')
    if out.exists():return a['id'],'déjà là'
    refs=[A/'references'/r for r in a.get('refs',[])]
    msg=('Use your built-in image_gen tool exactly once to create the single image described below, then stop. Do not read files, write files or run commands. '
      'The attached images are STYLE references only (same art team, same game): never copy their composition.\n\n'
      +CAT['styles'][a.get('style','peint')]+'\n\nIMAGE ('+a.get('format','landscape 3:2')+'): '+a['prompt']+'\n\n'+CAT['jamais'])
    exe=os.environ.get('CODEX_EXE') or str(CODEX/'plugins/.plugin-appserver/codex.exe')
    cmd=[exe,'exec','--json','--skip-git-repo-check','-s','read-only','-c','model_reasoning_effort="low"','-C',str(A/'references')]
    for r in refs:cmd+=['-i',str(r)]
    p=subprocess.run(cmd+['-'],input=msg.encode(),capture_output=True,timeout=560)
    fil=next((json.loads(l).get('thread_id') for l in p.stdout.decode('utf8','replace').splitlines() if 'thread.started' in l),None)
    got=sorted(glob.glob(str(CODEX/'generated_images'/str(fil)/'*')),key=os.path.getmtime) if fil else []
    if not got:return a['id'],'ÉCHEC '+(p.stdout[-500:]+p.stderr[-300:]).decode('utf8','replace')
    from PIL import Image
    i=Image.open(got[-1]);i.save(out,quality=93,method=5,exact=True);return a['id'],f'{i.size} {i.mode}'

# ── Versions du jeu. "jeu" dans le catalogue dit quoi faire de chaque original.
def lin(v):import numpy as np;v=v/255;return np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4)
def bandes(dens,seuil,n):
    """Les n morceaux d'une ligne : les plages occupées, réunies par leurs plus petits écarts jusqu'à en avoir n."""
    import numpy as np
    d=np.flatnonzero(np.diff(np.concatenate([[0],(dens>seuil).astype(int),[0]])));L=[[a,b] for a,b in zip(d[::2],d[1::2]) if b-a>1]
    while len(L)>n:k=min(range(len(L)-1),key=lambda k:L[k+1][0]-L[k][1]);L[k][1]=L.pop(k+1)[1]
    while len(L)<n: # deux morceaux qui se frôlent : coupés là où il y a le moins de dessin
        k=max(range(len(L)),key=lambda k:L[k][1]-L[k][0]);a,b=L[k];q=(b-a)//4;m=a+q+int(dens[a+q:b-q].argmin());L[k:k+1]=[[a,m],[m,b]]
    return L
def cellules(i,c,r,noms,detoure=0):
    """Découpe une planche de r lignes et c colonnes. Le fond est la transparence, ou le gris du tour."""
    import numpy as np
    from PIL import Image
    a=np.asarray(i.convert('RGBA')).copy();v=a.astype(int);alpha=v[...,3].min()<200;fond=np.median(np.concatenate([v[:6].reshape(-1,4),v[-6:].reshape(-1,4)]),0)
    plein=v[...,3]>40 if alpha else np.abs(v[...,:3]-fond[:3]).max(-1)>26;out={};d=0 if alpha or detoure else 3
    for l,(y0,y1) in enumerate(bandes(plein.mean(1),.002 if alpha else .02,r)):
        for k,(x0,x1) in enumerate(bandes(plein[y0:y1].mean(0),.004 if alpha else .04,c)):
            q=np.flatnonzero(plein[y0:y1,x0:x1].mean(1)>(0 if alpha else .04));z=a[y0+q[0]+d:y0+q[-1]+1-d,x0+d:x1-d].copy()
            if detoure: # le gris qui touche le bord devient transparent
                g=~plein[y0+q[0]:y0+q[-1]+1,x0:x1];m=np.zeros_like(g);m[0]=m[-1]=m[:,0]=m[:,-1]=1;m&=g
                while 1:
                    n=m.copy();n[1:]|=m[:-1];n[:-1]|=m[1:];n[:,1:]|=m[:,:-1];n[:,:-1]|=m[:,1:];n&=g
                    if (n==m).all():break
                    m=n
                m[1:]|=m[:-1];m[:-1]|=m[1:];m[:,1:]|=m[:,:-1];m[:,:-1]|=m[:,1:];z[m]=0
            if noms[l*c+k]:out[noms[l*c+k]]=Image.fromarray(z)
    return out
def raccord(a,min_=.72):
    """Rend une matière répétable : cherche la largeur (puis la hauteur) dont les deux bords se ressemblent le plus, puis fond le reste."""
    import numpy as np
    for _ in range(2):
        n=a.shape[1];b=24;best=(1e9,n-b)
        for x0 in range(0,int(n*.12),4):
            for x1 in range(int(x0+n*min_),n-b,2):
                e=((a[:,x0:x0+b]-a[:,x1:x1+b])**2).mean()
                if e<best[0]:best=(e,x1,x0)
        e,x1,x0=best;k=np.linspace(0,1,b)[None,:,None];m=a[:,x0:x1].copy();m[:,:b]=a[:,x1:x1+b]*(1-k)+a[:,x0:x0+b]*k;a=m.transpose(1,0,2)
    return a
def contour(a,tol):
    """Le bord extérieur d'un dessin détouré, en polygone simplifié, de 0 à 1 : les pin's en tirent leur relief (story/sac.js)."""
    import numpy as np
    m=np.pad(a[...,3]>128,1);suite={}
    for y,x in np.argwhere(m): # chaque côté de pixel qui donne sur le vide, parcouru dans le même sens
        for (dy,dx),d,f in (((-1,0),(x,y),(x+1,y)),((0,1),(x+1,y),(x+1,y+1)),((1,0),(x+1,y+1),(x,y+1)),((0,-1),(x,y+1),(x,y))):
            if not m[y+dy,x+dx]:suite.setdefault((int(d[0]),int(d[1])),[]).append((int(f[0]),int(f[1])))
    tours=[]
    while suite:
        q=next(iter(suite));t=[]
        while q in suite:t.append(q);n=suite[q].pop();suite[q] or suite.pop(q);q=n
        tours.append(t)
    def simple(l):
        (x0,y0),(x1,y1)=l[0],l[-1];n=((x1-x0)**2+(y1-y0)**2)**.5 or 1;e=[abs((x-x0)*(y1-y0)-(y-y0)*(x1-x0))/n for x,y in l];k=e.index(max(e))
        return [l[0],l[-1]] if e[k]<tol else simple(l[:k+1])[:-1]+simple(l[k:])
    t=max(tours,key=len);k=max(range(len(t)),key=lambda i:abs(t[i][0]-t[0][0])+abs(t[i][1]-t[0][1]));h,w=a.shape[:2]
    return [round(v,3) for x,y in simple(t[:k+1])[:-1]+simple(t[k:]+t[:1])[:-1] for v in ((x-1)/w,(y-1)/h)]
def formes():
    """Planche des effets de combat, 8 × 10 cases de 256. Rouge : le dessin (ses trois gris deviennent des couleurs dans le jeu).
    Vert : distance au bord (contour, halo, cœur). Bleu : ordre de disparition, de 0 à 1, les pointes d'abord."""
    import numpy as np
    from PIL import Image
    from scipy import ndimage as nd
    G=[im for im in CAT['images'] if im.get('jeu',{}).get('type')=='formes' and (A/'originaux'/(im['id']+'.webp')).exists()];noms=[];P=np.zeros((2560,2048,3),'uint8')
    for im in G:
        i=Image.open(A/'originaux'/(im['id']+'.webp')).convert('L');h=i.height//2
        for n,nom in enumerate(im['jeu']['noms']):
            m=round(i.width*im['jeu'].get('milieu',[.5,.5])[n//2]);a=np.asarray(i.crop((n%2*m,n//2*h,n%2*(i.width-m)+m,n//2*h+h))).astype(float);a[a<26]=0;y,x=np.nonzero(a>60);a=a[y.min():y.max()+1,x.min():x.max()+1]
            k=228/max(a.shape);z=np.asarray(Image.fromarray(a.astype('uint8')).resize((max(1,round(a.shape[1]*k)),max(1,round(a.shape[0]*k))),Image.LANCZOS)).astype(float)
            c=np.zeros((256,256));oy,ox=(256-z.shape[0])//2,(256-z.shape[1])//2;c[oy:oy+z.shape[0],ox:ox+z.shape[1]]=z;m=c>64
            dedans=nd.distance_transform_edt(m);dehors,(iy,ix)=nd.distance_transform_edt(~m,return_indices=True);d=np.where(m,dedans-.5,.5-dehors)
            r=np.random.default_rng(len(noms));b=sum(nd.gaussian_filter(r.random((256,256)),s)*s*q for s,q in ((3,.5),(7,1),(15,.9)));b=(b-b.mean())/b.std()
            o=b+1.1*dedans/max(dedans.max(),1)+.5*c/255;rang=np.zeros_like(o);rang[m]=o[m].argsort().argsort()/max(1,m.sum()-1);rang=rang[iy,ix]
            q=len(noms);Y,X=q//8*256,q%8*256;P[Y:Y+256,X:X+256]=np.stack([c,(128+d*4).clip(0,255),rang*255],-1).astype('uint8');noms.append(nom)
    P[...,1:]=P[...,1:]//4*4;return Image.fromarray(P),noms
def seulement_formes():
    import base64
    i,noms=formes();f=A/'jeu/formes.webp';i.save(f,lossless=True,quality=100,method=6);p=A.parent/'art-data.js';s=p.read_text('utf8');a,b=s.index('{'),s.rindex('}')+1;D=json.loads(s[a:b])
    D['formes']={'src':'data:image/webp;base64,'+base64.b64encode(f.read_bytes()).decode(),'w':2048,'h':2560,'c':0,'noms':noms};p.write_text(s[:a]+json.dumps(D,separators=(',',':'))+s[b:],'utf8',newline='\n');print('formes',len(noms),f.stat().st_size//1024,'Ko')
def manifeste():
    from PIL import Image
    T='# Manifeste des images\n\nFabriqué par `atelier.py preparer` depuis `catalogue.json`, qui garde la consigne complète de chaque image. Toutes viennent de Codex ImageGen (outil intégré `image_gen`), décembre 2026.\n\n| Image | Famille | Original | Références | Dans le jeu | Emploi |\n|---|---|---|---|---|---|\n'
    for im in CAT['images']:
        g=im.get('jeu');f=A/'originaux'/(im['id']+'.webp')
        if not g or not f.exists():continue
        s=Image.open(f).size;T+=f"| `{im['id']}` | {g.get('famille','')} | `originaux/{im['id']}.webp` {s[0]}×{s[1]} | {', '.join(im.get('refs',[]))} | {g['type']}{' : '+', '.join(n for n in g['noms'] if n) if 'noms' in g else ''} | {g.get('emploi','')} |\n"
    (A/'MANIFESTE.md').write_text(T,'utf8',newline='\n')
def preparer():
    import numpy as np,base64,io
    from PIL import Image
    J=A/'jeu';J.mkdir(exist_ok=True);[f.unlink() for f in J.glob('*')];data={};petits={};feuilles={'planche':petits};couches={};effets={}
    def ecrire(nom,i,q=82):
        f=J/(nom+'.webp');i.save(f,quality=q,method=4,exact=False);m=np.asarray(i.convert('RGB').resize((1,1),Image.BOX))[0,0]
        data[nom]={'src':'data:image/webp;base64,'+base64.b64encode(f.read_bytes()).decode(),'w':i.width,'h':i.height,'c':int(m[0])<<16|int(m[1])<<8|int(m[2]),**({'alpha':1} if i.mode=='RGBA' else {})}
    for im in CAT['images']:
        g=im.get('jeu');f=A/'originaux'/(im['id']+'.webp')
        if not g or not f.exists():continue
        i=Image.open(f);t=g['type']
        for nom,((x0,y0,x1,y1),h) in g.get('vues',{}).items(): # un morceau du paysage, sur le ciel ensoleillé, pour les fenêtres
            v=i.convert('RGBA').crop([round(q*s) for q,s in zip((x0,y0,x1,y1),i.size*2)]);v.putalpha(v.getchannel('A').point(lambda q:255 if q>200 else 0));c=Image.open(A/'originaux/ciel-soleil.webp').convert('RGBA').resize(v.size);c.alpha_composite(v);petits[nom]=c.resize((round(v.width*h/v.height),h),Image.LANCZOS)
        if t=='fond':
            x0,y0,x1,y1=g.get('zone',[0,0,1,1]);i=i.crop([round(v*s) for v,s in zip((x0,y0,x1,y1),i.size*2)])
            if g.get('voile'): # l'air entre le terrain et le lointain : moins de contraste, un ton plus clair
                v=np.asarray(i).astype(float);m=v[...,:3].reshape(-1,3)[(v[...,3].ravel()>128) if v.shape[2]==4 else slice(None)].mean(0);v[...,:3]+=((m*.45+np.array([225,232,245])*.55)-v[...,:3])*g['voile'];i=Image.fromarray(v.astype('uint8'))
            if g.get('haut'): # vers le haut, le dessin se fond dans une couleur unie : la caméra peut monter sans fin
                v=np.asarray(i).astype(float);n=round(v.shape[0]*g['haut']);c=v[:max(4,n//3),:,:3].mean((0,1));k=np.linspace(0,1,n)[:,None,None]**.7;k[:3]=0;v[:n,:,:3]=c*(1-k)+v[:n,:,:3]*k;i=Image.fromarray(v.astype('uint8'))
            if g.get('l'):i=i.resize((g['l'],round(i.height*g['l']/i.width)),Image.LANCZOS)
            if i.mode=='RGBA' and not g.get('alpha'):i=i.convert('RGB')
            ecrire(im['id'],i,g.get('q',82))
        elif t=='masque': # dessin blanc sur noir : la clarté devient la transparence
            v=i.convert('L').resize((g['l'],g['l']//2),Image.LANCZOS);ecrire(im['id'],Image.merge('RGB',(v,v,v)),80)
        elif t=='grille':
            for nom,z in cellules(i,g['c'],g['r'],g['noms'],g.get('detoure',0)).items():
                k=g['h']/z.height;feuille=petits if 'planche' not in g else feuilles.setdefault(g['planche'],{});feuille[nom]=z.convert('RGBA').resize((max(1,round(z.width*k)),g['h']),Image.LANCZOS)
        elif t=='matieres':
            w,h=i.size
            for n,nom in enumerate(g['noms']):
                if not nom:continue
                x,y=n%2*w//2,n//2*h//2;a=np.asarray(i.convert('RGB').crop((x+8,y+8,x+w//2-8,y+h//2-8))).astype(float);a=raccord(a)
                b=lin(np.asarray(Image.fromarray(a.clip(0,255).astype('uint8')).resize((256,256),Image.LANCZOS)).astype(float));m=b.mean((0,1));l=(b@[.3,.59,.11])/(m@[.3,.59,.11]);q=b/m
                # Une matière nuance la couleur de la facette : on garde le contraste, et la moitié des écarts de teinte.
                couches[nom]=((l[...,None]*.88+q*.12)**CAT['force'].get(nom,.8)*128).clip(0,255).astype('uint8')
        elif t=='effets':
            v=np.asarray(i.convert('L').resize((768,768),Image.LANCZOS))
            for n,nom in enumerate(g['noms']):effets[nom]=v[n*192:(n+1)*192]
    for feuille,petits in feuilles.items(): # une planche pour toutes les petites images (les pin's ont la leur), rangées par hauteur sur une grille de 16, chaque bord étiré jusqu'à la case voisine : jusqu'à la taille réduite 16 fois, un dessin ne bave jamais sur un autre
        if not petits:continue
        L=2048 if feuille=='planche' else 1024;y=0;rangs=[];Z={}
        for nom,z in sorted(petits.items(),key=lambda e:(-e[1].height,-e[1].width)):
            w,h=[(v+15)//16*16+32 for v in z.size]
            r=next((r for r in rangs if r[0]+w<=L and h<=r[2]),None) # le premier rang qui a la place
            if not r:r=[0,y,h];rangs.append(r);y+=h
            Z[nom]=(r[0]+16,r[1]+16,z.width,z.height);r[0]+=w
        H=(y+255)//256*256;P=np.zeros((H,L,4),'uint8')
        for nom,(x,y,w,h) in Z.items():
            a=np.asarray(petits[nom]);d,b=16+-w%16,16+-h%16;P[y-16:y+h+b,x-16:x+w+d]=np.pad(a,((16,b),(16,d),(0,0)),**({'mode':'edge'} if a[...,3].min()>250 else {}))
        # Sous la transparence, la couleur du bord : sinon un liseré sombre apparaît dans les petites tailles.
        for _ in range(24):
            vide=P[...,3]==0
            for d in ((0,1),(0,-1),(1,0),(-1,0)):
                v=np.roll(P,d,(0,1));m=(P[...,3]==0)&(P[...,:3].sum(-1)==0)&(v[...,:3].sum(-1)>0)&vide;P[m,:3]=v[m,:3]
        f=J/(feuille+'.webp');Image.fromarray(P).save(f,quality=84,method=4,exact=True);data[feuille]={'src':'data:image/webp;base64,'+base64.b64encode(f.read_bytes()).decode(),'w':L,'h':H,'c':0x808080,'z':Z};print(feuille,L,H,len(Z))
        if feuille!='planche':data[feuille]['bords']={nom:contour(np.asarray(z),z.height*.012) for nom,z in petits.items()}
    if couches:
        ecrire('matieres',Image.fromarray(np.concatenate(list(couches.values()))),90);data['matieres']['noms']=list(couches)
    if effets:
        v=Image.fromarray(np.concatenate(list(effets.values())));ecrire('effets',Image.merge('RGB',(v,v,v)),84);data['effets']['noms']=list(effets)
    i,noms=formes();f=J/'formes.webp';i.save(f,lossless=True,quality=100,method=6);data['formes']={'src':'data:image/webp;base64,'+base64.b64encode(f.read_bytes()).decode(),'w':2048,'h':2560,'c':0,'noms':noms}
    (A.parent/'art-data.js').write_text('// Fabriqué par assets/atelier.py depuis assets/catalogue.json. Ne pas modifier à la main.\nconst artData='+json.dumps(data,separators=(',',':'))+';\n','utf8',newline='\n')
    manifeste();print('art-data.js',(A.parent/'art-data.js').stat().st_size//1024,'Ko')
if __name__=='__main__':
    if sys.argv[1]=='generer':
        L=[a for a in CAT['images'] if len(sys.argv)<3 or a['id'] in sys.argv[2:]]
        with cf.ThreadPoolExecutor(int(os.environ.get('N',6))) as ex:
            for r in ex.map(generer,L):print(*r,flush=True)
    elif sys.argv[1]=='formes':seulement_formes();manifeste()
    else:preparer()
