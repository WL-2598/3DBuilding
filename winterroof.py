"""Layered E01 roof. Lengths are in metres, Y up; all layers share a flue cut."""
import math,random
from collections import defaultdict
from architecture import CX,CZ,HALF_X,HALF_Z,divide

def roof(mesh,mats,walnut,rows):
 rng=random.Random(332);batch=defaultdict(list)
 def material(name,c,rough=.85,alpha=1,em=None):
  m=dict(name=name,doubleSided=True,pbrMetallicRoughness=dict(baseColorFactor=c+[alpha],roughnessFactor=rough,metallicFactor=0));mats.append(m)
  if alpha<1:m['alphaMode']='BLEND'
  if em:m['emissiveFactor']=em
  return len(mats)-1
 snow=material('Wind-packed snow',[.76,.84,.94]);slates=[material('Blue slate '+str(i),[.060+.009*i,.079+.010*i,.103+.012*i]) for i in range(4)];ice=material('Glacial ice',[.69,.86,.95],.12,.55);gold=material('Eave fairy lights',[1,.68,.27],.34,em=[1,.54,.15])
 def mix(a,b,t):return tuple(x+(y-x)*t for x,y in zip(a,b))
 def lift(p,dy):return (p[0],p[1]+dy,p[2])
 def face(label,mat,points,clip=False):
  f=[(*p, (p[0]+p[2]) * 1050, p[1]*650) for p in points]
  if mat==walnut:
   a,b,c,d=f;L=math.dist(a[:3],b[:3]);W=math.dist(a[:3],d[:3]);f=[(*p[:3],u,v) for p,(u,v) in zip(f,[(0,0),(0,L*768),(W*1376,L*768),(W*1376,0)])]
  if clip and min(p[0] for p in f)<CX+HALF_X and max(p[0] for p in f)>CX-HALF_X and min(p[2] for p in f)<CZ+HALF_Z and max(p[2] for p in f)>CZ-HALF_Z:
   for k,h,above in [(0,CX-HALF_X,True),(0,CX+HALF_X,False),(2,CZ-HALF_Z,True),(2,CZ+HALF_Z,False)]:
    outside=divide(f,k,h,not above);f=divide(f,k,h,above)
    if len(outside)>2:batch[label,mat].append(outside)
    if not f:break
  else:batch[label,mat].append(f)
 # The perimeter is offset by .52 m; r still describes the wall, not the fascia.
 g=[[p[:3] for p in row] for row in rows];N=len(g[0]);R=len(g)
 for j,row in enumerate(g):
  for i,(x,y,z) in enumerate(row):
   dx=-.52 if i==0 else .52 if i==N-1 else 0
   if j==0:
    a,b=rows[0][max(0,i-1)],rows[0][min(N-1,i+1)];s=(b[2]-a[2])/(b[0]-a[0]);z+=.52*math.sqrt(1+s*s)+dx*s
   if j==R-1:z-=.52;y-=.18
   row[i]=(x+dx,y,z)
 # Conforming tessellation: equal knot counts on BOTH sides of every seam,
 # including the snow overhang at each valley and the transverse ridge.
 cols=[max(4,math.ceil(max(math.dist(row[i],row[i+1]) for row in g)/.088)) for i in range(N-1)]
 ranks=[max(4,math.ceil(max(math.dist(g[j][i],g[j+1][i]) for i in range(N))/.088)) for j in range(R-1)]
 courses=[max(2,math.ceil(max(math.dist(g[j][i],g[j+1][i]) for i in range(N))/.205)) for j in range(R-1)]
 def depth(x,z):
  # Elliptic wind-scours reveal the slate bed, with rounded snow shoulders.
  e=min(((x-a)/w)**2+((z-b)/d)**2 for a,b,w,d in [(-3.70,-.27,.36,.70),(-2.68,.39,.47,.81),(-.64,1.68,.36,.72),(.56,1.62,.38,.71),(2.29,.15,.68,.87),(-.72,-2.42,.77,.49)])
  return e-1+.13*math.sin(8*x+2*z)*math.cos(7*z)
 def snowpt(p):
  x,y,z=p;t=max(0,min(1,depth(x,z)*1.8));h=(.194+.025*math.sin(3.4*x+z)+.02*math.cos(x-3*z))*math.sqrt(t);drift=.042*math.exp(-((x+1.84)/.52)**2)*(.5+.5*math.cos(z*3.2))
  return lift(p,.043+h+drift*t)
 for j in range(R-1):
  for i in range(N-1):
   a,b,c,d=g[j][i],g[j][i+1],g[j+1][i+1],g[j+1][i]
   def pos(u,v):return mix(mix(a,b,u),mix(d,c,u),v)
   # A jointed timber lining also closes the underside inside the reading room.
   # Terminate at the wall; the projecting ring is already planked by eave().
   A,B,C,D=rows[j][i][:3],rows[j][i+1][:3],rows[j+1][i+1][:3],rows[j+1][i][:3]
   nboard=max(2,math.ceil(math.dist(A,B)/.155))
   for k in range(nboard):
    lo,hi=(k+.006)/nboard,(k+.994)/nboard;f=[mix(A,B,lo),mix(D,C,lo),mix(D,C,hi),mix(A,B,hi)]
    face('Rear pitch interior soffit' if j==R-2 else 'Lapped roof lining',walnut,[lift(p,-.145) for p in f],True)
   # Continuous underlayment: the staggered slate joints are not holes.
   # Staggered courses, individual stones with raised lower lips.
   M=max(2,math.ceil(math.dist(a,b)/.25));K=courses[j]
   for k in range(K):
    edges=[0]+[(q+(.5 if k%2 else 0))/M for q in range(M) if 0<(q+(.5 if k%2 else 0))/M<1]+[1]
    for l,h in zip(edges,edges[1:]):
     # Keep the bed under each tile, including the joints. Tessellating in
     # both directions is important on a twisted cross-gable face.
     v,V=k/K,(k+1)/K
     full=[pos(u,t) for u,t in [(l,v),(h,v),(h,V),(l,V)]]
     face('Continuous slate bed',slates[0],[lift(p,-.012) for p in full],True)
     gap=min(.0035/math.dist(a,b),(h-l)*.12);l+=gap;h-=gap
     f=[lift(pos(u,t),y) for u,t,y in [(l,v,.038),(h,v,.038),(h,V,.014),(l,V,.014)]]
     m=rng.choice(slates);face('Split slate',m,f,True)
     for q in (0,1,3):
      Q=(q+1)%4;face('Slate lips',m,[f[Q],f[q],lift(f[q],-.025),lift(f[Q],-.025)],True)
   # Subdivided snow surface clipped to the contour of each thawed patch.
   M=cols[i];K=ranks[j]
   for k in range(K):
    for q in range(M):
     s=[pos(u/M,v/K) for u,v in [(q,k),(q+1,k),(q+1,k+1),(q,k+1)]];cut=divide([(*p,depth(p[0],p[2])) for p in s],3,0,True)
     if len(cut)>2:face('Drifted snow',snow,[snowpt(p[:3]) for p in cut],True)
 def ornament(label,mat,p,profile):
  x,y,z=p;rings=[[(x+r*math.cos(k*math.tau/7),y+Y,z+r*math.sin(k*math.tau/7)) for k in range(7)] for Y,r in profile];
  for a,b in zip(rings,rings[1:]):
   for k in range(7):n=(k+1)%7;face(label,mat,[a[k],a[n],b[n],b[k]])
 def eave(a,b,wallA,wallB,n,mA,mB):
  # Inner soffit line reaches the actual wall all along the perimeter.
  L=math.hypot(b[0]-a[0],b[2]-a[2]);nx,nz=-(b[2]-a[2])/L,(b[0]-a[0])/L
  for k in range(n):
   t,T=k/n,(k+1)/n;p,q=mix(a,b,t),mix(a,b,T);P,Q=mix(wallA,wallB,t),mix(wallA,wallB,T)
   face('Carved fascia',walnut,[lift(p,.015),lift(q,.015),lift(q,-.15),lift(p,-.15)])
   face('Underside planking',walnut,[lift(p,-.145),lift(P,-.145),lift(Q,-.145),lift(q,-.145)])
   def rim(v,u):
    x,y,z=v;h=snowpt(v)[1]-y;mx,mz=mix(mA,mB,u);return [(x+mx*w,y+H,z+mz*w) for w,H in [(0,h),(.055,h-.022),(.080,h-.072),(.078,.068),(.047,.011),(0,-.009)]]
   A,B=rim(p,t),rim(q,T)
   for i in range(len(A)-1):face('Rolled snow cornice',snow,[A[i],B[i],B[i+1],A[i+1]])
   if k%4==1:
    outer=mix(p,q,.5);inner=mix(P,Q,.5);X=(q[0]-p[0])/math.dist(p,q)*.055;Z=(q[2]-p[2])/math.dist(p,q)*.055
    f=[(v[0]+s*X,v[1]-.145,v[2]+s*Z) for v,s in [(outer,-1),(inner,-1),(inner,1),(outer,1)]];bot=[lift(v,-.105) for v in f];face('Rafter tails',walnut,bot)
    for u in range(4):v=(u+1)%4;face('Rafter tails',walnut,[f[u],f[v],bot[v],bot[u]])
   if k%2==0:ornament('Sheltered gold lamps',gold,lift(mix(mix(p,q,.5),mix(P,Q,.5),.31),-.15),[(0,.019),(-.021,.033),(-.047,.016),(-.053,.002)])
   if rng.random()<.34:
    v=mix(p,q,rng.random());r=rng.uniform(.018,.045);H=rng.uniform(.12,.48);ornament('Tapered icicles',ice,(v[0]+nx*.062,v[1]+.036,v[2]+nz*.062),[(0,r*.75),(-.043,r),(-H*.56,r*.52),(-H,.0015)])
 edges=[(0,i,0,i+1) for i in range(N-1)]+[(j,N-1,j+1,N-1) for j in range(R-1)]+[(R-1,i,R-1,i-1) for i in range(N-1,0,-1)]+[(j,0,j-1,0) for j in range(R-1,0,-1)]
 outward=[]
 for j,i,J,I in edges:
  a,b=g[j][i],g[J][I];L=math.hypot(b[0]-a[0],b[2]-a[2]);outward.append((-(b[2]-a[2])/L,(b[0]-a[0])/L))
 def mitre(k):
  a,b=outward[(k-1)%len(edges)],outward[k%len(edges)];s=1+a[0]*b[0]+a[1]*b[1];return ((a[0]+b[0])/s,(a[1]+b[1])/s)
 for k,(j,i,J,I) in enumerate(edges):
  eave(g[j][i],g[J][I],rows[j][i][:3],rows[J][I][:3],cols[min(i,I)] if j==J else ranks[min(j,J)],mitre(k),mitre(k+1))
 for (label,mat),fs in batch.items():mesh(label,mat,fs)
