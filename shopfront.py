"""Solid mitred shop bays, dressed wall returns and entrance landing (metres)."""
import math,random
from collections import defaultdict
from architecture import divide
from windows import Casement

LOW,HIGH=.61,2.17

def bay_from_anchors(name,a,b):
 dx,dz=b[0]-a[0],b[1]-a[1];w=math.hypot(dx,dz)
 return Casement(name,(a[0]+b[0])/2,(a[1]+b[1])/2,dx/w,dz/w,w,HIGH-LOW,LOW)

def bay(unit,mesh,leaf,wood,season,unwrap):
 w=unit.width;st=[(-w/2,0),(-w/2+.24,.38),(w/2-.24,.38),(w/2,0)]
 def pt(u,y,d):return (unit.x+unit.tx*u-unit.tz*d,y,unit.z+unit.tz*u+unit.tx*d,0,0)
 def member(label,b,t,outer,back=-.067):
  # All three fanned segments share their mitres. Rear cap ends inside the wall.
  rings=[[pt(u,b,back),pt(u,b,d+outer),pt(u,t,d+outer),pt(u,t,back)] for u,d in st];faces=[rings[0][::-1],rings[-1]]
  for A,B in zip(rings,rings[1:]):
   for j in range(4):k=(j+1)%4;faces.append([A[j],B[j],B[k],A[k]])
  mesh(unit.name+' '+label,wood,unwrap(faces))
 member('sill apron',LOW-.126,LOW-.055,.035);member('bullnose sill',LOW-.055,LOW,.09)
 member('fascia',HIGH,HIGH+.199,.045);member('crown cap',HIGH+.199,HIGH+.247,.087)
 for j,((u,D),(v,E)) in enumerate(zip(st,st[1:])):
  a,b=pt(u,LOW,D),pt(v,LOW,E);length=math.dist(a[:3],b[:3]);tx=(b[0]-a[0])/length;tz=(b[2]-a[2])/length
  def local(x,y,d):return (a[0]+tx*.01*x-tz*d,HIGH-y*.01,a[2]+tz*.01*x+tx*d,x,y)
  cuts=[0,length*50,length*100] if j==1 else [0,length*100]
  for k,(l,h) in enumerate(zip(cuts,cuts[1:])):
   left=(j==0 or (j==1 and k==0));leaf(unit.name+' light '+str(j)+'-'+str(k),local,l+.28,h-.28,.27,(HIGH-LOW)*100-.27,.015,left,-38 if left else 38,mat=wood)
  # Pine swags sit on the OUTSIDE of the fascia, entirely above the glass.
  fs=defaultdict(list);rng=random.Random(j+197);n=max(10,int(length*32));
  # A continuous fir core behind the branch tips, conforming to each mitre.
  rings=[]
  for k in range(n+1):
   t=k/n;U=st[j][0]*(1-t)+st[j+1][0]*t;d=D*(1-t)+E*t+.108;Y=HIGH+.145-.076*math.sin(t*math.pi*(2 if j==1 else 1))**2
   rings.append([pt(U,Y+.047*math.cos(q*math.tau/8),d+.038*math.sin(q*math.tau/8)) for q in range(8)])
  for A,B in zip(rings,rings[1:]):
   for q in range(8):Q=(q+1)%8;fs[season[0]].append([A[q],B[q],B[Q],A[Q]])
  for i in range(n):
   t=(i+.5)/n;u=i*length/n;Y=HIGH+.14-.067*math.sin(t*math.pi*(2 if j==1 else 1))**2
   # Use the same canopy depth offset as the joinery (not a shifted photo).
   P=pt(st[j][0]*(1-t)+st[j+1][0]*t,Y,D*(1-t)+E*t+.145)
   for q in range(6):
    angle=q*math.tau/6+rng.uniform(-.3,.3);du=.064*math.cos(angle);dy=.063*math.sin(angle);x,y,z=P[:3];A=(x,y,z,0,0);B=(x+tx*du,y+dy,z+tz*du,0,0);fs[season[q%2]].append([A,(B[0]+.012*tx,B[1]-.012,B[2]+.012*tz,0,0),(B[0]-.018*tz,B[1]+.013,B[2]+.018*tx,0,0)])
   if i%5==2:
    x,y,z=P[:3];r=.039;ring=[(x+r*math.cos(t*math.tau/8),y,z+r*math.sin(t*math.tau/8),0,0) for t in range(8)]
    for a,b in zip(ring,ring[1:]+ring[:1]):fs[season[2+(i%2)]].extend([[a,b,(x,y+r,z,0,0)],[b,a,(x,y-r,z,0,0)]])
  for mat,faces in fs.items():mesh(unit.name+' evergreen swag',mat,faces)

