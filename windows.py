"""Upper-floor joinery is dimensioned in a wall-local, orthonormal frame.
Texture pixels locate neither the corners nor the slope of a window head.
"""
from dataclasses import dataclass
from architecture import divide

@dataclass(frozen=True)
class Casement:
 name:str
 x:float
 z:float
 tx:float
 tz:float
 width:float=.56
 height:float=.88
 sill:float=3.80
 paired:bool=False
 french:bool=False

 def point(self,u,v,depth):
  # Joinery helpers use centimetres in-plane; depth is in model metres.
  return (self.x+self.tx*u*.01-self.tz*depth,self.sill+self.height-v*.01,
          self.z+self.tz*u*.01+self.tx*depth,u,v)

 def pierce(self,faces):
  # Preserve the elevation UVs when clipping the wall, including gable breaks.
  result=[]
  for f in faces:
   f=[(*p,(p[0]-self.x)*self.tx+(p[2]-self.z)*self.tz) for p in f]
   for k,b,above in [(5,-self.width/2,True),(5,self.width/2,False),(1,self.sill,True),(1,self.sill+self.height,False)]:
    off=divide(f,k,b,not above);f=divide(f,k,b,above)
    if len(off)>=3:result.append([p[:5] for p in off])
    if not f:break
  return result

 def install(self,relief,leaf,wood):
  p=self.point;L=-50*self.width;R=-L;H=self.height*100
  def member(label,l,r,t,b,front,back):
   relief(self.name+' '+label,wood,p,[l,r],lambda _:t,lambda _:b,[front,front],back)
  # Deep solid jambs line the masonry opening, with mitred-outline face trim.
  member('left jamb',L-4.8,L+.3,-4.8,H,.051,-.115)
  member('right jamb',R-.3,R+4.8,-4.8,H,.051,-.115)
  member('lintel',L,R,-4.8,.30,.051,-.115)
  if self.french:
   member('flush deck threshold',L,R,H-.10,H+2,-.002,-.205)
   leaf(self.name,p,L+.4,R-.4,.4,H-.4,.028,True,68,door=True,mat=wood,upper='french');return
  member('sill',L-6.0,R+6.,H-.30,H+4.2,.128,-.115)
  # The sill nose ends below the moving sash. All opening axes are vertical.
  if self.paired:
   for l,r,left in [(L+.4,-.13,True),(.13,R-.4,False)]:
    leaf(self.name+(' L' if left else ' R'),p,l,r,.4,H-.4,.08,left,-63 if left else 63,mat=wood,upper='paired')
  else:
   leaf(self.name,p,L+.4,R-.4,.4,H-.4,.08,True,-52,mat=wood,upper='single')
