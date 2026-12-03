"""Build the reference-textured, Y-up Moonlight Bookstore GLB (stdlib only)."""
import json,struct,math
from pathlib import Path
from shading import frames
buf=bytearray(); views=[]; acc=[]; meshes=[]; nodes=[]; images=[]; mats=[]
def view(b):
 while len(buf)%4:buf.append(0)
 views.append(dict(buffer=0,byteOffset=len(buf),byteLength=len(b)));buf.extend(b);return len(views)-1
names=['FRONT','LEFT','RIGHT','BACK','TOP']
for i,n in enumerate(names):
 images.append(dict(bufferView=view(Path('textures/'+n+'.jpg').read_bytes()),mimeType='image/jpeg'));mats.append(dict(name=n,doubleSided=True,pbrMetallicRoughness=dict(baseColorTexture=dict(index=i),metallicFactor=0,roughnessFactor=1)))
def accessor(a):
 d=len(a[0]);flat=[v for t in a for v in t];acc.append(dict(bufferView=view(struct.pack('<'+'f'*len(flat),*flat)),componentType=5126,count=len(a),type=('SCALAR' if d==1 else 'VEC'+str(d)),min=list(map(min,zip(*a))),max=list(map(max,zip(*a)))));return len(acc)-1
def cut_uv(faces, openings):
 # Subtract axis-aligned apertures in elevation UV space, interpolating world positions.
 def half(poly,k,b,sign):
  out=[]
  for a,c in zip(poly[-1:]+poly[:-1],poly):
   A=(a[k]-b)*sign>=0;C=(c[k]-b)*sign>=0
   if A!=C:
    t=(b-a[k])/(c[k]-a[k]);out.append(tuple(x+t*(y-x) for x,y in zip(a,c)))
   if C:out.append(c)
  return out
 for l,r,t,b in openings:
  out=[]
  for f in faces:
   for k,x,sign in [(3,l,1),(3,r,-1),(4,t,1),(4,b,-1)]:
    outside=half(f,k,x,-sign)
    if len(outside)>=3:out.append(outside)
    f=half(f,k,x,sign)
    if not f:break
  faces=out
 return faces
def joinery_uv(faces):
 # Unwrap each face by its physical dimensions. Vertical V follows the grain
 # along the long edge of that member, even on a splayed window return.
 mapped=[]
 for f in faces:
  if len(f)!=4:mapped.append(f);continue
  a,b,c,d=f;w=math.dist(a[:3],b[:3]);h=math.dist(a[:3],d[:3]);coords=[(0,0),(w,0),(w,h),(0,h)]
  mapped.append([(*p[:3],(v if w>h else u)*1376,(u if w>h else v)*768) for p,(u,v) in zip(f,coords)])
 return mapped
def mesh(name,mat,faces):
 p=[];u=[];colors=[]
 for f in faces:
  for j in range(1,len(f)-1):
   for v in (f[0],f[j],f[j+1]):
    p.append(v[:3]);u.append((v[3]/1376,v[4]/768))
    if len(v)==8:colors.append(v[5:])
 attrs=dict(POSITION=accessor(p),TEXCOORD_0=accessor(u));smooth=name in ('Drifted snow','Rolled snow cornice')
 if colors:attrs['COLOR_0']=accessor(colors)
 if smooth:
  # Cool occlusion concentrated along the two converging valleys. The snow
  # outside the folds stays neutral; daylight, not the old roof photo, lights it.
  colors=[]
  for x,y,z in p:
   valley=math.exp(-min((x+1.87)**2,(x-1.77)**2)/.18)*max(0,min(1,(z+1.65)/1.20));grain=.016*math.cos(5*x-2*z)+.009*math.sin(8*z+x)
   colors.append((.88-.27*valley+grain,.92-.19*valley+grain,.97-.07*valley+grain))
  attrs['COLOR_0']=accessor(colors)
 if 'normalTexture' in mats[mat] or smooth:
  normals,tangents=frames(p,u,smooth);attrs['NORMAL']=accessor(normals)
  if tangents:attrs['TANGENT']=accessor(tangents)
 meshes.append(dict(name=name,primitives=[dict(attributes=attrs,material=mat)]));nodes.append(dict(name=name,mesh=len(meshes)-1))