def ashlar(mesh,path,openings,stone):
 """Continuously coursed around the corners, not two intersecting pier skins."""
 stations=[0];normals=[]
 for (x,z),(X,Z) in zip(path,path[1:]):
  L=math.hypot(X-x,Z-z);stations.append(stations[-1]+L);normals.append((-(Z-z)/L,(X-x)/L))
 mitres=[]
 for i in range(len(path)):
  a=normals[max(0,i-1)];b=normals[min(i,len(normals)-1)];f=1+a[0]*b[0]+a[1]*b[1];mitres.append(((a[0]+b[0])/f,(a[1]+b[1])/f))
 def distance(p):
  best=(1e9,0)
  for i,(a,b) in enumerate(zip(path,path[1:])):
   L=stations[i+1]-stations[i];d=[(b[k]-a[k])/L for k in (0,1)];u=max(0,min(L,sum((p[k]-a[k])*d[k] for k in (0,1))));err=math.hypot(a[0]+u*d[0]-p[0],a[1]+u*d[1]-p[1]);best=min(best,(err,stations[i]+u))
  return best[1]
 holes=[]
 for unit in openings:
  c=distance((unit.x,unit.z));holes.append((c-unit.width/2-.012,c+unit.width/2+.012,unit.sill-.008,unit.sill+unit.height+.008))
 def world(i,s,y,depth):
  # Break the straight mortar beds slightly, but never displace a sill,
  # threshold or the seat of the timber belt.
  clear=min(abs(y-h) for h in (0,.20,.22,LOW,HIGH,2.59));y+=min(1,clear/.06)*(.012*math.sin(10.2*s+5*y)+.009*math.cos(s*4.67-9*y))
  t=(s-stations[i])/(stations[i+1]-stations[i]);a,b=path[i:i+2];A,B=mitres[i:i+2];return (a[0]*(1-t)+b[0]*t+depth*(A[0]*(1-t)+B[0]*t),y,a[1]*(1-t)+b[1]*t+depth*(A[1]*(1-t)+B[1]*t))
 rng=random.Random(180);faces=[]
 for j in range(12):
  y=j*2.59/12+.005;Y=(j+1)*2.59/12-.005;s=0
  while s<stations[-1]-.0001:
   end=min(stations[-1],s+rng.uniform(.31,.56));rects=[(s+.005,end-.005,y,Y)]
   for l,r,t,b in holes:
    out=[]
    for A,B,C,D in rects:
     if r<=A or l>=B or b<=C or t>=D:out.append((A,B,C,D));continue
     out.extend([(A,min(B,l),C,D),(max(A,r),B,C,D),(max(A,l),min(B,r),C,min(D,t)),(max(A,l),min(B,r),max(C,b),D)])
    rects=[v for v in out if v[1]-v[0]>.012 and v[3]-v[2]>.012]
   depth=rng.uniform(.030,.063);u=rng.choice([428,445,625,651]);v=rng.randint(0,768);tint=rng.uniform(.70,1.0);tone=(tint,tint*rng.uniform(.94,1.0),tint*rng.uniform(.90,.97))
   for A,B,C,D in rects:
    for i in range(len(normals)):
     a,b=max(A,stations[i]),min(B,stations[i+1]);
     if b-a<.001 or D-C<.001:continue
     left=.011 if a==A else 0;right=.011 if b==B else 0;bevel=min(.012,(D-C)/4,(b-a)/4)
     def ring(l,r,T,H,d):return [(*world(i,S,h,d),u+(S-s)*1960,v+(Y-h)*1100,*tone) for S,h in [(l,T),(r,T),(r,H),(l,H)]]
     outer=ring(a,b,C,D,depth-.015);inner=ring(a+min(left,bevel),b-min(right,bevel),C+bevel,D-bevel,depth);rear=ring(a,b,C,D,-.003);faces.append(inner)
     for k in range(4):
      if (k==1 and not right) or (k==3 and not left):continue
      K=(k+1)%4;faces.extend([[rear[k],rear[K],outer[K],outer[k]],[outer[k],outer[K],inner[K],inner[k]]])
   s=end
 mesh('Continuous bonded corner ashlar',stone,faces)

def entry_steps(mesh,stone):
 for i,(w,front,y,h) in enumerate([(1.12,3.73,0,.067),(1.045,3.46,.067,.134),(.97,3.19,.134,.20)]):
  def ring(Y):return [(x,Y,z,(x+w)*1480,(z-2.54)*910) for x,z in [(-w,2.54),(-w,front-.06),(-w+.06,front),(w-.06,front),(w,front-.06),(w,2.54)]]
  a,b=ring(y),ring(h);fs=[b,a[::-1]]
  for j in range(6):k=(j+1)%6;fs.append([a[j],a[k],(*b[k][:3],b[k][3],b[k][4]-(h-y)*900),(*b[j][:3],b[j][3],b[j][4]-(h-y)*900)])
  mesh('Dressed stone tread '+str(i+1),stone,fs)
