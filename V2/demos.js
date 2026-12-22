(() => {
  'use strict';
  const sections = {
    mpc: { Physics: 'Projectile motion', Chemistry: 'Molecular bonds', Mathematics: 'Graph explorer' },
    bipc: { Biology: 'Plant cell', Chemistry: 'Molecular bonds', Physics: 'Refraction' },
    labs: { Physics: 'Thin lens', Chemistry: 'Molecular bonds', Biology: 'Microscope', Computer: 'Binary register' },
    sports: { Cricket: 'Cricket', Football: 'Football', Basketball: 'Basketball', Badminton: 'Badminton' }
  };

  window.startDemo = (id, container) => {
    const T = window.THREE, sports = id === 'sports';
    const root = document.createElement('div');
    root.className = 'vd-demo';
    root.innerHTML = '<nav class="vd-tabs" aria-label="Activities"></nav>' +
      '<div class="' + (sports ? 'vd-sports' : '') + '"><div class="vd-panel"><strong></strong><span class="vd-tip"></span></div></div>' +
      '<div class="vd-tools"></div><div class="vd-answer" role="status"></div>' +
      (sports ? '<small>Illustrative games. Individual courts and grounds may differ on campus.</small>' : '');
    container.replaceChildren(root);
    const [tabs, panel, controls, answer, title, tip] = ['.vd-tabs', '.vd-panel', '.vd-tools', '.vd-answer', 'strong', '.vd-tip'].map(q => root.querySelector(q));
    let renderer;
    try {
      renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      root.textContent = 'This activity needs WebGL. Use a browser with 3D acceleration enabled.';
      return () => root.remove();
    }
    renderer.setPixelRatio(Math.min(1.75, window.devicePixelRatio || 1));
    const canvas = renderer.domElement;
    panel.prepend(canvas);
    canvas.tabIndex = 0;
    const scene = new T.Scene(), model = new T.Group();
    const key = new T.DirectionalLight(0xfff2da, 2.3);
    key.position.set(-5, 9, 7);
    const rim = new T.DirectionalLight(0x9ce3ff, 1.65);
    rim.position.set(3, 3, -6);
    scene.add(model, new T.HemisphereLight(0xfaffff, 0x9daed0, 1.8), key, rim);
    const pi = Math.PI, rad = pi / 180, gold = 0xffc359, mint = 0x5afadc, white = 0xf9fdff;
    const v = (x, y, z) => new T.Vector3(x, y, z);
    const caster = new T.Raycaster();
    const interact = new Map();
    const atomLabels = [];
    let camera, size, draw = true, animate, movable, raf, prev = performance.now();
    function resize() {
      const w = panel.clientWidth, h = panel.clientHeight;
      if (!w || !h || !camera) return;
      renderer.setSize(w, h, false);
      const aspect = w / h;
      if (camera.isPerspectiveCamera) {
        camera.aspect = aspect;
        camera.fov = aspect < 1.65 ? 60 : 50;
      } else {
        const half = Math.max(size[0] / aspect, size[1]) / 2;
        camera.top = half;
        camera.bottom = -half;
        camera.left = -half * aspect;
        camera.right = half * aspect;
      }
      camera.updateProjectionMatrix();
      draw = true;
    }
    function frame(w, h, y = 0) {
      camera = new T.OrthographicCamera(-5, 5, 5, -5, .01, 150);
      camera.position.set(0, y, 30);
      size = [w,h];
      resize();
    }
    function clear() {
      interact.clear();
      atomLabels.length = 0;
      model.traverse(o => {
        o.geometry?.dispose();
        if (o.material) {
          o.material.map?.dispose();
          o.material.dispose();
        }
      });
      model.clear();
      draw = true;
    }
    function add(o, x = 0, y = 0, z = 0, group = model) {
      o.position.set(x, y, z);
      group.add(o);
      return o;
    }
    function mesh(g, color, x, y, z, group, opts = {}) {
      return add(new T.Mesh(g, new T.MeshStandardMaterial({ color, roughness: .46, ...opts })), x,y,z,group);
    }
    function ball(r, ...a) {return mesh(new T.SphereGeometry(r, 36, 24), ...a)}
    function box(w,h,d, ...a) {return mesh(new T.BoxGeometry(w,h,d), ...a)}
    function ring(r,t, ...a) {return mesh(new T.TorusGeometry(r,t,10,72), ...a)}
    function pipe(a,b,r,c,group) {
      const mid = a.clone().lerp(b, .5);
      const o = mesh(new T.CylinderGeometry(r, r, a.distanceTo(b), 18), c, ...mid, group);
      o.quaternion.setFromUnitVectors(v(0,1,0), b.clone().sub(a).normalize());
      return o;
    }
    function path(points,color,alpha = 1,group = model) {
      const geo = new T.BufferGeometry().setFromPoints(points);
      return add(new T.Line(geo,new T.LineBasicMaterial({color, transparent: alpha < 1, opacity: alpha})), 0,0,0,group);
    }
    function label(text, x,y,z, scale = .42, color = '#fff') {
      const c = document.createElement('canvas');
      c.height = 80;c.width = (text.length+1)*46;
      const ctx = c.getContext('2d');
      ctx.font = '600 54px Arial';
      ctx.textAlign = 'center';
      ctx.shadowColor = '#0b173c80';
      ctx.shadowBlur = 7;
      ctx.fillStyle = color;
      ctx.fillText(text,c.width/2,57);
      const tex = new T.CanvasTexture(c);
      tex.colorSpace = T.SRGBColorSpace;
      const s = add(new T.Sprite(new T.SpriteMaterial({map:tex, depthWrite:false})), x,y,z);
      s.scale.set(scale*c.width/c.height,scale,1);
      return s;
    }
    function button(name, fn, place = controls) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = name;
      b.onclick = fn;
      place.appendChild(b);
      return b;
    }
    function slider(name, unit, min,max,value, change,step = 1) {
      const el = document.createElement('label');
      el.innerHTML = name + '<output></output><input type="range">';
      const input = el.lastChild;
      Object.assign(input, {min, max, step, value});
      input.setAttribute('aria-label',name);
      function display() {
        el.querySelector('output').textContent = input.value + unit;
      }
      input.oninput = () => {display(); change(); draw = true};
      controls.appendChild(el);
      display();
      return input;
    }
    function choice(name, options, fn) {
      const sel = document.createElement('select');
      sel.setAttribute('aria-label',name);
      for (const opt of options) sel.add(new Option(opt,opt));
      sel.onchange = () => fn(sel.value);
      controls.appendChild(sel);
      return sel;
    }
    function rotate(x=0, y=0) {
      movable = true;
      tip.textContent = 'Drag or use arrow keys to rotate';
      const reset = () => {
        model.rotation.set(x,y,0,'YXZ');
        draw = true;
      };
      button('Reset view',reset);
      reset();
    }
    function turn(dx,dy) {
      model.rotation.y += dx;
      model.rotation.x = T.MathUtils.clamp(model.rotation.x + dy, -1.55,1.55);
      draw = true;
    }
    let drag;
    canvas.onpointerdown = e => {
      drag = {x:e.clientX,y:e.clientY,moved:0};
      canvas.setPointerCapture(e.pointerId);
    };
    canvas.onpointermove = e => {
      if (!drag) return;
      const dx = e.clientX-drag.x, dy = e.clientY-drag.y;
      drag.x = e.clientX;drag.y = e.clientY;
      drag.moved += Math.hypot(dx,dy);
      if (movable && drag.moved > 4) turn(dx*.012,dy*.012);
    };
    canvas.onpointercancel = () => { drag = null };
    canvas.onpointerup = e => {
      const click = drag && drag.moved < 7;
      drag = null;
      if (!click) return;
      const r = canvas.getBoundingClientRect();
      caster.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height}, camera);
      const [hit] = caster.intersectObjects([...interact.keys()], false);
      if (hit) {interact.get(hit.object)();draw = true}
    };
    canvas.onkeydown = e => {
      if (movable && ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) {
        e.preventDefault();
        e.stopPropagation();
        turn(({ArrowRight:1,ArrowLeft:-1}[e.key] || 0)*.2,({ArrowUp:-1,ArrowDown:1}[e.key] || 0)*.2);
      }
    };
    function projectile() {
      const speed = slider('Speed',' m/s',5,40,20,plot);
      const angle = slider('Angle','°',5,85,42,plot);
      const launch = button('Launch', () => {
        if(animate){plot();return}
        launch.textContent = 'Reset';
        let t = 0;
        animate = dt => {
          t = Math.min(duration,t+dt);
          point.position.copy(at(t));
          if (t >= duration) {
            animate = null;
            launch.textContent = 'Launch';
          }
        };
      });
      let at,point,duration;
      function plot() {
        clear();animate = null;
        launch.textContent = 'Launch';
        const g = 9.81, vx = speed.value*Math.cos(angle.value*rad), vy = speed.value*Math.sin(angle.value*rad);
        duration = 2*vy/g;
        const range = vx*duration, height = vy*vy/(2*g), scale = Math.max(range/12,height/5);
        frame(15, 8, 2.1);
        at = t => v((vx*t-range/2)/scale, t*(vy-g*t/2)/scale,0);
        const grid = add(new T.GridHelper(14,14,0x5986a0,0x32536f),0,0,-.3);
        grid.rotation.x = .17;
        grid.material.transparent = true; grid.material.opacity = .6;
        const top = at(duration/2);
        path([v(0,0),top],white,.6);
        path([v(-6.5,0),v(6.5,0)],white,.75);
        path(Array.from({length:101},(_,i)=>at(duration*i/100)),mint);
        for(let i=0;i<=16;i++) ball(.055,mint,...at(duration*i/16));
        label(height.toFixed(1)+' m',0,top.y+.56,1,.7);
        label(range.toFixed(1)+' m',0,-.65,8,.7);
        point = ball(.23,gold,...at(0));
        answer.innerHTML = '<b>Flight time ' + duration.toFixed(2) + ' s · Maximum height ' + height.toFixed(2) + ' m · Range ' + range.toFixed(2) + ' m</b><br>Equal launch and landing heights, with gravity at 9.81 m/s² and no air resistance.';
      }
      plot();
    }
    function molecule() {
      frame(10,7.6);
      const type = choice('Molecule',['Water · H₂O','Methane · CH₄','Carbon dioxide · CO₂'],build);
      const part = choice('Select atom or bond',[],select);
      rotate(.17,-.25);
      tip.textContent = 'Drag to rotate · Tap an atom or bond';
      let parts;
      function select(name) {
        part.value = name;
        for (const key in parts) for (const o of parts[key].meshes) {
          o.material.emissive.set(key === name ? 0x654218 : 0);
        }
        answer.innerHTML = '<b>' + name + '</b> · ' + parts[name].info;
        draw = true;
      }
      function build() {
        clear();
        parts = {};
        part.replaceChildren();
        const i = type.selectedIndex;
        const desc = ['Bent shape with an H–O–H angle of about 104.5°.', 'Tetrahedral shape with H–C–H angles of about 109.5°.', 'Linear shape with an O–C–O angle of 180°.'][i];
        function wire(key, meshes, info) {
          parts[key] = {meshes, info: info+' '+desc};
          part.add(new Option(key,key));
          for(const o of meshes) interact.set(o,()=>select(key));
        }
        const centre = v(0,i===0?.87:0,0);
        wire(i===0?'Oxygen':'Carbon', [ball(.98,i===0?0xd94741:0x58708a,...centre)],
          i===0?'The oxygen atom forms two covalent bonds and has two lone pairs.':'Carbon shares four electron pairs in this molecule.');
        atomLabels.push([label(i===0?'O':'C',0,0,0,.73),centre,1.0]);
        const ends = [
          [-1,1].map(k=>v(k*Math.sin(52.25*rad),-Math.cos(52.25*rad),0)),
          [v(1,1,1),v(-1,1,-1),v(1,-1,-1),v(-1,-1,1)],
          [v(1,0,0),v(-1,0,0)]
        ][i];
        ends.forEach((vec,j)=>{
          const pos = vec.normalize().multiplyScalar(2.82).add(centre), double = i===2;
          wire((double?'Oxygen ':'Hydrogen ')+(j+1),[ball(double?.8:.58,double?0xdf423e:0xe7f7ff,...pos)],
              double?'Each oxygen has a double bond to carbon.':'Hydrogen shares a single electron pair with its neighbour.');
          const p = label(double?'O':'H',0,0,0,.55,double?'#fff':'#15304c');
          atomLabels.push([p,pos,double?.82:.6]);
          interact.set(p,()=>select((double?'Oxygen ':'Hydrogen ')+(j+1)));
          const bonds = (double?[-.17,.17]:[0]).map(d=>pipe(centre.clone().add(v(0,d)),pos.clone().add(v(0,d)),.117,0xeab24b));
          wire((double?'Double bond ':'Single bond ')+(j+1),bonds,double?'Two electron pairs are shared between carbon and oxygen.':'One electron pair is shared between the two atoms.');
        });
        select(part.value);
      }
      build();
    }

    function graph() {
      frame(10,9);
      const type = choice('Shape',['Paraboloid','Saddle','Cone'],plot);
      const gain = slider('Scale','',.1,.45,.2,plot,.05);
      rotate(.45,-.56);
      function plot() {
        clear();
        const i = type.selectedIndex, a = +gain.value;
        const fn = (x,y) => a * [x*x+y*y,x*x-y*y,2*Math.hypot(x,y)][i];
        const at = (x,y) => v(x,fn(x,y),-y);
        for (const [axis,name] of [[v(3.25,0,0),'x'],[v(0,0,-3.25),'y'],[v(0,3.25,0),'z']]) {
          path([axis.clone().negate(),axis],white,.7);
          label(name,...axis,.5);
        }
        for(let k=0;k<=30;k++){
          const row = k/7.5-2, pts = Array.from({length:41},(_,j)=>j/10-2);
          path(pts.map(x=>at(x,row)),k===15?gold:mint,k===15?1:.65);
          path(pts.map(y=>at(row,y)),k===15?gold:0x6caaff,k===15?1:.8);
        }
        ball(.105,gold, ...at(1,1));
        answer.innerHTML = '<b>z = '+a+['(x² + y²)','(x² − y²)',' × 2√(x² + y²)'][i]+'</b> · At (1, 1), z = '+fn(1,1).toFixed(2)+'. The gold curves follow the two vertical cross sections through the origin.';
      }
      plot();
    }
    function cell() {
      frame(10.4,8);
      const parts = {};
      function part(name,info,meshes) {
        parts[name] = {info,meshes};
        for(const m of meshes) interact.set(m,()=>select(name));
      }
      const shell = box(6.8,4.6,2.1,0x52d3b0,0,0,0,model,{transparent:true,opacity:.2,depthWrite:false});
      const edge = add(new T.LineSegments(new T.EdgesGeometry(shell.geometry), new T.LineBasicMaterial({color:mint})));
      part('Cell wall','A rigid outer layer rich in cellulose supports and protects the plant cell.',[edge]);
      const shape = (x,y,z,sx,sy,sz,color) => {
        const obj = ball(1,color,x,y,z);
        obj.scale.set(sx,sy,sz);
        return obj;
      };
      const vac = shape(-.9,-.16,-.1,1.61,1.24,.72,0x5cbae7);
      part('Vacuole','This fluid-filled compartment stores cell sap and helps maintain turgor pressure.',[vac]);
      const nucleus = shape(1.52,.68,.12,.93,.9,.84,0xb489f6);
      part('Nucleus','The nucleus contains most of the cell’s DNA and regulates gene expression.',[nucleus]);
      part('Nucleolus','Ribosomal RNA is produced here and ribosomal subunits begin to assemble.',[ball(.32,0x6934a3,1.52,.68,.79)]);
      const chloroplasts = [], mitochondria = [];
      for (const [x,y,z,rot] of [[-2.5,1.45,0,.48],[-1.5,-1.8,0,0],[2.35,-1.4,0,.64],[.45,1.76,0,-.1],[-2.9,-.4,.33,1.3]]) {
        const o = shape(x,y,z,.65,.29,.36,0x54bf54);
        o.rotation.z = rot;
        chloroplasts.push(o);
        for(let j=-2;j<=2;j++){
          const r = ring(.222,.027,0x157e48,x+j*.17*Math.cos(rot),y+j*.17*Math.sin(rot),z+.1);
          r.rotation.set(0,1.48,rot,'ZYX');
          chloroplasts.push(r);
        }
      }
      for(const [x,y,r] of [[-.88,1.5,.08],[1,-.8,-.8],[-2.58,-1.69,-.43]]){
        const m = shape(x,y,.45,.53,.24,.3,0xffaa32);
        m.rotation.z = r;
        mitochondria.push(m);
      }
      part('Chloroplast','Chlorophyll captures light energy during photosynthesis. Chloroplasts give leaves much of their green colour.',chloroplasts);
      part('Mitochondrion','Cellular respiration in mitochondria supplies ATP for many cellular processes.',mitochondria);
      const choiceBox = choice('Cell component',Object.keys(parts),select);
      rotate(.28,-.4);
      tip.textContent = 'Select a structure · Drag to rotate';
      function select(name) {
        choiceBox.value = name;
        for (const key in parts) for (const m of parts[key].meshes) {
          m.material.emissive?.set(key===name?0x644522:0);
        }
        edge.material.color.set(name==='Cell wall'?gold:mint);
        answer.innerHTML = '<b>'+name+'</b> · '+parts[name].info;
        draw = true;
      }
      select('Nucleus');
    }
    function optics(lens) {
      frame(14,8.9);
      if (lens) {
        const focal = slider('Focal length',' cm',8,23,16,update);
        function update() {
          clear();
          const f = focal.value/5;
          const glass = ball(1,0x94dcff,0,0,0,model,{transparent:true,opacity:.44,depthWrite:false});
          glass.scale.set(.44,2.8,1.2);
          path([v(-6,0),v(6,0)],white,.6);
          for(let i=-2;i<=2;i++) {
            const y=i*.88;
            path([v(-6,y),v(0,y),v(5.9,y*(1-5.9/f))],gold);
            path([v(-3.5,y-.12),v(-3.2,y),v(-3.5,y+.12)],gold);
          }
          ball(.118,mint,f,0,0);
          label('F',f,.51,0,.59);
          label('Convex lens',0,-3.18,0,.52);
          answer.innerHTML = '<b>Power '+(100/+focal.value).toFixed(2)+' D</b> · A shorter focal length brings the parallel rays together closer to the lens. This is an ideal thin-lens model.';
        }
        update();
      } else {
        const angle = slider('Incidence','°',0,80,47,update);
        const index = slider('Refractive index','',1,2.4,1.5,update,.01);
        function update() {
          clear();
          const a = angle.value*rad,b = Math.asin(Math.sin(a)/index.value);
          box(14,4.35,.05,0x235075,0,-2.175,-.25);
          path([v(-7,0),v(7,0)],white);
          for(let j=-10;j<10;j++)path([v(0,j*.42),v(0,j*.42+.21)],white,.62);
          const p = v(-3.9*Math.sin(a),3.9*Math.cos(a)), q = v(3.9*Math.sin(b),-3.9*Math.cos(b));
          pipe(p,v(),.037,gold);
          pipe(v(),q,.037,mint);
          ball(.115,white,0,0,0);
          for(const [k,c] of [[a,gold],[b,mint]]){
            path(Array.from({length:31},(_,i)=>v(-Math.sin(k*i/30),Math.cos(k*i/30)).multiplyScalar(c===gold?1.44:-1.44)),c);
          }
          label('Air',4.6,1.4,0,.65);
          label('n = '+index.value,-4.2,-1.8,0,.55);
          answer.innerHTML = '<b>Refraction angle '+(b/rad).toFixed(1)+'°</b> · Snell’s law relates the angles on either side of the boundary. Both angles are measured from the dashed normal.';
        }
        update();
      }
    }
    function microscope() {
      frame(8.9,8.9);
      const magnify = slider('Magnification','×',100,400,200,update,25);
      const focus = slider('Focus','',0,100,45,update);
      const c = document.createElement('canvas');
      c.width = c.height = 1024;
      const ctx = c.getContext('2d');
      const texture = new T.CanvasTexture(c);
      texture.colorSpace = T.SRGBColorSpace;
      const lens = add(new T.Mesh(new T.CircleGeometry(3.64,96),new T.MeshBasicMaterial({map:texture})));
      ring(3.69,.12,0x99a0a9);
      ring(3.93,.085,0x131e2d);
      function update() {
        ctx.save();
        ctx.fillStyle = '#f9e8d8';ctx.fillRect(0,0,1024,1024);
        ctx.translate(512,512);ctx.rotate(-.22);
        const s = magnify.value/200;ctx.scale(s,s);
        ctx.filter = 'blur('+Math.abs(focus.value-60)*.36+'px)';
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#93568d';
        for(let i=-13;i<=13;i++) for(let j=-5;j<=5;j++) {
          const x = j*386+(i%2)*170-85,y = i*113-65;
          const variance = Math.sin(j*4+i*31);
          ctx.fillStyle = 'hsl(313,58%,'+(84+variance*6)+'%)';
          ctx.beginPath();ctx.roundRect(x,y,386,113,14);ctx.fill();ctx.stroke();
          ctx.beginPath();ctx.ellipse(x+190+110*variance,y+68,19,13,.2,0,Math.PI*2);
          ctx.fillStyle = '#853e88';ctx.fill();
        }
        ctx.restore();
        texture.needsUpdate = true;
        draw = true;
        answer.innerHTML = '<b>Onion epidermis · Simulated slide</b> · '+(Math.abs(focus.value-60)<6?'Observe the purple nuclei and the cell walls between adjacent cells.':'Adjust focus until the cell walls are sharp. Then increase magnification to inspect a nucleus.');
      }
      update();
    }
    function binary() {
      frame(14.5,7);
      let value = 42;
      const bits = [];
      for(let i=0;i<8;i++){
        const x = (i-3.5)*1.59, mask = 128>>i;
        box(1.39,2.06,.36,0x354966,x,0,0);
        const bulb = ball(.39,0x999999,x,.09,.3);
        const toggle = () => {value ^= mask; update()};
        const b = button(mask,toggle);
        b.setAttribute('aria-label','Toggle bit worth '+mask);
        bits.push({bulb,b,mask});
        label(String(mask),x,-1.62,0,.6);
        interact.set(bulb,toggle);
      }
      tip.textContent = 'Tap a light to flip a bit';
      function update(){
        for(const {bulb,b,mask} of bits){
          const lit = Boolean(value & mask);
          bulb.material.color.set(lit?mint:0x1d3141);
          bulb.material.emissive.set(lit?0x168a75:0);
          b.setAttribute('aria-pressed',String(lit));
          b.style.background = lit?'#087574':'';
        }
        answer.innerHTML = '<b>'+value.toString(2).padStart(8,'0')+' = '+value+'</b> · Add the values below the lit bits. This unsigned 8-bit register can represent integers from 0 to 255.';
        draw = true;
      }
      update();
    }

    function game(kind) {
      const cricket = kind==='Cricket', basket = kind==='Basketball', foot = kind==='Football', bad = kind==='Badminton';
      const timed = cricket||bad, goal = -8, hoop = -4.8, start = 2.5;
      camera = new T.PerspectiveCamera(50,1,.05,90);
      camera.position.set(basket?2.3:timed?1.2:0,timed?2.42:2.83,8.1);
      camera.lookAt(0,basket?2:1,-3);
      resize();
      scene.fog = new T.Fog(0xffecd0,15,53);
      rim.intensity = .12;
      for(let i=0;i<24;i++) box(95,.12,2.01,i%2?0x548354:0x5c8d54,0,-.07,i*2-33,model,{roughness:1});
      for(let i=0;i<32;i++){
        const x=i*2.24-34,y=1.95+Math.sin(i*5)*.51,z=-22+Math.cos(i*11)*2.4;
        box(.24,2,.24,0x705340,x,.95,z);
        mesh(new T.IcosahedronGeometry(y*.8,1),[0x426f49,0x5b7843,0x347052][i%3],x,y+.5,z);
      }
      box(60,.82,.3,0xe4d5b5,0,.38,-17);
      for(let i=-3;i<=3;i++){
        box(2,.52,.1,0x113766,i*5,.52,-16.6);
        label('VEDANTH',i*5,.52,-16.5,.39);
      }
      const line = (x,z,w,d,h=.015) => box(w,.012,d,white,x,h,z);
      if (cricket) {
        box(3.08,.02,23,0xd6ad78,0,0,-6);
        for (let z of [3.6,-14.4]) {
          for(let x of [-.11,0,.11]) box(.035,.72,.035,0xf3d099,x,.36,z);
          box(.29,.024,.04,white,0,.74,z);
          line(0,z+(z>0?-1:1),3,.057,.022);
        }
      } else {
        const w = foot?15:basket?10:6.1;
        if(!foot)box(w+1,.02,20,basket?0xbf7651:0x237669,0,0,-2);
        for (let k of [-1,1]) line(k*w/2,-2,.05,18,.028);
        for (let z of [foot?goal:6, foot?2:-9]) line(0,z,w,.05,.03);
      }
      if(foot){
        for(const x of [-3.66,3.66]){
          pipe(v(x,0,goal),v(x,2.44,goal),.075,white);
          pipe(v(x,0,goal-1.4),v(x,2.44,goal),.048,white);
        }
        pipe(v(-3.66,2.44,goal),v(3.66,2.44,goal),.075,white);
        for(let i=0;i<=26;i++){
          const x = -3.66+7.32*i/26;
          path([v(x,0,goal-1.4),v(x,2.44,goal)],white,.67);
        }
        for(let i=0;i<10;i++){
          const y=i*.244,z=goal-1.4+i*.14;
          path([v(-3.66,y,z),v(3.66,y,z)],white,.62);
        }
      } else if (bad) {
        for (const x of [-3.1,3.1]) {
          pipe(v(x,0,-2),v(x,1.55,-2),.036,0x203d59);
          line(x/2,-2,.047,13,.028);
        }
        box(6.2,.78,.02,0x163045,0,1.15,-2,model,{transparent:true,opacity:.46});
        box(6.25,.045,.035,white,0,1.55,-2);
      } else if(basket) {
        const arc=ring(3.4,.032,white,0,.026,hoop);
        arc.rotation.x=pi/2;
        for(let x of [-1.48,1.48]) line(x,hoop+1.5,.055,5.8,.03);
        line(0,hoop+4.4,3,.06,.03);
        box(.19,3.75,.2,0x153a55,0,1.87,hoop-.89);
        box(1.85,1.18,.1,0x19395d,0,3.49,hoop-.48);
        box(1.74,1.07,.03,white,0,3.49,hoop-.41);
        box(.72,.54,.03,0xd25935,0,3.31,hoop-.38);
        box(.65,.47,.03,white,0,3.31,hoop-.35);
        ring(.24,.025,0xff4711,0,3.05,hoop).rotation.x=pi/2;
        for(let i=0;i<12;i++){
          const a = i*pi/6;
          path([v(.24*Math.cos(a),3.04,hoop+.24*Math.sin(a)),v(.15*Math.cos(a+.5),2.69,hoop+.15*Math.sin(a+.5))],white);
        }
      }
      const racket = add(new T.Group(),.48,bad?.61:.18,2.28);
      if(cricket) {
        box(.16,.72,.08,0xd5964a,0,.36,0,racket);
        box(.132,.24,.012,0x1c4165,0,.5,.044,racket);
        pipe(v(0,.63),v(0,1.19),.037,0x222e3c,racket);
        racket.rotation.z=-.43;
      } else if(bad) {
        pipe(v(),v(0,.34),.036,0x162952,racket);
        pipe(v(0,.3),v(0,.72),.013,0xf7e0a3,racket);
        ring(.21,.019,0xff9e27,0,.93,0,racket).scale.y=1.27;
        for(let j=-4;j<=4;j++){
          const s=j*.046,d=Math.sqrt(.21**2-s*s);
          path([v(s,.93-d*1.27),v(s,.93+d*1.27)],white,.78,racket);
          path([v(-d,.93+s*1.27),v(d,.93+s*1.27)],white,.78,racket);
        }
      }
      const radius = cricket?.068:bad?.062:basket?.124:.115;
      const obj = add(new T.Group());
      const orb = ball(radius, cricket?0xc41626:basket?0xf27724:white,0,0,0,obj);
      if(basket||cricket) {
        for(let a of (basket?[0,pi/2]:[0])){
          ring(radius,.003,basket?0x372316:white,0,0,0,obj).rotation.y=a;
        }
        if(basket) ring(radius,.003,0x372316,0,0,0,obj).rotation.x=pi/2;
      }
      if (foot) {
        const g = new T.IcosahedronGeometry(radius,0), points = g.attributes.position;
        for(let i=0;i<points.count;i+=3){
          const p = v().fromBufferAttribute(points,i);
          const patch = mesh(new T.CircleGeometry(.033,5),0x131b28,...p,obj);
          patch.lookAt(p.clone().multiplyScalar(2));
        }
        g.dispose();
      }
      if(bad){
        mesh(new T.CylinderGeometry(.105,.04,.21,16,1,true),white,0,.116,0,obj,{side:T.DoubleSide});
        ring(.104,.006,white,0,.22,0,obj).rotation.x=pi/2;
      }
      const shadow = add(new T.Mesh(new T.CircleGeometry(.185,32),new T.MeshBasicMaterial({color:0x123525,transparent:true})));
      shadow.rotation.x = -pi/2;
      const velocity = v(), p = obj.position;
      let running,swung,swingTime,flight,hit,score,bounces;
      const aim = !timed && slider(foot?'Aim':'Angle','°',foot?-32:34,foot?32:70,foot?0:52,reset);
      const speed = !timed && slider('Speed',' m/s',6,foot?23:13,foot?15:9.2,reset,.1);
      const action = button('', play);
      function reset() {
        action.onclick = play;
        running = hit = score = swung = false;
        flight = bounces = swingTime = 0;
        tip.textContent = timed?'Time your swing':'Adjust and try a shot';
        action.textContent = cricket?'Take guard':bad?'Receive serve':foot?'Kick':'Shoot';
        animate = null;
        p.set(0,cricket?2:bad?2.4:basket?1.95:radius+.02,cricket?-11:bad?-7.5:start);
        racket.rotation.z = bad?-.43:cricket?-.22:0;
        obj.rotation.set(0,0,0);
        answer.textContent = timed?'Press '+action.textContent+', then swing as the '+(cricket?'ball':'shuttle')+' approaches you.':'Try to '+(foot?'score past the goal line.':'shoot through the hoop. Adjust the angle and speed between attempts.');
        updateShadow();
        draw = true;
      }
      function updateShadow(){
        shadow.position.set(p.x-.1*p.y,.043,p.z);
        shadow.material.opacity=.45/(1+p.y*.5);
      }
      function play() {
        if(running) {
          if(timed && !swung) {
            swung=true;
            swingTime=0;
            action.textContent = 'Reset';
          } else reset();
          return;
        }
        running=true;
        action.textContent = timed?'Swing':'Reset';
        if(timed) velocity.set(0,cricket?2.5:4.5,cricket?10:8.5);
        else {
          const tilt = foot?12*rad:aim.value*rad, x = foot?aim.value*rad:0;
          velocity.set(Math.sin(x)*Math.cos(tilt),Math.sin(tilt),-Math.cos(x)*Math.cos(tilt)).multiplyScalar(+speed.value);
        }
        answer.textContent = timed?'Watch the approach. Press Swing when the object is within reach.':'In flight…';
        animate = tick;
      }
      function tick(dt){
        // Small integration steps keep fast-moving balls from skipping the net or rim.
        while(dt>0 && running){
          const h=Math.min(.005,dt);
          dt-=h;
          flight+=h;
          const oldZ=p.z,oldY=p.y;
          velocity.y-=9.81*h;
          if(bad && hit) velocity.multiplyScalar(Math.exp(-.047*velocity.length()*h));
          p.addScaledVector(velocity,h);
          if(timed && !hit){
            const ready = p.z>1.05 && p.z<3.3;
            tip.textContent = swung?'Swing':ready?'Swing now!':'Get ready';
            if(swung){
              swingTime+=h;
              const t=Math.min(swingTime/.32,1);
              racket.rotation.z=(cricket?-.22:-.43)+Math.sin(pi*t)*(cricket?1.48:1.21);
              if(ready && p.y<2.1 && swingTime>=.045 && swingTime<.2){
                hit=true;
                velocity.set(1.4,bad?7.8:5.7,bad?-15:-18);
                racket.rotation.z = .85;
                answer.textContent = cricket?'Clean strike!':'Return in play!';
                tip.textContent = 'Contact';
              }
            }
          }
          if(bad) obj.quaternion.setFromUnitVectors(v(0,1,0),velocity.clone().normalize().negate());
          else obj.rotation.x += velocity.z*h*4;
          if(p.y<radius+.02 && velocity.y<0){
            p.y=radius+.02;
            velocity.y *= bad?0:basket?-.69:-.52;
            velocity.z*=.83;
            velocity.x*=.83;
            bounces++;
          }
          if(foot && oldZ>goal && p.z<=goal && Math.abs(p.x)+radius<3.66 && p.y+radius<2.44){
            score=true;
            velocity.multiplyScalar(.22);
            velocity.z*=-1;
            answer.textContent='Goal! The ball crossed between the posts and below the bar.';
          }
          if(basket && oldY>3.05 && p.y<=3.05 && !score) {
            const d=Math.abs(p.z-hoop);
            if(d<.24-radius) {score=true;answer.textContent='Basket! A clean shot through the rim.'}
            else if(Math.abs(d-.24)<radius){
              velocity.y *= -.48;
              velocity.z += (p.z>hoop?1:-1)*1.2;
            }
          }
          if(basket && oldZ>hoop-.33+radius && p.z<=hoop-.33+radius && p.y>2.91 && p.y<4.12) velocity.z*=-.64;
          if(bad && hit && oldZ>-2 && p.z<=-2 && p.y<1.55) {velocity.z=0;hit=false}
          if(p.z>4.1 || p.z< -14 || flight>4.2 || (bad && bounces) || (!timed && bounces>3) || (foot&&score)){
            animate=null;running=false;
            tip.textContent = score||hit?'Well played':'Try again';
            action.textContent = 'Play again';
            if(!score&&!hit)answer.textContent = timed?'Missed. Swing a little '+(swung && swingTime>.26?'later.':'earlier.'):foot?'Off target. Adjust the aim or speed.':'Missed the basket. Try changing the arc.';
            action.onclick = () => {reset();action.onclick=play;play()};
          }
        }
        updateShadow();
      }
      reset();
    }
    const builders = {
      'Projectile motion':projectile, 'Plant cell':cell, 'Graph explorer':graph, 'Molecular bonds':molecule,
      'Thin lens':()=>optics(true), Refraction:()=>optics(false), 'Binary register':binary, Microscope:microscope
    };
    function open(name, tab) {
      clear();
      controls.replaceChildren();
      animate=null;movable=false;
      model.rotation.set(0,0,0);
      tip.textContent='';
      title.textContent=name;
      scene.fog=null;
      canvas.setAttribute('aria-label',name+' interactive model');
      for(const node of tabs.children) node.setAttribute('aria-pressed',String(node===tab));
      if (sports) game(name);
      else builders[name]();
      tip.hidden=!tip.textContent;
    }
    for(const [name,demo] of Object.entries(sections[id])){
      const tab=button(name,()=>open(demo,tab),tabs);
    }
    tabs.firstChild.click();
    const observer = new ResizeObserver(resize);
    observer.observe(panel);
    function render(time) {
      if(animate) {animate(Math.min(.08,(time-prev)/1000));draw=true}
      prev=time;
      if(draw) {
        if(atomLabels.length){
          const facing = v(0,0,1).applyQuaternion(model.quaternion.clone().invert());
          for(const [sprite,position,r] of atomLabels) sprite.position.copy(position).addScaledVector(facing,r);
        }
        renderer.render(scene,camera);
        draw=false;
      }
      raf=requestAnimationFrame(render);
    }
    raf=requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      clear();
      renderer.dispose();
      renderer.forceContextLoss();
      root.remove();
    };
  };
})();

