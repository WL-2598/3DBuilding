"""Solid joinery, stock and fittings for the bookshop; dimensions in model metres."""
import math, random
from architecture import CX, CZ, TOP, HALF_X, HALF_Z
from collections import defaultdict

def furnish(mesh,mats,nodes,wall_x,wall_z,roof_frame,timber):
 rng=random.Random(811); batches=defaultdict(list); group=''; palette={}
 def finish(name,rgb,metal=0,emit=False):
  palette[name]=len(mats); c=[((int(rgb[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4)]
  m=dict(name=name,doubleSided=True,pbrMetallicRoughness=dict(baseColorFactor=c+[1],metallicFactor=metal,roughnessFactor=.42 if metal else .78));mats.append(m)
  if emit:m['emissiveFactor']=c
 for n,c in {'walnut':'704329','oak':'ae7950','edge':'cc9b61','dark':'463027','plaster':'d7b78c','stone':'897365','velvet':'82513d','olive':'667353','wine':'873f3e','navy':'394d60','teal':'39706a','ochre':'b58042','pages':'e1cda0','rug':'88483e','brass':'d6a653','lamp':'ffcd7c','fire':'ff9535','pine':'32563e','snow':'ebeef0'}.items():finish(n,c,.58 if n=='brass' else 0,n in ('fire','lamp'))
 def poly(m,pts):batches[group,m].append([(*v,0,0) for v in pts])
 def box(m,x,y,z,w,h,d):
  a,b=x-w/2,x+w/2;c,e=z-d/2,z+d/2;Y=y+h
  rings=[[(a,q,e),(b,q,e),(b,q,c),(a,q,c)] for q in [y,Y]]
  poly(m,rings[0][::-1]);poly(m,rings[1]);
  for i in range(4):j=(i+1)%4;poly(m,[rings[0][i],rings[0][j],rings[1][j],rings[1][i]])
 def lathe(m,x,y,z,profile,n=12):
  rings=[[(x+r*math.cos(i*2*math.pi/n),y+h,z+r*math.sin(i*2*math.pi/n)) for i in range(n)] for h,r in profile];poly(m,rings[0]);poly(m,rings[-1][::-1]);
  for a,b in zip(rings,rings[1:]):
   for i in range(n):j=(i+1)%n;poly(m,[a[j],a[i],b[i],b[j]])
 def rod(m,p,q,r):
  v=[b-a for a,b in zip(p,q)];L=math.hypot(*v);v=[x/L for x in v];u=[v[1],-v[0],0] if abs(v[2])<.95 else [0,v[2],-v[1]];l=math.hypot(*u);u=[x/l for x in u];w=[v[1]*u[2]-v[2]*u[1],v[2]*u[0]-v[0]*u[2],v[0]*u[1]-v[1]*u[0]]
  rings=[[tuple(o[k]+r*(u[k]*math.cos(i*math.pi/4)+w[k]*math.sin(i*math.pi/4)) for k in range(3)) for i in range(8)] for o in (p,q)]
  for i in range(8):j=(i+1)%8;poly(m,[rings[0][i],rings[1][i],rings[1][j],rings[0][j]])
 group='Oak parquet';base=.22
 from plan import planks
 planks(wall_x,wall_z,base,.10,poly,rng)
 group='Library envelope';box('plaster',-.14,base,-4.015,7.99,3.85,.09);box('dark',-.14,base,-3.93,7.99,.2,.10)
 group='U gallery and boarded soffit';deck=3.02
 # Rear walk, left and right returns, stairwell and masonry shaft.
 holes=[(-1.55,1.72,-1.31,4),(1.72,3.42,-2.23,.68),(CX-HALF_X,CX+HALF_X,CZ-HALF_Z,CZ+HALF_Z)]
 planks(wall_x,wall_z,deck,.15,poly,rng,holes)
 for x,z,w,d in [(-2.81,-1.30,2.50,.15),(.06,-1.32,3.34,.15),(-1.57,.26,.13,3.20),(2.56,-2.26,1.82,.15),(3.47,-1.20,.12,1.95)]:box('walnut',x,deck-.26,z,w,.15,d)
 for x,z in [(-3.68,-1.37),(-1.59,-1.37),(1.67,-1.37),(3.58,-2.28)]:box('walnut',x,base,z,.135,deck-base,.135)
 def rail(p,q,num):
  for j in range(num+1):
   t=j/num;x,y,z=[a+t*(b-a) for a,b in zip(p,q)];lathe('walnut',x,y,z,[(0,.042),(.09,.048),(.14,.029),(.32,.043),(.45,.026),(.57,.035)],8)
  rod('edge',(p[0],p[1]+.59,p[2]),(q[0],q[1]+.59,q[2]),.045)
 # U-shaped balustrade follows the well. Leave the top landing clear.
 for p,q in [((-1.55,-1.31),(1.72,-1.31)),((-1.55,-1.31),(-1.55,1.96)),((1.72,-2.23),(1.72,-1.31)),((1.72,-2.23),(2.37,-2.23)),((3.42,-2.23),(3.42,-.11)),((1.72,.69),(3.0,.69)),((1.72,.69),(1.72,1.72))]:
  if p==(1.72,.69) and q==(3.0,.69):q=(2.76,.69)
  rail((p[0],deck,p[1]),(q[0],deck,q[1]),max(3,round(math.dist(p,q)/.15)))
 group='Open quarter-turn stair';rise=(deck-base)/16
 for j in range(7):
  x=.85+j*.243;Y=base+(j+1)*rise;box('oak',x,Y-.055,.12,.259,.055,.94)
 for z in [-.26,.50]:rod('walnut',(.72,base,z),(2.51,base+8*rise-.085,z),.057)
 landing=base+8*rise;box('oak',2.91,landing-.12,.12,1.01,.12,.97)
 for x in [2.49,3.32]:
  for z in [-.28,.52]:box('walnut',x,base,z,.089,landing-base-.12,.089)
 for j in range(7):
  z=-.49-j*.244;Y=base+(9+j)*rise;box('oak',2.91,Y-.055,z,.96,.055,.264)
 for x in [2.52,3.30]:rod('walnut',(x,landing-.09,-.34),(x,deck-.10,-2.24),.060)
 box('oak',2.91,deck-.09,-2.18,1.02,.09,.16)
 rail((.85,base+rise,.55),(2.50,landing,.55),11);rail((2.50,landing,.55),(3.35,landing,.55),6);rail((3.35,landing,.55),(3.35,landing,-.33),6)
 for x in [2.47,3.35]:rail((x,landing,-.33),(x,deck,-2.21),12)
 bindings=['olive','wine','teal','navy','ochre','walnut'];
 def book(x,y,z,w,h,d):
  cover=rng.choice(bindings);box('pages',x,y+.008,z,w-.009,h-.017,d-.02);box(cover,x,y,z+d/2-.014,w,h,.029)
  for s in [-1,1]:box(cover,x+s*(w/2-.003),y,z,.006,h,d)
  for f in [.19,.81]:box('brass',x,y+h*f,z+d/2+.002,w*.84,.009,.004)
 def shelf(label,x,y,z,w,levels):
  nonlocal group
  group=label;h=levels*.44+.15;box('dark',x,y,z-.155,w,h,.045)
  for k in [-1,1]:box('walnut',x+k*(w/2-.045),y,z,.09,h,.39)
  box('edge',x,y+h-.05,z,w+.09,.065,.43)
  for j in range(levels):
   Y=y+.075+j*.44;box('oak',x,Y-.055,z,w,.055,.4);pos=x-w/2+.11
   while pos<x+w/2-.19:
    width=rng.uniform(.052,.114);book(pos+width/2,Y,z+.014,width,rng.uniform(.235,.37),rng.uniform(.17,.27));pos+=width+rng.uniform(.002,.018)
 for i,x in enumerate([-3.15,-1.49,.17]):shelf('Lower stacks '+str(i+1),x,base,-3.68,1.61,5)
 for i,x in enumerate([-2.95,.75]):shelf('Gallery stacks '+str(i+1),x,deck,-3.27,1.78,3)
 def stack(x,y,z,n):
  for j in range(n):
   w=rng.uniform(.28,.39);d=rng.uniform(.20,.26);m=rng.choice(bindings);box(m,x,y,z,w,.012,d);box('pages',x,y+.012,z,w-.014,.043,d-.013);box(m,x,y+.055,z,w,.012,d);y+=.067
 group='New arrivals island';x,z=-.40,.12
 for dx in [-.67,.67]:
  for dz in [-.34,.34]:lathe('walnut',x+dx,base,z+dz,[(0,.06),(.06,.07),(.12,.045),(.55,.052),(.70,.073)])
 box('walnut',x,base+.16,z,1.47,.065,.78);box('edge',x,base+.70,z,1.60,.09,.85)
 for dx,dz,n in [(-.52,-.17,3),(-.05,.13,2),(.49,-.17,4)]:stack(x+dx,base+.79,z+dz,n)
 # Stock the island's lower shelf below the displayed stacks.
 for k in range(12):
  book(x-.59+k*.099,base+.225,z+.11,.077,rng.uniform(.26,.36),.23)
 group='Reading nook';box('rug',-2.48,base,-.65,2.20,.014,1.61)
 for dz in [-.72,.72]:box('ochre',-2.48,base+.014,-.65+dz,2.05,.006,.032)
 for x in [-3.22,-1.76]:
  for dx in [-.25,.25]:
   for dz in [-.24,.24]:box('walnut',x+dx,base,-.8+dz,.07,.22,.07)
  box('velvet',x,base+.18,-.8,.7,.19,.70);box('ochre',x,base+.37,-.78,.51,.10,.54);box('velvet',x,base+.34,-1.09,.68,.62,.12)
  for dx in [-.30,.30]:box('velvet',x+dx,base+.35,-.8,.11,.22,.58)
 x,z=-2.49,-.60;lathe('walnut',x,base,z,[(0,.20),(.04,.20),(.09,.08),(.41,.055),(.46,.26),(.50,.26)]);lathe('brass',x,base+.50,z,[(0,.10),(.04,.10),(.08,.025),(.30,.024)]);lathe('lamp',x,base+.79,z,[(0,.14),(.17,.076)])
 group='Gallery reading corner';X,Z=-2.79,-.50
 box('rug',X,deck,Z,1.37,.013,.99)
 for dx in [-.23,.23]:
  for dz in [-.20,.20]:lathe('walnut',X+dx,deck+.013,Z+dz,[(0,.03),(.16,.04)])
 box('velvet',X,deck+.17,Z,.64,.16,.59);box('ochre',X,deck+.33,Z+.015,.48,.068,.48);box('velvet',X,deck+.31,Z-.26,.62,.49,.104)
 for dx in [-.27,.27]:box('velvet',X+dx,deck+.30,Z,.10,.17,.56)
 lathe('oak',X+.61,deck,Z+.04,[(0,.115),(.04,.12),(.09,.042),(.39,.04),(.42,.19),(.45,.19)])
 lathe('brass',X+.61,deck+.45,Z+.04,[(0,.074),(.025,.074),(.046,.015),(.23,.015)]);lathe('lamp',X+.61,deck+.67,Z+.04,[(0,.118),(.14,.067)])
 group='Bookseller counter';box('walnut',1.53,base,-2.38,1.58,.81,.55);box('edge',1.53,base+.81,-2.38,1.69,.075,.65)
 for x in [1.04,1.53,2.02]:box('oak',x,base+.11,-2.09,.40,.59,.028)
 stack(1.01,base+.885,-2.36,2);lathe('brass',2.15,base+.885,-2.32,[(0,.082),(.03,.085),(.044,.067),(.078,.05),(.09,.02),(.112,.023)])
 group='Coffee service';x,z=1.59,-2.38;Y=base+.886
 box('dark',x,Y,z,.58,.04,.34);box('brass',x,Y+.04,z-.09,.52,.31,.12);box('dark',x,Y+.285,z,.61,.11,.33)
 for X in [x-.14,x+.14]:
  lathe('brass',X,Y+.21,z+.075,[(0,.03),(.04,.042),(.09,.045)]);rod('dark',(X,Y+.25,z+.08),(X+.075,Y+.25,z+.18),.013)
  lathe('pages',X,Y+.05,z+.065,[(0,.041),(.068,.054),(.071,.047)])
 for X in [1.10,1.91]:
  Z=-1.78;lathe('oak',X,base+.52,Z,[(0,.16),(.056,.18),(.066,.16)])
  for a in [0,2.094,4.189]:rod('walnut',(X+.14*math.cos(a),base,Z+.14*math.sin(a)),(X+.10*math.cos(a),base+.52,Z+.10*math.sin(a)),.028)
  lathe('brass',X,base+.18,Z,[(0,.128),(.014,.128)])
 from architecture import beam
 def truss(p,q,r):
  beam(mesh,timber,'King-post truss joinery',p,q,r*1.74);nodes[-1]['extras']={'interior':True}

 # Each A-frame runs from the rear plate, over the ridge, to the front plate.
 # Use exactly the same cross sections as the ceiling. Posts transfer loads
 # down to the upper storey, not into empty space at the end of a rafter.
 for x,section in roof_frame:
  profile=[(x,y-.23,z) for y,z in section];front,riser,ridge,rear=profile
  for p,q in zip(profile,profile[1:]):truss(p,q,.095)
  Y=5.12
  for end,step in [(front,-.09),(rear,.09)]:
   Z=end[2]+step;adj=riser if end is front else ridge;H=end[1]+step*(adj[1]-end[1])/(adj[2]-end[2]);box('walnut',x,base,Z,.145,H-base,.145)
  # Raised collar meets both rafters. If the forward plate is higher,
  # carry that collar to its post instead. No low beam across the gallery.
  at=lambda a,b,Y:a[2]+(b[2]-a[2])*(Y-a[1])/(b[1]-a[1]);F=front[2]
  for a,b in zip(profile[:2],profile[1:3]):
   if min(a[1],b[1])<=Y<=max(a[1],b[1]):F=at(a,b,Y);break
  R=at(rear,ridge,Y);truss((x,Y,R),(x,Y,F),.087);truss((x,Y,ridge[2]),ridge,.074)
  for z in [R,F]:
   Z=.5*(ridge[2]+z);A,B=next((a,b) for a,b in zip(profile,profile[1:]) if min(a[2],b[2])<=Z<=max(a[2],b[2]));H=A[1]+(B[1]-A[1])*(Z-A[2])/(B[2]-A[2]);truss((x,Y,ridge[2]),(x,H,Z),.061)
 truss((roof_frame[0][0],6.02,-1.65),(roof_frame[-1][0],6.02,-1.65),.094)
 group='Central brass chandelier';x,z=0,-1.65;Y=4.52
 rod('brass',(x,6.02,z),(x,Y+.21,z),.017);lathe('brass',x,Y,z,[(0,.067),(.07,.10),(.12,.062),(.23,.024)])
 for i in range(6):
  a=i*math.tau/6;X=x+.39*math.cos(a);Z=z+.39*math.sin(a);rod('brass',(x,Y+.095,z),(X,Y+.04,Z),.018);rod('brass',(X,Y+.04,Z),(X,Y+.17,Z),.019)
  lathe('brass',X,Y+.16,Z,[(0,.034),(.03,.065)]);lathe('lamp',X,Y+.19,Z,[(0,.041),(.13,.078),(.16,.072)])
 for j in range(30):
  A=j*math.tau/30;B=(j+1)*math.tau/30;rod('brass',(x+.39*math.cos(A),Y+.042,z+.39*math.sin(A)),(x+.39*math.cos(B),Y+.042,z+.39*math.sin(B)),.014)
 group='Cafe pendants';
 for X in [1.03,1.92]:
  rod('brass',(X,deck-.15,-2.38),(X,2.24,-2.38),.008);lathe('brass',X,2.16,-2.38,[(0,.105),(.07,.039),(.096,.025)]);lathe('lamp',X,2.105,-2.38,[(0,.039),(.05,.077),(.065,.065)])
 group='Masonry hearth';x,z=CX,CZ
 box('stone',x,base,z+.12,1.46,.11,1.12)
 # The lintel and mantel sit forward of the flue, not across its bore.
 box('oak',x,1.49,z+.425,1.42,.085,.16)
 for j in range(3):rod('dark',(x-.37,.37+j*.041,z-.07+j*.07),(x+.37,.40+j*.041,z+.13-j*.06),.052)
 for j in [-1,1]:
  rod('dark',(x+j*.27,.34,z-.21),(x+j*.27,.36,z+.26),.023);lathe('brass',x+j*.27,.34,z+.26,[(0,.042),(.18,.025),(.22,.045)])
 # Bibliophile's desk: a brass armillary, an open ruled folio and a quill.
 group='Cartography desk';x,z=-1.65,-2.33
 box('walnut',x,deck+.65,z,1.42,.07,.72)
 for dx in [-.59,.59]:
  for dz in [-.25,.25]:lathe('oak',x+dx,deck,z+dz,[(0,.055),(.12,.038),(.52,.043),(.65,.056)])
 Y=deck+.72;X=x-.4;lathe('brass',X,Y,z,[(0,.13),(.03,.13),(.06,.06),(.15,.035)])
 for tilt in (.0,.85,1.55):
  prev=None
  for j in range(37):
   a=j*math.tau/36;p=(X+.19*math.cos(a),Y+.36+.19*math.sin(a)*math.cos(tilt),z+.19*math.sin(a)*math.sin(tilt))
   if prev:rod('brass',prev,p,.009)
   prev=p
 lathe('teal',X,Y+.29,z,[(0,.02),(.025,.057),(.065,.07),(.11,.054),(.14,.008)])
 X=x+.17;box('wine',X,Y,z,.57,.025,.37)
 for sign in [-1,1]:
  page=[(X,Y+.042,z-.17),(X+sign*.25,Y+.085,z-.17),(X+sign*.25,Y+.085,z+.17),(X,Y+.042,z+.17)];poly('pages',page)
  for k in range(7):
   Z=z-.115+k*.037;rod('walnut',(X+sign*.035,Y+.050,Z),(X+sign*(.21 if k!=6 else .14),Y+.081,Z),.002)
 group='Fire tongue';
 for j in range(7):
  # Bake local origins so the viewer can bend, taper and extinguish independently.
  group='Fire tongue '+str(j);lathe('fire',0,0,0,[(0,.027),(.07,.067),(.15,.048),(.24+rng.random()*.17,.002)],9)
 for (label,material),faces in batches.items():
  mesh(label+' | '+material,palette[material],faces);nodes[-1]['extras']={'interior':True}
  if label.startswith('Fire tongue '):
   n=int(label.rsplit(' ',1)[1]);nodes[-1].update(translation=[CX+(n-3)*.079,.46,CZ+.05*math.sin(n*2)],extras={'interior':True,'flame':n})

 # Exterior star lantern: folded amber glass and brass seams on a wall bracket.
 group='Entrance star lantern';batches.clear();x,y,z=1.08,2.04,2.99
 rod('dark',(x,2.34,2.72),(x,2.44,z),.022);rod('brass',(x,2.44,z),(x,y+.19,z),.012)
 front=(x,y,z+.085);back=(x,y,z-.085);points=[]
 for j in range(10):
  a=math.pi/2+j*math.pi/5;r=.185 if j%2==0 else .087;points.append((x+r*math.cos(a),y+r*math.sin(a),z))
 for j,p in enumerate(points):
  q=points[(j+1)%10];poly('lamp',[p,q,front]);poly('lamp',[q,p,back]);rod('brass',p,q,.009);rod('brass',p,front,.006)
 # Wrought scroll and suspension chain are separate from the folded glass star.
 for j in range(1,19):
  def scroll(t):return (1.08,2.32+.072*math.sin(t),2.84+.115*math.cos(t))
  rod('dark',scroll((j-1)*.24),scroll(j*.24),.011)
 group='Snowy climbing ivy';
 for arm in range(8):
  x0=-1.30+arm*.064;h=rng.uniform(.55,1.75);last=None
  for j in range(17):
   t=j/16;X=x0+.075*math.sin(t*8+arm);Y=.025+h*t;Z=2.81+.03*math.cos(arm+t*6)
   if last:rod('pine',last,(X,Y,Z),.009*(1-.6*t))
   last=(X,Y,Z)
   for sign in [-1,1]:
    w=rng.uniform(.034,.068);u=X+sign*w;v=Y+w*.40;P=(X,Y,Z);A=(u,v+w*.32,Z+.035);B=(u+sign*w*.8,v+w*.19,Z+.025);C=(u+sign*w*.59,v-w*.53,Z+.025);D=(u+sign*w*.23,v-w*.38,Z+.05);E=(u,v-w*.82,Z+.037)
    poly(rng.choice(['pine','olive']),[P,A,B,C,D,E]);
    if rng.random()<.35:poly('snow',[A,(u+sign*w*.44,v+w*.25,Z+.036),(u,v,Z+.044)])
 group='Potted winter spruce';x,z=1.20,2.93
 lathe('walnut',x,0,z,[(0,.125),(.22,.175),(.245,.182),(.27,.171)]);lathe('oak',x,.245,z,[(0,.039),(.96,.020)],8)
 for layer in range(7):
  y=.28+layer*.128;r=.296*(1-layer/8)
  for j in range(11):
   a=j*math.tau/11+layer*.32;tip=(x+r*math.cos(a),y-.043,z+r*math.sin(a));fan=[(x+r*.76*math.cos(a+d),y+.005,z+r*.76*math.sin(a+d)) for d in [-.35,.35]];hub=(x,y+.195,z)
   poly('pine',[hub,fan[0],tip,fan[1]]);poly('olive',[hub,fan[1],(x+.5*r*math.cos(a+.32),y+.04,z+.5*r*math.sin(a+.32))]);
   if j%4==0:poly('snow',[tip,fan[1],(tip[0]*.87+x*.13,y+.033,tip[2]*.87+z*.13)])
   if j%3==layer%3:lathe('lamp',tip[0],tip[1],tip[2],[(0,.009),(.012,.018),(.028,.009)],7)
 for (label,material),faces in batches.items():mesh(label+' | '+material,palette[material],faces)
