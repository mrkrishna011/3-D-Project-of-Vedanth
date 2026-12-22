// The concourse is continuous across all six doorways. Room shells and the
// vertical circulation core own the rear wall. Coordinates are floor-local metres.
window.buildHall = function buildHall(level, rooms) {
  const T=THREE, group=new T.Group(), obstacles=[], picks=[], PI=Math.PI;
  group.name='Concourse '+level;
  const navy='#142947',gold='#e7bd6d',chalk='#fff9e9',ink='#22354b',
    brass='#be9450',bronze='#856238',walnut='#784524',oak='#b47946',
    dark='#392a28',plaster='#ede5d4',sides=[-1,1];
  const floors=['Reception','Classrooms','Laboratories','Library & Study','Residences'];
  let seed=187;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const tex=(w,h,draw)=>{
    const c=document.createElement('canvas');c.width=w;c.height=h;
    draw(c.getContext('2d'),w,h);
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
    return t;
  };
  const matte=new T.MeshStandardMaterial({roughness:.73}),
    metal=new T.MeshStandardMaterial({roughness:.34,metalness:.22}),
    luminous=new T.MeshBasicMaterial({toneMapped:false}),
    wood=new T.MeshStandardMaterial({roughness:.56,map:tex(256,256,(g,w,h)=>{
      g.fillStyle='#fffefa';g.fillRect(0,0,w,h);
      for(let i=0;i<300;i++){
        g.fillStyle='rgba(85,43,16,'+rand()*.12+')';g.fillRect(rand()*w,0,rand()*2,h);
      }
    })});
  const boxGeo=new T.BoxGeometry(),sphereGeo=new T.SphereGeometry(1,12,8),
    cylinderGeo=new T.CylinderGeometry(1,1,1,20),batches=new Map(),tmp=new T.Object3D();
  function part(geo,x,y,z,w,h,d,tint,skin=matte,ry=0,rx=0,rz=0){
    const key=geo.id+' '+skin.id;
    if(!batches.has(key))batches.set(key,{geo,skin,list:[]});
    tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,ry,rz,'YXZ');
    tmp.updateMatrix();batches.get(key).list.push([tmp.matrix.clone(),tint]);
  }
  const box=(...args)=>part(boxGeo,...args);
  const ball=(...args)=>part(sphereGeo,...args);
  const post=(x,y,z,r,h,col,mat)=>part(cylinderGeo,x,y,z,r,h,r,col,mat);
  const shadow=new T.MeshBasicMaterial({map:tex(64,64,g=>{
    const blend=g.createRadialGradient(32,32,1,32,32,32);
    blend.addColorStop(0,'rgba(40,21,9,.69)');blend.addColorStop(.5,'rgba(52,30,13,.32)');blend.addColorStop(1,'rgba(49,28,12,0)');
    g.fillStyle=blend;g.fillRect(0,0,64,64);
  }),depthWrite:false,transparent:true});
  const quad=new T.PlaneGeometry();
  function solid(x,z,w,d){
    obstacles.push([x,z,w,d]);
    part(quad,x,.009,z,w*1.72,d*1.88,1,'#ffffff',shadow,0,-PI/2);
  }
  // All signs share one texture and one draw call. Reuse the same label
  // on projecting wings and lintels to keep the directory in sync.
  const labels=document.createElement('canvas');labels.width=2048;labels.height=2048;
  const g=labels.getContext('2d'),positions=[],uv=[],indices=[];
  function write(str,x,y,size,fill=chalk,limit=2000,align='center',font='Arial'){
    g.fillStyle=fill;g.font='bold '+size+'px '+font;g.textBaseline='middle';g.textAlign=align;g.fillText(str,x,y,limit);
  }
  function arrow(x,y,angle=0,r=45){
    g.save();g.translate(x,y);g.rotate(angle);g.scale(r/45,r/45);
    g.strokeStyle=gold;g.lineWidth=10;g.lineCap='round';g.lineJoin='round';
    g.beginPath();g.moveTo(-41,0);g.lineTo(40,0);g.moveTo(9,-32);g.lineTo(41,0);g.lineTo(9,32);g.stroke();g.restore();
  }
  function stamp(x,y,w,h,draw){
    g.save();g.translate(x,y);g.fillStyle=navy;g.fillRect(0,0,w,h);draw(w,h);g.restore();
    return (X,Y,Z,W,H,a=0)=>{
      const start=positions.length/3;
      for(const [i,j] of [[0,0],[1,0],[1,1],[0,1]]){
        const dx=(i-.5)*W;
        positions.push(X+dx*Math.cos(a),Y+(.5-j)*H,Z-dx*Math.sin(a));
        uv.push((x+2+i*(w-4))/2048,1-(y+2+j*(h-4))/2048);
      }
      indices.push(start,start+2,start+1,start,start+3,start+2);
    };
  }
  // Long inlaid terrazzo floor with window light, edge shading and twin guide rails.
  const stone=tex(1024,512,(ctx,w,h)=>{
    ctx.fillStyle='#ddd3c3';ctx.fillRect(0,0,w,h);
    for(let j=0;j<8;j++)for(let i=0;i<16;i++){
      ctx.fillStyle='rgba(82,53,25,'+rand()*.059+')';ctx.fillRect(i*64,j*64,64,64);
      ctx.strokeStyle='#98856648';ctx.lineWidth=.7;ctx.strokeRect(i*64,j*64,64,64);
    }
    for(let i=0;i<11000;i++){
      ctx.fillStyle=rand()>.5?'#4531211c':'#fff8e140';
      ctx.fillRect(rand()*w,rand()*h,rand()*2,rand()*2);
    }
    for(const offset of [51,437]){
      ctx.fillStyle='#364350';ctx.fillRect(0,offset,w,8);
      ctx.fillStyle='#b18952';ctx.fillRect(0,offset-6,w,3);ctx.fillRect(0,offset+11,w,3);
    }
    const grad=ctx.createLinearGradient(0,h,0,50);
    grad.addColorStop(0,'rgba(255,250,208,.76)');grad.addColorStop(1,'rgba(255,242,216,0)');
    ctx.save();ctx.transform(1,-0,.32,1,-164,0);ctx.fillStyle=grad;
    for(let i=0;i<20;i++)ctx.fillRect(i*64,0,i%4?60:50,h);
    ctx.restore();
    for(let n=0;n<38;n++){
      ctx.fillStyle='#2f1a0906';ctx.fillRect(0,0,w,.062*n*n);ctx.fillRect(0,h,w,-.056*n*n);
    }
  });
  stone.wrapS=T.RepeatWrapping;stone.repeat.set(7,1);
  const slab=new T.Mesh(quad,new T.MeshStandardMaterial({map:stone,roughness:.45}));
  slab.position.set(0,0,-4);slab.rotation.x=-PI/2;slab.scale.set(112,8,1);group.add(slab);
  box(0,4.66,-4,112,.2,8,'#f8f6ed');
  for(const s of sides){
    box(s*56,2.29,-4,.22,4.58,8,plaster);
    box(s*56,.13,-4,.32,.26,8,walnut);
    // Window mullions, perimeter reveals and concealed lighting
    const dz=s<0?-7.41:-.59;
    box(0,4.365,dz,112,.39,1.18,oak,wood);
    box(0,4.255,dz-s*.574,112,.078,.065,'#ffdfa0',luminous);
    for(let k=-8;k<=8;k++)box(0,4.144,dz+k*.066,112,.057,.027,walnut);
    const width=level?56:54.67,ct=s*(56-width/2);
    box(ct,.19,-.077,width,.38,.132,plaster);
    box(ct,.375,-.101,width,.075,.2,oak,wood);
    box(ct,3.93,-.085,width,.48,.162,plaster);
    box(ct,3.68,-.092,width,.076,.19,ink);
    for(let x=1.34;x<56;x+=2.44){
      box(s*x,2.05,-.105,.09,3.49,.153,ink,metal);
      box(s*x,2.05,-.19,.028,3.38,.025,brass,metal);
    }
    if(!level)box(s*1.31,1.97,-.108,.115,3.95,.162,brass,metal);
  }
  for(let j=-13;j<=13;j++){
    const x=j*4;
    for(const s of sides){
      box(x,4.521,-4+s*1.73,3.944,.08,.169,walnut);
      box(x,4.458,-4+s*1.73,3.87,.05,.121,'#fff4ce',luminous);
    }
    if(j%2===0){
      // Ceiling cassette with control panel, fan grille and return slots
      box(x,4.465,-4,1.25,.16,1.25,'#c2bfae');
      box(x,4.375,-4,1.215,.075,1.215,'#fcfbf7');
      box(x,4.324,-4,1.086,.033,1.086,'#444448');
      box(x,4.306,-4,.88,.038,.88,'#f8f7f0');
      for(let i=-10;i<=10;i++)box(x,4.28,-4+i*.036,.7,.017,.015,'#8b8980');
      box(x+.487,4.297,-3.498,.114,.038,.032,'#59e38f',luminous);
    }else{
      box(x,4.54,-4,.35,.064,5.72,oak);
      for(const z of [-2.84,-4,-5.16])post(x,4.483,z,.102,.065,'#fff8cb',luminous);
    }
  }
  function planter(x,z){
    solid(x,z,.66,.66);
    post(x,.279,z,.324,.56,'#b2a38f');post(x,.547,z,.337,.048,brass,metal);
    post(x,.567,z,.297,.041,'#4d3825');
    for(let k=0;k<21;k++){
      const angle=2.39996*k,dx=Math.sin(angle),dz=Math.cos(angle),len=.28+rand()*.31;
      const tilt=(.26+rand()*.78);
      ball(x+dx*len*Math.sin(tilt),.54+len*Math.cos(tilt),z+dz*len*Math.sin(tilt),.083,len,.035,['#47603c','#748651','#405732','#638048'][k%4],matte,angle,tilt);
    }
  }
  function bench(x){
    solid(x,-.75,3.36,.98);
    box(x,.236,-.76,3.26,.317,.92,walnut,wood);
    box(x,.39,-.76,3.29,.042,.935,brass);
    for(let j=-1;j<=1;j++){
      box(x+j*1.05,.474,-.797,1.037,.17,.81,'#405469');
      box(x+j*1.05,.743,-.431,1.037,.576,.2,'#3b4c62',matte,0,.094);
    }
    for(const s of sides){
      box(x+s*1.615,.522,-.766,.144,.386,.932,oak,wood);
      box(x+s*1.615,.717,-.766,.149,.043,.943,brass);
      planter(x+s*2.48,-.795);
    }
  }
  for(const s of sides)for(const x of [8,24,40])bench(x*s);
  const doorLabel=(r,n)=>stamp((n%2)*1024,640+Math.floor(n/2)*232,1024,232,(w,h)=>{
    g.fillStyle=gold;g.fillRect(22,18,209,h-36);
    write(String(r.number),126,117,89,navy,187);
    write(r.title,628,117,79,chalk,738);
    g.strokeStyle=gold;g.lineWidth=3;g.strokeRect(8,8,w-16,h-16);
  });
  rooms.forEach((room,n)=>{
    const x=room.x,name=doorLabel(room,n),s=Math.sign(x);
    // A brass-lined wood surround leaves a clear 2.25 m opening.
    for(const side of sides){
      box(x+side*1.43,2.075,-7.788,.52,4.15,.286,walnut,wood);
      box(x+side*1.176,1.576,-7.633,.064,3.152,.074,brass,metal);
      for(let j=0;j<5;j++)box(x+side*(1.24+.097*j),1.569,-7.618,.047,3.14,.062,oak);
      box(x+side*1.676,2.074,-7.642,.057,4.148,.062,'#ffdda0',luminous);
    }
    box(x,3.651,-7.779,3.382,1.03,.31,walnut,wood);
    box(x,3.642,-7.56,3.56,.836,.155,brass,metal);
    name(x,3.642,-7.476,3.518,.794);
    box(x,.006,-7.66,2.31,.012,.542,brass,metal);
    box(x,.008,-7.66,2.27,.012,.463,navy);
    const flag=x-s*2.32;
    box(flag,2.86,-6.92,.093,.542,2.166,brass,metal);
    for(const sign of sides)name(flag+sign*.049,2.86,-6.92,2.133,.487,sign*PI/2);
    planter(x+s*2.69,-7.13);
    // Full-height fluted piers separate rooms and give the long axis visual rhythm.
    const col=x-s*7.96;
    box(col,2.19,-7.755,.86,4.38,.453,walnut,wood);
    for(let j=-4;j<=4;j++)box(col+j*.091,2.137,-7.503,.053,4.27,.059,oak);
    box(col,.262,-7.727,.971,.524,.57,ink);
    box(col,.526,-7.719,.98,.044,.588,brass,metal);
  });
  // End walls and hanging indexes double as return directions.
  const endGraphic=stamp(0,1344,640,640,(w,h)=>{
    if(window.crest?.naturalWidth)g.drawImage(window.crest,210,52,220,220);
    write('VEDANTH',320,341,90,gold,572,'center','Georgia');
    write('I I T   &   N E E T   A C A D E M Y',320,412,34,chalk,542);
    write(level?'FLOOR '+level:'GROUND FLOOR',320,534,54,gold,564);
    g.strokeStyle=gold;g.lineWidth=3;g.strokeRect(13,13,w-26,h-26);
  });
  for(const s of sides){
    endGraphic(s*55.86,2.18,-4,3.54,3.54,-s*PI/2);
    planter(55.11*s,-1.154);planter(55.11*s,-6.846);
    const entries=rooms.filter(r=>Math.sign(r.x)===s).sort((a,b)=>Math.abs(a.x)-Math.abs(b.x));
    const directory=stamp(s===-1?656:1352,1344,688,396,()=>{
      write(s===-1?'WEST WING':'EAST WING',46,62,49,gold,539,'left');arrow(617,66,-PI/2,33);
      entries.forEach((r,i)=>{
        write(String(r.number),52,162+i*87,41,gold,98,'left');
        write(r.title,177,162+i*87,47,chalk,458,'left');
      });
    });
    const back=stamp(s===-1?656:1352,1750,688,278,()=>{
      write(level?'Stairs & Lift':'Reception',295,95,76,chalk,500);
      write(level?'Ground floor & exit':'Main exit',295,204,52,gold,493);arrow(611,137,-PI/2,45);
    });
    box(s*11,3.19,-4,.121,1.53,2.677,brass,metal);
    for(const v of sides)post(s*11,4.194,-4+v*1.045,.022,.734,bronze);
    directory(s*10.933,3.19,-4,2.633,1.494,-s*PI/2);
    box(s*11.063,3.19,-4,.02,1.49,2.64,navy);
    back(s*11.083,3.19,-4,2.625,1.09,s*PI/2);
  }
  const board=stamp(0,0,2048,320,()=>{
    g.strokeStyle=brass;g.lineWidth=5;
    for(const x of [673,1375]){g.beginPath();g.moveTo(x,36);g.lineTo(x,284);g.stroke()}
    const titles=level?['West wing',floors[level],'East wing']:['Hostel','Academics','Dining Hall'];
    const subs=level?[rooms[2].number+' – '+rooms[0].number,'Stairs or lift',rooms[3].number+' – '+rooms[5].number]:['Seminar Hall','Stairs or lift','Admissions'];
    for(const [i,x] of [391,1024,1657].entries()){
      write(titles[i],x,113,91,chalk,i===1?605:446);
      write(subs[i],x,229,66,gold,i===1?503:465);
    }
    arrow(83,158,PI,51);arrow(1965,158,0,51);
  });
  box(0,3.047,-6.656,5.296,.874,.178,brass,metal);
  board(0,3.047,-6.561,5.24,.822);
  const reverse=stamp(1024,327,1024,304,()=>{
    write(level?'Return to lobby':'Main exit',480,106,100,chalk,752);
    write(level?'Stairs or lift':'Campus grounds',480,228,70,gold,754);
    arrow(915,155,-PI/2,61);
  });
  box(0,3.047,-6.755,5.241,.821,.03,navy);
  reverse(0,3.047,-6.779,2.76,.817,PI);
  for(const s of sides)post(s*2.248,4.012,-6.664,.026,1.115,bronze);
  if(level===0){
    // Curved-edge, slatted welcome counter, cut brass lettering and desk fittings.
    solid(0,-5.198,4.184,1.246);
    const plate=stamp(0,327,1018,304,()=>{
      if(window.crest?.naturalWidth)g.drawImage(window.crest,44,32,240,240);
      write('VEDANTH',640,110,119,gold,643,'center','Georgia');
      write('R E C E P T I O N',640,229,57,chalk,606);
    });
    for(const s of sides){
      post(s*1.571,.53,-5.193,.469,1.05,walnut,wood);
      post(s*1.571,1.073,-5.193,.515,.092,chalk);
      post(s*1.571,.984,-5.193,.506,.065,brass,metal);
      for(let i=0;i<15;i++){
        const a=PI*i/14;
        post(s*(1.57+.465*Math.sin(a)),.552,-5.193+.461*Math.cos(a),.034,.832,oak);
      }
    }
    box(0,.53,-5.193,3.16,1.05,.928,walnut,wood);
    for(let i=-16;i<=16;i++)box(i*.09,.538,-4.713,.045,.826,.054,oak);
    box(0,.08,-5.193,3.27,.166,.99,navy);
    box(0,.984,-5.193,3.175,.065,1.016,brass,metal);
    box(0,1.073,-5.193,3.175,.092,1.033,chalk);
    box(0,.548,-4.674,2.341,.721,.092,brass,metal);
    plate(0,.548,-4.615,2.286,.674);
    for(const s of sides){
      const x=s*1.096;
      box(x,.845,-5.861,1.01,.062,.586,oak);
      box(x,1.218,-5.549,.067,.216,.079,ink);
      box(x,1.427,-5.549,.633,.35,.041,ink);
      box(x,1.427,-5.516,.055,.036,.031,gold);
      box(x,1.427,-5.576,.592,.316,.014,'#6295b5',luminous);
      box(x,.893,-6,.391,.026,.136,ink);
      const skin=s===1?'#ae6f49':'#965735',hair='#302020',faceX=x*.67;
      solid(faceX,-6.303,.52,.522);
      for(const side of sides){
        const leg=faceX+side*.102;
        post(leg,.484,-6.286,.079,.87,'#384358');
        ball(leg,.068,-6.225,.084,.073,.154,dark);
        ball(faceX+side*.207,1.197,-6.269,.078,.209,.084,ink,matte,0,-.214,side*.139);
        ball(faceX+side*.209,1.022,-6.096,.066,.069,.184,ink);
        ball(faceX+side*.206,1.027,-5.922,.066,.038,.079,skin);
      }
      ball(faceX,1.113,-6.308,.233,.362,.166,ink);
      post(faceX,1.439,-6.302,.065,.165,skin);
      ball(faceX,1.337,-6.16,.056,.09,.028,chalk);
      box(faceX,1.294,-6.124,.026,.107,.012,navy);
      ball(faceX,1.358,-6.126,.021,.025,.015,navy);
      box(faceX+.115,1.25,-6.17,.076,.04,.016,gold);
      ball(faceX,1.602,-6.28,.121,.157,.132,skin);
      ball(faceX,1.685,-6.323,.13,.104,.154,hair);
      for(const side of sides){
        ball(faceX+side*.042,1.61,-6.157,.011,.007,.008,dark);
        ball(faceX+side*.043,1.642,-6.161,.024,.005,.007,hair);
        ball(faceX+side*.118,1.583,-6.28,.016,.027,.021,skin);
        if(s<0)ball(faceX+side*.112,1.565,-6.337,.054,.18,.085,hair);
      }
      if(s<0)ball(faceX,1.552,-6.399,.137,.221,.116,hair);
      ball(faceX,1.58,-6.149,.015,.024,.019,skin);
      ball(faceX,1.545,-6.16,.023,.005,.007,'#6b3427');
    }
    for(let k=0;k<4;k++)box(.19,1.13+k*.014,-5.121,.342,.014,.234,k%2?chalk:navy,matte,-.17);
    box(.021,1.147,-5.146,.012,.017,.169,gold,metal,.202);
    for(const s of sides){
      post(s*1.671,1.232,-5.163,.083,.229,chalk);
      for(let i=0;i<9;i++){
        const a=2.4*i;
        ball(s*1.671+.072*Math.sin(a),1.371+rand()*.082,-5.163+.073*Math.cos(a),.047,.109,.026,i%2?'#778445':'#416338',matte,a,.709);
      }
    }
    const hit=new T.Mesh(boxGeo,new T.MeshBasicMaterial({visible:false}));
    hit.position.set(0,.858,-5.232);hit.scale.set(4.15,1.69,1.211);group.add(hit);
    picks.push({object:hit,action:'reception'});
  }
  const surface=new T.BufferGeometry();
  surface.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  surface.setAttribute('uv',new T.Float32BufferAttribute(uv,2));surface.setIndex(indices);
  const atlas=new T.CanvasTexture(labels);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=8;
  group.add(new T.Mesh(surface,new T.MeshBasicMaterial({map:atlas,toneMapped:false})));
  const colour=new T.Color();
  for(const {geo,skin,list} of batches.values()){
    const batch=new T.InstancedMesh(geo,skin,list.length);
    list.forEach(([matrix,tint],i)=>{batch.setMatrixAt(i,matrix);batch.setColorAt(i,colour.set(tint))});
    group.add(batch);
  }
  return {group,obstacles,picks};
};