def strips(rows):return [[a[i],a[i+1],b[i+1],b[i]] for a,b in zip(rows,rows[1:]) for i in range(len(a)-1)]
xs=[285,403,519,581,706,837,883,984,1098]; zs=[-.35,.72,1.80,2.72,2.72,2.72,1.80,.72,-.35]; peaks=[245,16,127,102,43,106,126,17,245];base=[646,657,669,666,667,665,669,657,646]
def front(i,y,offset=0):return ((xs[i]-706)/100,(base[i]-y)/100,zs[i]+offset,xs[i],y)
def sample(x, values):
 i=next(k for k in range(len(xs)-1) if xs[k]<=x<=xs[k+1]);t=(x-xs[i])/(xs[i+1]-xs[i]);return values[i]*(1-t)+values[i+1]*t

def facade(x,y,d=0):
 return ((x-706)/100,(sample(x,base)-y)/100,sample(x,zs)+d,x,y)

# Each wing has its own plane. The narrow central faces turn back into
# the flanking volumes, rather than flattening the three gables together.
from windows import Casement
wing_windows={}
for n,(px,facet) in enumerate([(382,0),(458,1),(924,6),(1011,7)]):
 dx=(xs[facet+1]-xs[facet])*.01;dz=zs[facet+1]-zs[facet];length=math.hypot(dx,dz)
 wing_windows[facet]=Casement('Balcony casement '+str(n+1),(px-706)*.01,sample(px,zs),dx/length,dz/length)
center_window=Casement('Attic sash',0,zs[4],1,0,.90,.90,4.10,True)
side_windows={m:[Casement(('Left' if m==1 else 'Right')+' upper casement '+str(j+1),
    (xs[0 if m==1 else -1]-706)*.01,z,0,1 if m==1 else -1) for j,z in enumerate(stations)]
    for m,stations in [(1,[-2.77,-1.76]),(2,[-1.24,-2.03,-2.83])]}
from dataclasses import replace
# Every projecting deck has a glazed, inward-opening door as well as a light.
for facet in (1,6):wing_windows[facet]=replace(wing_windows[facet],name=("Left wing French door" if facet==1 else "Right wing French door"),width=.75,height=1.92,sill=3.04,french=True)
for side,j in [(1,0),(2,1)]:side_windows[side][j]=replace(side_windows[side][j],name=("Left side French door" if side==1 else "Right side French door"),width=.69,height=1.92,sill=3.04,french=True)
from shopfront import bay_from_anchors,bay,ashlar,entry_steps
facade_x=lambda x:(x-706)*.01
front_bays=[bay_from_anchors(label,*( (facade_x(x),sample(x,zs)) for x in (l,h) )) for label,l,h in [('West shop bay',315,516),('East shop bay',887,1076)]]
side_bays={i:bay_from_anchors(label,(facade_x(xs[idx]),a),(facade_x(xs[idx]),b)) for i,idx,label,a,b in [(1,0,'West return bay',-3.55,-.77),(2,-1,'East return bay',-1.55,-3.38)]}
entrance=Casement('Entrance door',0,2.72,1,0,.87,1.96,.22)
side_entry=Casement('Side entrance door',facade_x(xs[-1]),-.81,0,-1,.51,1.76,.20)
import architecture as arch
plaster,timber,mortar,liner=arch.finishes(mats)
season=[]
for name,col,metal in [('Fir needles',[.025,.093,.040],0),('Pine tips',[.066,.159,.069],0),('Lacquer berries',[.40,.037,.021],.36),('Gilt baubles',[.65,.36,.08],.58)]:
 season.append(len(mats));mats.append(dict(name=name,doubleSided=True,pbrMetallicRoughness=dict(baseColorFactor=col+[1],metallicFactor=metal,roughnessFactor=.54)))
