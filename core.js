// The stair treads, landing heights and walking surface share these dimensions.
// Facing -Z, climb on the left, turn right on the landing and climb back to the hall.
window.buildCore=function(scene,levels){
 const T=THREE,root=new T.Group(),boxGeo=new T.BoxGeometry(),plane=new T.PlaneGeometry()
 const navy='#162943',brass='#dca753',stone='#f4e9da',white='#fffcf6',oak='#ad7148',dark='#313d4b'
 const metal=new T.MeshStandardMaterial({color:'#97a1a6',metalness:.32,roughness:.37})
 const rail=new T.MeshStandardMaterial({color:brass,metalness:.31,roughness:.34})
 const glass=new T.MeshStandardMaterial({color:'#8aaeb5',transparent:true,depthWrite:false,opacity:.3})
 const led=new T.MeshBasicMaterial({color:'#fff3c6'})
 const textures=new Map(),mat=new T.MeshStandardMaterial({roughness:.68}),dummy=new T.Object3D()
 const frames=[],panels=[],doors=[]
 const labels=['G','1','2','3','4'],wallMaps=new Map()
 const height=5,run=6,steps=15
 scene.add(root)
 function block(p,x,y,z,w,h,d,color,rx=0,ry=0,rz=0){
  if(!p.userData.parts)p.userData.parts=new Map()
  const m=typeof color==='string'?mat:color,b=p.userData.parts
  if(!b.has(m))b.set(m,[])
  dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(w,h,d);dummy.updateMatrix()
  b.get(m).push([dummy.matrix.clone(),typeof color==='string'?color:0xffffff])
 }
 function bake(p){
  for(const [m,list] of p.userData.parts){
   const o=new T.InstancedMesh(boxGeo,m,list.length)
   list.forEach(([matrix,col],i)=>{o.setMatrixAt(i,matrix);if(m===mat)o.setColorAt(i,new T.Color(col))})
   p.add(o)
  }
  delete p.userData.parts
 }
 function sign(p,text,x,y,z,w,h,bg=navy,fg=white,yaw=0){
  const key=text+bg+fg+w+h
  if(!textures.has(key)){
   const c=document.createElement('canvas'),g=c.getContext('2d')
   c.width=w>2?896:320;c.height=Math.round(c.width*h/w)
   g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);g.textAlign='center';g.textBaseline='middle'
   g.font='600 '+Math.min(c.height*.61,c.width*1.55/text.length)+'px Arial'
   g.fillStyle=fg;g.fillText(text,c.width/2,c.height*.53,c.width*.93)
   const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
   textures.set(key,new T.MeshBasicMaterial({map:tex}))
  }
  const m=new T.Mesh(plane,textures.get(key));p.add(m);m.scale.set(w,h,1);m.position.set(x,y,z);m.rotation.y=yaw;return m
 }
 for(let level=0;level<5;level++){
  const p=new T.Group();p.position.y=level*height;root.add(p);frames.push(p)
  const B=(...a)=>block(p,...a)
  B(-7.55,2.5,-13,.9,5,10.2,stone);B(-.19,2.5,-13,2.42,5,10.2,oak)
  B(-4.25,2.5,-18.16,5.8,5,.28,stone);B(-4.25,-.09,-8.52,5.8,.18,1.16,stone)
  B(-4.25,4.23,-8.12,5.9,1.54,.25,navy)
  sign(p,'STAIRS',-4.25,3.94,-7.978,4.6,.68,navy,'#ffda82')
  B(-4.25,3.49,-7.98,5.85,.06,.04,rail)
  B(-.22,1.75,-7.92,1.38,2.31,.19,navy)
  sign(p,'FLOOR',-.22,2.54,-7.806,1.36,.49,navy,'#ffe0a2')
  sign(p,labels[level],-.22,1.72,-7.806,1.36,1.29)
  B(-.22,.916,-7.805,.8,.024,.02,brass)
  if(level<4){
   B(-4.25,2.4,-16.53,5.72,.2,3.06,stone)
   B(-4.25,2.29,-16.54,5.72,.04,2.98,oak)
   B(-4.25,2.255,-16.5,2.96,.035,.36,led)
   B(-4.25,4.19,-17.986,4.15,1.08,.084,navy)
   sign(p,'Floor '+(level+1)+'    /    '+levels[level+1]+'   ↗',-4.25,4.22,-17.92,4.06,.82,navy,'#ffe0a2')
   for(const side of [-1,1]){
    const x=side<0?-5.68:-2.82
    for(let i=0;i<steps;i++){
     const top=(side<0?0:2.5)+(i+1)*2.5/steps,z=(side<0?-9:-15)+side*(i+.5)*run/steps
     B(x,top-.125,z,2.82,.25,.405,'#cdb69e')
     B(x,top-.021,z,2.82,.042,.411,stone)
     B(x,top+.003,z-side*.16,2.79,.008,.049,'#97744c')
    }
    const y=side<0?1.25:3.75
    const slope=Math.atan2(-side*2.5,run)
    B(x,y-.21,-12,2.81,.126,6.52,white,slope)
    for(const sx of [-1,1]){
     const hand=x+sx*1.302
     B(hand,y+1.12,-12,.083,.081,6.54,rail,slope)
     B(hand,y+.62,-12,.028,.91,6.45,glass,slope)
     for(let i=0;i<=6;i++)B(hand,y+.615+.416667*side*(i-3),-15+i,.047,1.03,.042,navy)
    }
    for(let i=0;i<3;i++)B(x+1.397*side,y+.45+.84*side*(i-1),-14+i*2,.04,.13,.4,led)
   }
   sign(p,'↑  '+(level+1),-5.67,.093,-8.785,2.68,.15,navy,'#ffde8b')
  }else{
   B(-5.68,1.73,-9.1,2.81,3.46,.2,oak)
   sign(p,'RESIDENCES',-5.68,1.9,-8.98,2.45,.62)
   B(-4.25,4.58,-13,6,.23,10,white)
  }
  if(level===0){
   B(-2.815,1.75,-9.04,2.8,3.5,.13,oak)
   for(let j=0;j<14;j++)B(-4.08+j*.194,1.75,-8.95,.041,3.46,.048,'#603f30')
   sign(p,'UP   ↖',-2.82,1.678,-8.9,2.018,.69,navy,'#ffde95')
  }
  // Full-height shaft. Landing doors belong to floors, the car moves independently.
  B(4,2.5,-12.58,6.1,5,.16,dark)
  B(1.54,2.5,-10.25,1.02,5,4.55,oak);B(6.98,2.5,-10.25,2.05,5,4.55,oak)
  for(let s of [-1,1]){
   B(4+s*1.94,2.49,-8.02,1.51,5,.26,stone)
   B(4+s*1.265,1.52,-7.87,.17,3.04,.12,metal)
   const door=new T.Group();p.add(door);doors.push({level,s,door})
   block(door,0,1.51,-8.065,1.186,3,.084,metal)
   block(door,-s*.57,1.5,-8.012,.024,2.98,.035,dark)
   block(door,0,.13,-8.001,1.18,.14,.031,navy)
   block(door,0,1.17,-8.001,1.18,.055,.023,rail);bake(door)
  }
  B(4,3.97,-8.02,4,1.94,.26,stone);B(4,3.815,-7.85,4.12,.84,.13,navy)
  sign(p,'LIFT',4,3.817,-7.775,3.6,.81,navy,'#ffda82')
  B(4,3.411,-7.765,4.12,.049,.02,brass)
  B(4,3.12,-7.88,2.72,.19,.13,metal)
  B(5.71,1.458,-7.842,.46,.916,.094,navy)
  sign(p,'▲',5.71,1.673,-7.783,.412,.38,navy,'#ffcd74')
  sign(p,'▼',5.71,1.283,-7.783,.412,.38,navy,'#ffcd74')
  B(6.98,2.5,-7.96,1.93,5,.251,oak)
  B(1.4,2.5,-7.96,.8,5,.251,oak)
  B(4,-.04,-8.18,3,.08,.46,metal)
  bake(p)
 }
 const cab=new T.Group();root.add(cab)
 const C=(...a)=>block(cab,...a)
 C(4,-.083,-10.32,3.74,.163,4.13,'#d2c8b8')
 C(4,3.195,-10.32,3.78,.16,4.12,white)
 C(4,3.1,-10.26,2.85,.04,2.65,led)
 C(4,1.535,-12.24,3.8,3.18,.18,navy)
 for(const s of [-1,1]){
  C(4+s*1.816,1.55,-10.21,.14,3.14,4.04,metal)
  C(4+s*1.71,1.005,-10.3,.093,.089,3.62,rail)
  C(4+s*1.412,1.55,-12.14,.033,3,.035,rail)
  C(4+s*1.45,1.5,-8.28,.56,3.1,.1,metal)
 }
 sign(cab,'VEDANTH   /   LIFT',4,2.68,-12.1,2.66,.37,navy,'#ffda82')
 for(let i=0;i<5;i++){
  const y=.687+i*.39
  C(4,y,-12.104,2.58,.363,.06,rail)
  const m=sign(cab,labels[i]+'     '+levels[i],4,y,-12.058,2.55,.341,navy,white)
  panels.push({object:m,level:i})
 }
 const shutter=new T.Group();cab.add(shutter)
 block(shutter,4,1.511,-8.39,2.42,3.1,.06,metal);bake(shutter)
 bake(cab)
 function update(floor,openness,travel){
  cab.position.y=floor*5;shutter.visible=travel&&openness<.01
  for(const {door,s,level} of doors)door.position.x=4+s*(.595+(Math.abs(floor-level)<.001?openness*1.22:0))
  for(let i=0;i<5;i++)frames[i].visible=Math.abs(i-floor)<1.98
 }
 update(0,0,false)
 return {root,cab,update,panels}
}
