"""Lettered café and seasonal signs; actual carpentry independent of the print."""


def fixtures(mesh,nodes,wood,menu,chalk,chart,honey):
 def plank(name,mat,pts,thick,interior=False):
  f=[(*p,i*1376,j*768) for p,(i,j) in zip(pts,[(0,1),(1,1),(1,0),(0,0)])];b=[(x,y,z-thick,u,v) for x,y,z,u,v in f];mesh(name,mat,[f,b[::-1]]+[[f[i],f[(i+1)%4],b[(i+1)%4],b[i]] for i in range(4)]);nodes[-1]['extras']={'interior':interior}
 def board(name,mat,l,r,b,t,z,Z,d,inside):plank(name,mat,[(l,b,z),(r,b,z),(r,t,Z),(l,t,Z)],d,inside)
 board('Framed cafe menu',wood,1.02,2.04,1.65,2.43,-3.925,-3.925,.055,True)
 board('Hand-lettered coffee list',menu,1.05,2.01,1.68,2.40,-3.92,-3.92,.004,True)
 # Lined rear return beside the flue, directly facing the top landing.
 for j in range(6):
  x=3.18+j*.111;board('Landing walnut wainscot',honey,x,x+.109,3.02,4.40,-3.71,-3.71,.08,True)
 board('Landing cornice',wood,3.17,3.86,4.34,4.40,-3.69,-3.69,.045,True)
 l,r,b,t=3.28,3.74,3.58,4.22
 board('Landing map frame',wood,l,r,b,t,-3.684,-3.684,.043,True)
 board('Landing survey print',chart,l+.025,r-.025,b+.025,t-.025,-3.677,-3.677,.004,True)
 x,z=1.76,2.91;w=.57;h=.91
 for sign in [-1,1]:
  for dx in [-w/2,w/2]:board('Sidewalk easel legs',wood,x+dx-.029,x+dx+.029,0,h+.035,z+sign*.23,z,.049,False)
  board('Sidewalk easel frame',wood,x-w/2,x+w/2,.11,h,z+sign*.203,z,.049,False)
 board('Sidewalk chalk lettering',chalk,x-w/2+.027,x+w/2-.027,.143,h-.03,z+.20,z+.02,.005,False)