def study_map(name):
 idx=len(images);images.append(dict(bufferView=view(Path('textures/study/'+name+'.jpg').read_bytes()),mimeType='image/jpeg'));return idx
honey=len(mats);mats.append(dict(name='I06 Honey walnut',doubleSided=True,pbrMetallicRoughness=dict(metallicFactor=0)))
for mat,swatch,strength in [(plaster,'stucco',.29),(timber,'walnut',.36),(honey,'honey',.22)]:
 pbr=mats[mat]['pbrMetallicRoughness'];pbr.update(baseColorFactor=[1,1,1,1],baseColorTexture=dict(index=study_map(swatch+'-color')),roughnessFactor=1,metallicRoughnessTexture=dict(index=study_map(swatch+'-rough')));mats[mat]['normalTexture']=dict(index=study_map(swatch+'-normal'),scale=strength)
limestone=len(mats);mats.append(dict(name='Weathered grey fieldstone',doubleSided=True,normalTexture=dict(index=study_map('limestone-normal'),scale=.52),pbrMetallicRoughness=dict(baseColorTexture=dict(index=study_map('limestone-color')),metallicFactor=0,roughnessFactor=.91)))
map_prints=[]
for label in ['atlas','chart']:
 map_prints.append(len(mats));mats.append(dict(name=label,doubleSided=True,pbrMetallicRoughness=dict(baseColorTexture=dict(index=study_map(label)),metallicFactor=0,roughnessFactor=1)))
for i in range(8):
 faces=[[front(i,base[i]),front(i+1,base[i+1]),front(i+1,peaks[i+1]),front(i,peaks[i])]]
 if i in wing_windows:faces=wing_windows[i].pierce(faces)
 if i in [3,4]:faces=entrance.pierce(center_window.pierce(faces))
 if i in [0,1,6,7]:faces=front_bays[int(i>4)].pierce(faces)
 arch.wall('Facade facet %02d'%i,mortar,faces,mesh,plaster)
rows=[[front(i,y,0) for i,y in enumerate(peaks)]]


def relief(name,mat,project,stations,top,bottom,depth,back_depth):
 # Closed section with exposed end cheeks, underside and stepped cap.
 def row(y,d):return [project(x,y(x),d[i]) for i,x in enumerate(stations)]
 rear=[back_depth]*len(stations);rings=[row(bottom,rear),row(bottom,depth),row(top,depth),row(top,rear)]
 faces=strips(rings+[rings[0]])+[[r[k] for r in rings] for k in [0,-1]];mesh(name,mat,joinery_uv(faces) if mat==timber else faces)

