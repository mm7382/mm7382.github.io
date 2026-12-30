/* Future Lab | educational, illustrative layouts. Board coordinates in local model units.
   Edges are teaching paths, not a manufacturing netlist or an Optimus pinout. */
window.makeBoard92 = function makeBoard92(T, kind) {
  'use strict';
  if (kind !== 'cpu' && kind !== 'power') throw new Error('Unknown PCBA');
  const cpu = kind === 'cpu', group = new T.Group(), parts = [], edges = [];
  group.name = 'Future Lab ' + kind + ' PCBA';
  const byID = new Map(), mount = [[-73,43],[73,43],[-73,-43],[73,-43]];
  const mask = cpu ? '#0b493b' : '#102d48', trace = cpu ? '#226756' : '#22506b';
  const silk = '#e1ebd8', gold = 0xd7a44c, tin = 0xcbd2d2, resin = 0x20242a;
  let seed = 922;
  function noise() { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296; }

  // Each row couples an actual footprint to its selectable identity.
  function add(id,type,x,y,w,h,z) {
    const part = {id,type,x,y,z,w,h};
    parts.push(part); byID.set(id,part);
    return id;
  }
  function connect(a,b,kind = 'signal',...corners) {
    const start = byID.get(a), end = byID.get(b);
    if (!corners.length) {
      const dx = end.x-start.x, dy = end.y-start.y, d = Math.min(Math.abs(dx),Math.abs(dy));
      if (d && Math.abs(dx) !== Math.abs(dy))
        corners.push([end.x-d*Math.sign(dx),end.y-d*Math.sign(dy)]);
    }
    edges.push({a,b,points:[[start.x,start.y],...corners,[end.x,end.y]],kind});
  }
  const seq = {C:0,R:0,D:0};
  function bank(code,target,x,y,n,pitch = 4.6,vertical = false) {
    for (let i=0; i<n; i++) {
      const id = code + (++seq[code]);
      const isCan = pitch >= 8, w = isCan ? 7.4 : 3.3, h = isCan ? w : 1.85;
      const type = {C:'capacitor',R:'resistor',D:'diode'}[code];
      add(id,type,x+(vertical?0:i*pitch),y+(vertical?i*pitch:0),w,h,isCan?6.6:code==='C'?1.48:1.05);
      connect(target,id,code === 'C' || code === 'D' ? 'power' : 'signal');
    }
  }
  if (cpu) {
    add('U1','processor',0,0,33,33,3.65);
    add('U2','memory',-10,25,15,10,1.95);
    add('U3','memory',10,25,15,10,1.95);
    add('U4','memory',-10,-25,15,10,1.95);
    add('U5','memory',10,-25,15,10,1.95);
    add('U6','regulator',-50,23,11,11,2.15);
    add('U7','camera',-38,-6,15,15,2.05);
    add('U8','transceiver',39,3,14,14,2.05);
    add('U9','flash',37,-25,14,10,2.24);
    add('Y1','clock',32,25,9,5.5,1.85);
    add('L1','inductor',-31,23,11,11,6.4);
    add('J1','input',-68,23,14,16,9);
    add('J2','image',-68,-6,14,29,5.4);
    add('J3','joint',68,3,14,26,7.8);
    connect('J2','U7'); connect('U7','U1','signal',[-27,-6],[-21,0]);
    connect('U1','U8','signal',[21,0],[24,3]); connect('U8','J3');
    connect('J1','U6','power'); connect('U6','L1','power');
    connect('L1','U1','power',[-27,23],[-4,0]);
    for(let i=2;i<6;i++) connect('U1','U'+i,'signal',[byID.get('U'+i).x,Math.sign(byID.get('U'+i).y)*10]);
    connect('U1','U9','signal',[9,0],[34,-25]); connect('Y1','U1','signal',[25,25]);
    connect('U6','U7','power',[-50,6]);
    connect('U1','J1','ground',[0,32],[-9,41],[-56,41],[-68,29]);
    bank('C','U6',-55,34,4); bank('C','U6',-55,12,3);
    bank('C','L1',-36,34,3); bank('C','U1',-21,-13,6,5.2,true);
    bank('C','U1',21,-13,6,5.2,true); bank('C','U2',-17,35,4);
    bank('C','U3',3,35,4); bank('C','U4',-17,-35,4); bank('C','U5',3,-35,4);
    bank('R','U7',-45,-19,4); bank('R','U7',-56,-14,4,5.4,true);
    bank('R','U8',32,15,4); bank('R','U8',55,-5,4,5.4,true);
    bank('R','Y1',41,25,2); bank('C','U9',30,-35,4);
    bank('R','U9',51,-29,3,5.3,true); bank('C','U8',34,-10,3);
    bank('D','J2',-55,-22,2); bank('D','J3',55,20,2);
  } else {
    add('J1','battery',-66,12,17,25,10.2);
    add('J2','compute',67,30,14,14,8.5);
    add('J3','actuator',67,5,16,21,10.2);
    add('J4','fan',67,-20,13,14,7.2);
    add('F1','fuse',-44,12,16,7,4.65);
    add('RS1','shunt',-25,12,11,7,1.85);
    add('U1','monitor',-41,-19,17,17,2.1);
    add('U2','regulator',15,30,11,11,2.2);
    add('U3','regulator',15,-20,11,11,2.2);
    for(let i=1;i<=3;i++) add('Q'+i,'mosfet',-6,55-25*i,11,10,2.35);
    add('L1','inductor',34,30,13,13,7.25);
    add('L2','inductor',34,-20,13,13,7.25);
    connect('J1','F1','power'); connect('F1','RS1','power');
    connect('RS1','Q1','power',[-25,22],[-17,30]);
    connect('RS1','Q2','power',[-18,5]);
    connect('RS1','Q3','power',[-17,4],[-17,-12],[-9,-20]);
    for(let i=1;i<=2;i++) {
      connect(i===1?'Q1':'Q3','U'+(i+1),'power');
      connect('U'+(i+1),'L'+i,'power'); connect('L'+i,i===1?'J2':'J4','power');
    }
    connect('Q2','J3','power');
    connect('RS1','U1','signal',[-25,1],[-41,-15]);
    connect('U1','Q1','signal',[-41,1],[-34,8],[-34,24],[-28,30]);
    connect('U1','Q2','signal',[-30,-19],[-23,-12],[-23,-2],[-16,5]);
    connect('U1','Q3','signal',[-40,-20]);
    connect('J3','J1','ground',[67,-7],[62,-12],[4,-12],[-4,-4],[-57,-4],[-66,5]);
    bank('C','J1',-61,33,3,9.5); bank('C','U1',-63,-26,2,10,true);
    for (let i=0;i<2;i++) {
      const y = i ? -20 : 30, reg = i?'U3':'U2', ind = i?'L2':'L1';
      bank('C',ind,47,y,2,9); bank('C',reg,10,y-10,3);
      bank('C',reg,10,y+10,3); bank('R','Q'+(i?3:1),-11,y-10,3);
      bank('D',ind,31,y-11,2);
    }
    bank('R','Q2',-11,15,3); bank('R','Q2',-11,-5,3);
    bank('C','J3',35,5,3,9); bank('D','J3',22,5,2);
    bank('R','U1',-48,-33,4); bank('R','U1',-27,-26,4,5,true);
    bank('C','U1',-48,-5,4); bank('C','U2',5,25,3,5,true);
    bank('C','U3',5,-25,3,5,true); bank('D','RS1',-31,20,2);
  }

  // Common meshes and materials keep a board to a small, fixed set of draw calls.
  const styles = {
    plastic:[0.55,0.04], metal:[0.30,0.65], satin:[0.42,0.46],
    ceramic:[0.35,0.10], black:[0.78,0.0]
  };
  const batches = new Map(), square = new T.BoxGeometry(), pin = new T.CylinderGeometry(.5,.5,1,20);
  pin.rotateX(Math.PI/2);

  const bevel = new T.Shape();
  bevel.moveTo(-.425,-.475); bevel.lineTo(.425,-.475); bevel.lineTo(.475,-.425);
  bevel.lineTo(.475,.425); bevel.lineTo(.425,.475); bevel.lineTo(-.425,.475);
  bevel.lineTo(-.475,.425); bevel.lineTo(-.475,-.425); bevel.closePath();
  const chamfer = new T.ExtrudeGeometry(bevel,{depth:.83,bevelThickness:.085,bevelSize:.025,bevelSegments:2});
  chamfer.translate(0,0,-.415);
  function piece(shape,mat,color,x,y,z,w,h,d) {
    const key = shape.id + mat;
    if (!batches.has(key)) batches.set(key,{shape,mat,items:[]});
    batches.get(key).items.push([color,x,y,z+d*.5,w,h,d]);
  }
  function box(...args) { piece(square,...args); }
  function casework(...args) { piece(chamfer,...args); }
  function disk(mat,color,x,y,z,w,d) { piece(pin,mat,color,x,y,z,w,w,d); }

  function sheet(scale) {
    const canvas = document.createElement('canvas');
    canvas.width = scale*160; canvas.height = scale*100;
    const c = canvas.getContext('2d');
    c.setTransform(scale,0,0,-scale,scale*80,scale*50);
    return c;
  }
  function inkTexture(c) {
    const tex = new T.CanvasTexture(c.canvas);
    tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
    return tex;
  }
  function text(c,s,x,y,size,col=silk,limit=50) {
    c.save(); c.translate(x,y); c.scale(1,-1);
    c.fillStyle = col; c.font = 'bold '+(size*16)+'px monospace';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.scale(1/16,1/16); c.fillText(s,0,0,limit*16); c.restore();
  }
  function dot(c,x,y,r,col) {
    c.fillStyle = col; c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fill();
  }
  function rect(c,x,y,w,h,col,width) {
    if (width) {c.strokeStyle=col; c.lineWidth=width; c.strokeRect(x-w*.5,y-h*.5,w,h);}
    else {c.fillStyle=col; c.fillRect(x-w*.5,y-h*.5,w,h);}
  }
  function track(c,points,color,w) {
    c.strokeStyle = color; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round';
    c.beginPath(); points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y)); c.stroke();
  }
  function via(c,x,y,r=.29) {
    dot(c,x,y,r+.09,'#0b2124'); dot(c,x,y,r,'#c19b54'); dot(c,x,y,r*.53,'#171e22');
  }
  const face = sheet(16), caps = sheet(18), reverse = sheet(8);
  rect(face,0,0,160,100,mask);
  rect(reverse,0,0,160,100,mask);
  // Parallel copper under solder mask, with lateral fan-out at the package edges.
  for (const e of edges) {
    const power = e.kind === 'power', [a,b] = [byID.get(e.a),byID.get(e.b)];
    const major = Math.min(a.w,b.w)>=8, count = major && !power ? 10 : major ? 3 : 1;
    const pitch = power && major ? (cpu ? .94 : 1.56) : .39;
    const dx = b.x-a.x, dy = b.y-a.y, angle = Math.atan2(dy,dx);
    for(let i=0;i<count;i++) {
      const offset = (i-(count-1)*.5)*pitch;
      const line = e.points.map(([x,y])=>[x-offset*Math.sin(angle),y+offset*Math.cos(angle)]);
      track(face,line,cpu?'#083b31':'#0d263e',pitch*.84);
      track(face,line,trace,pitch*.59);
      if(major) track(reverse,line,trace,pitch*.42);
    }
  }
  for (let i=0;i<34;i++) {
    const x=-64+3.85*i;
    for(const dir of [-1,1]) {
      const y=dir*(42.9+noise()*1.6);
      via(face,x,y); via(face,x+.7,y+dir*.85,.21);
      via(reverse,x,y); via(reverse,x+.7,y+dir*.85,.21);
      track(face,[[x,y],[x,y-dir*1.2],[x+2,y-dir*3.2]],trace,.14);
    }
  }
  for (const {x,y,w,h} of parts) {
    if (w<8) continue;
    for (const dir of [-1,1]) {
      for(let i=0;i<Math.floor(h*.8);i++) {
        const u=x+dir*(w*.5+1.3+(i%2)*.62),v=y-h*.5+.7+i*1.18;
        track(face,[[x,v],[u,v]],trace,.18); via(face,u,v,.22); via(reverse,u,v,.22);
      }
    }
  }
  // Pad contact darkening, cast shadows and a broad studio reflection in the solder mask.
  const sheen=face.createLinearGradient(-50,45,60,-36);
  for(const [t,c] of [[0,'#02151a50'],[.27,'#579dab16'],[.55,'#09212521'],[.92,'#00081142']]) sheen.addColorStop(t,c);
  face.fillStyle=sheen;face.fillRect(-80,-50,160,100);
  for(const {x,y,w,h,z} of parts){
    face.save();
    face.shadowColor='rgba(0,6,12,.83)';
    face.shadowBlur=10+z*4;face.shadowOffsetX=z*7;face.shadowOffsetY=z*9;
    face.fillStyle='rgba(0,6,12,.76)';
    face.fillRect(x-w*.48,y-h*.47,w*.96,h*.94);
    face.shadowBlur=9;face.shadowOffsetX=5;face.shadowOffsetY=7;
    face.fillRect(x-w*.5,y-h*.5,w,h);
    face.restore();
  }
  // Fine surface mottling is baked once, without a noise shader or frame updates.
  for (let i=0;i<27000;i++) {
    face.fillStyle=noise()>.5?'#fff1':'#0001';
    face.fillRect(noise()*160-80,noise()*100-50,.082,.082);
  }
  rect(face,0,0,156,96,silk,.13);
  const brandX = cpu ? -48 : 43, brandY = cpu ? -32 : -39;
  rect(face,brandX,brandY,38,8,mask);
  rect(face,brandX,brandY,38,8,silk,.15);
  text(face,'FUTURE LAB',brandX,brandY+1.5,3.55);
  text(face,cpu?'LOGIC  /  PCBA   •   EDU':'POWER  /  PCBA   •   EDU',brandX,brandY-1.9,1.65);
  // Matched contact lands and via stitching on the diagnostic edge.
  const testX=cpu?36:-15, testY=cpu?38.8:-39.5;
  rect(face,testX+11.9,testY,28.5,4.95,mask);
  rect(face,testX+11.9,testY,28.5,4.95,silk,.12);
  for(let i=0;i<15;i++) {
    const x=testX+i*1.7,y=testY+(cpu?-1:1)*4;
    casework('metal',gold,x,testY,.01,.9,3.1,.11);
    track(face,[[x,testY],[x,y],[x+1,y+(cpu?-1:1)]],trace,.29);
    via(face,x+1,y+(cpu?-1:1),.31);
  }
  // Mounting drills run through the substrate, with grounding annuli on both sides.
  const outline = new T.Shape();
  outline.moveTo(-77,-50); outline.lineTo(77,-50); outline.lineTo(80,-47); outline.lineTo(80,47);
  outline.lineTo(77,50); outline.lineTo(-77,50); outline.lineTo(-80,47); outline.lineTo(-80,-47); outline.closePath();
  for (const [x,y] of mount) {
    const hole = new T.Path(); hole.absarc(x,y,2.5,0,Math.PI*2,false); outline.holes.push(hole);
    dot(face,x,y,4.95,silk); dot(face,x,y,4.7,mask);
    for(let i=0;i<8;i++) {
      const angle = i*Math.PI*.25;
      via(face,x+Math.cos(angle)*4.15,y+Math.sin(angle)*4.15,.27);
    }
    const rim = new T.RingGeometry(2.5,3.7,36);
    const metal = new T.MeshStandardMaterial({color:gold,metalness:.68,roughness:.34,side:T.DoubleSide});
    for(const z of [.035,-1.635]) {
      const annulus = new T.Mesh(rim,metal); annulus.position.set(x,y,z); group.add(annulus);
    }
  }
  for(const [x,y] of [[-65,39],[65,-39],[65,41]]) {
    disk('black',0x0b262a,x,y,0,2.3,.025); disk('metal',gold,x,y,.025,1.3,.07);
  }
  const substrate = new T.ExtrudeGeometry(outline,{depth:1.6,bevelEnabled:false,curveSegments:20});
  substrate.translate(0,0,-1.6);
  const {position,uv} = substrate.attributes;
  for(let i=0;i<position.count;i++) uv.setXY(i,position.getX(i)/160+.5,position.getY(i)/100+.5);
  const lacquer=inkTexture(face);
  const top = new T.MeshStandardMaterial({map:lacquer,roughness:.48,metalness:.17});
  const side = new T.MeshStandardMaterial({color:0x8e8157,roughness:.65});
  // Cap triangles are non-indexed. Separate the underside so legends never appear in reverse.
  const bottom = new T.MeshStandardMaterial({map:inkTexture(reverse),roughness:.51,metalness:.14});
  const {start,count} = substrate.groups[0], wall = substrate.groups[1];
  substrate.clearGroups();
  let first=start, coating=position.getZ(start)<-.5 ? 2:0;
  for(let i=start+3;i<start+count;i+=3) {
    const k=position.getZ(i)<-.5?2:0;
    if(k!==coating){substrate.addGroup(first,i-first,coating); first=i; coating=k;}
  }
  substrate.addGroup(first,start+count-first,coating);
  substrate.addGroup(wall.start,wall.count,1);
  group.add(new T.Mesh(substrate,[top,side,bottom]));
  for(let i=0;i<3;i++) {
    for(const sign of [-1,1]) box('satin',0x715c34,0,sign*50,-.4*i-.36,153,.012,.055);
  }
  const decalXYZ=[], decalUV=[];
  function mark(x,y,z,w,h) {
    for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]) {
      const a=x+u*w*.5,b=y+v*h*.5;
      decalXYZ.push(a,b,z+.012); decalUV.push(a/160+.5,b/100+.5);
    }
  }

  function terminal(x,y,w,h) {
    casework('metal',gold,x,y,.025,w,h,.095);
    casework('metal',tin,x,y,.12,w*.90,h*.93,.24);
  }
  function passive(p) {
    const {type,x,y,z,w,h} = p;
    if(w>5) {
      for(const s of [-1,1]) terminal(x+s*3.35,y,1.2,2.2);
      casework('plastic',0x242930,x,y,.23,w-.3,h-.3,.78);
      disk('satin',0xa5adb1,x,y,1.01,w-.5,z-1.21);
      for (const h of [1.4,z-.86]) disk('metal',0x626c73,x,y,h,w-.37,.19);
      disk('metal',0xe0e3db,x,y,z-.2,w-.75,.2);
      rect(caps,x-1.85,y,.8,3.9,'#354657');
      text(caps,'FL',x+.65,y+.8,1.55,'#3f4c52');
      text(caps,'AL',x+.65,y-1,1.35,'#3f4c52');
      mark(x,y,z,5.9,5.9); text(face,'+',x+3,y+3.6,1.65);
      return;
    }
    const cap=type==='capacitor', diode=type==='diode';
    for(const d of [-1,1]) {
      terminal(x+d*1.29,y,1.22,h+.16);
      casework('metal',tin,x+d*1.27,y,.24,.67,h,z-.24);
    }
    casework(cap?'ceramic':'plastic',cap?(noise()<.45?0xc19865:0xa87e53):resin,x,y,.29,2,h-.12,z-.31);
    if (diode) box('ceramic',0xdbdbd8,x-.54,y,z-.02,.4,h-.18,.02);
    if (type==='resistor') {
      text(caps,p.id,x,y,.72,'#cfd3c8',1.78); mark(x,y,z-.018,1.98,h-.18);
    }
  }
  function connector({type,x,y,w,h,z}) {
    const ribbon=type==='image', data=type==='joint', dark=data||type==='actuator';
    const housing = dark?0x33393f:0xe3decb;
    const n = ribbon?30:data?10:type==='fan'?4:type==='input'?3:2;
    const rows = ribbon||type==='fan'?1:2, pitch=(h-3.2)/n;
    const span = ribbon?4.9:(w-3.4)/rows;
    const width = rows*span;
    casework('plastic',housing,x,y,.27,w,h,1.25);
    box('black',0x15191b,x,y,1.5,w-1.5,h-1.5,.4);
    // Hollow shell, recessed pin wells, polarization key and latch.
    for (const s of [-1,1]) {
      box('plastic',housing,x+s*(w*.5-.68),y,1.2,1.36,h,z-1.2);
      box('plastic',housing,x,y+s*(h*.5-.7),1.2,w-2,1.4,z-1.2);
      casework('metal',tin,x,y+s*(h*.5+.26),.04,w*.48,1.48,.58);
      casework('metal',tin,x,y+s*(h*.5-.08),.38,w*.24,.54,1.55);
    }
    if(rows===2) box('plastic',housing,x,y,1.6,.7,h-2,z-1.6);
    const side = x>0 ? 1 : -1;
    if (ribbon) {
      box('plastic',0x262d31,x+side*4.5,y,1.5,3.4,h-2.5,z-1.42);
      box('plastic',housing,x-side*4.5,y,1.5,3.8,h-2.5,z-1.5);
      for (const s of [-1,1]) box('metal',tin,x+side*4.5,y+s*(h*.5-1.9),z,3.6,.7,.17);
    } else {
      casework('plastic',housing,x+side*w*.5,y,z*.4,2.5,h*.45,z*.41);
      casework('plastic',dark?0x656c6b:0xc9c7b9,x+side*(w*.5+.34),y,z*.75,2.3,h*.45,.85);
    }
    for(let j=0;j<n;j++) {
      const v = y+pitch*(j-(n-1)*.5);
      if(j&& !ribbon) box('plastic',housing,x,v-pitch*.5,1.52,width,.52,z-1.52);
      for (let k=0;k<rows;k++) {
        const u=x+(k-(rows-1)*.5)*span;
        if (ribbon) {
          box('metal',gold,u,v,1.91,4.8,pitch*.51,1.1);
          box('metal',tin,u-side*6.8,v,.08,2.7,pitch*.5,.3);
        } else {
          const d = Math.min(1.83,pitch*.4);
          disk('metal',0x83714b,u,v,1.9,d*1.65,.46);
          casework('metal',gold,u,v,2.36,d,d,z*.84-2.36);
          disk('metal',tin,u,v,-2.02,d*1.68,.42);
          disk('metal',gold,u,v,-2.57,d*.75,.55);
        }
      }
    }
  }
  const labels = {
    processor:'COMPUTE',memory:'DRAM',regulator:'DC / DC',transceiver:'BUS I/O',
    flash:'FLASH',camera:'VISION RX',monitor:'SENSE',mosfet:'SWITCH',clock:'OSC'
  };
  function packageIC({id,type,x,y,w,h,z}) {
    if (type==='processor') {
      for(let i=-7;i<=7;i++) for(let j=-7;j<=7;j++) {
        if(Math.abs(i)<7&&Math.abs(j)<7) continue;
        disk('metal',tin,x+i*2.14,y+j*2.14,.025,1,.64);
      }
      casework('plastic',0x17513e,x,y,.55,w,h,.86);
      casework('black',0x121b21,x,y,1.41,w-5.7,h-5.7,.49);
      casework('metal',0x9da4aa,x,y,1.9,26,26,.89);
      casework('satin',0xadb5b7,x,y,2.79,23.3,23.3,z-2.79);
      for (let i=-7;i<=7;i++) for(const d of [-1,1]) {
        const o = d*14.82;
        if(Math.abs(i)===7) {disk('metal',gold,x+i*2.1,y+o,1.41,.78,.08);continue;}
        // Bond-land arrays belong to the processor package itself.
        box('metal',gold,x+i*2.05,y+o,1.41,1.16,.48,.06);
        box('metal',gold,x+o,y+i*2.05,1.41,.48,1.16,.06);
      }
      text(caps,'FUTURE LAB',x,y+4.4,2.92,'#34393d',19);
      text(caps,'COMPUTE',x,y+.5,2.23,'#44484b');
      text(caps,'EDU   /   U1',x,y-5,1.28,'#484e50');
      dot(caps,x-9.5,y+9.5,.61,'#353b3c'); mark(x,y,z,22.6,22.6);
      return;
    }
    if (type==='clock') {
      for(const d of [-1,1]) terminal(x+d*3.9,y,2.4,h-1.35);
      casework('black',resin,x,y,.3,w,h,.49);
      casework('metal',tin,x,y,.79,w-.8,h-.7,z-.79);
      text(caps,'FL  OSC',x,y,1.45,'#414952'); mark(x,y,z,w,h); return;
    }
    const mem=type==='memory', fet=type==='mosfet';
    const inset = mem ? .25 : 1.45;
    const bw=w-2*inset,bh=h-2*inset;
    if(mem) {
      casework('plastic',0x1a483e,x,y,.22,w,h,.36);
      for(const d of [-1,1]) for(let i=-7;i<=7;i++)
        disk('metal',tin,x+i*.89,y+d*4.85,.045,.43,.39);
    } else {
      // Gull-wing leads bend down from the package to wettable plated pads.
      const n=fet?5:Math.floor((h-3)/.88);
      for(const d of [-1,1]) for(let i=0;i<n;i++) {
        const v=y+((i+.5)/n-.5)*(bh-.44);
        const pitch=(bh-.44)/n;
        box('metal',0x9b957d,x+d*(w*.5-.46),v,.02,1.63,pitch*.83,.14);
        box('metal',tin,x+d*(w*.5-.43),v,.16,1.18,pitch*.57,.22);
        box('metal',tin,x+d*(w*.5-.98),v,.33,.25,pitch*.54,.61);
        box('metal',tin,x+d*(w*.5-1.28),v,.85,.86,pitch*.54,.22);
      }
      if(!fet) for(const d of [-1,1]) for(let i=0;i<n;i++) {
        const u=x+((i+.5)/n-.5)*(bw-.44), pitch=(bw-.44)/n;
        box('metal',0xb8ac91,u,y+d*(h*.5-.46),.02,pitch*.8,1.57,.14);
        box('metal',tin,u,y+d*(h*.5-.43),.16,pitch*.51,1.18,.22);
        box('metal',tin,u,y+d*(h*.5-.98),.33,pitch*.51,.25,.61);
        box('metal',tin,u,y+d*(h*.5-1.28),.85,pitch*.51,.86,.22);
      }
    }
    casework('black',resin,x,y,mem ? .57 : .29,bw,bh,z-(mem ? .57 : .29));
    const ink = '#aeb4b6';
    dot(caps,x-bw*.37,y+bh*.35,.3,ink);
    text(caps,'FL  /  '+id,x,y+bh*.128,Math.min(1.57,bh*.17),ink,bw*.8);
    text(caps,labels[type],x,y-bh*.149,Math.min(1.52,bh*.17),ink,bw*.84);
    mark(x,y,z,bw,bh);
  }
  function powerPart({type,id,x,y,z,w,h}) {
    const coil=type==='inductor', fuse=type==='fuse';
    for (const s of [-1,1]) {
      terminal(x+s*w*.39,y,w*.31,h*.81);
      casework('metal',tin,x+s*w*.38,y,.27,w*.235,h*.81,(coil?1.53:z)-.27);
    }
    if (coil) {
      casework('ceramic',0x4a5055,x,y,.62,w-.53,h-.53,z-.62);
      for(const s of [-1,1]) casework('metal',0xb96e39,x+s*(w*.5-.27),y,.45,.85,h*.53,1.92);
      rect(caps,x,y,w*.71,h*.71,'#828889',.18);
      text(caps,id,x,y,2.55,'#c4c6c1');
    } else if(fuse) {
      casework('ceramic',0xdad3bd,x,y,.38,w*.62,h*.78,z-.38);
      text(caps,'FUSE',x,y,2.3,'#5a534c');
    } else {
      casework('metal',0xab6944,x,y,.43,w*.65,h*.74,z-.43);
      text(caps,'SHUNT',x,y,1.52,'#f2e6cd');
    }
    mark(x,y,z,w,h);
  }

  const names = {
    battery:'BAT',compute:'LOGIC',actuator:'DRIVE',fan:'FAN',
    input:'PWR',image:'CAM',joint:'JOINT'
  };
  for(const p of parts) {
    const {x,y,w,h,id,type} = p;
    const j = names[type], small = w<5;
    const where = (cpu && y < -24) || (!cpu && (id==='C4'||id==='J2')) ? -1 : 1;
    const offset = where*(h*.5+(small?1.12:1.74));
    const legend = j ? id+'   '+j : id;
    if (!small) {
      rect(face,x,y,w+.95,h+.96,silk,.12);
      dot(face,x-w*.5-.66,y+h*.5+.47,.32,silk);
    }
    const size=small?1.33:1.95;
    const width=Math.min(small?4.2:w+2,legend.length*size*.63+.45);
    rect(face,x,y+offset,width,size+.12,mask);
    text(face,legend,x,y+offset,size,silk,width);
    if (j) connector(p);
    else if (labels[type]) packageIC(p);
    else if (type==='inductor'||type==='fuse'||type==='shunt') powerPart(p);
    else passive(p);
    if (w>=8&&!j) {
      for(let i=0;i<5;i++) for(let k=0;k<2;k++) {
        const sx=x+(i-2)*1.62,sy=y+(k-.5)*1.72;
        disk('metal',gold,sx,sy,-1.71,.84,.12);
        disk('black',resin,sx,sy,-1.73,.43,.04);
      }
    }
  }
  // The heat spreader is brushed metal; the substrate coating remains matte.
  if(cpu) {
    const u=caps.createLinearGradient(-12,10,12,-10);
    for(const [t,c] of [[0,'#3840497a'],[.32,'#ffffff36'],[.44,'#ffffff08'],[.84,'#30394358'],[1,'#0d182158']])u.addColorStop(t,c);
    caps.fillStyle=u; caps.fillRect(-11.22,-11.22,22.44,22.44);
    for(let i=0;i<285;i++){
      caps.fillStyle=noise()<.5?'#080f1921':'#ffffff2c';
      caps.fillRect(-11.2+noise()*4,-11.1+i*.078,13+noise()*5,.034)
    }
  }
  const print = new T.BufferGeometry();
  print.setAttribute('position',new T.Float32BufferAttribute(decalXYZ,3));
  print.setAttribute('uv',new T.Float32BufferAttribute(decalUV,2));
  print.computeVertexNormals();
  const legendMaterial = new T.MeshStandardMaterial({
    map:inkTexture(caps),transparent:true,depthWrite:false,roughness:.64
  });
  group.add(new T.Mesh(print,legendMaterial));
  const matrix = new T.Matrix4(), tint = new T.Color(), materials = {};
  for(const {shape,mat,items} of batches.values()) {
    if(!materials[mat]) {
      const [roughness,metalness]=styles[mat];
      materials[mat]=new T.MeshStandardMaterial({roughness,metalness});
    }
    const mesh = new T.InstancedMesh(shape,materials[mat],items.length);
    mesh.name = 'PCBA '+mat;
    items.forEach(([color,x,y,z,w,h,d],i)=>{
      matrix.makeScale(w,h,d).setPosition(x,y,z);
      mesh.setMatrixAt(i,matrix); mesh.setColorAt(i,tint.setHex(color));
    });
    mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
    group.add(mesh);
  }
  return {group,width:160,height:100,parts,edges};
};
