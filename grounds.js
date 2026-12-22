// Dimensions in metres. Positive Z points from the academic block to the gate.
window.buildGrounds=function(scene){
 const T=THREE, PI=Math.PI, world=new T.Group(), gold='#dda849', navy='#142642',stone='#f9e4bd',white='#fff8e8'
 scene.add(world)
 let seed=9182
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
 const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(.5,12,10),cone=new T.ConeGeometry(.5,1,8),cylinder=new T.CylinderGeometry(.5,.5,1,12),plane=new T.PlaneGeometry()
 const mats={}, batches=new Map(), work=new T.Object3D(),obstacles=[],gates=[],doors=[],lights=[],people=[]
 function canvas(w,h,paint,repeat=1){
  const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(repeat,repeat);return map
 }
 const std=(map,color=0xffffff,extra={})=>new T.MeshStandardMaterial({map,color,...extra})
 const mat=m=>typeof m==='object'?m:mats[m]??=std(null,m)
 function put(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0,parent=world){
  m=mat(m)
  const key=[parent.id,g.id,m.id].join('-')
  if(!batches.has(key))batches.set(key,{parent,g,m,arr:[]})
  work.position.set(x,y,z);work.scale.set(w,h,d);work.rotation.set(rx,ry,rz);work.updateMatrix()
  batches.get(key).arr.push(work.matrix.clone())
 }
 const box=(...a)=>put(cube,...a),ball=(...a)=>put(sphere,...a)
 function flush(){
  for(const {parent,g,m,arr} of batches.values()){
   const mesh=new T.InstancedMesh(g,m,arr.length)
   arr.forEach((a,i)=>mesh.setMatrixAt(i,a))
   mesh.castShadow=!m.transparent&&!m.isMeshBasicMaterial;mesh.receiveShadow=true;parent.add(mesh)
  }
  batches.clear()
 }
 function speckle(c,n,w,h){
  for(let i=0;i<n;i++){c.fillStyle=rnd()<.5?'rgba(30,18,0,.055)':'rgba(255,255,255,.17)';c.fillRect(rnd()*w,rnd()*h,rnd()*2+.6,rnd()*2+.6)}
 }
 const travertine=std(canvas(256,256,(c,w,h)=>{
  c.fillStyle=stone;c.fillRect(0,0,w,h);speckle(c,21500,w,h)
  for(let i=0;i<50;i++){c.fillStyle='rgba(116,78,33,.04)';c.fillRect(0,rnd()*h,w,rnd()*6)}
 },2))
 const paving=std(canvas(1024,1024,(c,w,h)=>{
  c.fillStyle='#90877b';c.fillRect(0,0,w,h)
  for(let i=0;i<16;i++)for(let j=-1;j<8;j++){
   c.fillStyle='hsl(33,17%,'+(70+rnd()*9)+'%)';c.fillRect(j*128+64*(i%2),i*64,126,62)
  }speckle(c,160000,w,h)
 }))
 function ground(x,z,w,d,y=0,m=paving){
  const skin=m.clone();skin.map=m.map.clone();skin.map.repeat.set(w/5,d/5);skin.map.needsUpdate=true
  put(plane,skin,x,y,z,w,d,1,-PI/2)
 }
 const grass=std(canvas(256,256,(c,w,h)=>{
  c.fillStyle='#7e963f';c.fillRect(0,0,w,h)
  for(let i=0;i<24000;i++){c.fillStyle=['#aaba51','#435c26','#75872c','#607c28'][i%4];c.fillRect(rnd()*w,rnd()*h,1,2+rnd()*5)}
 }))
 ground(0,-15,260,230,-.08,grass);ground(0,-22,8,46);ground(0,16,112,31.99)
 ground(0,-41,74,10,.005);ground(0,-21,102,5,.003)
 const ao=new T.MeshBasicMaterial({map:canvas(128,128,c=>{
  let g=c.createRadialGradient(64,64,5,64,64,64);g.addColorStop(0,'rgba(26,18,16,.75)');g.addColorStop(.58,'rgba(19,16,6,.32)');g.addColorStop(1,'rgba(10,9,6,0)');c.fillStyle=g;c.fillRect(0,0,128,128)
 }),transparent:true,depthWrite:false})
 const shadow=(x,z,w,d,y=.02)=>put(plane,ao,x,y,z,w,d,1,-PI/2)
 const glow=std(null,'#fff5cd',{emissive:0xffc261,emissiveIntensity:.65})
 const brass=std(null,gold,{metalness:.26,roughness:.33,emissive:0xc38a25,emissiveIntensity:.23})
 const dark=std(null,navy,{roughness:.55,metalness:.14})
 function sign(txt,x,y,z,w,h,bg,fg,size=112,ry=0){
  let map=canvas(2048,Math.round(h/w*2048),(c,W,H)=>{
   c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle'
   c.font='bold '+size+'px Arial';c.fillText(txt,W/2,H*.52,W*.96)
  })
  put(plane,std(map,0xffffff,{emissiveMap:map,emissive:0xffffff,emissiveIntensity:.35}),x,y,z,w,h,1,0,ry)
 }
 const emblemMap=canvas(256,256,(c,w,h)=>{if(window.crest)c.drawImage(crest,0,0,w,h)})
 const emblem=new T.MeshBasicMaterial({map:emblemMap,alphaTest:.4})
 // Glazed bays and recessed window mullions
 const glass=std(canvas(256,256,(c,w,h)=>{
  const grad=c.createLinearGradient(0,0,55,256);grad.addColorStop(0,'#28374b');grad.addColorStop(.5,'#627891');grad.addColorStop(1,'#253443');c.fillStyle=grad;c.fillRect(0,0,w,h)
  for(let i=0;i<40;i++){c.fillStyle='rgba(222,228,240,.09)';c.fillRect(rnd()*w,0,rnd()*6,h)}
  c.fillStyle='rgba(21,28,40,.34)';c.fillRect(0,0,256,23)
 }),0xffffff,{roughness:.18,metalness:.07})
 const glass2=glass.clone();glass2.color.set('#c0c7d4')
 // Contact shading behind the recessed external columns.
 const recess=new T.MeshBasicMaterial({map:canvas(128,128,c=>{
  const g=c.createLinearGradient(0,0,128,0);g.addColorStop(0,'rgba(63,47,25,.34)');g.addColorStop(.29,'rgba(63,47,25,.05)');g.addColorStop(.88,'rgba(63,47,25,0)');g.addColorStop(1,'rgba(63,47,25,.19)');c.fillStyle=g;c.fillRect(0,0,128,128)
 }),transparent:true,depthWrite:false})
 for(let j=0;j<12;j++)put(plane,recess,(j-5.5)*4.88,14.56,-43.99,4.4,20.1,1)
 // Exterior skin leaves a continuous entrance into the ground-floor concourse.
 // The outer faces point outside. Looking through the glass from the hallway
 // reveals the real grounds, while the street sees the reflective façade.
 put(plane,stone,0,14.56,-44,59,20.1,1)
 const pane=std(null,0x7ebace,{roughness:.1,transparent:true,opacity:.19,depthWrite:false})
 ground(0,-47,114,3,.008)
 for(let side of [-1,1]){
  put(plane,stone,side*43,12.25,-47.3,26.4,24.5,1)
  box(white,side*43,24.56,-47.3,26.6,.2,.48)
  for(let r=0;r<5;r++)for(let i=0;i<6;i++){
   const x=side*(32+4.26*i)
   put(plane,glass,x,2.34+r*5,-47,3.1,2.61,1);box(white,x,2.34+r*5,-46.86,.07,2.61,.05)
   box(white,x,4.85+r*5,-46.89,4.3,.27,.38)
   box(white,x-2.1,2.5+r*5,-46.92,.49,5,.55)
  }
 }
 box(white,0,4.35,-47.68,58.8,1.03,.35)
 box(white,0,4,-44.9,60,.44,5.3);box(stone,0,4.32,-44.9,60,.22,5.2)
 box(white,0,24.56,-45.5,59.7,.38,3.8);box('#657990',0,24.89,-45.5,59.6,.32,3.65)
 box('#8294a4',0,25.44,-44.1,59,.06,.06)
 for(let x=-29.5;x<=29.5;x+=.24)box('#8294a4',x,25.16,-44.1,.024,.58,.024)
 const upLight=new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,map:canvas(64,192,(c,w,h)=>{
  const grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,'rgba(255,174,71,0)');grad.addColorStop(.74,'rgba(255,174,71,.35)');grad.addColorStop(1,'#ffe5ac')
  c.fillStyle=grad;c.beginPath();c.moveTo(-48,0);c.lineTo(w+48,0);c.lineTo(43,h);c.lineTo(21,h);c.fill()
 })})
 const halo=new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,map:canvas(128,128,c=>{
  let g=c.createRadialGradient(64,64,1,64,64,64);g.addColorStop(0,'#fff4be');g.addColorStop(.25,'rgba(255,180,67,.46)');g.addColorStop(1,'rgba(255,159,50,0)');c.fillStyle=g;c.fillRect(0,0,128,128)
 })})
 box(navy,0,3.77,-42.14,5.91,.54,.33)
 sign('RECEPTION',0,3.77,-41.957,5.84,.46,navy,'#ffda83',119)
 for(let j=0;j<13;j++){
  let x=(j-6)*4.88
  box(white,x,14.56,-43.54,.74,20.21,1.22)
  for(let y of [4.65,24.16])box(white,x,y,-43.54,.91,.26,1.33)
  for(let column of j===6?[-2.55,2.55]:[x]){
   for(let y of [.32,3.72])box(white,column,y,-42.95,1.04,.52,1.05)
   box(white,column,2,-42.95,.8,4,.8);shadow(column,-42.95,3,2)
   put(plane,upLight,column,2.09,-42.49,.79,3.42,1)
   box(glow,column,.59,-42.47,.41,.063,.12)
  }
  if(j===12)break
  for(let f=0;f<4;f++){
   let y=7.24+f*5
   for(let k of [1.4,3.48]){
    put(plane,'#414650',x+k,y,-43.97,1.77,2.48,1)
    put(plane,rnd()>.33?glass:glass2,x+k,y,-43.89,1.67,2.35,1)
    for(let dx of [-.29,.29])box('#465365',x+k+dx,y,-43.85,.044,2.4,.045)
   }
   box(white,x+2.44,y-2.28,-43.69,4.4,.77,.78)
  }
  for(let k=0;k<4;k++){
   const xx=x+k*1.22+.61
   if(Math.abs(xx)<1.3)continue
   box(pane,xx,1.9,-47.93,1.17,3.8,.12);box('#67767d',xx+.608,1.9,-47.9,.054,3.8,.14)
  }
 }
 for(let s of [-1,1]){
  for(let y=7.24;y<24;y+=5)for(let z of [-45.7])box(glass,29.52*s,y,z,.16,1.88,2.3)
  const door=new T.Group();world.add(door);doors.push(door)
  box(pane,0,1.9,0,1.22,3.8,.07,0,0,0,door)
  for(let edge of [-.59,.59])box(navy,edge,1.9,0,.045,3.8,.093,0,0,0,door)
  box(brass,0,1.23,0,1.22,.048,.09,0,0,0,door);box(brass,-s*.49,1.35,.15,.07,.78,.07,0,0,0,door)
 }
 box('#425575',0,26.04,-44.7,24,2.52,1.6)
 box(stone,0,26.12,-43.85,23.8,2.01,.2)
 sign('VEDANTH IIT & NEET ACADEMY',0,26.16,-43.73,23.7,1.96,'#fff1d5','#101e3d',133)
 box('#899aaf',0,27.24,-44.7,24.4,.21,2.1)
 box('#bcc1c0',0,26.61,-50,11,3.6,7);box('#516783',0,28.38,-50,11.65,.37,7.65)
 // Gatehouse, stone piers and sliding ironwork
 box(stone,14,1.7,-3.5,5,3.4,4);box(navy,14,3.5,-3.5,5.5,.3,4.5);box(glass,14,2,-1.45,4.7,1.9,.2)
 for(let s of [-1,1]){
  const X=s*6.57
  box(travertine,31*s,1.18,-.05,48,2.5,1.18);box(white,31*s,2.47,0,48,.19,1.3)
  box(navy,31*s,.32,0,48,.65,1.34)
  for(let i=0;i<9;i++){
   const x=X+s*5.5*i,scale=i?.67:1
   box(travertine,x,2.22*scale,0,1.43,4.45*scale,1.52)
   for(let [y,w,h,col] of [[.4,1.84,.85,navy],[.86,1.77,.09,brass],[.99,1.61,.18,white],[4.12,1.59,.16,white],[4.29,1.71,.16,navy],[4.4,1.74,.065,brass],[4.53,1.9,.19,white],[4.7,.72,.15,navy],[5.06,.49,.64,glow],[5.41,.7,.12,navy]]){
    box(col,x,y*scale,0,w,h*scale,w)
   }
   for(let a of [-1,1])for(let b of [-1,1])box(navy,x+.24*a,5.07*scale,.24*b,.06,.66*scale,.06)
   put(cone,navy,x,5.59*scale,0,.84,.35*scale,.84,0,PI/8)
   ball(brass,x,5.82*scale,0,.15,.2,.15);shadow(x,0,4,4)
  }
  box(brass,X,2.59,.782,1.14,2.42,.09);box(dark,X,2.59,.843,1.055,2.34,.065)
  put(plane,emblem,X,2.91,.89,.88,.88,1)
  sign('VEDANTH',X,2.15,.886,.96,.28,navy,'#ffcf6a',361)
  box(brass,X,1.92,.89,.46,.018,.01)
  const leaf=new T.Group();world.add(leaf);gates.push(leaf)
  const rail=(x,y,w,h,m,z=0,d=.12,rz=0)=>box(m,x*s,y,z,w,h,d,0,0,rz*s,leaf)
  rail(3,.57,6,1,dark)
  for(let i=0;i<5;i++){
   rail(.6+1.2*i,.55,1.08,.76,brass,.07,.035);rail(.6+1.2*i,.55,1.04,.72,dark,.096,.025)
  }
  for(let y of [.12,1.06,1.27])rail(3,y,6,.075,brass,.073)
  const arc=x=>2.53+.85*(1+Math.cos(PI*x/6))*.5
  for(let i=0;i<=30;i++){
   const x=i*.2,y=arc(x)
   rail(x,y/2+.13,i%5?.066:.115,y+.22,dark)
   put(cone,brass,s*x,y+.36,0,.127,.29,.127,0,0,0,leaf)
   if(i<30){
    for(let [k,m] of [[0,brass],[-.1,dark],[-.36,dark],[-.43,brass]])rail(x+.1,arc(x+.1)+k,.217,m===dark?.12:.055,m,.034,.14,Math.atan((arc(x+.2)-y)*5))
    if(i%2===0)rail(x+.2,arc(x+.2)-.225,.235,.235,brass,.064,.065,PI/4)
   }
  }
  rail(.04,1.82,.18,3.56,dark);rail(.04,1.82,.05,3.44,brass,.11)
  for(let [z,r,m] of [[.1,1.48,brass],[.16,1.39,dark]])put(cylinder,m,s*3.12,1.93,z,r,.1,r,PI/2,0,0,leaf)
  put(plane,emblem,s*3.12,1.93,.22,1.18,1.18,1,0,0,0,leaf)
  for(let i=0;i<2;i++)for(let z of [-10,-29.5]){
   const x=s*(4.08+i*.38)
   box(i?'#c1aa85':white,x,.07,z,.18,.21,16.9)
  }
  for(let z of [-5,-16,-26,-34]){
   const x=s*4.49
   box(navy,x,.65,z,.19,1.35,.19);box(glow,x,1.35,z,.2,.24,.2);box(navy,x,1.52,z,.22,.1,.22)
   shadow(x,z,1.3,1.3)
   put(plane,halo,x,1.35,z+.14,1.7,1.7,1)
  }
  for(let z of [-11,-30]){
   const x=s*4.8;obstacles.push([x,z,.72,2.7])
   for(let i=0;i<5;i++)box('#a36437',x+i*s*.13,.55,z,.12,.08,2.6)
   for(let i=0;i<3;i++)box('#95522c',x+s*.59,.74+i*.15,z,.09,.125,2.6)
   for(let j of [-1,1])box(navy,x+.25*s,.25,z+j,.58,.5,.12)
   shadow(x,z,2,4)
  }
 }
 sign('←  PLAYGROUND      •      RECEPTION  ↑',-5.9,1.93,-15,3.36,.51,navy,'#ffdf91',70)
 box(navy,-5.9,1.93,-15.06,3.42,.55,.1);box(navy,-5.9,1,-15.08,.1,2,.11)
 // Foliage cards are distributed around branch tips, with denser cores in shade.
 const foliage=[]
 function leaves(palette,amount=900){
  const m=std(canvas(256,256,(c,w,h)=>{
    for(let i=0;i<amount;i++){
     let a=rnd()*PI*2,r=115*Math.sqrt(rnd()),x=128+r*Math.cos(a),y=128+r*Math.sin(a)
     c.fillStyle=palette[Math.max(0,Math.min(4,Math.floor(rnd()*4+(128-y)*.018)))]
     c.beginPath();c.ellipse(x,y,3+rnd()*5,1+rnd()*3,rnd()*PI,0,7);c.fill()
    }
  }),0xffffff,{side:T.DoubleSide,alphaTest:.46,roughness:1})
  foliage.push(m);return m
 }
 const leafy=[leaves(['#1c3612','#314c20','#4b681c','#769431','#a8ba4d']),leaves(['#17351c','#1d4526','#395c1c','#638228','#99ab49']),leaves(['#2f4218','#53691f','#728c26','#88a029','#b5c34f'])]
 function tree(x,z,h,near=true){
  const bark='#63503b',w=h*.036
  obstacles.push([x,z,w,w]);shadow(x,z,h*1.45,h*1.06,-.064)
  put(cylinder,bark,x,h*.26,z,w,h*.54,w)
  const leaf=leafy[~~(rnd()*3)]
  for(let i=0;i<(near?15:7);i++){
   const a=i*2.4,k=h*(.14+rnd()*.18)*(1-i*.036),X=x+k*Math.cos(a),Z=z+k*Math.sin(a),Y=h*(.49+i*.024+rnd()*.13)
   put(cylinder,bark,(X+x)/2,Y-h*.16,(Z+z)/2,w*.4,Math.hypot(k,h*.34),w*.4,0,-a,-Math.atan2(k,h*.34))
   const size=h*(near?.37:.5)
   if(near)put(plane,leaf,X,Y,Z,size*1.1,size*.81,1,-.2,a)
   for(let j=0;j<(near?13:4);j++){
    let q=j*2.39,offset=size*(.18+.23*rnd()),span=size*(near?.82:1.25)
    put(plane,leaf,X+offset*Math.cos(q),Y+(rnd()-.46)*size*.62,Z+offset*Math.sin(q),span,span*.86,1,rnd()*1.6-.35,q,rnd()-.5)
   }
  }
 }
 function bush(x,z,r,i){
  shadow(x,z,r*3.2,r*2.8,z>0?.013:-.058)
  ball(i%3?'#46631d':'#768d26',x,r*.44,z,1.85*r,1.4*r,r*1.88)
  for(let j=0;j<6;j++){
   let a=j*2.4
   put(plane,leafy[i%3],x+r*.52*Math.sin(a),r*.55,z+r*.52*Math.cos(a),1.73*r,1.61*r,1,-.64,a)
  }
 }
 for(let s of [-1,1]){
  for(let [x,z,h] of [[10.4,1,12],[13,-7,13],[10.3,-8,9.8],[13,-15,10],[16,-26,8],[19,-33,7],[25,-33,9],[23,3,11],[17,0,13]])tree(x*s,z,h)
  for(let i=0;i<10;i++)tree(s*(32+rnd()*33),10-i*5,7+rnd()*8,false)
  for(let i=0;i<27;i++)tree(s*(4.8+i*1.1),-84,10+rnd()*9,false)
  for(let i=0;i<26;i++){
   if(i<12||i>15)bush(s*(5.44+Math.sin(i)*.2),-2-i*1.28,.47+rnd()*.38,i)
   bush(s*(3.9+i*1.15),-38,.45+rnd()*.43,i)
  }
  for(let i=0;i<12;i++)bush(s*(6.6+i*1.02),1.68,.63+rnd()*.45,i)
  box(white,s*12.6,.18,2.59,13.1,.35,.25)
  for(let i=0;i<300;i++){
   let x=s*(5.6+rnd()*4),y=.34+rnd()*.44,z=1.9+rnd()*.53
   ball(['#fb7676','#fbca51','#b02f44','#fff1bf'][i%4],x,y,z,.109,.106,.11)
  }
 }
 for(let s of [-1,1]){
  let x=-24,z=-9+7*s
  box(white,x,2.42,z,7.35,.105,.11)
  for(let dx of [-3.6,3.6])box(white,x+dx,1.22,z,.11,2.45,.11)
  for(let i=-4;i<=4;i++)box(white,x+3.6*Math.sign(i),.012,-9+i*1.75,.06,.014,1.75)
 }
 ball(white,-24,.21,-9,.46,.46,.46)
 for(let i=0;i<7;i++){
  const p=new T.Group();world.add(p)
  const limbs=[]
  for(let s of [-1,1]){
   const leg=new T.Group();leg.position.set(.102*s,.84,0);p.add(leg)
   box('#253454',0,-.39,0,.147,.8,.155,0,0,0,leg)
   box('#231f21',0,-.765,-.05,.157,.126,.25,0,0,0,leg)
   const arm=new T.Group();arm.position.set(.225*s,1.37,0);p.add(arm)
   box('#1c2b4c',0,-.24,0,.115,.535,.149,0,0,0,arm)
   ball('#ae6f45',0,-.54,0,.105,.15,.1,0,0,0,arm)
   limbs.push(leg,arm)
  }
  ball('#965838',0,1.605,0,.25,.318,.29,0,0,0,p)
  ball('#211915',0,1.689,.021,.266,.216,.31,0,0,0,p)
  box('#192e54',0,1.109,0,.38,.61,.215,0,0,0,p)
  box('#273043',0,1.145,.15,.34,.49,.169,0,0,0,p)
  box('#9e814f',0,1.06,.239,.31,.025,.02,0,0,0,p)
  const foot=new T.Mesh(plane,ao);foot.scale.set(1.15,.91,1);foot.rotation.x=-PI/2;foot.position.y=.016;p.add(foot)
  people.push({p,limbs})
 }
 for(let i=0;i<=32;i++)tree(-67+4.2*i,35+rnd()*5,6+rnd()*7,false)
 flush()
 // Subtle breeze on leaf clusters, keeping each branch rooted.
 const wind={value:0}
 for(const material of foliage)material.onBeforeCompile=shader=>{
  shader.uniforms.wind=wind
  shader.vertexShader='uniform float wind;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x += .019 * uv.y * sin(wind*1.4 + instanceMatrix[3].x + instanceMatrix[3].z);')
 }
 // Sky colour, high cloud, low sun and stars. This sphere follows the camera.
 const sky=new T.Mesh(new T.SphereGeometry(169,40,24),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{night:{value:0},evening:{value:0}},
  vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 v;uniform float night,evening;
   float rnd(vec2 p){return fract(sin(dot(p, vec2(41.31,289.1)))*43758.5453);}
   float noise(vec2 p){vec2 k=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rnd(k),rnd(k+vec2(1,0)),f.x),mix(rnd(k+vec2(0,1)),rnd(k+1.),f.x),f.y);}
   void main(){vec3 d=normalize(v);float h=max(.0,d.y);
   vec3 horizon=mix(vec3(1.,.932,.787),vec3(1.,.57,.28),evening);
   vec3 col=mix(horizon,vec3(.206,.55,.88),smoothstep(.01,.78,h));
   vec2 uv=d.xz/(h+.06)*2.3;uv.x*=.62;
   float clouds=noise(uv)*.5+noise(uv*2.2)*.26+noise(uv*5.)*.132+noise(uv*10.)*.07+noise(uv*23.)*.04;
   col=mix(col,vec3(1.,.975,.908),smoothstep(.49,.79,clouds)*.83);
   float a=distance(normalize(vec3(.33,.46-evening*.2,-1.)),d);
   col+=vec3(1.,.63,.29)*(.032/(a+.018)+.58*exp(-a*13.));
   vec3 dusk=mix(vec3(.25,.33,.53),vec3(.024,.061,.169),smoothstep(-.05,.55,h));
   float star=rnd(floor(d.xy*770.));
   if(star>.99932&&h>.2)dusk+=.6;
   gl_FragColor=vec4(mix(col,dusk,night),1.);
   }`
 }))
 sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky)
 const hemi=new T.HemisphereLight(0xfff9ef,0xf1dccd,1.64),sun=new T.DirectionalLight(0xffedcc,2.1)
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-41,right:41,top:41,bottom:-41,near:1,far:145})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00024;sun.shadow.normalBias=.035
 scene.add(hemi,sun,sun.target)
 scene.fog=new T.FogExp2(0xfff4e2,.0052)
 function lighting(stage,indoor){
  const n=[0,0,0,.63,.93][stage],e=stage===2?1:stage===3?.68:0
  sky.material.uniforms.night.value=n;sky.material.uniforms.evening.value=e
  hemi.intensity=indoor?2.1:1.61-n*1.48;sun.intensity=indoor?1.9:(stage===2?2.74:2.54)-n*2.13
  sun.color.set(indoor?'#fff2df':stage===2?'#ffa451':stage>2?'#a2caff':'#ffefd4')
  sun.target.position.set(0,0,22);sun.position.set([58,20,-54,-40,-40][stage],[44,76,22,28,46][stage],54)
  scene.fog.color.set(stage>=3?'#203554':stage===2?'#ffd599':'#ffedd5')
  for(let m of [glass,glass2]){m.emissive.set('#ffc05c');m.emissiveIntensity=n*(m===glass?.56:.09)}
  glow.emissiveIntensity=.5+n*1.5;upLight.opacity=n*.85;halo.opacity=n*.9
 }
 function update(t,open,door,cam){
  sky.position.copy(cam.position);wind.value=t
  for(let i=0;i<2;i++){
   const s=i*2-1
   gates[i].position.set(s*(1.67+open*4.44),0,-.99)
   doors[i].position.set(s*(.61+door*1.23),0,-47.87)
  }
  people.forEach(({p,limbs},i)=>{
   let z=-3-(i*9.1+t*.94)%34
   p.position.set((i%2?1:-1)*(2.23+(i%3)*.52),.018+Math.sin(t*8+i)*.017,z)
   p.visible=z<-5
   limbs.forEach((l,j)=>l.rotation.x=Math.sin(t*4+i)*(j===0||j===3?.37:-.37))
  })
 }
 return {world,obstacles,update,lighting,people,gates,sky}
}

