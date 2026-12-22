/* Interior kit. One unit = one metre. Group-local coordinates put the entry at +Z.
 * A small set of instanced primitives share generated surface textures. Shadows,
 * window washes and contact occlusion are baked into the floor when it is built.
 */
window.buildRoom = function buildRoom(id,variant=0) {
  const T = window.THREE, group = new T.Group(), obstacles = [], picks = [];
  const displays = [], lamps = [], wardrobes = [], beds=[], taps=[];
  const stage = id === 'seminar', cafe = id === 'dining', bedroom = id === 'hostel';
  const classroom = id === 'mpc' || id === 'bipc', evening = id === 'study';
  const wash = id === 'wash', showers = wash && variant===4;
  const H = stage ? 4.6 : 4.45, both = [-1,1], PI = Math.PI;
  const navy = '#142949', ink = '#253347', gold = '#e0b968', cream = '#faedd9';
  const white = '#f8f7f0', silver = '#afb1ae', wood = '#bb8351', oak = '#e7b980', walnut = '#7d492e';
  const black = '#292826', charcoal = '#42464c', brass = '#ab8045';
  const palette = ['#36617b', '#9d4236', '#5c7571', '#937a69', '#cba660', '#304362', '#7a5145', '#dad3bc'];
  let seed = 9327 + variant * 71;
  const rand = () => ((seed = (Math.imul(1664525,seed)+1013904223) >>> 0) / 4294967296);
  const choose = arr => arr[Math.floor(rand()*arr.length)];
  const ob = (x,z,w,d) => obstacles.push([x,z,w,d]);
  const plane = new T.PlaneGeometry(), cube = new T.BoxGeometry();
  function paint(w,h,fn) {
    const c = document.createElement('canvas');
    c.width=w; c.height=h;
    fn(c.getContext('2d'),w,h);
    const map = new T.CanvasTexture(c);
    map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=4;
    return map;
  }
  const lit = config => new T.MeshStandardMaterial(config);
  const basic = config => new T.MeshBasicMaterial({toneMapped:false, ...config});
  const base = lit({roughness:.72}), chrome = lit({roughness:.3,metalness:.29});
  const glass = basic({transparent:true,color:0xbde5ef,opacity:.16,depthWrite:false});
  const glow = basic({}), invisible = basic({visible:false});
  const grain = lit({map:paint(512,256,(ctx,w,h)=>{
    ctx.fillStyle='#fdfdfd'; ctx.fillRect(0,0,w,h);
    for(let i=0;i<1000;i++){
      const v=rand()*h;
      ctx.strokeStyle='rgba(73,35,15,'+(rand()*.09)+')';
      ctx.lineWidth=.5+rand()*1.4; ctx.beginPath(); ctx.moveTo(0,v);
      ctx.bezierCurveTo(130,v+8*Math.cos(v*.12),300,v-4*Math.sin(v*.12),w,v);
      ctx.stroke();
    }
  }),roughness:.5});
  const dict = new Map(), pieces = {
    box:cube, sphere:new T.SphereGeometry(1,12,9), tube:new T.CylinderGeometry(1,1,1,14),
    cone:new T.CylinderGeometry(.58,1,1,16), shade:new T.CylinderGeometry(.85,1,1,24)
  };
  function mesh(geo,mat,x,y,z,w,h,d,ry=0,parent=group){
    const m = new T.Mesh(geo,mat); m.scale.set(w,h,d); m.position.set(x,y,z); m.rotation.y=ry; parent.add(m);
    return m;
  }
  function part(shape,x,y,z,w,h,d,color,m=base,ry=0,rx=0,rz=0){
    const key = shape + m.uuid;
    if(!dict.has(key)) dict.set(key,{shape,m,list:[]});
    const q = ry?.isQuaternion ? ry : new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ'));
    const matrix = new T.Matrix4().compose(new T.Vector3(x,y,z), q, new T.Vector3(w,h,d));
    dict.get(key).list.push([matrix, color]);
  }
  const box = (...a) => part('box',...a);
  const ball = (x,y,z,rx,ry,rz,color,az=0,ax=0,roll=0) => part('sphere',x,y,z,rx,ry,rz,color,base,az,ax,roll);
  const cyl = (x,y,z,r,h,c,m=base,shape='tube') => part(shape,x,y,z,r,h,r,c,m);
  function line(a,b,r,c,m=base){
    const d = new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize());
    part('tube',(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,r,d.length(),r,c,m,q);
  }
  function pick(x,y,z,w,h,d,action='primary'){
    const object=mesh(cube,invisible,x,y,z,w,h,d);
    picks.push({object,action});return object;
  }
  function face(x,y,z,w,h,map,ry=0){
    return mesh(plane,basic({map,transparent:true,alphaTest:.03}),x,y,z,w,h,1,ry);
  }
  function sign(text,x,y,z,w,h,bg=navy,fg=white,ry=0){
    const ww=Math.max(256,Math.min(1024,Math.ceil(w*172))), hh=Math.max(48,Math.floor(ww*h/w));
    const map=paint(ww,hh,(c,W,B)=>{
      if(bg){c.fillStyle=bg;c.fillRect(0,0,W,B)}
      c.fillStyle=fg; c.textAlign='center'; c.textBaseline='middle';
      const px=Math.min(B*.59,1.66*W/text.length);
      c.font='bold '+px+'px Arial'; c.fillText(text,W/2,B*.53,W*.92);
    });
    return face(x,y,z,w,h,map,ry);
  }
  function crest(c,x,y,d){
    if(window.crest?.naturalWidth) c.drawImage(window.crest,x-d/2,y-d/2,d,d);
    else {
      c.strokeStyle=gold;c.lineWidth=d*.025;c.beginPath();c.arc(x,y,d*.46,0,Math.PI*2);c.stroke();
      c.textAlign='center'; c.fillStyle=gold;c.font='bold '+d*.59+'px Georgia';c.fillText('V',x,y+d*.19);
    }
  }
  function brand(x,y,z,w,h,tag){
    return face(x,y,z,w,h,paint(1536,Math.round(1536*h/w),(c,W,B)=>{
      const d=Math.min(B*.39,W*.21);
      c.fillStyle=navy;c.fillRect(0,0,W,B);
      c.strokeStyle=brass;c.lineWidth=2;c.strokeRect(15,15,W-30,B-30);
      crest(c,W/2,B*.26,d);
      c.textAlign='center';c.fillStyle=gold;c.font='bold '+B*.187+'px Georgia';c.fillText('VEDANTH',W/2,B*.64,W*.88);
      c.fillStyle=cream;c.font='bold '+B*.062+'px Arial';c.fillText('I I T   &   N E E T   A C A D E M Y',W/2,B*.744,W*.85);
      c.font='italic '+B*.077+'px Georgia';c.fillText(tag,W/2,B*.9,W*.87);
    }));
  }
  let floor;
  const rug = stage || id==='library';
  const map=paint(768,864,(c,W,B)=>{
    floor=c; c.scale(48,48);c.translate(8,9);
    c.fillStyle=wash?'#c2d3d2':stage?'#352633':rug?'#877364':bedroom?'#dbc4a3':'#d7cfc1';c.fillRect(-8,-9,16,18);
    for(let r=-9;r<9;r++)for(let f=-8;f<8;f++){
      c.fillStyle='rgba(90,62,48,'+(rand()*.049)+')'; c.fillRect(f,r,1,1);
      c.strokeStyle='rgba(46,33,18,.12)';c.lineWidth=.007;c.strokeRect(f,r,1,1);
    }
    for(let i=0;i<9000;i++){
      c.fillStyle='rgba(55,39,31,'+rand()*(rug?.2:.07)+')';c.fillRect(rand()*16-8,rand()*18-9,.021,.021);
    }
    if(!stage&&!evening){
      for(let j=-8;j<9;j+=3){
        c.save(); c.transform(1,-.32,0,1,-8,j);
        const g=c.createLinearGradient(0,0,11,0); g.addColorStop(0,'rgba(255,254,224,.67)');g.addColorStop(1,'rgba(255,249,225,0)');
        c.fillStyle=g;
        for(let p=0;p<3;p++)c.fillRect(0,p*.84,11,.78);
        c.restore();
      }
    }
    for(let i=0;i<18;i++){
      c.strokeStyle='rgba(73,44,27,.043)';c.lineWidth=.015*Math.pow(i,1.8);c.strokeRect(-8,-9,16,18);
    }
  });
  function shade(x,z,w,d,opacity=.15){
    floor.save(); floor.translate(x,z);floor.scale(w,d);
    const g=floor.createRadialGradient(0,0,.2,0,0,.78);
    g.addColorStop(0,'rgba(35,19,12,'+opacity+')'); g.addColorStop(1,'rgba(35,19,12,0)');
    floor.fillStyle=g;floor.fillRect(-1,-1,2,2);floor.restore();
  }
  function solid(x,z,w,d){
    ob(x,z,w,d);shade(x+.12,z-.06,w*1.12,d*1.25,.33);
  }
  mesh(plane,lit({map,roughness:.54}),0,0,0,16,18,1).rotation.x=-PI/2;
  box(0,H+.1,0,16,.2,18,stage?'#332e37':cafe?'#bcb5a8':'#eeeae0');
  box(0,H/2,-9.1,16,H,.2,stage?'#482e27':'#e9e0ce',stage?grain:base);
  box(0,.09,-8.96,16,.18,.08,walnut);
  // The concourse is a shared, walkable space. This room ends at the sliding leaves.
  const doorLeaves=[];
  const frost=basic({map:paint(128,256,(ctx,w,h)=>{
    const sky=ctx.createLinearGradient(0,0,12,h);
    sky.addColorStop(0,evening?'#254569':'#b9d1de');
    sky.addColorStop(.58,evening?'#5c7694':'#e2eff0');
    sky.addColorStop(1,evening?'#323f52':'#bacdc4');
    ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
    for(let j=0;j<20;j++){
      const x=rand()*w, y=h*(.74+.31*rand()), radius=36*rand()+15;
      const fade=ctx.createRadialGradient(x,y,0,x,y,radius);
      fade.addColorStop(0,'rgba(64,111,69,.21)');fade.addColorStop(1,'rgba(60,100,78,0)');
      ctx.fillStyle=fade;ctx.fillRect(0,0,w,h);
    }
    ctx.fillStyle='rgba(255,255,255,.13)';
    for(let j=0;j<w;j+=3)ctx.fillRect(j,0,1,h);
  })});
  for (const s of both) {
    const finish = stage?walnut:wood;
    box(s*4.61,H*.5,9,6.78,H,.19,stage?walnut:cream,stage?grain:base);
    if(classroom||evening||stage){
      for(let j=0;j<4;j++){
        box(s*(2.12+1.549*j),H*.5,8.817,1.334,H*.587,.101,stage?'#653426':'#cbbba5',stage?grain:base);
      }
      if(!stage)poster(s*4.59,H*.5,8.733,1.6,2.023,s>0,PI);
    }
    box(s*1.2,1.6,9,.15,3.2,.22,finish,grain);
    const leaf=new T.Group();group.add(leaf);doorLeaves.push(leaf);
    const pane=lit({color:stage?walnut:wash?'#bdd7d6':'#87abb4',metalness:.13,transparent:!stage&&!wash,opacity:stage||wash?1:.27});
    mesh(cube,pane,0,1.54,0,1.18,3,.06,0,leaf);
    const rail=lit({color:stage?gold:charcoal});
    for (const f of both) mesh(cube,rail,f*.555,1.55,0,.065,3.1,.085,0,leaf);
    for(const y of [.055,3.04])mesh(cube,rail,0,y,0,1.17,.09,.085,0,leaf);
    mesh(cube,lit({color:gold}),-s*.43,1.31,.081,.04,.64,.07,0,leaf);
    box(s*7.99,.33,0,.22,.66,18,cream);
    box(s*7.95,.075,0,.2,.15,18,walnut);
    box(s*7.99,H-.34,0,.22,.68,18,cream);
    if(!stage){
      // Solid safety panel behind each frosted bay prevents gaps and cross-room views.
      box(s*7.997,H/2,0,.005,H,18,white);
      for(let j=-9;j<9;j+=3){
        box(s*7.99,H/2,j+.17,.33,H,.39,cream);
        box(s*7.98,H/2,j+1.65,.025,H-1.25,2.65,white,frost);
        for(let n=0;n<(wash?26:5);n++)box(s*7.848,H-.88-.118*n,j+1.65,.058,.089,2.616,wash?'#c0d7db':oak,base,0,0,s*.36);
        box(s*7.88,.69,j+1.65,.36,.07,2.66,oak,grain);
        for(let t=0;t<4;t++)box(s*7.886,H/2,j+.37+t*.87,.091,H-1.25,.055,t%3?white:silver,chrome);
        box(s*7.871,H-1.33,j+1.65,.1,.053,2.65,white);
        box(s*7.81,H-.74,j+1.65,.18,.13,2.75,white);
        if(bedroom||evening)for(let t=0;t<6;t++)
          box(s*(7.65-.06*(t%2)),H*.5,j+.19+t*.1,.12,H-.8,.12,evening?'#38516d':'#b4a18d');
      }
    } else {
      box(s*8,H/2,0,.2,H,18,walnut,grain);
      for(let j=0;j<18;j++){
        box(s*7.809,H/2,j-8.5,.26,H-.4,.94,j%3===1?'#85503a':'#693c2c',grain);
        if(j%3===2)box(s*7.66,H/2,j-8.1,.04,H-1,.02,'#ffe299',glow);
      }
    }
    box(s*7.58,H-.22,0,.88,.44,18,finish,grain);
    box(s*7.123,H-.36,0,.016,.032,18,'#ffeab6',glow);
  }
  box(0,(H+3.1)*.5,9,2.5,H-3.1,.22,walnut,grain);
  box(0,3.55,8.844,2.32,.511,.116,navy);
  sign('EXIT   /   CORRIDOR',0,3.55,8.772,2.25,.459,navy,gold,PI);
  box(0,3.277,8.844,2.31,.022,.116,'#ffe4b5',glow);
  if(!stage&&!cafe){
    for(let j=-8;j<9;j++) box(0,H-.003,j,16,.01,.016,'#beb9b0');
    for(let j=-7;j<8;j++) box(j,H-.003,0,.016,.01,18,'#beb9b0');
  }
  function cassette(x,z,drop){
    const y=H-drop;
    box(x,y+.17,z,1.1,.3,1.1,silver,chrome);
    box(x,y,z,1.26,.09,1.26,white);box(x,y-.049,z,1.08,.02,1.08,charcoal);
    box(x,y-.058,z,.965,.023,.965,white);
    for(let i=-11;i<12;i++)box(x,y-.073,z+i*.034,.79,.015,.016,'#746f66');
    if(drop>.48)for(const s of both) line([x+s*.46,H,z],[x+s*.46,y,z],.02,black);
  }
  // Dedicated split systems and ceiling cassettes. The remote affects the two local displays.
  const acPanels=paint(192,100,()=>{});
  function setAC(temp){
    const c=acPanels.image.getContext('2d');
    c.fillStyle='#152835';c.fillRect(0,0,192,100);
    c.fillStyle='#b1ffec';c.font='600 66px Arial';c.textAlign='center';c.textBaseline='middle';
    c.fillText(temp===null||temp===false?'OFF':Math.round(temp)+'°C',96,54,182);
    acPanels.needsUpdate=true;
    for(const fin of displays)fin.rotation.x=temp===null||temp===false?0:-.65;
  }
  function splitAC(x,y,z){
    box(x,y,z,2.22,.514,.374,'#e7e3dc');
    box(x,y+.028,z+.173,2.205,.372,.117,white);
    box(x,y-.151,z+.21,2.094,.095,.036,'#313f4a');
    const fin=mesh(cube,lit({color:0xd8dad7}),x,y-.184,z+.262,2.07,.035,.143);
    displays.push(fin);
    for(const t of both)box(x+t*.491,y-.136,z+.237,.019,.077,.019,silver);
    box(x,y+.216,z+.112,1.952,.016,.027,'#9a9b9d');
    face(x+.773,y+.041,z+.239,.337,.168,acPanels);
    box(x-.813,y+.04,z+.239,.243,.03,.005,'#829093');
    pick(x,y,z+.05,2.245,.6,.545,'ac');
  }
  for(const s of both){
    splitAC(s*(stage?5.846:5.39),stage?4.13:id==='reception'?3.89:3.57,stage?-8.217:-8.109);
    for(const z of [-5,1,6]) cassette(s*3.5,z,cafe?.81:.25);
  }
  setAC(23);
  for(const x of [-5.5,0,5.5])for(let z=-7.5;z<=8;z+=3){
    if(cafe) continue;
    if(stage||bedroom){
      cyl(x,H-.063,z,.16,.11,black); cyl(x,H-.125,z,.133,.022,'#ffe9b5',glow);
    } else {
      box(x,H-.04,z,1.99,.08,.44,'#c8bcae'); box(x,H-.088,z,1.94,.014,.39,'#fffff5',glow);
    }
  }

  function plant(x,z,k=1){
    solid(x,z,.62,.62);
    cyl(x,.285,z,.29,.57,'#c2b3a3',base,'shade');
    cyl(x,.562,z,.263,.03,black);
    for(let i=0;i<22;i++){
      const dir=2.39996*i, r=(.1+.33*rand())*k, a=x+r*Math.cos(dir), b=z+r*Math.sin(dir);
      const h=.54+k*(.38+rand()*.93);
      line([x,.55,z],[a,h,b],.009,'#546129');
      ball(a,h,b,.099,.282,.042,choose(['#466534','#658542','#808d3a','#31543f']),-dir,0,-r*1.89);
    }
  }
  function table(x,z,w,d,top=oak,y=.76){
    box(x,y-.035,z,w,.07,d,top,top===oak||top===wood?grain:base);
    box(x,y-.108,z,w-.15,.09,d-.13,walnut,grain);
    for(const s of both)for(const t of both){
      const a=x+s*(w/2-.13), b=z+t*(d/2-.12);
      box(a,(y-.08)/2,b,.066,y-.08,.066,ink,chrome);
      shade(a,b,.27,.23,.44);
    }
    solid(x,z,w,d);
  }
  function notebook(x,z,y=.76){
    const c=choose(palette);
    box(x,y+.012,z,.344,.021,.264,c,base,.13);
    box(x,y+.028,z,.329,.02,.252,white,base,.13);
    box(x,y+.04,z,.005,.003,.25,'#bcb2a9',base,.13);
    for(let j=-4;j<=4;j++)box(x,y+.04,z+.02*j,.29,.002,.001,silver,base,.13);
    box(x+.108,y+.048,z-.018,.008,.01,.175,ink,base,.58);
    shade(x,z,.53,.45,.11);
  }
  function laptop(x,z,y=.76,large=false){
    const k=large?1.55:1;
    const w=.39*k, h=.24*k;
    box(x,y+.016,z,w,.034,.28*k,silver,chrome);
    box(x,y+.035,z-.031*k,w*.9,.005,.132*k,black);
    box(x,y+h*.55,z-.155*k,w,h,.021,black,base,0,-.2);
    box(x,y+h*.55,z-.142*k,w-.021,h-.022,.008,'#476d97',glow,0,-.2);
    for(let l=0;l<6;l++)box(x-.049*k,y+h*.74-.018*l*k,z-.14*k+.0036*l*k,.232*k*rand(),.004,.002,'#e4e9ec',glow);
  }
  function chair(x,z,dir=1,padded=false){
    const w=padded?.61:.48, c=padded?'#903d32':'#455668';
    for(const s of both)for(const t of both){
      box(x+s*w*.39,.225,z+t*.195,.031,.45,.031,black,chrome);
    }
    box(x,.435,z,w,.086,.491,c);
    box(x,.72,z+dir*.234,w,.499,.083,c,base,0,dir*.095);
    for(const s of both)box(x+s*(w*.5-.03),.633,z,.04,.052,.38,padded?walnut:black);
    shade(x,z,.8,.88,.38);
    ob(x,z,w,.57);
  }
  function person(x,z,{dir=1,standing=false,teacher=false,coat=false}={}){
    const skin=choose(['#aa6847','#bf7950','#88492e','#9b5d44','#73452f']);
    const hair=choose(['#26201e','#241a18','#1a1518']), jacket=coat?'#f3f3eb':teacher?'#116263':choose(['#233451','#1e3248','#203058']);
    const foot=standing?.84:.497, neck=foot+.58, top=neck+.158;
    const a=rand()*.11-.055;
    const leg=teacher?'#394a41':choose(['#444957','#3b4550','#35354a']);
    for(const s of both){
      const xx=x+s*.10;
      if(!standing) line([xx,foot,z],[xx,.478,z-dir*.327],.082,leg);
      line([xx,standing?foot:.478,z-dir*(standing?0:.327)],[xx,.09,z-dir*(standing?.05:.31)],.073,leg);
      ball(xx,.073,z-dir*(standing?.083:.37),.077,.063,.15,'#26211e');
      const shoulder=[x+s*.175,neck-.126,z];
      const elbow=[x+s*.25,neck-.375,z-dir*.091];
      const hand=[x+s*.17,standing?neck-.42:.82,z-dir*(standing?.285:.395)];
      ball(...shoulder,.092,.095,.098,jacket);
      line(shoulder,elbow,.08,jacket); ball(...elbow,.08,.08,.08,jacket);
      line(elbow,hand,.062,jacket); ball(...hand,.046,.042,.072,skin);
    }
    cyl(x,neck,z,.064,.165,skin);
    ball(x,neck-.29,z,.211,.314,.142,jacket);
    ball(x,foot+.04,z,.19,.112,.129,jacket);
    ball(x,neck-.118,z-dir*.11,.07,.084,.023,white);
    box(x,neck-.17,z-dir*.14,.033,.13,.014,navy);
    ball(x+.112,neck-.192,z-dir*.124,.02,.023,.009,gold);
    const fx=x+a,b=z-dir*(standing?.018:.047);
    ball(fx,top,b,.115,.146,.12,skin);
    for(const s of both){
      ball(fx+s*.111,top,b,.018,.028,.017,skin);
      ball(fx+s*.043,top+.006,b-dir*.111,.013,.006,.006,hair);
    }
    ball(fx,top-.025,b-dir*.112,.016,.024,.019,skin);
    ball(fx,top+.089,b+dir*.029,.126,.091,.137,hair);
    ball(fx,top+.03,b+dir*.067,.122,.124,.092,hair);
    if(rand()>.53){
      ball(fx,top-.015,b+dir*.127,.073,.081,.073,hair);
      ball(fx,top-.14,b+dir*.159,.06,.176,.049,hair,0,-dir*.224);
    }
    if(standing)solid(x,z,.55,.48);
  }
  const lightPool=bedroom&&basic({transparent:true,depthWrite:false,blending:T.AdditiveBlending,map:paint(96,96,c=>{
    let halo=c.createRadialGradient(48,48,2,48,48,48);
    halo.addColorStop(0,'rgba(255,215,111,.48)');halo.addColorStop(.68,'rgba(255,183,59,.18)');halo.addColorStop(1,'rgba(241,176,57,0)');
    c.fillStyle=halo;c.fillRect(0,0,96,96);
  })});
  function lamp(x,z,y=.76,target){
    cyl(x,y+.016,z,.1,.03,brass,chrome); cyl(x,y+.23,z,.014,.45,brass,chrome);
    cyl(x,y+.445,z,.147,.136,'#48776f',base,'cone');
    if(!target){cyl(x,y+.374,z,.132,.015,'#fff2c9',glow);return}
    const bulb=basic({color:'#fff4ac'});
    mesh(pieces.tube,bulb,x,y+.374,z,.132,.023,.132);
    const pool=mesh(plane,lightPool,x,y+.005,z,.704,.70,1);pool.rotation.x=-PI/2;
    lamps.push({target,bulb,pool});
  }
  function poster(x,y,z,w,h,bio,rotation=0){
    const texture=paint(768,964,(c,W,B)=>{
      c.fillStyle=cream;c.fillRect(0,0,W,B);
      c.fillStyle=navy;c.font='bold 60px Arial';c.fillText(bio?'CELL BIOLOGY':'WAVE MOTION',56,114);
      c.fillStyle=brass;c.fillRect(57,159,597,3);
      for(let i=0;i<6;i++){
        c.fillStyle='#645c52';c.fillRect(58,736+i*23,500+rand()*154,9);
      }
      c.strokeStyle='#2c897f';c.lineWidth=9;
      if(bio){
        c.fillStyle='#c7dec7';c.beginPath();c.ellipse(376,443,288,215,.09,0,2*PI);c.fill();c.stroke();
        c.fillStyle='#40618c';c.beginPath();c.arc(327,402,89,0,2*PI);c.fill();
        for(let p=0;p<10;p++){
          c.fillStyle=choose(palette);c.beginPath();c.ellipse(377+203*Math.cos(.63*p),449+151*Math.sin(.63*p),48,14,.63*p,0,PI*2);c.fill();
        }
      }else{
        for(let i=0;i<3;i++){
          c.strokeStyle=palette[i];c.beginPath();
          for(let j=60;j<712;j++)c.lineTo(j,435+Math.sin(j*(.004+i*.012))*158);
          c.stroke();
        }
      }
    });
    face(x,y,z,w,h,texture,rotation);
  }
  function board(x,z,bio,w=6.8,h=2.55){
    box(x,2.23,z-.081,w+.178,h+.17,.134,black);
    const map=paint(1728,660,(c,W,B)=>{
      c.fillStyle='#122a47';c.fillRect(0,0,W,B);
      c.strokeStyle='#244568';c.lineWidth=1;c.beginPath();
      for(let i=0;i<W;i+=44){c.moveTo(i,0);c.lineTo(i,B)}
      for(let i=0;i<B;i+=44){c.moveTo(0,i);c.lineTo(W,i)}
      c.stroke();
      c.fillStyle=gold;c.font='bold 28px Arial';c.fillText('CLASS '+(variant===1?'12':'11')+'     •     '+(bio?'BiPC   /   NEET     •     BIOLOGY':'MPC   /   IIT-JEE     •     PHYSICS'),85,104);
      c.fillStyle=white;c.font='bold 80px Georgia';c.fillText(bio?'The plant cell':'Projectile motion',81,235);
      c.fillStyle='#c6e0ef';c.font='38px Arial';
      c.fillText(bio?'Cell wall  ·  Nucleus  ·  Vacuole':'x = v₀ t cos θ',85,350);
      c.fillText(bio?'Cytoplasm  ·  Chloroplast':'y = v₀ t sin θ − ½ gt²',85,413);
      c.fillStyle=gold;c.font='bold 29px Arial';c.fillText('EXPLORE THE MODEL    →',85,566);
      if(!bio){
        c.strokeStyle=white;c.lineWidth=3;c.beginPath();c.moveTo(879,109);c.lineTo(879,538);c.lineTo(1630,538);c.stroke();
        c.strokeStyle='#65d1cd';c.lineWidth=7;c.beginPath();c.moveTo(880,536);c.quadraticCurveTo(1240,-246,1600,536);c.stroke();
        for(let i=0;i<7;i++){c.fillStyle=gold;c.beginPath();c.arc(880+i*120,536-1564*i/6*(1-i/6),14,0,2*PI);c.fill()}
      }else{
        c.fillStyle='#7db696';c.strokeStyle='#d8e8ad';c.lineWidth=16;
        c.beginPath();c.ellipse(1250,330,341,226,-.1,0,PI*2);c.fill();c.stroke();
        c.fillStyle='#a9e0e0';c.beginPath();c.ellipse(1357,329,153,125,-.24,0,PI*2);c.fill();
        c.fillStyle='#745781';c.beginPath();c.arc(1106,309,92,0,PI*2);c.fill();
        c.fillStyle='#ca88b5';c.beginPath();c.arc(1106,318,45,0,PI*2);c.fill();
        for(let i=0;i<10;i++){
          c.fillStyle='#246b4a'; c.beginPath();c.ellipse(1250+258*Math.cos(.63*i),330+173*Math.sin(.63*i),42,17,.63*i+1.2,0,PI*2);c.fill();
        }
      }
    });
    face(x,2.23,z,w,h,map);
    pick(x,2.23,z,w,h,.12);
  }
  function shelf(x,z,w=2.56,interactive=true){
    solid(x,z,w,.46);
    box(x,1.34,z-.195,w,2.68,.073,walnut,grain);
    for(const s of [-1,0,1])box(x+s*(w-.07)/2,1.34,z,.067,2.68,.44,wood,grain);
    for(let y=.09;y<2.73;y+=.427){
      box(x,y,z,w,.06,.45,wood,grain);
      if(y>2.4)break;
      for(const s of [-1,0]){
        let dx=x+s*w/2+.077;
        while(dx<x+(s+1)*w/2-.143){
          const h=.23+rand()*.129,d=.054+rand()*.088;
          box(dx+d*.5,y+.032+h/2,z+.036,d-.003,h,.272,choose(palette));
          box(dx+d*.5,y+.075,z+.173,d*.75,.04,.005,rand()<.5?cream:gold);
          dx+=d;
        }
      }
    }
    if(interactive)pick(x,1.3,z,w,2.57,.57);
  }
  function insetPanels(){
    box(0,H/2,-8.79,16,H,.286,oak,grain);
    for(let j=0;j<16;j++)box(j-7.5,H/2,-8.6,.981,H-.22,.096,j<3||j>=13?'#beaa91':wood,grain);
    for(let j=0;j<3;j++)box(0,.89+j*1.086,-8.478,12,1.076,.097,cream);
    box(0,H-.182,-8.25,16,.362,1.52,wood,grain);
    box(0,H-.38,-7.92,15,.029,.066,'#fff4ce',glow);
    for(const s of both)for(const z of [-6,-3,0,3,6]){
      box(s*7.726,2.22,z,.108,2.294,.91,'#c7b8a2');
    }
  }

  if(id==='reception'){
    // Oak front desk and a ribbed, navy identity wall.
    box(0,H/2,-8.71,16,H,.53,wood,grain);
    for(let i=-69;i<=69;i++)box(i*.113,H/2,-8.373,.063,H-.12,.116,i%2?oak:wood,grain);
    box(0,2.426,-8.17,6.53,3.536,.23,gold);
    brand(0,2.426,-8.03,6.44,3.45,'Where perfection meets excellence');
    box(0,.518,-4.942,6.86,1.036,1,wood,grain);
    for(let i=-35;i<=35;i++)box(i*.095,.59,-4.41,.053,.753,.095,oak,grain);
    box(0,1.084,-4.942,7.09,.111,1.219,cream);
    box(0,.128,-4.942,6.91,.163,1.029,navy);
    box(0,.213,-4.374,6.913,.023,.029,'#ffe9a5',glow);
    box(0,.616,-4.32,2.73,.525,.094,navy);sign('A D M I S S I O N S',0,.614,-4.266,2.62,.34,navy,gold);
    solid(0,-4.93,7.12,1.28);pick(0,.796,-4.93,7.1,1.57,1.313);
    for(const s of both){
      const x=1.97*s;
      box(x,1.347,-5.04,.09,.441,.09,ink);
      box(x,1.458,-5.031,.665,.36,.071,ink);
      box(x,1.454,-4.99,.042,.045,.011,gold);
      person(1.451*s,-5.93,{standing:true,dir:-1});
      plant(6.69*s,-5.823,1.29);
      box(s*5.7,2.167,-8.16,3.03,2.66,.23,black);
      const a=s===1;
      sign(a?'ACADEMIC DIRECTORY':'CLASS 11 ADMISSIONS',s*5.7,3.11,-8.02,2.92,.638,navy,gold);
      const lines=a?['01    MPC & BiPC','02    Laboratories','03    Library','04    Study hall']:['Registration','Assessment test','Counselling','Campus selection'];
      lines.forEach((text,i)=>sign(text,s*5.7,2.56-i*.465,-8.021,2.92,.468,navy,cream));
      pick(s*5.7,2.167,-8.08,3.1,2.68,.27);
      for(const z of [-1.72,2.49,6.51]){
        box(s*6.51,.23,z,1.364,.45,3.07,walnut,grain);
        for(let j=-1;j<=1;j++)box(s*6.51,.455,z+j,1.367,.193,.967,'#a38b72');
        box(s*6.977,.727,z,.46,.64,3.08,'#b09d86');
        for(const t of both)box(s*6.51,.566,z+t*1.482,1.38,.63,.174,'#a38b72');
        solid(s*6.51,z,1.48,3.07);
        table(4.72*s,z,.991,1.957,oak,.427);notebook(4.72*s,z,.427);
      }
      plant(s*6.5,.378,.89);
      line([s*3.4,H,-3.62],[s*3.4,3.33,-3.62],.022,brass);
      cyl(s*3.4,3.33,-3.62,.226,.299,brass,chrome,'cone');
      cyl(s*3.4,3.181,-3.62,.207,.018,'#fff9c4',glow);
    }
    for(let i=0;i<2;i++)for(const s of both){
      box(s*(2.65+i*.154),.006,1.36,.055,.008,15,brass,chrome);
    }
  }
  if(classroom||evening){
    insetPanels();
    if(classroom)board(0,-8.283,id==='bipc');
    else {
      const x=0;
      box(0,2.324,-8.298,6.48,1.822,.211,navy);
      const [label,sub]=[
        ['STUDY HALL','8:00 PM — 10:00 PM    •    Associate faculty'],
        ['PRACTICAL STUDY','Observation   •   Analysis   •   Revision'],
        ['EXAMINATION HALL','Mock examinations   •   Answer sheets'],
        ['QUIET STUDY','Individual revision   •   Reading time']
      ][variant];
      sign(label,x,2.574,-8.171,6.239,.847,navy,gold);
      sign(sub,x,1.891,-8.17,6.239,.539,navy,white);
      pick(0,2.324,-8.24,6.498,1.83,.391);
    }
    for(const s of both){
      poster(5.127*s,2.14,-8.345,1.47,1.994,id==='bipc'?s<0:s>0);
      plant(s*6.958,-7.647,1.119);
      for(let j=0;j<5;j++){
        const z=-3.31+j*2.06;
        if(!evening)table(3.991*s,z,5.699,.749,'#e7dfcd');
        for(let n=0;n<4;n++){
          if(evening&&variant===2&&n===2)continue;
          const x=s*(1.861+n*1.411);
          if(evening){
            table(x,z,1.285,.834,wood);
            if(variant!==2)lamp(x+.431,z-.179);
            box(x-.624,.892,z,.03,.295,.806,oak,grain);
          }
          chair(x,z+.664);
          if(evening&&variant===2){
            box(x,.77,z,.293,.011,.401,white);
            for(let k=0;k<5;k++)for(let q=0;q<4;q++)cyl(x+q*.036-.068,.78,z+.041*k-.091,.011,.004,silver);
            box(x+.206,.772,z,.012,.013,.206,ink);
          }else{
            notebook(x-.138,z+.132);
            if((j+n)%3===0&&(!evening||variant!==3))laptop(x+.208,z-.057);
          }
          if(!(j===0 && n===0 && s===-1) && rand()>(evening?.43:.35)) person(x,z+.664);
          if(n===0)pick(x,.781,z,1.312,.184,.846);
        }
      }
    }
    table(-2.667,-6.811,2.94,.881,wood,.929);
    box(-2.667,.497,-6.427,2.766,.689,.051,navy);
    sign(evening?variant===2?'INVIGILATOR':'SUPERVISED STUDY':id==='bipc'?'BiPC    /    NEET':'MPC    /    IIT-JEE',-2.667,.511,-6.395,2.526,.439,navy,gold);
    laptop(-2.93,-6.741,.929);notebook(-1.96,-6.671,.929);
    person(-3.761,-7.649,{teacher:true,dir:-1,standing:true});
    pick(-2.667,.734,-6.811,2.96,1.257,.94);
  }
  if(id==='labs'){
    const [subject,...stations]=[
      ['PHYSICS','FOCAL LENGTH','RAY OPTICS','LENSES','REFRACTION'],
      ['CHEMISTRY','STRUCTURES','ELEMENTS','MOLECULES','BONDING'],
      ['BIOLOGY','BOTANY','CELL STRUCTURE','MICROSCOPY','PLANT CELLS'],
      ['COMPUTER SCIENCE','LOGIC','COMPUTING','BINARY','DATA']
    ][variant]||['SCIENCE','OPTICS','OPTICS','OPTICS','OPTICS'];
    const scope=(x,z)=>{
      box(x,.955,z,.361,.076,.363,cream);box(x,1.125,z-.115,.115,.345,.089,cream);
      box(x,1.099,z+.033,.305,.033,.245,black);
      box(x,1.337,z-.041,.145,.129,.209,cream);
      line([x,1.366,z-.041],[x,1.516,z+.115],.043,black);
      line([x,1.49,z+.088],[x,1.522,z+.121],.056,black);
      for(const s of both){
        line([x,1.26,z+.043],[x+.042*s,1.186,z+.093],.024,silver,chrome);
        line([x,1.158,z-.115],[x+.112*s,1.158,z-.115],.046,black);
      }
      cyl(x,1.108,z+.062,.063,.011,'#b4d6de');
    };
    function flask(x,z,y,k,c){
      cyl(x,y+.088*k,z,.103*k,.163*k,c,base,'cone');
      cyl(x,y+.179*k,z,.105*k,.342*k,'#d1fbfe',glass,'cone');
      cyl(x,y+.291*k,z,.038*k,.193*k,silver,chrome);
      cyl(x,y+.38*k,z,.044*k,.025*k,navy);
    }
    box(0,H*.5,-8.75,16,H,.433,cream);
    for(let j=-3;j<=3;j++){
      const x=j*2;
      box(x,2.332,-8.361,1.966,1.817,.456,wood,grain);
      box(x,2.332,-8.119,1.814,1.643,.038,walnut,grain);
      for(let k=0;k<3;k++){
        box(x,1.563+.53*k,-8.027,1.841,.061,.292,oak,grain);
        for(let i=0;i<6;i++){
          const a=x-.751+i*.29, y=1.594+.53*k;
          if(variant===3){
            box(a,y+.174,-7.986,.223,.345,.217,navy);
            for(let v=0;v<4;v++)box(a,y+.054+v*.072,-7.871,.168,.017,.018,silver);
            box(a+.05,y+.294,-7.877,.027,.022,.011,'#62d2a5',glow);
          }else if(variant===0){
            box(a,y+.034,-7.986,.215,.064,.15,ink);
            cyl(a,y+.15,-7.986,.016,.193,silver);
            ball(a,y+.213,-7.986,.106,.11,.033,brass);
          }else flask(a,-7.986,y,.84,choose(palette));
        }
      }
      box(x,2.362,-7.839,1.76,1.596,.017,'#9dc7d5',glass);
      box(x,.481,-8.114,1.981,.962,1.014,wood,grain);
    }
    box(0,.986,-8.114,14,.091,1.043,black);
    sign(subject+' LAB',0,3.748,-8.39,5.39,.548,navy,white);
    solid(0,-8.114,14,1.043);
    for(const s of both)for(const j of [0,1]){
      const x=4.09*s,z=j*6.052-3.084, signX=s*(j?2.98:4.09);
      const label=stations[j*2+Number(s>0)];
      box(x,.426,z,5.237,.852,1.419,wood,grain);
      box(x,.889,z,5.42,.089,1.59,charcoal);
      solid(x,z,5.42,1.59);
      for(let n=-2;n<=2;n++){
        box(x+n*1.025,.445,z+.725,.989,.721,.081,oak,grain);
        box(x+n*1.025,.719,z+.796,.292,.036,.064,silver,chrome);
        if(variant===2){
          scope(x+n*1.025,z+.329);
          flask(x+n*1.025+.35,z+.179,.936,.73,choose(palette));
        } else if(variant===1){
          for(let k=0;k<3;k++)flask(x+n*1.025+.28*k-.34,z+.145+rand()*.239,.936,.6+rand()*.56,choose(palette));
        }else if(variant===3){
          laptop(x+n*1.024,z+.306,.938,true);
        } else {
          const a=x+n*1.024;
          box(a,.955,z+.327,.375,.04,.303,ink);
          cyl(a,1.11,z+.324,.021,.294,silver,chrome);
          line([a,1.312,z+.315],[a,1.312,z+.35],.169,brass,chrome);
          line([a,1.312,z+.34],[a,1.312,z+.378],.147,'#97cbd9',chrome);
        }
      }
      for(const t of [-1,0,1]){
        const a=x+t*1.578;chair(a,z+1.129);
        if(t===0||t*s>0)person(a,z+1.129,{coat:variant!==3});
      }
      const w=j?2.451:3.941;
      box(signX,3.093,z,w,.481,.08,navy);
      for(const t of both)line([signX+w*.423*t,H,z],[signX+w*.423*t,3.297,z],.013,ink);
      sign(label,signX,3.093,z+.055,w*.98,.414,navy,white);
      pick(x,1.04,z,5.4,1.19,1.64);
    }
  }

  if(id==='library'){
    box(0,H/2,-8.79,16,H,.41,wood,grain);
    sign(variant===1?'R E A D I N G     R O O M':'LIBRARY    &    DIGITAL LEARNING',0,3.54,-8.543,8.123,.693,navy,gold);
    for(let i=-2;i<=2;i++)shelf(i*2.86,-8.126,2.84);
    for(const s of both){
      for(let j=0;j<3;j++){
        if(variant===1){
          const z=-4.83+j*5.14;
          table(s*5.951,z,1.795,1.271,oak);
          chair(s*5.951,z+.951);lamp(s*5.446,z-.282);notebook(s*5.951,z);
          pick(s*5.951,.81,z,1.81,.42,1.28);
        }else shelf(s*5.92,-4.83+j*5.14,2.99);
      }
      for(let j=0;j<3;j++){
        const x=2.487*s,z=-4.641+j*4.431;
        table(x,z,2.876,1.52,wood);
        for(const t of both){
          chair(x+t*.646,z+1.071);
          chair(x+t*.646,z-1.071,-1);
          if(t===s)person(x+t*.646,z+1.071);
          if(j!==2&&t<0)person(x+t*.646,z-1.071,{dir:-1});
          notebook(x+t*.644,z+.561);
          if(t>0&&variant===0)laptop(x+t*.666,z+.239);
          else notebook(x+t*.64,z-.484);
          lamp(x+t*1.106,z-.052);
        }
        pick(x,.81,z,2.876,.33,1.6);
      }
      plant(s*6.167,7.452,1.17);
      for(let j=0;j<3;j++) {
        box(s*3.792,H-.188,-4.52+4.431*j,7.11,.376,.589,wood,grain);
        box(s*3.792,H-.383,-4.52+4.431*j,6.507,.024,.127,'#fff3cd',glow);
      }
    }
  }
  if(cafe){
    for(const s of both){
      line([s*1.613,H-.44,-8.911],[s*1.613,H-.44,8.912],.279,silver,chrome);
      for(let z=-8;z<9;z+=1.596)line([s*1.613,H-.44,z],[s*1.613,H-.44,z+.045],.291,charcoal,chrome);
      line([s*6.17,H-.398,-8.951],[s*6.17,H-.398,8.951],.047,'#ba3a31');
      for(let j=-8;j<9;j+=3)box(s*3.485,H-.153,j,7.15,.226,.218,ink);
      for(const z of [-5,1,6])sign('A/C',s*3.5,H-.57,z+.565,.682,.278,'#145380',white);
      for(const z of [-6,-2,2,6]){
        const x=5.118*s;
        line([x,H,z],[x,H-1.345,z],.019,ink);
        cyl(x,H-1.252,z,.268,.181,black,base,'cone');
        cyl(x,H-1.352,z,.248,.015,'#fff4c9',glow);
      }
    }
    box(0,.506,-6.44,13,1.012,1.19,wood,grain);
    box(0,1.052,-6.44,13.157,.1,1.249,cream);
    solid(0,-6.44,13.157,1.249);
    box(0,1.519,-6.113,12.91,.768,.042,'#afe8ff',glass);
    for(let j=-5;j<=5;j++){
      cyl(j*1.137,1.501,-6.125,.016,.814,silver,chrome);
      box(j*1.137,1.15,-6.443,.845,.085,.574,silver,chrome);
      box(j*1.137,1.194,-6.443,.771,.022,.497,'#d7a653');
    }
    box(0,1.898,-6.231,12.991,.091,.49,white);
    pick(0,1,-6.44,13,2,1.25);
    box(0,2.901,-8.287,12.778,1.421,.172,ink);
    sign('CAMPUS DINING',0,3.13,-8.197,12.581,.821,'#174669',white);
    sign('BREAKFAST     7:00 AM                 LUNCH     1:00 PM                 DINNER     7:00 PM',0,2.484,-8.19,12.581,.458,'#205e85',white);
    for(const s of both){
      for(const j of [0,1,2]){
        const z=-3.159+j*3.891;
        for(const x of [s*2.523,s*5.975]){
          table(x,z,2.383,1.253,oak);
          const booth=Math.abs(x)>4;
          for(const t of both){
            const b=z+t*.981;
            if(booth){
              box(x,.221,b,2.383,.442,.577,wood,grain);box(x,.434,b,2.383,.124,.604,'#bb7951');
              box(x,.751,b+t*.29,2.383,.596,.162,'#934e38');
              solid(x,b,2.383,.822);
            }
            for(const a of both){
              const v=x+a*.549;
              if(!booth)chair(v,b,t);
              if(rand()>.329 && !(j===2&&s===1&&a===-1&&t===1)){
                person(v,b,{dir:t});
                cyl(v,.785,z+t*.34,.181,.03,white);
                cyl(v,.812,z+t*.34,.099,.04,'#d8a044');
                cyl(v+.281,.839,z+t*.423,.051,.154,silver,chrome);
              }
            }
          }
        }
      }
    }
  }
  if(id==='mentoring'){
    box(0,H*.5,-8.838,16,H,.32,wood,grain);
    brand(0,2.311,-8.62,6.546,3.064,['Individual mentoring','Faculty room','Counselling & guidance'][variant]);
    for(const s of both){
      shelf(5.316*s,-8.126,3.01,false);
      plant(s*6.78,-6.432,1.27);
      plant(s*6.233,5.731,1.107);
      for(const j of [0,1]){
        const x=4.2*s,z=-2.914+j*5.693;
        if(variant===2&&j===1){
          for(const t of both){
            const bx=x+1.423*t;
            box(bx,.363,z,1.976,.61,.865,navy);
            box(bx,.817,z-.472,1.983,.911,.204,navy);
            box(bx,.571,z,1.788,.187,.732,'#557583');
            for(const a of both)box(bx+.913*a,.733,z,.151,.351,.904,wood,grain);
            solid(bx,z,1.985,1.089);
            table(bx,z+1.333,1.839,.735,oak,.453);
            notebook(bx,z+1.333,.453);
          }
          continue;
        }
        table(x,z,4.6,1.751,wood);
        for(const k of [-1,0,1]){
          const a=x+1.378*k;
          chair(a,z+1.163);
          if((k===0||k===s)&&variant!==1)person(a,z+1.163);
          notebook(a,z+.539);
          if(k!==0)lamp(a,z-.458);
        }
        chair(x,z-1.23,-1);
        person(x,z-1.23,{teacher:true,dir:-1});
        laptop(x,z-.434);
        pick(x,.86,z,4.57,.379,1.723);
      }
    }
    table(0,-5.442,2.444,1.145,oak);
    box(0,.806,-5.442,.798,.07,.538,navy);
    box(0,.849,-5.442,.777,.054,.494,white);
    for(const s of both){
      box(.172*s,.884,-5.442,.341,.018,.456,cream);
      for(let j=0;j<7;j++)box(.177*s,.896,-5.562+j*.034,.261,.005,.005,'#72839a');
    }
    lamp(-.791,-5.657);
    pick(0,.812,-5.442,2.462,.481,1.176);
    sign(['MENTORING NOTEBOOK','FACULTY ROOM','COUNSELLING'][variant],0,.613,-4.855,2.22,.283,navy,gold);
  }
  let auditoriumScreen, glints;
  if(stage){
    box(0,.265,-6.303,15.64,.53,5.143,wood,grain);
    box(0,.52,-6.273,15.77,.09,5.212,oak,grain);
    for(let j=0;j<3;j++){
      const h=(j+1)*.139;
      box(0,h/2,-2.839-.332*j,2.712,h,.354,wood,grain);
      box(0,h,-2.657-.332*j,2.711,.023,.02,'#ffd09d',glow);
    }
    for(const s of both){
      ob(s*4.61,-3.716,6.53,.12);
      ob(s*1.412,-3.197,.068,1.12);
      ob(s*7.3,-5.729,.8,3.316);
    }
    solid(-2.656,-5.861,1.04,.8);
    box(0,2.536,-8.677,8.461,3.601,.35,black);
    auditoriumScreen=brand(0,2.536,-8.489,8.306,3.485,'Where Perfection Meets Excellence');
    pick(0,2.536,-8.549,8.51,3.635,.44);
    for(const s of both){
      box(s*5.837,2.259,-8.677,2.186,3.051,.346,black);
      face(s*5.837,2.259,-8.48,2.044,2.908,paint(384,812,(c,W,B)=>{
        c.fillStyle='#1f3757';c.fillRect(0,0,W,B);
        for(let i=0;i<17;i++){
          c.beginPath();c.arc(W*.32,B*.75,112+i*23,0,2*PI);c.strokeStyle=brass;c.lineWidth=1.8;c.stroke();
        }
        c.beginPath();c.arc(W/2,B*.5,134,0,2*PI); c.fillStyle=navy;c.fill();crest(c,W/2,B*.5,214);
      }));
      for(const z of [-6.836,-4.622]){
        box(s*7.259,1.401,z,.659,1.714,.737,black);
        for(const y of [1.109,1.791])line([s*7.259,y,z+.36],[s*7.259,y,z+.4],.226,charcoal);
      }
      for(let j=0;j<7;j++){
        const z=-1.56+j*1.211;
        for(let k=0;k<7;k++){
          const x=s*(1.541+k*.812);
          chair(x,z,1,true);
          if(rand()>.74&&j!==3)person(x,z);
        }
      }
    }
    for(let i=-4;i<=4;i++){
      const x=1.53*i;
      cyl(x,H-.253,-5.019,.103,.505,black);cyl(x,H-.517,-5.019,.089,.019,'#fff2ca',glow);
      cyl(x,.619,-7.436,.098,.116,black);cyl(x,.69,-7.436,.087,.026,'#ffe6ba',glow);
    }
    box(-2.656,1.079,-5.861,.899,1.079,.667,navy);
    box(-2.656,1.64,-5.861,1.04,.104,.793,wood,grain);
    box(-2.656,.633,-5.861,1.036,.14,.766,gold,chrome);
    for(const s of both)box(-2.656+s*.422,1.113,-5.523,.029,.979,.021,gold);
    face(-2.656,1.197,-5.514,.474,.474,paint(256,256,c=>crest(c,128,128,243)));
    sign('VEDANTH',-2.656,.846,-5.51,.762,.161,navy,gold);
    line([-2.443,1.691,-5.63],[-2.512,2.076,-5.96],.015,black);
    ball(-2.52,2.076,-5.96,.046,.043,.058,black);
    pick(-2.656,1.123,-5.861,1.073,1.317,.819);
    const pts=new T.BufferGeometry(), xyz=[];
    for(let i=0;i<185;i++){
      const a=rand()*PI*2,rad=.763+.22*rand();
      xyz.push(rad*Math.sin(a),rad*Math.cos(a),rand()*.13);
    }
    pts.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    glints=new T.Points(pts,new T.PointsMaterial({color:gold,size:.021,transparent:true}));
    glints.position.set(0,3.371,-8.454);group.add(glints);
  }
  if(bedroom){
    const [cover,fold,laminate]=[
      ['#677d91','#182e50','#e6bc87'],
      ['#87a19b','#1b514f','#edc796'],
      ['#c1987c','#793e2d','#d8ae8b'],
      ['#726f90','#413759','#e9cfb0'],
      ['#839b75','#39572e','#c99b68']
    ][variant%5];
    box(0,H*.5,-8.821,16,H,.358,wood,grain);
    box(0,2.852,-8.548,5.52,1.043,.166,navy);
    sign(['WEST WING','RESIDENCE A','RESIDENCE B','RESIDENCE C','RESIDENCE D'][variant],0,2.994,-8.451,5.369,.562,navy,gold);
    sign('Illustrative residential interior',0,2.57,-8.449,5.369,.316,navy,cream);
    for(const s of both){
      for(let i=0;i<3;i++){
        const x=s*(.806+1.226*i);
        table(x,-7.514,1.196,1,laminate);
        notebook(x,-7.377);
        chair(x,-6.712);
        const target=pick(x,.899,-7.514,1.198,.883,1.111,'desk');
        lamp(x+.365,-7.74,.76,target);
        box(x,1.693,-8.288,1.2,.059,.44,oak,grain);
        for(let n=-3;n<=3;n++)box(x+n*.119,1.893,-8.27,.107,.342,.219,choose(palette));
        const a=s*(4.57+i*1.226);
        // Two overlapping panels remain inside the wardrobe footprint as the outer panel slides.
        solid(a,-8.017,1.195,1.115);
        box(a,1.314,-8.523,1.195,2.628,.052,walnut,grain);
        for(const e of both)box(a+e*.575,1.315,-8.017,.052,2.628,1.053,laminate,grain);
        for(let k=0;k<=4;k++)box(a,.048+k*.631,-8.017,1.186,.05,1.051,laminate,grain);
        for(let k=0;k<3;k++)for(let n=0;n<3;n++){
          box(a-.267,.116+k*.631+n*.085,-7.813,.441,.083,.456,n===1?cover:white);
        }
        box(a-.267,2.134,-7.893,.465,.284,.485,fold);
        box(a-.267,2.143,-7.648,.141,.04,.013,brass);
        box(a+.291,1.317,-7.442,.58,2.551,.064,laminate,grain);
        const panel=new T.Group();group.add(panel);panel.position.set(a-.291,1.317,-7.366);
        mesh(cube,lit({color:laminate,map:grain.map}),0,0,0,.58,2.544,.069,0,panel);
        mesh(cube,chrome,.22,0,.049,.03,.365,.046,0,panel);
        const door=pick(a,1.315,-7.447,1.195,2.628,.277,'wardrobe');
        wardrobes.push({door,panel,origin:a-.291,opened:false});
      }
      for(const z of [-3.932,.741,5.447]){
        const x=4.8*s;
        box(x,.262,z,3.111,.519,1.656,walnut,grain);
        box(x,.586,z,3.083,.269,1.66,cream);
        box(x+s*1.508,.783,z,.166,1.526,1.772,wood,grain);
        const duvet=mesh(cube,lit({color:cover}),x-.372*s,.753,z,2.34,.084,1.679)
        const hem=mesh(cube,lit({color:fold}),x-.977*s,.808,z,.513,.062,1.69)
        const seam=mesh(cube,lit({color:gold}),x-.726*s,.841,z,.044,.014,1.672)
        ball(x+s*.99,.79,z,.358,.127,.688,white);
        solid(x,z,3.147,1.781);
        const blanket=pick(x,.512,z,3.161,1.027,1.787,'bed')
        beds.push({blanket,duvet,hem,seam,x,s,folded:false,k:0})
        table(x+s*1.089,z+1.293,.837,.734,laminate,.666);
        const lampPick=pick(x+s*1.089,.931,z+1.293,.71,.633,.712,'desk');
        lamp(x+s*1.089,z+1.293,.666,lampPick);
        if(variant%2)notebook(x+s*1.307,z+1.494,.67);
      }
      plant(s*1.69,7.751,1.19);

    }
  }
  if(wash){
    // Frosted cubicles, low-profile thresholds and generous approach space.
    const porcelain='#fffef6',teal='#265560',sage='#7aa7a5';
    const tile=lit({map:paint(256,256,(c,W,B)=>{
      c.fillStyle='#c7d5d6';c.fillRect(0,0,W,B);
      for(let j=0;j<4;j++)for(let i=0;i<4;i++){
        c.fillStyle='hsl(172,19%,'+(89+rand()*6)+'%)';
        c.fillRect(1+i*64,1+j*64,62,62);
      }
    })});
    tile.map.wrapS=tile.map.wrapT=T.RepeatWrapping;
    tile.map.repeat.set(7,2);
    box(0,H/2,-8.822,15.85,H,.258,white,tile);
    box(0,3.12,-8.653,15.85,.135,.086,sage);
    sign(showers?'RESIDENTIAL WASHROOM':'WASHROOM',0,3.55,-8.646,5.06,.667,teal,white);
    for(let i=0;i<7;i++){
      const x=i*2.44-7.32;
      box(x,1.257,-7.247,.082,2.272,2.903,sage);
      box(x,1.258,-5.791,.099,2.338,.102,teal);
      for(let k=0;k<2;k++)cyl(x,.07,-5.924-k*2.338,.027,.14,silver,chrome);
      ob(x,-7.245,.118,2.962);
    }
    box(0,2.436,-5.812,14.748,.072,.117,teal);
    for(let i=0;i<6;i++){
      const x=i*2.44-6.1,shower=showers&&i>=3;
      // Doors shown open, resting against the divider. The wider opening leads to grab rails.
      box(x-1.12,1.172,-6.607,.057,2.082,1.456,teal);
      box(x-1.071,1.145,-7.203,.083,.331,.036,silver,chrome);
      ob(x-1.12,-6.607,.11,1.456);
      box(x+.88,1.179,-5.79,.586,2.038,.078,i%2?sage:teal);
      box(x+.88,1.167,-5.73,.224,.143,.038,white);
      box(x+.88,1.167,-5.701,.135,.05,.024,'#63b898');
      ob(x+.88,-5.79,.589,.136);
      if(shower){
        const ax=x+.08;
        box(ax,.013,-7.243,2.176,.026,2.691,porcelain);
        cyl(ax,.031,-7.28,.112,.009,charcoal,chrome);
        line([ax,.961,-8.523],[ax,2.214,-8.523],.025,silver,chrome);
        line([ax,2.214,-8.523],[ax,2.214,-7.921],.025,silver,chrome);
        cyl(ax,2.157,-7.921,.208,.068,silver,chrome);
        cyl(ax,2.121,-7.921,.185,.009,ink);
        line([ax-.194,1.058,-8.505],[ax+.194,1.058,-8.505],.052,silver,chrome);
        box(ax-.491,1.209,-8.461,.432,.052,.261,white);
        cyl(ax-.535,1.334,-8.461,.043,.192,sage);
      }else{
        const ax=x+.087;
        solid(ax,-8.035,.62,1.113);
        box(ax,.656,-8.456,.532,.859,.269,porcelain);
        box(ax,1.106,-8.456,.549,.055,.286,white);
        cyl(ax,1.142,-8.456,.069,.022,silver,chrome);
        ball(ax,.241,-7.97,.231,.254,.338,porcelain);
        ball(ax,.397,-7.877,.278,.119,.412,porcelain);
        ball(ax,.486,-7.853,.305,.061,.427,white);
        ball(ax,.514,-7.836,.206,.039,.292,'#dae3df');
        if(i===0){
          for(const s of both){
            line([ax+s*.486,.773,-8.66],[ax+s*.486,.773,-7.493],.033,silver,chrome);
            line([ax+s*.486,.773,-7.493],[ax+s*.486,.036,-7.493],.033,silver,chrome);
            ob(ax+s*.486,-8.073,.079,1.216);
          }
        }
        cyl(x+.952,.413,-8.128,.142,.814,silver,chrome);
      }
    }
    const mirror=basic({map:paint(512,256,(c,W,B)=>{
      const sheen=c.createLinearGradient(43,0,406,181);
      ['#739195','#c7dedf','#97b9c2','#dceaea','#8aa5a9'].forEach((color,i)=>sheen.addColorStop(i/4,color));
      c.fillStyle=sheen;c.fillRect(0,0,W,B);
      c.fillStyle='rgba(255,255,255,.14)';c.transform(1,0,-.56,1,0,0);
      for(let i=0;i<5;i++)c.fillRect(122+i*130,0,i%2?10:46,B);
    })});
    for(const s of both){
      const x=s*4.257,z=1.631;
      box(x,1.36,z-.551,4.953,2.72,.28,sage);
      box(x,1.721,z-.365,4.664,1.37,.127,teal);
      box(x,1.721,z-.283,4.539,1.263,.027,white,mirror);
      box(x,2.543,z-.309,4.691,.075,.192,'#fffde2',glow);
      box(x,.844,z+.072,4.975,.134,1.113,porcelain);
      box(x,.448,z+.042,4.844,.682,.876,teal);
      solid(x,z-.032,4.987,1.365);
      for(let n=-1;n<=1;n++){
        const ax=x+1.568*n;
        box(ax,.48,z+.507,1.523,.65,.049,oak,grain);
        ball(ax,.932,z+.228,.467,.121,.315,white);
        ball(ax,.983,z+.231,.389,.077,.239,'#c4dadc');
        cyl(ax,1.065,z+.222,.054,.009,silver,chrome);
        cyl(ax,1.062,z-.123,.033,.304,silver,chrome);
        line([ax,1.209,z-.123],[ax,1.209,z+.172],.026,silver,chrome);
        const tap=pick(ax,1.092,z+.132,1.035,.422,.672,'tap')
        const water=mesh(pieces.tube,basic({color:'#86d9ef',transparent:true,opacity:.74}),ax,1.133,z+.162,.019,.153,.019)
        const rings=mesh(new T.RingGeometry(.6,1,24),basic({color:'#d7fbff',transparent:true}),ax,1.068,z+.176,.15,.15,.15)
        rings.rotation.x=-Math.PI*.5;water.visible=rings.visible=false
        taps.push({tap,water,rings,on:false})
        cyl(ax,1.167,z+.172,.031,.096,silver,chrome);
        cyl(ax+.627,1.015,z+.116,.077,.198,sage);
        cyl(ax+.627,1.154,z+.116,.024,.087,white);
      }
      plant(x+s*1.433,5.848,1.238);
      box(s*7.48,1.27,4.52,.429,.661,.613,white);
      box(s*7.246,1.152,4.52,.064,.093,.481,ink);
      ob(s*7.48,4.52,.457,.615);
      sign(s===1&&showers?'SHOWERS':'WC',s*4.228,2.821,-5.832,2.191,.532,teal,white);
      for(const t of both)line([s*4.228+t*.933,3.069,-5.843],[s*4.228+t*.933,H,-5.843],.015,charcoal);
    }
  }
  function toggleLamp(object){
    const light=lamps.find(l=>l.target===object)||lamps[0];
    if(!light)return false;
    light.pool.visible=!light.pool.visible;
    light.bulb.color.set(light.pool.visible?'#fff4ac':'#676f72');
    return light.pool.visible;
  }
  function toggleWardrobe(object){
    const closet=wardrobes.find(w=>w.door===object)||wardrobes[0];
    if(!closet)return false;
    closet.opened=!closet.opened;
    closet.panel.position.x=closet.origin+(closet.opened?.573:0);
    return closet.opened;
  }
  function floorHeight(x,z){
    if(!stage)return 0;
    if(z<=-3.667)return .565;
    if(Math.abs(x)>1.365||z> -2.662)return 0;
    return Math.min(3,1+Math.floor((-2.662-z)/.332))*.139;
  }
  // A batch per material and primitive, independent of the number of furnishings.
  const color = new T.Color();
  for(const {shape,m,list} of dict.values()){
    const batch = new T.InstancedMesh(pieces[shape],m,list.length);
    list.forEach(([matrix,tint],i)=>{
      batch.setMatrixAt(i,matrix);
      batch.setColorAt(i,color.set(tint));
    });
    group.add(batch);
  }
  group.name='Interior / '+id;
  function toggleObject(object){
    const bed=beds.find(b=>b.blanket===object)
    if(bed){bed.folded=!bed.folded;return bed.folded}
    const tap=taps.find(b=>b.tap===object)
    if(tap){tap.on=!tap.on;tap.until=performance.now()+4500;return tap.on}
  }
  function update(time,entry=1){
    for(const b of beds){
      b.k+=((b.folded?1:0)-b.k)*.2
      const length=2.34-1.48*b.k
      b.duvet.scale.x=length;b.duvet.scale.y=.084+.12*b.k
      b.duvet.position.x=b.x+b.s*(length*.5-1.542)
      b.duvet.position.y=.753+.06*b.k
      b.hem.position.y=.808+.12*b.k;b.seam.position.y=.841+.12*b.k
    }
    for(const a of taps){
      if(performance.now()>a.until)a.on=false
      a.water.visible=a.rings.visible=a.on
      a.rings.scale.setScalar(.06+.196*((time*1.8)%1))
    }
    const slide=Math.min(1,Math.max(0,entry));
    const open=slide*slide*(3-2*slide);
    doorLeaves.forEach((leaf,i)=>leaf.position.set((i?1:-1)*(.593+1.245*open),0,8.947));
    if(glints){
      glints.rotation.z=time*.056;
      glints.material.opacity=.72;
      glints.scale.setScalar(.826);
      auditoriumScreen.material.color.setScalar(1);
    }
  }
  update(0,0);
  return {group,obstacles,update,picks,toggleObject,setAC,toggleLamp,toggleWardrobe,floorHeight};
};
