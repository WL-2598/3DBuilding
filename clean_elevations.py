"""Remove photographed balconies from the wall texture (ImageMagick, offline only).
Rebuild the occluded plaster and timber; preserve the rest of each elevation.
"""
from pathlib import Path
import subprocess

def rgb(n):return subprocess.check_output(['convert','textures/'+n+'.jpg','-depth','8','rgb:-'])
def mirror(n,size):return abs((n%(size*2-2))-(size-1))
def interp(x,points):
 for (a,y),(b,Y) in zip(points,points[1:]):
  if x<=b:return y+(Y-y)*(x-a)/(b-a)
 return points[-1][1]
ref=rgb('FRONT');back=rgb('BACK')
# Piecewise outlines include the old newels, snow caps, decks and corbels.
regions={'FRONT':[
 (287,536,[(287,282),(316,277),(465,243),(536,265)],[(287,401),(466,369),(536,375)],[306,469,523]),
 (866,1098,[(866,262),(939,242),(1098,278)],[(866,376),(939,370),(1098,402)],[874,940,1082])],
 'LEFT':[(559,890,[(559,300),(890,300)],[(559,442),(890,442)],[569,692,867])],
 'RIGHT':[(606,875,[(606,300),(875,300)],[(606,421),(875,421)],[615,741,861])]}
for name,areas in regions.items():
 data=bytearray(rgb(name));original=bytes(data)
 for l,r,top,bottom,posts in areas:
  for x in range(l,r+1):
   t=int(interp(x,top));b=int(interp(x,bottom));sill=b-13
   for y in range(t,b+1):
    # Borrow a rail-free plaster patch and structural timbers, never rail pixels.
    post=next((c for c in posts if abs(x-c)<=5),None)
    if y>=sill:sx,sy=670+mirror(x,50),422+mirror(y,7);src=ref
    elif post is not None:sx,sy=515+(x-post+5),290+mirror(y,105);src=back
    else:sx,sy=718+mirror(x,43),276+mirror(y,46);src=ref
    a=3*(1376*sy+sx);i=3*(1376*y+x);blend=min(1,(x-l+1)/3,(r-x+1)/3,(y-t+1)/3,(b-y+1)/3);light=1.26 if name!='FRONT' else 1
    for k in range(3):data[i+k]=round(original[i+k]*(1-blend)+min(255,src[a+k]*light)*blend)
 subprocess.run(['convert','-size','1376x768','-depth','8','rgb:-','-quality','94','textures/'+name+'_WALL.jpg'],input=data,check=True)
