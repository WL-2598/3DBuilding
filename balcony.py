"""Level, wall-backed balcony. Guard the three exposed edges, never the wall edge."""
import math

def build_balcony(name,anchors,mesh,wood,trim):
 (ax,az),(bx,bz)=anchors;dx,dz=bx-ax,bz-az;length=math.hypot(dx,dz);dx/=length;dz/=length
 # Anchors run counterclockwise as seen from above: outward is left in XZ.
 nx,nz=-dz,dx;floor=3.04;depth=.70;boards=[];joinery=[]
 def pt(x,y,z):return (ax+dx*x+nx*z,floor+y,az+dz*x+nz*z,0,0)
 def cuboid(out,x,X,y,Y,z,Z):
  a=[pt(x,y,Z),pt(X,y,Z),pt(X,y,z),pt(x,y,z)];b=[pt(x,Y,Z),pt(X,Y,Z),pt(X,Y,z),pt(x,Y,z)]
  out.extend([a[::-1],b]+[[a[i],a[(i+1)%4],b[(i+1)%4],b[i]] for i in range(4)])
 cuboid(boards,-.08,length+.08,-.16,-.04,-.03,depth+.09)
 for j in range(5):cuboid(joinery,-.08,length+.08,-.04,0,-.03+j*.164,-.03+(j+1)*.164-.004)
 def spindle(x,z,corner):
  profile=([(0,.061),(.08,.061),(.12,.046),(.59,.046),(.64,.065),(.75,.065),(.79,.052)] if corner else [(0,.028),(.07,.035),(.13,.023),(.30,.036),(.48,.018),(.58,.030),(.67,.030)])
  rings=[[pt(x+r*math.cos(j*math.pi/4),h,z+r*math.sin(j*math.pi/4)) for j in range(8)] for h,r in profile];joinery.extend([rings[0],rings[-1][::-1]])
  for a,b in zip(rings,rings[1:]):joinery.extend([[a[i],b[i],b[(i+1)%8],a[(i+1)%8]] for i in range(8)])
 # Single corner post shared between the outer run and each return.
 path=[(0,0),(0,depth),(length,depth),(length,0)]
 for x,z in path:spindle(x,z,True)
 for (x,z),(X,Z) in zip(path,path[1:]):
  L=math.hypot(X-x,Z-z);n=math.ceil(L/.145)
  for i in range(1,n):spindle(x+(X-x)*i/n,z+(Z-z)*i/n,False)
  for y,Y,w in [(.045,.085,.032),(.65,.72,.048)]:cuboid(boards,min(x,X)-w,max(x,X)+w,y,Y,min(z,Z)-w,max(z,Z)+w)
 # Brackets are closed, curved timber webs: both feet bear on the wall,
 # and the broad end catches the underside of the outer rim.
 supports=[];bolts=[]
 # Parallel four-sided sections give two solid swept knees, with square seats
 # at both ends (no concave fan or folded side cheek).
 for x in [length*.19,length*.81]:
  rings=[]
  for j in range(17):
   t=j/16;z=-.025+.685*t;y=-.466+.249*(1-(1-t)**2);s=.057
   rings.append([pt(x+i*s,y+k*s,z) for i,k in [(-1,-1),(1,-1),(1,1),(-1,1)]])
  supports.extend([rings[0][::-1],rings[-1]])
  for a,b in zip(rings,rings[1:]):
   for k in range(4):n=(k+1)%4;supports.append([a[k],a[n],b[n],b[k]])
  cuboid(supports,x-.089,x+.089,-.505,-.278,-.021,.142)
  for Y in [-.46,-.32]:
   cap=[pt(x+.028*math.cos(k*math.tau/6),Y+.028*math.sin(k*math.tau/6),.146) for k in range(6)];bolts.append(cap)
 mesh(name+' paired bolted knees',wood,supports);mesh(name+' bolt heads',trim,bolts)
 mesh(name+' structure',wood,boards);mesh(name+' deck and turned posts',trim,joinery)