def band(name,xs_,y1,y2,ds,base_=0):relief(name,timber if name in ('Projecting window mullion','Bay outer jamb') else 0,facade,xs_,y1,y2,ds,base_)
glass=len(mats);mats.append(dict(name='Amber glazing',alphaMode='BLEND',doubleSided=True,pbrMetallicRoughness=dict(baseColorFactor=[.85,.63,.32,.20],metallicFactor=0,roughnessFactor=.18)))
animations=[]
def quad(project,l,h,t,b,d):return [project(x,y,d) for x,y in [(l,b),(h,b),(h,t),(l,t)]]
def reveal(name,project,l,h,t,b,d,uv):
 rim=quad(project,l,h,t,b,0);inner=quad(project,l,h,t,b,d);u,v,U,V=uv
 sides=strips([rim+rim[:1],inner+inner[:1]])
 mesh(name+' reveals',0,[[(*p[:3],648+(j//2)*8,453+(j%2)*135) for j,p in enumerate(f)] for f in sides])
def leaf(name,project,l,h,t,b,d,left,angle,door=False,mat=0,upper=None):
 # All members are expressed relative to a real vertical hinge, including glass.
 pivot=project(l if left else h,b,d-.045 if upper=='french' else d)[:3];wood=[];panes=[]
 def local(x,y,z):
  p=project(x,y,z);return (*[p[i]-pivot[i] for i in range(3)],*p[3:])
 def bar(x,X,y,Y,depth=d,thick=.045):
  f=quad(local,x,X,y,Y,depth);g=quad(local,x,X,y,Y,depth-thick);wood.extend([f,g[::-1]]+strips([f+f[:1],g+g[:1]]))
 w=4 if door else 3.0 if upper or mat==timber else 2.2; low=b-15 if upper=='french' else b-48 if door else b-w
 for x in (l,h-w):bar(x,x+w,t,b)
 bar(l+w,h-w,t,t+w);bar(l+w,h-w,low,b)
 bars=4 if door else 2 if upper else 3
 for j in range(1,bars):
  y=t+w+(low-t-w)*j/bars;bar(l+w,h-w,y-1,y+1)
 if upper=='single':bar((l+h)/2-1,(l+h)/2+1,t+w,low,d-.004)
 if door:bar((l+h)/2-1,(l+h)/2+1,t+w,low);bar(h-12,h-6,b-78,b-74,d+.05,.06)
 if mat==timber:wood=joinery_uv(wood)
 panes.append(quad(local,l+.4,h-.4,t+.4,low+1.2,d-.025));mesh(name,mat,wood);idx=len(nodes)-1;mesh(name+' glazing',glass,panes);nodes.pop();meshes[idx]['primitives']+=meshes.pop()['primitives'];nodes[idx].update(translation=list(pivot),extras={'operable':('door' if door else 'window'),'motion':name});q=math.radians(angle)/2
 animations.append(dict(name=name,samplers=[dict(input=accessor([(0.,),(.75,)]),output=accessor([(0.,0.,0.,1.),(0.,math.sin(q),0.,math.cos(q))]),interpolation='LINEAR')],channels=[dict(sampler=0,target=dict(node=idx,path='rotation'))]))
def fitted(label,project,rect,mat,angle,door=False):
 l,h,t,b=rect
 # A continuous rebate overlaps the rough opening on all four sides.
 for L,H,T,B in [(l-2,l+1,t-2,b+2),(h-1,h+2,t-2,b+2),(l+1,h-1,t-2,t+1),(l+1,h-1,b-1,b+2)]:
  relief(label+' stop',mat,project,[L,H],lambda x:T,lambda x:B,[.02,.02],-.045)
 if not door:relief(label+' weather sill',mat,project,[l-4,h+4],lambda x:b,lambda x:b+4.6,[.13,.13],-.018)
 leaf(label,project,l,h,t,b,.064,True,angle,door,mat)
for unit in [*wing_windows.values(),center_window]:unit.install(relief,leaf,timber)
def entry(unit):
 L,R,H=-unit.width*50,unit.width*50,unit.height*100;p=unit.point
 for l,r,t,b in [(L-6,L,0,H),(R,R+6,0,H),(L-6,R+6,-6,0)]:relief(unit.name+' casing',timber,p,[l,r],lambda x:t,lambda x:b,[.076,.076],-.14)
 relief(unit.name+' seated threshold',timber,p,[L,R],lambda x:H,lambda x:H+2,[.15,.15],-.18)
 leaf(unit.name,p,L+.32,R-.32,.3,H-.5,.069,True,-75,True,timber)
entry(entrance)
for unit in front_bays:bay(unit,mesh,leaf,timber,season,joinery_uv)
band('Carved bookstore sign',[635,776],lambda x:377,lambda x:425,[.22,.22])
# Roof valleys rise into a continuous transverse ridge.
r=[]
for t,z in [(0,0),(.48,-.65),(1,-1.65)]:
 r.append([(p[0],p[1]*(1-t)+6.34*t-(.18 if t==.48 and i in (2,6) else 0),p[2] if not t else z,310+(xs[i]-285)*.94,(510 if i>4 else 551)-198*t) for i,p in enumerate(rows[-1])]);
r.append([(p[0],4.12,-4.1,310+(xs[i]-285)*.94,180) for i,p in enumerate(rows[-1])]);
from winterroof import roof
roof(mesh,mats,timber,r)
roof_rows=r
for n in nodes:
 if n['name']=='Rear pitch interior soffit':n['extras']={'interior':True,'ceiling':True}
for i,mat,uv in [(0,1,[991,729,597,435]),(8,2,[423,623,743,993])]:
 a=rows[-1][i];top=[a,r[1][i],r[2][i],r[3][i]]; side=[]
 # One horizontal projection for both cladding and applied joinery.
 for y in [0,1.5,2.9,None]:
  row=[]
  for p in top:
   Y=p[1] if y is None else y;u=uv[0]+(uv[-1]-uv[0])*(p[2]-a[2])/(-4.1-a[2]);row.append((a[0],Y,p[2],u,716-Y*106))
  side.append(row)
 faces=strips(side)
 for unit in side_windows[mat]:faces=unit.pierce(faces)
 faces=side_bays[mat].pierce(faces)
 if i==8:faces=side_entry.pierce(faces)
 arch.wall(names[mat]+' elevation',mortar,faces,mesh,plaster)
 def sidepoint(u,v,d):
  z=a[2]+(-4.1-a[2])*(u-uv[0])/(uv[-1]-uv[0]);return (a[0]+(-1 if i==0 else 1)*d,(716-v)/106,z,u,v)
 for unit in side_windows[mat]:unit.install(relief,leaf,timber)
 if i==8:entry(side_entry)
 bay(side_bays[mat],mesh,leaf,timber,season,joinery_uv)
 for u in ([446,570,694,868,980] if i==0 else [437,493,622,745,869,986]):
  # Limit the uprights to the actual side roof profile.
  p=sidepoint(u,400,.055);topH=next((A[1]+(B[1]-A[1])*(p[2]-A[2])/(B[2]-A[2]) for A,B in zip(top,top[1:]) if min(A[2],B[2])<=p[2]<=max(A[2],B[2])),4)
  arch.beam(mesh,timber,'Side oak stile',(p[0],2.59,p[2]),(p[0],topH-.05,p[2]),.098)
 for y in [2.60,2.967]:arch.beam(mesh,timber,'Side storey rail',(p[0],y,a[2]),(p[0],y,-4.1),.126)
arch.masonry(mesh,mortar,liner)
for n in nodes[-2:]:n['extras']={'interior':True}
nodes[-2]['extras'].update(flueMouth=[arch.CX,arch.TOP,arch.CZ],fireBed=[arch.CX,.50,arch.CZ])
for i in range(8):
 for y in [2.61,2.967]:
  A,B=front(i,0,.060),front(i+1,0,.060);arch.beam(mesh,timber,'Facade storey rail',(A[0],y,A[2]),(B[0],y,B[2]),.13)
for x in [290,353,422,508,575,625,790,837,880,961,1048,1091,706]:
 A=facade(x,sample(x,peaks)+9,.075);arch.beam(mesh,timber,'Gable stud',(A[0],5.23 if x==706 else 2.60,A[2]),A[:3],.105)
# Mortised diagonal braces leave each balcony casement free to swing.
for x,X,y,Y in [(527,575,325,174),(873,840,325,184),(629,676,143,94),(782,738,146,98),(292,351,275,161),(1090,1028,275,158)]:
 arch.beam(mesh,timber,'Oak wind brace',facade(x,y,.077)[:3],facade(X,Y,.077)[:3],.085)
from mezzanine import knee,gallery
for hub,starts in [(403,[(366,115),(445,113)]),(706,[(655,110),(757,109)]),(984,[(944,114),(1024,116)])]:
 tie=150 if hub==706 else 166
 l,h=starts[0][0]-7,starts[1][0]+7
 arch.beam(mesh,timber,'Gable collar',facade(l,tie,.071)[:3],facade(h,tie,.071)[:3],.115)
 if hub!=706:arch.beam(mesh,timber,'King post',facade(hub,tie,.074)[:3],facade(hub,sample(hub,peaks)+6,.074)[:3],.124)
 for start,y in starts:
  y=sample(start,peaks)+6
  # Join the central king post to either roof rafter above the lights.
  base_y=155 if hub==706 else 166
  knee(mesh,timber,'Curved gable knee',facade(hub,base_y,.079)[:3],facade(start,y,.079)[:3],facade(hub+(start-hub)*.22,y+8,.079)[:3])
gallery(mesh,nodes,honey,timber,map_prints)
entry_steps(mesh,limestone)
# One independent, three-sided guard per deck. All decks meet the gallery datum.
from balcony import build_balcony
wood=len(mats)
for label,tint in [('Balcony walnut',[.126,.073,.052,1]),('Oiled balusters',[.184,.111,.078,1])]:
 mats.append(dict(name=label,doubleSided=True,pbrMetallicRoughness=dict(baseColorFactor=tint,metallicFactor=0,roughnessFactor=.79)))
for side,(l,h) in enumerate([(310,519),(884,1074)]):
 build_balcony('Front balcony '+str(side+1),[((x-706)/100,sample(x,zs)) for x in [l,h]],mesh,wood,wood+1)
for side,(idx,us,ue,l,h) in enumerate([(0,991,435,563,881),(8,423,993,616,864)]):
 x=(xs[idx]-706)/100;z=zs[idx]
 # Increasing u runs rear-to-front on the left and front-to-rear on the right.
 build_balcony('Side balcony '+str(side+1),[(x,z+(-4.1-z)*(u-us)/(ue-us)) for u in [l,h]],mesh,wood,wood+1)
ashlar(mesh,[(facade_x(xs[0]),-4.1)]+[(facade_x(x),z) for x,z in zip(xs,zs)]+[(facade_x(xs[-1]),-4.1)],[entrance,side_entry,*front_bays,*side_bays.values()],limestone)
# Legible catalogue plates face the browsing aisle, mounted on the bookcase cornices.
cat=len(images);images.append(dict(bufferView=view(Path('textures/catalogue.png').read_bytes()),mimeType='image/png'));plate=len(mats);mats.append(dict(name='Letterpress catalogue plates',doubleSided=True,pbrMetallicRoughness=dict(baseColorTexture=dict(index=cat),roughnessFactor=.58,metallicFactor=.08)))
for i,x in enumerate([-3.15,-1.49,.17]):
 y=.22+5*.44+.15-.021;z=-3.458
 mesh('Catalogue '+str(i+1),plate,[[(x-.59,y-.074,z,0,(i+1)*256),(x+.59,y-.074,z,1376,(i+1)*256),(x+.59,y+.074,z,1376,i*256),(x-.59,y+.074,z,0,i*256)]]);nodes[-1]['extras']={'interior':True}
from interior import furnish
trusses=[((x-706)/100,[(sample(x,[p[1] for p in row]),sample(x,[p[2] for p in row])) for row in roof_rows]) for x in [346,511,843,1065]]
furnish(mesh,mats,nodes,[(x-706)/100 for x in xs],zs,trusses,timber)
from signage import fixtures
def signmat(name):
 t=len(images);images.append(dict(bufferView=view(Path('textures/'+name+'.jpg').read_bytes()),mimeType='image/jpeg'));m=len(mats);mats.append(dict(name=name,doubleSided=True,pbrMetallicRoughness=dict(baseColorTexture=dict(index=t),metallicFactor=0,roughnessFactor=.92)));return m
fixtures(mesh,nodes,timber,signmat('coffee-menu'),signmat('sidewalk-sign'),map_prints[1],honey)
scene=dict(animations=animations,asset=dict(version='2.0',generator='Moonlight reference mesh'),scene=0,scenes=[dict(nodes=list(range(len(nodes))))],nodes=nodes,meshes=meshes,materials=mats,textures=[dict(source=i) for i in range(len(images))],images=images,accessors=acc,bufferViews=views,buffers=[dict(byteLength=len(buf))]);j=json.dumps(scene,separators=(',',':')).encode();j+=b' '*(-len(j)%4);buf+=b'\0'*(-len(buf)%4);Path('Moonlight.glb').write_bytes(struct.pack('<4sIIII',b'glTF',2,28+len(j)+len(buf),len(j),0x4e4f534a)+j+struct.pack('<II',len(buf),0x004e4942)+buf)
