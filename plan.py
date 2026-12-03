"""Shared inside line of the stone shell. Clip actual board polygons, not centers."""
from architecture import divide

def planks(xs,zs,y,thick,boxpoly,random,cutouts=(),gallery=False):
 # Separate each facade facet: every end cut is coplanar with its own wall.
 for k in range(len(xs)-1):
  l,r=xs[k:k+2];s=(zs[k+1]-zs[k])/(r-l)
  left=l+(.09 if k==0 else 0);right=r-(.09 if k==len(xs)-2 else 0)
  n=max(1,round((right-left)/.19));w=(right-left)/n
  for j in range(n):
   a=left+j*w+.001;b=left+(j+1)*w-.001
   zmax=lambda x:zs[k]+s*(x-l)-.11*(1+s*s)**.5
   rear=-4.01;end=max(zmax(a),zmax(b));z=rear
   while z<end:
    Z=min(end,z+random.uniform(.95,1.65));quad=[(a,y,z),(b,y,z),(b,y,Z),(a,y,Z)]
    f=divide([(*p,zmax(p[0])-p[2]) for p in quad],3,0,True);pieces=[[p[:3] for p in f]] if len(f)>=3 else []
    for L,R,B,F in cutouts:
     out=[]
     for f in pieces:
      for axis,value,keep in [(0,L,True),(0,R,False),(2,B,True),(2,F,False)]:
       side=divide(f,axis,value,not keep);f=divide(f,axis,value,keep)
       if len(side)>=3:out.append(side)
       if not f:break
     pieces=out
    for f in pieces:
     lo=[(x,y-thick,z) for x,y,z in f];mat=random.choice(['oak','oak','edge']);boxpoly(mat,f[::-1]);boxpoly(mat,lo)
     for i,p in enumerate(f):h=(i+1)%len(f);boxpoly(mat,[p,f[h],lo[h],lo[i]])
    z=Z+.003
