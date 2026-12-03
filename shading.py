"""glTF normal/tangent frames for PBR; welded shading for rounded snow."""
import math
from collections import defaultdict

def frames(points,uv,smooth=False):
 def cross(a,b):return (a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
 def unit(a,default):
  L=math.hypot(*a);return tuple(x/L for x in a) if L>1e-12 else default
 normals=[];tangents=[];sums=defaultdict(lambda:[0,0,0]);keys=[]
 for i in range(0,len(points),3):
  a,b,c=points[i:i+3];e=[y-x for x,y in zip(a,b)];f=[y-x for x,y in zip(a,c)];n=unit(cross(e,f),(0,1,0));normals.extend([n]*3)
  if smooth:
   for p in (a,b,c):
    key=tuple(round(x,5) for x in p);keys.append(key);v=sums[key];
    for k in range(3):v[k]+=n[k]
  else:
   A,B,C=uv[i:i+3];u,v=B[0]-A[0],B[1]-A[1];U,V=C[0]-A[0],C[1]-A[1];det=u*V-v*U
   fallback=unit(cross(n,(1,0,0) if abs(n[0])<.85 else (0,1,0)),(0,0,1));t=unit([(a*V-b*v)/det for a,b in zip(e,f)],fallback) if abs(det)>1e-12 else fallback
   tangents.extend([(*t,1 if det>=0 else -1)]*3)
 if smooth:normals=[unit(sums[k],normals[i]) for i,k in enumerate(keys)]
 return normals,tangents
