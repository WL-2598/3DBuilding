"""Continuous architectural materials, stonework, and an open, lined flue."""
import math,random
from collections import defaultdict

CX,CZ=2.61,-3.56
TOP=7.04
# Same setback is used to trim the roof and to seat the chimney masonry.
HALF_X,HALF_Z=.50,.39

def finishes(mats):
 def add(name,c):
  mats.append(dict(name=name,doubleSided=True,pbrMetallicRoughness=dict(baseColorFactor=c+[1],roughnessFactor=.9,metallicFactor=0)));return len(mats)-1
 return (add('Warm lime plaster',[.43,.33,.25]), add('Smoked oak frame',[.103,.055,.031]),add('Lime mortar',[.173,.157,.14]),add('Soot-dark firebrick',[.052,.034,.025]))

def divide(poly,k,level,above):
 out=[]
 for a,b in zip(poly[-1:]+poly[:-1],poly):
  A=(a[k]-level)*(1 if above else -1)>=0;B=(b[k]-level)*(1 if above else -1)>=0
  if A!=B:
   t=(level-a[k])/(b[k]-a[k]);out.append(tuple(u+(v-u)*t for u,v in zip(a,b)))
  if B:out.append(b)
 return out

def wall(name,photo,faces,mesh,plaster):
 for high,mat in [(False,photo),(True,plaster)]:
  polys=[divide(f,1,2.59,high) for f in faces];polys=[p for p in polys if len(p)>=3]
  if high:polys=[[(*v[:3],(v[0]+.72*v[2])*930,v[1]*540) for v in p] for p in polys]
  if polys:mesh(name+(' lime infill' if high else ' lower'),mat,polys)

def beam(mesh,wood,name,a,b,thickness):
 x,y,z=a;dx,dy,dz=[v-u for u,v in zip(a,b)];L=math.hypot(dx,dy,dz);dx,dy,dz=dx/L,dy/L,dz/L
 r=math.hypot(dx,dz);u=(dz/r,0,-dx/r) if r>.00001 else (1,0,0);v=(dy*u[2]-dz*u[1],dz*u[0]-dx*u[2],dx*u[1]-dy*u[0]);w=thickness/2
 rings=[[(*(p[k]+w*(i*u[k]+j*v[k]) for k in range(3)),0,0) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]] for p in (a,b)]
 lo,hi=rings;faces=[lo,hi[::-1]]
 for i in range(4):
  k=(i+1)%4;faces.append([(*p[:3],u*1376,v*768) for p,u,v in [(lo[i],0,0),(hi[i],0,L),(hi[k],thickness,L),(lo[k],thickness,0)]])
 mesh(name,wood,faces)

def masonry(mesh,mortar,liner):
 rng=random.Random(257);stones=[]
 def stone(f):
  # Sample just masonry, not windows, chimney silhouette, or other facade features.
  u=rng.choice([425,441,621,656]);v=rng.randint(511,591);U=u+min(62,math.dist(f[0],f[1])*95);V=v+min(23,math.dist(f[1],f[2])*100)
  border=[(u,V),(U,V),(U,v),(u,v)]
  stones.append([(*p,*uv) for p,uv in zip(f,border)])
 def plain(f):return [(*p,0,0) for p in f]
 # Continuous rear wall, with gently proud individual blocks and refilled joints.
 mesh('Unpierced rear wall',mortar,[plain([(-4.21,0,-4.1),(3.92,0,-4.1),(3.92,4.12,-4.1),(-4.21,4.12,-4.1)])]);
 for j in range(19):
  y=j*4.12/19;x=-4.21
  while x<3.919:
   end=min(3.92,x+rng.uniform(.34,.59));X=end-.009;a=x+.009;z=-4.1-rng.uniform(.013,.044);Y=y+4.12/19-.012
   if X>a:
    front=[(a,y+.008,z),(X,y+.008,z),(X,Y,z),(a,Y,z)];stone(front)
    for k in range(4):
     p,q=front[k],front[(k+1)%4];stone([p,q,(q[0],q[1],-4.1),(p[0],p[1],-4.1)])
   x=end
 mesh('Hand laid rear stone courses',3,stones);stones.clear()
 # Rings with annular faces only; the center is never capped. Front of firebox
 # below lintel height remains open towards the reading room.
 def ring(y,w,d):return [(CX+i*w,y,CZ+j*d) for i,j in [(-1,1),(1,1),(1,-1),(-1,-1)]]
 inner=[]
 levels=[(.33,.65,.41,.49,.29),(1.30,.65,.41,.49,.29),(1.78,HALF_X,HALF_Z,.31,.245),(TOP-.19,HALF_X,HALF_Z,.31,.245),(TOP-.18,.56,.44,.31,.245),(TOP,.56,.44,.31,.245)]
 for a,b in zip(levels,levels[1:]):
  count=max(1,round((b[0]-a[0])/.18));
  for j in range(count):
   A=[v+(w-v)*j/count for v,w in zip(a,b)];B=[v+(w-v)*(j+1)/count for v,w in zip(a,b)];o,O=ring(*A[:3]),ring(*B[:3]);i,I=ring(A[0],*A[3:]),ring(B[0],*B[3:]);
   for k in range(4):
    n=(k+1)%4
    if k==0 and b[0]<=1.30:
     # Return the jambs into the lining around the firebox opening.
     for j0 in (k,n):stone([o[j0],i[j0],I[j0],O[j0]])
     if B[0]>=1.30:stone([O[k],O[n],I[n],I[k]])
     continue
    for t,T in [(0,.44),(.44,1)] if j%2 else [(0,.32),(.32,.72),(.72,1)]:
     interp=lambda p,q,u:tuple(v+(w-v)*u for v,w in zip(p,q));stone([interp(o[k],o[n],t),interp(o[k],o[n],T),interp(O[k],O[n],T),interp(O[k],O[n],t)])
    inner.append(plain([i[n],i[k],I[k],I[n]]))
 o=ring(TOP,.56,.44);i=ring(TOP,.31,.245)
 for k in range(4):n=(k+1)%4;stone([o[k],o[n],i[n],i[k]])
 mesh('Stone hood stack and open rim',3,stones);mesh('Continuous soot liner',liner,inner)

def lime_tile():
 """Periodic multiscale lime grain, independent of elevation or illumination."""
 import struct,zlib
 rng=random.Random(319);N=192
 grids=[(k,[rng.uniform(-1,1) for _ in range(k*k)],w) for k,w in [(3,6),(8,5),(24,4),(48,3)]]
 raw=bytearray()
 for y in range(N):
  raw.append(0)
  for x in range(N):
   v=rng.uniform(-4,4)
   for k,g,w in grids:
    X=x*k/N;Y=y*k/N;i,j=int(X),int(Y);a,b=X-i,Y-j;a=a*a*(3-2*a);b=b*b*(3-2*b)
    at=lambda I,J:g[(J%k)*k+I%k];v+=w*((1-b)*((1-a)*at(i,j)+a*at(i+1,j))+b*((1-a)*at(i,j+1)+a*at(i+1,j+1)))
   raw.extend(round(base+v) for base in (186,175,162))
 def chunk(name,data):return struct.pack('>I',len(data))+name+data+struct.pack('>I',zlib.crc32(name+data))
 return b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',N,N,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(raw))+chunk(b'IEND',b'')
