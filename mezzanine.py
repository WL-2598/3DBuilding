"""I06: tongue-and-groove lining, framed cartographic prints, and E01 knees."""
import math

def gallery(mesh,nodes,honey,walnut,prints):
 groups={}
 def quad(label,mat,points,uv):groups.setdefault((label,mat),[]).append([(*p,u*1376,v*768) for p,(u,v) in zip(points,uv)])
 def board(label,mat,x,X,y,Y,z,Z,seed=0):
  lo=[(x,y,Z),(X,y,Z),(X,y,z),(x,y,z)];hi=[(a,Y,c) for a,b,c in lo];u=.277*seed%1;v=.443*seed%1
  for f in [hi,lo[::-1]]+[[lo[k],lo[(k+1)%4],hi[(k+1)%4],hi[k]] for k in range(4)]:
   w,h=math.dist(f[0],f[1]),math.dist(f[1],f[2]);quad(label,mat,f,[(u,v+h),(u+w,v+h),(u+w,v),(u,v)])
 # At this depth the back roof slope is 4.65m high. Stop below it.
 for k in range(49):
  x=-4.04+k*.123;board('Honey walnut matchboards',honey,x,x+.121,3.02,4.57,-3.58,-3.53+.0015*math.sin(k),k)
 for y,h in [(3.02,.11),(3.38,.045),(4.48,.09)]:board('Gallery moulding',honey,-4.04,1.985,y,y+h,-3.535,-3.49)
 for x in [-3.94,-1.98,-.24,1.80]:board('Gallery stiles',honey,x,x+.07,3.10,4.52,-3.535,-3.488)
 for x,y,w,h,style in [(-1.23,4.105,.69,.52,0),(-.60,4.01,.27,.48,1),(-1.38,3.65,.32,.235,0)]:
  l,r,b,t=x-w/2,x+w/2,y-h/2,y+h/2;z=-3.465;m=.032
  for a,A,d,D in [(l-m,l,b-m,t+m),(r,r+m,b-m,t+m),(l,r,b-m,b),(l,r,t,t+m)]:board('Mitred print frames',walnut,a,A,d,D,z-.06,z+.017)
  quad('Antique map prints',prints[style],[(l,b,z),(r,b,z),(r,t,z),(l,t,z)],[(0,1),(1,1),(1,0),(0,0)])
 for (name,mat),f in groups.items():mesh(name,mat,f);nodes[-1]['extras']={'interior':True}

def knee(mesh,mat,name,a,b,control):
 # A continuous curved timber with a rectangular section and grain along the sweep.
 rings=[];uv=0;last=None
 for j in range(13):
  t=j/12;p=tuple((1-t)**2*A+2*t*(1-t)*C+t*t*B for A,B,C in zip(a,b,control));tangent=[(1-t)*(C-A)+t*(B-C) for A,B,C in zip(a,b,control)];L=math.hypot(*tangent);tx,ty,tz=(v/L for v in tangent);rad=math.hypot(tx,tz);nx,nz=(-tz/rad,tx/rad) if rad>1e-5 else (0,1);vx,vy,vz=ty*nz,tz*nx-tx*nz,-ty*nx
  if last:uv+=math.dist(p,last)
  ring=[(p[0]+i*nx*.054+j*vx*.047,p[1]+j*vy*.047,p[2]+i*nz*.054+j*vz*.047,k*.11*1376,uv*768) for k,(i,j) in enumerate([(-1,-1),(1,-1),(1,1),(-1,1),(-1,-1)])];rings.append(ring);last=p
 mesh(name,mat,[rings[0][:4],rings[-1][:4][::-1]]+[[a[k],b[k],b[k+1],a[k+1]] for a,b in zip(rings,rings[1:]) for k in range(4)])
