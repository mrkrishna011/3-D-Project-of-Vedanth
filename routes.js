// Build walking paths through door centres, not through the walls between them.
window.makeRoutes=function(campus){
 const p=campus.pos
 // Search local furniture footprints when returning to the door from inside a room.
 function aisle(){
  const r=campus.entry
  if(!r||p.z>-9)return []
  const q=.31,seen=new Set(),queue=[{x:p.x,z:p.z}],goal={x:r.x,z:-9}
  function ok(x,z){return Math.abs(x-r.x)<7.53&&z<=-8.7&&z>=-25.45&&campus.test(x,z)!==null}
  function clear(a,b){
   const d=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.12)
   for(let n=1;n<=d;n++)if(!ok(a.x+(b.x-a.x)*n/d,a.z+(b.z-a.z)*n/d))return false
   return true
  }
  if(clear(p,goal))return [goal]
  for(let i=0;i<queue.length;i++){
   const a=queue[i]
   if(Math.hypot(a.x-goal.x,a.z-goal.z)<q*1.5){
    const path=[goal];let t=a
    while(t.parent){if(!clear(t.parent,path[0]))path.unshift({x:t.x,z:t.z});t=t.parent}
    return path
   }
   for(const [u,v] of [[0,1],[1,0],[-1,0],[0,-1]]){
    const x=a.x+u*q,z=a.z+v*q,key=Math.round(x/q)+':'+Math.round(z/q)
    if(!seen.has(key)&&ok(x,z)){seen.add(key);queue.push({x,z,parent:a})}
   }
  }
  return [goal]
 }
 return function pathTo(target,mode){
  const path=[],add=(x,z,options={})=>path.push({x,z,...options})
  const fromLobby=p.z<=0
  const {x,z,level}=target
  let current=p.level
  if(campus.stair!==null){
   const low=campus.stair,up=level>low
   if(p.z< -15.2)add(up?-2.82:-5.68,-16.37)
   else if((p.x< -4.25)===up){
    add(p.x,-16.37);add(up?-2.82:-5.68,-16.37)
   }
   add(up?-2.82:-5.68,-8.56)
   current=low+(up?1:0)
   add(up?-2.82:-5.68,-2.6)
  }else if(campus.insideLift()){
   if(level!==current){add(4,-10.1,{lift:level});current=level}
   add(4,-2.6)
  }else if(campus.entry){
   path.push(...aisle())
   add(campus.entry.x,-2.6)
  }else if(fromLobby){
   if(current===0&&Math.abs(p.x)<2.58&&p.z<-5.6)add(p.x<=0?-3.35:3.35,-6.8)
   add(path.at(-1)?.x??p.x,-2.6)
  }else{
   if(p.z>46){add(0,Math.max(51,p.z));add(0,43)}
   else if(Math.abs(p.x)>3.8){
    if(p.z<10)add(0,7.4)
    else{add(p.x,27);add(0,27)}
   }
   if(z<0||level>0){add(0,3);add(0,-2.6)}
  }
  while(current!==level){
   const up=level>current
   if(mode==='lift'){
    add(4,-2.6);add(4,-10.23,{lift:level});add(4,-2.6)
    current=level
   }else{
    const a=up?-5.68:-2.82,b=up?-2.82:-5.68
    add(a,-2.6);add(a,-16.41,{stair:up?1:-1})
    add(b,-16.41);add(b,-2.6,{stair:up?1:-1})
    current+=up?1:-1
   }
  }
  if(z>0){
   if(fromLobby||p.level>0){add(0,-2.6);add(0,3)}
   if(x===-24){add(0,27);add(-24,27)}
   else if(p.z<=46)add(0,44)
   add(x,z)
  }else{
   add(x,-2.6)
   add(x,z)
  }
  return path
 }
}
