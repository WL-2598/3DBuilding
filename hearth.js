import {CanvasTexture, Sprite, SpriteMaterial, PointLight, Vector3, Group} from 'three';

// A soft, broken-edged density field: no rectangular billboard edges.
function soot() {
  const canvas=document.createElement('canvas'); canvas.width=canvas.height=96;
  const ctx=canvas.getContext('2d'), data=ctx.createImageData(96,96);
  const hash=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.545;return n-Math.floor(n)};
  function noise(x,y) {
    const a=Math.floor(x), b=Math.floor(y); let u=x-a,v=y-b;
    u*=u*(3-2*u);v*=v*(3-2*v);
    return (1-v)*(hash(a,b)*(1-u)+hash(a+1,b)*u)+v*(hash(a,b+1)*(1-u)+hash(a+1,b+1)*u);
  }
  for(let j=0;j<96;j++)for(let i=0;i<96;i++){
    const x=(i-47.5)/47.5,y=(j-47.5)/47.5;
    const n=.52*noise(i/22,j/22)+.32*noise(i/10,j/10)+.16*noise(i/4,j/4);
    const s=4*(96*j+i);data.data.set([205,202,195,255*Math.max(0,1-Math.hypot(x,y))**1.3*n],s);
  }
  ctx.putImageData(data,0,0);return new CanvasTexture(canvas);
}
export function installHearth(scene,model){
  let mouth,bed;const flames=[];
  model.traverse(o=>{if(o.userData.flueMouth){mouth=new Vector3(...o.userData.flueMouth);bed=new Vector3(...o.userData.fireBed)}if(o.userData.flame!==undefined)flames.push(o)});
  const glow=new PointLight(0xff9b42,6,4.8,2);glow.position.copy(bed);glow.position.y+=.29;glow.position.z+=.19;scene.add(glow);
  const group=new Group();scene.add(group);const map=soot();const cloud=Array.from({length:60},()=>{
    const sprite=new Sprite(new SpriteMaterial({map,transparent:true,depthWrite:false}));group.add(sprite);sprite.visible=false;return {sprite,age:Infinity};});
  let lit=true,heat=1,sec=0,budget=0,cursor=0;
  function emit(){const p=cloud[cursor++%cloud.length];p.age=0;p.life=2.7+Math.random()*1.6;p.seed=Math.random()*6.28;p.offset=(Math.random()-.5)*.24;p.sprite.visible=true;}
  function update(dt){
    dt=Math.min(dt,.1);sec+=dt;heat+=(Number(lit)-heat)*(1-Math.exp(-dt*(lit?4:5)));
    for(const [i,o] of flames.entries()){
      const t=sec*9+i*2.15,k=(.86+.18*Math.sin(t)+.10*Math.sin(t*1.8))*heat;
      o.visible=heat>.008;o.scale.set(.88*heat,Math.max(.001,k),heat);o.rotation.z=.17*Math.sin(t*.62);o.rotation.x=.07*Math.cos(t);
    }
    glow.intensity=heat*(5.9+.7*Math.sin(sec*11)+.45*Math.sin(sec*19));
    if(lit){budget+=dt*11;while(budget>=1){emit();budget--}}else budget=0;
    for(const p of cloud){if(!p.sprite.visible)continue;p.age+=dt;const t=p.age/p.life;
      if(t>=1){p.sprite.visible=false;continue}const a=p.age;
      p.sprite.position.copy(mouth);p.sprite.position.x+=p.offset+.15*a+.07*a*Math.sin(p.seed+a);p.sprite.position.y+=.03+a*.61;p.sprite.position.z+=.05*a*Math.cos(p.seed+a*.63);
      const size=.21+.30*a;p.sprite.scale.set(size,size*1.25,1);p.sprite.material.rotation=p.seed+.18*a;
      p.sprite.material.opacity=.56*Math.min(1,t*14)*(1-t)**1.2;
    }
  }
  const btn=document.querySelector('#fire');btn.disabled=false;btn.setAttribute('aria-pressed','true');btn.onclick=()=>{lit=!lit;btn.textContent=lit?'熄灭炉火':'重新生火';btn.setAttribute('aria-pressed',String(lit))};
  return {update,mouth,bed};
}
