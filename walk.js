// Position is in metres in a single campus coordinate system. The threshold
// of the reception is at (0,0,0), with the gate 48 m south of it.
window.makeCampus=function(scene,cam){
 const T=THREE,levels=['Reception','Classrooms','Laboratories','Library & Study','Residences']
 const locations=[
  [['wash','Washrooms'],['hostel','Hostel • West Wing'],['seminar','Seminar Hall'],['reception','Admissions'],['dining','Dining Hall'],['mentoring','Counselling',2]],
  [['wash','Washrooms',1],['mpc','MPC · Class 12',1],['mpc','MPC · Class 11'],['bipc','BiPC · Class 11'],['bipc','BiPC · Class 12',1],['mentoring','Faculty Room',1]],
  [['wash','Washrooms',2],['labs','Physics Lab'],['labs','Chemistry Lab',1],['labs','Biology Lab',2],['labs','Computer Lab',3],['study','Practical Study',1]],
  [['wash','Washrooms',3],['study','Examination Hall',2],['library','Library'],['study','Study Hall'],['mentoring','Mentoring'],['library','Reading Room',1]],
  [['wash','Washrooms & Showers',4],['hostel','Residence A',1],['hostel','Residence B',2],['hostel','Residence C',3],['hostel','Residence D',4],['study','Quiet Study',3]]
 ]
 const floors=locations.map((row,l)=>row.map(([id,title,variant=0],i)=>({
  level:l,x:[-48,-32,-16,16,32,48][i],z:-11,number:(l||'G')+'0'+(i+1),id,title,variant,open:0,temp:23
 })))
 const grounds=buildGrounds(scene),core=buildCore(scene,levels)
 grounds.world.position.z=48
 const pos={x:0,y:0,z:59.15,yaw:0,pitch:.106,level:0}
 const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,k)=>a+(b-a)*k
 const apart=(x,z,a,b)=>Math.hypot(x-a,z-b)
 const levelGroups=[],recent=new Set(),outside=grounds.obstacles.map(([x,z,w,d])=>[x,z+48,w,d])
 for(let i=-6;i<=6;i++)for(let x of i?[i*4.88]:[-2.55,2.55])outside.push([x,5.05,1,1])
 outside.push([14,44.5,5.2,4.2],[-5.9,33,.16,.2])
 for(let s of [-1,1]){
  outside.push([s*6.57,48,1.92,2.2],[s*12,49.8,13,1.8])
  for(let z of [43,32,22,14])outside.push([s*4.49,z,.23,.23])
  for(let z of [32,46])for(let x of [-27.6,-20.4])outside.push([x,z,.16,.16])
 }
 const gate=()=>Math.max(0,1-Math.abs(pos.z-47)/11.1)
 let ride=null,lift=0,car=0,stair=null,door=0,open=0,entry=null,altitude=0,skyStage=0,indoors=false
 let animating=true
 const skin=new T.MeshStandardMaterial({color:0xf0e6d4}),doorBack=new T.MeshStandardMaterial({color:0x63788a})
 const markerGeo=new T.BoxGeometry()
 function ensureHall(level){
  if(levelGroups[level])return levelGroups[level]
  const hall=buildHall(level,floors[level])
  levelGroups[level]=hall;hall.group.position.y=5*level
  scene.add(hall.group)
  for(const r of floors[level]){
   // Distant rooms retain a solid back to the smart glass until approaching.
   const cover=new T.Mesh(markerGeo,skin)
   cover.position.set(r.x,2.34,-8.15);cover.scale.set(16,4.68,.12);hall.group.add(cover)
   const dummy=new T.Mesh(markerGeo,doorBack)
   dummy.position.set(r.x,1.54,-8.054);dummy.scale.set(2.27,3.07,.076);hall.group.add(dummy)
   r.shell=[cover,dummy]
  }
  return hall
 }
 function unload(r){
  scene.remove(r.model.group)
  const resources=new Set()
  r.model.group.traverse(m=>{
   if(m.isInstancedMesh)resources.add(m)
   if(m.geometry)resources.add(m.geometry)
   if(m.material){resources.add(m.material);if(m.material.map)resources.add(m.material.map)}
  })
  for(const a of resources)a.dispose()
  r.model=null;recent.delete(r);r.shell.forEach(m=>m.visible=true)
 }
 function ensureRoom(r){
  if(!r.model){
   r.model=buildRoom(r.id,r.variant);r.model.group.position.set(r.x,r.level*5,-17)
   if(r.temp!==23)r.model.setAC?.(r.temp)
   scene.add(r.model.group)
   r.shell.forEach(m=>m.visible=false)
   recent.add(r)
   if(recent.size>4)unload(recent.values().next().value)
  }
  return r.model
 }
 ensureHall(0)
 function updateVisible(){
  const {x,z,level}=pos
  const inCore=!!stair||!!ride
  ensureHall(level)
  for(let i=0;i<levelGroups.length;i++)if(levelGroups[i])levelGroups[i].group.visible=(i===level||inCore&&Math.abs(i-pos.y/5)<1.05)
  if(z<0&&!inCore&&Math.abs(x)>8){
   const r=floors[level].find(r=>Math.abs(r.x-x)<=7.99)
   if(r&&Math.hypot(r.x-x,z+8)<9)ensureRoom(r)
  }
  for(const r of recent)r.model.group.visible=r.level===level&&z<10&&(entry===r||Math.abs(r.x-x)<23)
  for(const r of recent)r.shell.forEach(m=>m.visible=!r.model.group.visible)
  grounds.world.visible=!(entry&&z< -9.5||!!ride||stair!==null&&z< -13)
 }
 function collides(boxes,x,z,pad=.225){return boxes.some(([a,b,w,d])=>Math.abs(x-a)<w/2+pad&&Math.abs(z-b)<d/2+pad)}
 function test(x,z,y=pos.y){
  const l=pos.level
  if(z>-.31){
   if(l!==0||stair)return null
   if(z<.54&&Math.abs(x)>Math.min(.954,door*1.23-.2))return null
   if(z>77||Math.abs(x)>54.9)return null
   if(Math.abs(z-48)<1.28&&Math.abs(x)>1.37+4*open)return null
   if(collides(outside,x,z))return null
   return 0
  }
  if(z>-7.64){
   if(Math.abs(x)>55.52||collides(ensureHall(l).obstacles,x,z))return null
   if(stair&&Math.abs(y-l*5)>.23)return null
   return l*5
  }
  if(Math.abs(x)>8){
   const r=floors[l].find(r=>Math.abs(r.x-x)<7.64)
   if(!r||z< -25.54||z>-8.48&&Math.abs(x-r.x)>Math.min(.83,r.open*1.23-.2))return null
   const data=ensureRoom(r)
   if(collides(data.obstacles,x-r.x,z+17,.205))return null
   const h=data.floorHeight?.(x-r.x,z+17)||0
   return l*5+h
  }
  if(x>0){
   if(lift<.72||Math.abs(x-4)>(z> -8.78?.87:1.435)||z< -11.08)return null
   return l*5
  }
  // The shared bottom/top apron belongs to the closest storey.
  if(x< -6.72||x> -1.755||z< -17.63)return null
  if(z>=-9){
   if(Math.abs(y-5*l)>.25)return null
   return l*5
  }
  const low=stair===null?(x< -4.25?l:l-1):stair
  if(low<0||low>3)return null
  const fraction=clamp((-z-9)/6)
  if(z> -15.3&&Math.abs(x+4.25)<.341)return null
  const h=low*5+(x< -4.25?fraction*2.5:5-fraction*2.5)
  return Math.abs(h-y)>.29?null:h
 }
 function shift(dx,dz){
  if(ride)return 0
  const {x,z}=pos
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.085))
  for(let i=0;i<n;i++)for(let axis of ['x','z']){
   const X=axis==='x'?pos.x+dx/n:pos.x,Z=axis==='z'?pos.z+dz/n:pos.z
   const h=test(X,Z)
   if(h===null)continue
   pos.x=X;pos.z=Z;pos.y=h
   if(X< -1.6&&X>-7.1&&Z<-9){
    if(stair===null)stair=X< -4.25?pos.level:pos.level-1
    pos.level=Math.round(h/5);ensureHall(pos.level)
   }else stair=null
   entry=Z< -8&&Math.abs(X)>8?floors[pos.level].find(r=>Math.abs(r.x-X)<8):null
  }
  return Math.hypot(pos.x-x,pos.z-z)
 }
 function insideLift(){return Math.abs(pos.x-4)<1.6&&pos.z< -8.78}
 function travel(to){
  if(ride||!insideLift()||to===pos.level||!floors[to])return false
  ensureHall(to)
  ride={from:pos.level,to,t:0,duration:1.18+.61*Math.abs(pos.level-to)}
  return true
 }
 function setLight(n){
  skyStage=n;grounds.lighting(n,indoors)
 }
 function tick(dt,t){
  const {x,z}=pos
  animating=false
  function approach(a,b,speed){
   if(a===b)return a
   animating=true
   return a+clamp(b-a,-dt*speed,dt*speed)
  }
  if(ride){
   const r=ride;r.t+=dt
   if(r.t<.52)lift=clamp(1-r.t/.52)
   else{
    const u=clamp((r.t-.52)/r.duration)
    lift=clamp((r.t-.52-r.duration)/.52)
    car=mix(r.from,r.to,u*u*(3-2*u));pos.y=car*5
    if(u===1)pos.level=r.to
    if(lift>=1)ride=null
   }
  }else{
   car=pos.level
   lift=approach(lift,(Math.hypot(x-4,z+8)<3.2||insideLift())?1:0,2.35)
  }
  core.update(car,lift,!!ride)
  open=approach(open,Math.abs(z-47)<10?1:0,.74)
  door=approach(door,Math.hypot(x,z)<4.3?1:0,2.3)
  updateVisible()
  for(const r of recent){
   r.open=approach(r.open,r.level===pos.level&&Math.hypot(r.x-x,z+8)<3?1:0,2.2)
   r.model.update(t,r.open)
  }
  grounds.update(t,open,door,cam)
  const outdoor=z>0
  if(indoors===outdoor){indoors=!outdoor;setLight(skyStage)}
  return animating
 }
 function location(){
  if(ride)return 'Lift • '+levels[ride.to]
  if(insideLift())return 'Lift'
  if(stair!==null)return 'Stairs • '+(stair||'G')+' ↔ '+(stair+1)
  if(entry)return entry.title
  if(pos.z<0)return pos.level?levels[pos.level]:Math.abs(pos.x)<9?'Reception':pos.x<0?'West corridor':'East corridor'
  if(pos.x<-13&&pos.z>28&&pos.z<47)return 'Playground'
  return pos.z>=46?'Main gate':pos.z<10?'Academic entrance':'Campus avenue'
 }
 function pick(ray){
  if(pos.level===0&&pos.z>-6.43&&pos.z<2&&ray.ray.direction.z<0){
   const v=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,0,1),6.56),new T.Vector3())
   if(v&&Math.abs(v.x)<2.62&&Math.abs(v.y-3.047)<.414)return {action:v.x<-.86?'hostel':v.x>.86?'dining':'academics'}
  }
  if(insideLift()){
   if(ray.ray.direction.z<0){
    const v=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,0,1),12.056),new T.Vector3())
    if(v&&Math.abs(v.x-4)<1.34){
     const row=(v.y-pos.y-.687)/.39
     if(row>-.72&&row<4.72)return {action:'floor',floor:clamp(Math.round(row),0,4)}
    }
   }
   const h=ray.intersectObjects(core.panels.map(a=>a.object))[0]
   if(h)return {action:'floor',floor:core.panels.find(a=>a.object===h.object).level}
  }
  const picks=entry?entry.model.picks:pos.z<.1?(levelGroups[pos.level]?.picks||[]):[]
  const hit=ray.intersectObjects(picks.map(a=>a.object))[0]
  if(hit&&hit.distance<(entry?16:7.5))return picks.find(a=>a.object===hit.object)
 }
 return {floors,levels,grounds,pos,shift,tick,setLight,travel,insideLift,location,pick,test,
  get entry(){return entry},get stair(){return stair},get ride(){return ride},get lift(){return lift},get car(){return car},
  get opening(){return open},get door(){return door},get indoor(){return indoors}}
}


