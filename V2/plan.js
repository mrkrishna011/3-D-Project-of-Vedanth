// The drawing shares the walker's X/Z coordinates. On the ground floor, the
// outdoor portion is compressed vertically so the directory stays compact.
window.openPlan = function openPlan(container, { level, x, z, yaw=0, floors, target, route, stop }) {
  const names=['Reception','Classrooms','Laboratories','Library & Study','Residences']
  const quick=[
    {level:0,x:0,z:-2,title:'Reception',number:'R'},
    {level:0,x:-24,z:39,title:'Playground',number:'P'},
    {level:0,x:0,z:54,title:'Main gate',number:'G'}
  ]
  const byLevel=floors.map((rooms,i)=>rooms.map(r=>({level:i,x:r.x,z:-11,title:r.title,number:r.number})))
  const destinations=byLevel.flat().concat(quick)
  const same=(a,b)=>a && b && a.level===b.level && Math.abs(a.x-b.x)<.5 && Math.abs(a.z-b.z)<2
  const floorName=i=>i===0?'Ground floor':'Floor '+i
  const outZ=z=>Math.max(0,Math.min(56,z))*0.31
  const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  const svg=(d)=>'<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>'
  const arrow=svg('M4 12h16m-7-7 7 7-7 7')
  const root=document.createElement('div')
  root.className='v-plan'
  const current=Math.max(0,Math.min(names.length-1,Math.round(level)))
  let selected=destinations.find(d=>same(d,target))
  let tab=selected?.level??current
  container.replaceChildren(root)
  root.innerHTML=`
    <div class="vp-tabs" role="tablist" aria-label="Choose a floor">
      ${names.map((n,i)=>`<button type="button" role="tab" aria-controls="vp-body" id="vp-${i}" data-short="${['Lobby','Classes','Labs','Library','Hostel'][i]}" data-floor="${i}" aria-label="${floorName(i)}, ${n}"><b>${i||'G'}</b><span>${n}</span></button>`).join('')}
    </div>
    <section id="vp-body" role="tabpanel"></section>
    <div class="vp-bottom"><span>Illustrative layout. Actual locations may vary.</span>
    ${target?'<button type="button" data-stop>Stop guidance</button>':''}</div>`
  const body=root.querySelector('#vp-body')
  const tabs=[...root.querySelectorAll('[role=tab]')]
  // Bed, worktop, reading table and classroom glyphs represent zones, not capacity.
  function furniture(id) {
    let paths=''
    const rect=(a,b,c,d)=>`<rect x="${a}" y="${b}" width="${c}" height="${d}" rx=".26"/>`
    if(id==='hostel'){
      for(let i=-23;i<-12;i+=6)for(let j of [-6,2])paths+=rect(j,i,4,2.5)+rect(j+2.75,i+.3,1,1.9)
    }else if(id==='wash'){
      for(let j=-6;j<5;j+=3)paths+=rect(j,-24,2.3,3.6)
      paths+=rect(-6,-15,2,5)+rect(4,-15,2,5)
    }else if(id==='library'){
      for(let j=-6;j<7;j+=3)paths+=rect(j-.6,-24,1.2,5)
      paths+=rect(-5.75,-14,3,2)+rect(2.75,-14,3,2)
    }else{
      for(let j of [-6,2.5])for(let i=-23;i<-10;i+=4.5)paths+=rect(j,i,3.5,1.6)
    }
    return '<g stroke="#91a2b2" fill="#eef2f5" stroke-width=".12" opacity=".7">'+paths+'</g>'
  }
  function update(){
    const rooms=byLevel[tab]
    const height=tab===0?48:34
    const visible=rooms.concat(tab===0?quick:[])
    tabs.forEach((button,i)=>{
      button.setAttribute('aria-selected',i===tab?'true':'false')
      button.tabIndex=i===tab?0:-1
    })
    body.setAttribute('aria-labelledby','vp-'+tab)
    const pin=(d,i)=>{
      const u=50+d.x/120*100,v=(29+(i<6?-17:outZ(d.z)))/height*100
      const overlap=tab===current&&Math.abs(x-d.x)<6&&Math.abs(z-(i<6?-17:d.z))<(i<6?5:10)
      return `<button type="button" class="vp-pin ${i>=6?'vp-small':''} ${overlap?'vp-overlap':''}" data-point="${i}" aria-pressed="${!!same(d,selected)}"
        aria-label="${esc(d.title)}, ${esc(d.number)}" title="${esc(d.title)}" style="left:${u}%;top:${i===6?25/height*100:v}%">${esc(d.number)}</button>`
    }
    // Directions follow the hallway into the open threshold at each room.
    const routeLine=selected && selected.level===tab && tab===current && x>=-56 && x<=56 && z>=-26
      ? pathTo(selected) : ''
    const you=current===tab?`<div class="vp-you" aria-label="You are here" style="left:${50+Math.max(-56,Math.min(x,56))/120*100}%;top:${(29+Math.max(-26,z>0?outZ(z):z))/height*100}%;transform:translate(-50%,-50%) rotate(${yaw}rad)"></div>`:''
    body.innerHTML=`
      <div class="vp-header"><strong>${names[tab]}</strong><button type="button" data-current><i></i>You are here · ${floorName(current)}</button></div>
      <div class="vp-map" style="aspect-ratio:120 / ${height}">
        <svg viewBox="-60 -29 120 ${height}" aria-hidden="true" preserveAspectRatio="none">
          <defs><pattern id="vp-grid" patternUnits="userSpaceOnUse" width="3" height="3"><path d="M0 3V0H3" stroke="#dce0df" stroke-width=".14" fill="none"/></pattern></defs>
          <rect x="-60" y="-29" width="120" height="${height}" fill="url(#vp-grid)"/>
          ${!tab?`<g fill="#dbe7d7"><rect x="-56" y="2" rx="1" width="50" height="13"/><rect x="6" y="2" rx="1" width="50" height="13"/></g>
            <path d="M0 0V17M-24 12H0" fill="none" stroke="#f7e9cb" stroke-width="4"/>
            <rect x="-39" y="4" width="26" height="10" rx=".4" stroke="#fbfffb" stroke-width=".35" fill="none"/>
            ${[9,19,29,39,49,-9,-46].map(k=>`<circle cx="${k}" cy="8" r="2.1" fill="#afc9ae"/>`).join('')}`:''}
          <path d="M-56 -26H56V0H-56Z" stroke="#52627a" stroke-width=".42" fill="#fff4de"/>
          ${rooms.map((d,i)=>`<g transform="translate(${d.x},0)">
            <path d="M-8 -8V-26H8V-8" fill="${same(d,selected)?'#ffdfa0':'#fff'}" stroke="#52627a" stroke-width=".3"/>
            <path d="M-8 -8H-1.5M1.5 -8H8" stroke="#52627a" stroke-width=".36"/>
            ${furniture(floors[tab][i].id)}</g>`).join('')}
          <g fill="#dfe7ef" stroke="#52627a" stroke-width=".28">
            <rect x="-8" y="-26" width="8" height="18"/><rect x="0" y="-26" width="8" height="18"/>
            ${Array.from({length:7},(_,i)=>`<path d="M-7 ${i*1.4-22}h6"/>`).join('')}
            <path d="M2.5 -20l1.5 -2 1.5 2M2.5 -15l1.5 2 1.5 -2" stroke-width=".42" fill="none"/>
          </g>
          ${routeLine}
        </svg>
        ${visible.map(pin).join('')}
        ${you}
      </div>
      <div class="vp-key">Stairs and lift at centre${!tab?' · R Reception · P Playground · G Gate':''}</div>
      <div class="vp-choice" aria-live="polite">
      ${selected && selected.level===tab
       ? `<div><small>${same(selected,target)?'Guidance active':floorName(tab)}</small><strong>${esc(selected.title)}</strong></div>
         <button type="button" data-guide>Guide me ${arrow}</button>`
       : '<span>Choose a destination for walking directions.</span>'}
      </div>
      <div class="vp-rooms">${visible.map((d,i)=>`<button type="button" aria-pressed="${!!same(d,selected)}" data-point="${i}"><b>${esc(d.number)}</b><span>${esc(d.title)}</span>${arrow}</button>`).join('')}</div>`
  }
  function pathTo(d){
    const path=[[x,z>0?outZ(z):z]]
    if(z>0)path.push([0,outZ(z)])
    if(z>0 && d.z<0)path.push([0,-2])
    if(z<-8 && Math.abs(x)>8) {
      const doorway=byLevel[tab].find(r=>Math.abs(r.x-x)<=8)
      if(doorway){
        if(doorway.x===d.x) return ''
        path.push([doorway.x,z],[doorway.x,-2])
      }
    } else if(z<0)path.push([x,-2])
    if(d.z>0){
      if(z<=0)path.push([0,-2],[0,0])
      path.push([0,outZ(d.z)],[d.x,outZ(d.z)])
    }else path.push([d.x,-2],[d.x,d.z])
    return `<polyline points="${path.map(p=>p.join(',')).join(' ')}" stroke="#b6740c" stroke-width=".54" stroke-dasharray="1 .65" fill="none"/>`
  }
  function switchTab(i){
    tab=i
    selected=destinations.find(d=>same(d,target)&&d.level===i)
    update();tabs[i].focus({preventScroll:true})
  }
  function tap(e){
    const b=e.target.closest('button')
    if(!b)return
    if(b.hasAttribute('data-stop'))return stop()
    if(b.hasAttribute('data-guide') && selected){
      const {level,x,z,title}=selected
      return route({level,x,z,title})
    }
    if(b.hasAttribute('data-floor'))return switchTab(+b.dataset.floor)
    if(b.hasAttribute('data-current'))return switchTab(current)
    if(b.hasAttribute('data-point')){
      selected=byLevel[tab].concat(quick)[+b.dataset.point]
      update()
      const guide=body.querySelector('[data-guide]')
      guide.focus({preventScroll:true})
      guide.scrollIntoView({block:'nearest'})
    }
  }
  function key(e) {
    if(e.target.getAttribute('role')!=='tab')return
    const next={ArrowLeft:(tab+4)%5,ArrowRight:(tab+1)%5,Home:0,End:4}[e.key]
    if(next!==undefined){e.preventDefault();switchTab(next)}
  }
  root.addEventListener('click',tap)
  root.addEventListener('keydown',key)
  update()
  return ()=>{root.removeEventListener('click',tap);root.removeEventListener('keydown',key);root.remove()}
}
