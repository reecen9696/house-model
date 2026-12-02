import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { studyDesk } from '../../src/study-desk.js';

const by = id => document.getElementById(id);
const raw = await fetch('../spec.json?v=study-v6');
if (!raw.ok) throw new Error('Room dimensions unavailable');
const spec = await raw.json();
const room = spec.rooms.find(r => r.name === 'Bedroom 2');
const study = spec.fixtures.study_designs.items.v6;
const robe = spec.fixtures.robe_bed2;
const stage = by('stage');
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(38, 1, 0.025, 35);
const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.38;
renderer.domElement.setAttribute('aria-label', 'Interactive cutaway of the Bedroom 2 desk, chaise and swivel monitor');
renderer.domElement.tabIndex = 0;
stage.prepend(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.minDistance = 1.8; controls.maxDistance = 12;
controls.maxPolarAngle = Math.PI / 2.04;
const root = new T.Group(); scene.add(root);
const cx = (room.x0 + room.x1) / 2, cy = (room.y0 + room.y1) / 2;
root.position.set(cx, 0, -cy);
const P = (x, y, z) => new T.Vector3(-x,z,y);
const W = (x, y, z) => P(x,y,z).add(root.position);
const steel = new T.MeshStandardMaterial({color:0x292d31, metalness:.52,roughness:.35});
const joints = new T.MeshStandardMaterial({color:0x51565a, metalness:.48,roughness:.4});
const cream = new T.MeshStandardMaterial({color:0xd4c7b3,roughness:.89});
const trim = new T.MeshStandardMaterial({color:0xebe2d3,roughness:.78});
const carpet = new T.MeshStandardMaterial({color:0xb2a99b,roughness:1});
const glass = new T.MeshStandardMaterial({color:0xaabcc0,roughness:.29,transparent:true,opacity:.25});
function mesh(geometry, material, parent=root) {
  const o = new T.Mesh(geometry, material); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o;
}
function block(x,y,z,w,d,h,m,rounded=0) {
  const o = mesh(rounded ? new RoundedBoxGeometry(w,h,d,3,rounded) : new T.BoxGeometry(w,h,d),m);
  o.position.copy(P(x,y,z)); return o;
}
scene.add(new T.HemisphereLight(0xf5f4eb,0x5a5451,2.15));
const key = new T.DirectionalLight(0xffe6cf,3.25);
key.position.set(2.1,5.7,2.8);
key.castShadow = true; key.shadow.mapSize.set(2048,2048);
Object.assign(key.shadow.camera,{left:-3.5,right:3.5,top:3.5,bottom:-3.5,near:.1,far:15});
key.shadow.normalBias=.025; scene.add(key);
const fill = new T.DirectionalLight(0xcadaef,1.25);
fill.position.set(-3.4,2.8,1.0); scene.add(fill);
const w=room.x1-room.x0, d=room.y1-room.y0;
block(cx,cy,-.095,w+.12,d+.12,.17,steel,.025);
block(cx,cy,-.017,w,d,.034,carpet);
block(cx,room.y0-.036,1.10,w+.08,.075,2.20,cream);
block(cx,room.y0+.016,.048,w,.032,.096,trim);
const wx=room.x1+.025, ywin=9.05, dw=1.44;
block(wx,cy,.39,.075,d,.78,cream);
block(wx,cy,2.105,.075,d,.19,cream);
for (const [ym,len] of [[(room.y0+ywin-dw/2)/2,ywin-dw/2-room.y0],[(room.y1+ywin+dw/2)/2,room.y1-ywin-dw/2]])
  block(wx,ym,1.395,.075,len,1.23,cream);
block(wx,ywin,1.395,.019,dw,1.23,glass).castShadow=false;
for (const yy of [ywin-dw/2,ywin,ywin+dw/2]) block(room.x1,yy,1.395,.08,.035,1.23,trim);
for (const zz of [.78,2.01]) block(room.x1,ywin,zz,.09,dw,.04,trim);
const cloth = new T.MeshStandardMaterial({color:0xe4d7bd, roughness:1, side:T.DoubleSide});
for (const side of [8.16,9.84]) {
  const panel = new T.PlaneGeometry(.27,2.12,24,12);
  const a = panel.attributes.position;
  for(let i=0;i<a.count;i++) a.setZ(i,.04*Math.sin(a.getX(i)*120));
  a.needsUpdate=true; panel.computeVertexNormals();
  const curtain = mesh(panel,cloth); curtain.rotation.y=Math.PI/2;
  curtain.position.copy(P(room.x1-.24,side,1.12));
}
studyDesk(root, { ...study, monitors: null });
// The far robe is a cutaway aid: show its footprint, and expose the leaf closest to the desk on demand.
const robeTone=new T.MeshStandardMaterial({color:0xd6cdc0,roughness:.74});
block((robe.x0+robe.x1)/2,(robe.y0+robe.y1)/2,.105,robe.x1-robe.x0,robe.y1-robe.y0,.21,robeTone,.015);
const doorW=(robe.x1-robe.x0)/5-.003, hinge=P(robe.x1-.0015,robe.y0-.018,0);
const door=new T.Group();root.add(door);door.position.copy(hinge);door.visible=false;
const leaf=mesh(new RoundedBoxGeometry(doorW,1.82,.026,3,.007),robeTone,door);
leaf.position.set(doorW/2,.99,0);
const handle=mesh(new T.SphereGeometry(.017,20,14),joints,door);handle.position.set(doorW-.05,1.10,-.029);
const refPts=Array.from({length:36},(_,i)=>{const a=1.75*i/35;return P(robe.x1-.0015-doorW*Math.cos(a),robe.y0-.018-doorW*Math.sin(a),.008);});
const arc=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(refPts),40,.003,6,false),new T.MeshBasicMaterial({color:0xc26b35}));root.add(arc);arc.visible=false;
const top=.728;
const base=P(study.north.x_end+.27,study.y0+.49,1.01);
block(study.north.x_end+.27,study.y0+.49,top+.009,.105,.087,.018,steel,.006);
const post = mesh(new T.CylinderGeometry(.022,.024,base.y-top,32),steel);
post.position.copy(base).setY((top+base.y)/2);
function makeFace(isGame) {
  const c=document.createElement('canvas');c.width=768;c.height=432;const ctx=c.getContext('2d');
  const g=ctx.createLinearGradient(0,0,768,432);
  if(isGame){
    g.addColorStop(0,'#332966');g.addColorStop(1,'#d97b68');ctx.fillStyle=g;ctx.fillRect(0,0,768,432);
    ctx.fillStyle='#f5be8a';ctx.beginPath();ctx.arc(537,143,67,0,Math.PI*2);ctx.fill();
    for(const [height,color] of [[289,'#50548a'],[333,'#343758'],[388,'#1e263b']]){
      ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(0,440);for(let i=0;i<=10;i++)ctx.lineTo(i*77,height-((i*37)%93));ctx.lineTo(768,440);ctx.fill();
    }
    ctx.font='600 38px system-ui';ctx.fillStyle='#fff6df';ctx.fillText('COUCH MODE',48,354);
  } else {
    g.addColorStop(0,'#253747');g.addColorStop(1,'#657882');ctx.fillStyle=g;ctx.fillRect(0,0,768,432);
    ctx.fillStyle='#121e27';ctx.fillRect(65,45,642,345);ctx.fillStyle='#354953';ctx.fillRect(76,80,140,295);
    for(let i=0;i<8;i++){ctx.fillStyle=['#89bab3','#a9bad0','#dfae87'][i%3];ctx.fillRect(247,116+i*29,110+(i*41)%220,7);}
  }
  const texture = new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;return texture;
}
const workTex=makeFace(false), gameTex=makeFace(true);
function monitor(){
  const o=new T.Group();root.add(o);
  mesh(new RoundedBoxGeometry(.625,.358,.034,3,.012),steel,o);
  const mat=new T.MeshBasicMaterial({map:workTex,toneMapped:false});
  const face=mesh(new T.PlaneGeometry(.605,.337),mat,o);
  face.position.z=.018;face.castShadow=false;
  return {o,mat};
}
const fixed=monitor(),moving=monitor();
fixed.o.position.copy(P(3.77,8.25,1.07)); fixed.o.rotation.y=.18;
block(3.77,8.24,top+.013,.20,.15,.026,steel,.009);
block(3.77,8.24,.93,.042,.042,.36,steel,.008);
block(3.46,8.54,top+.012,.43,.125,.022,steel,.008);
block(3.13,8.55,top+.015,.061,.099,.028,steel,.013);
const rods=[.042,.031].map((width)=>mesh(new RoundedBoxGeometry(width,1,width*.77,3,.009),steel));
const hubs=[0,1,2].map(()=>mesh(new T.CylinderGeometry(.023,.023,.044,28),joints));
const spacer=mesh(new RoundedBoxGeometry(.074,.068,.045,3,.005),joints);
const vaxis=new T.Vector3(0,1,0);
const reaches={desk:P(3.14,8.35,1.11),couch:P(2.24,9.05,1.04)};
const gaze={desk:P(3.45,9.05,1.18),couch:P(1.86,8.38,.81)};
const eyes={desk:[3.45,9.13,1.19],couch:[1.86,8.38,.81]};
const small=()=>stage.clientWidth<600;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let mode='desk', angle='room', t=0, transition=null, cameraTransition=null;
function arm(t){
  const target=reaches.desk.clone().lerp(reaches.couch,t);
  target.z+=.07*Math.sin(Math.PI*t);
  const dx=target.x-base.x, dz=target.z-base.z, length=Math.hypot(dx,dz);
  const a=.32,b=.36;
  const along=(a*a-b*b+length*length)/(2*length);
  const side=Math.sqrt(Math.max(0,a*a-along*along));
  const elbow=new T.Vector3(base.x+(dx*along-dz*side)/length,1.065,base.z+(dz*along+dx*side)/length);
  for(const [i,p,q] of [[0,base,elbow],[1,elbow,target]]){
    const dir=q.clone().sub(p);rods[i].position.copy(p).addScaledVector(dir,.5);
    rods[i].scale.y=dir.length();rods[i].quaternion.setFromUnitVectors(vaxis,dir.normalize());
  }
  [base,elbow,target].forEach((p,i)=>hubs[i].position.copy(p));
  const yawDesk=Math.atan2(gaze.desk.x-reaches.desk.x,gaze.desk.z-reaches.desk.z);
  const yawCouch=Math.atan2(gaze.couch.x-reaches.couch.x,gaze.couch.z-reaches.couch.z);
  const swivel=T.MathUtils.euclideanModulo(yawCouch-yawDesk+Math.PI,Math.PI*2)-Math.PI;
  moving.o.rotation.set(-.055+.34*t,yawDesk+swivel*t,0,'YXZ');
  spacer.quaternion.copy(moving.o.quaternion);
  spacer.position.copy(target).add(new T.Vector3(0,0,.019).applyQuaternion(spacer.quaternion));
  moving.o.position.copy(target).add(new T.Vector3(0,0,.061).applyQuaternion(moving.o.quaternion));
  moving.mat.map=t>.55?gameTex:workTex;
}
function view(hard=false){
  const seated=angle==='eyes', fit=angle==='fit';
  const look=fit ? W(4.28,10.28,.55) : seated ? reaches[mode].clone().add(root.position) : new T.Vector3(0,.69,0);
  const pos=fit ? W(3.15,9.98,2.84) : seated ? W(...eyes[mode]) : new T.Vector3(...(small()?[4.8,4.65,6.25]:[4.0,3.55,4.85]));
  controls.enabled=!seated;
  camera.fov=seated ? (small()?65:50) : 38; camera.updateProjectionMatrix();
  door.visible=arc.visible=fit;door.rotation.y=fit?1.18:0;
  by('caption').textContent=fit?'Built-in robe · Orange arc shows full modelled swing':seated?'Screen from your seat · Select Room view to orbit':'Drag to orbit · Scroll or pinch to zoom';
  if(hard||reduced){camera.position.copy(pos);controls.target.copy(look);camera.lookAt(look);if(!seated)controls.update();cameraTransition=null;}
  else cameraTransition={time:performance.now(),start:camera.position.clone(),end:pos,look:controls.target.clone(),target:look};
}
function setMode(value){
  mode=value;
  const end=mode==='couch'?1:0;
  if(reduced){t=end;arm(t);}else transition={time:performance.now(),from:t,end};
  for(const id of ['desk','couch'])by(id).setAttribute('aria-pressed',String(id===value));
  by('modeText').textContent=mode==='desk'?'The movable screen parks beside the fixed monitor for work.':'The arm swings clear of the worktop and turns the screen towards the chaise backrest.';
  by('reach').textContent=Math.round(reaches[mode].distanceTo(base)*100)+' cm in '+(mode==='desk'?'desk':'couch')+' position';
  if(angle==='eyes')view();
}
for(const id of ['desk','couch'])by(id).addEventListener('click',()=>{if(angle==='fit')by('room').click();setMode(id);});
for(const id of ['room','eyes','fit'])by(id).addEventListener('click',()=>{
  angle=angle==='fit'&&id==='fit'?'room':id;
  for(const x of ['room','eyes','fit'])by(x).setAttribute('aria-pressed',String(x===angle));
  view();
  if(angle==='fit') by('modeText').textContent='The built-in robe sits at the window-run end, not next to the short return. Confirm the actual leaf and handle before cutting.';
  else setMode(mode);
});
const resize=()=>{const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};
new ResizeObserver(resize).observe(stage);
resize();arm(0);setMode('desk');view(true);
const ease = x=>x*x*(3-2*x);
renderer.setAnimationLoop(now=>{
  if(transition){
    const v=Math.min(1,(now-transition.time)/1150);t=T.MathUtils.lerp(transition.from,transition.end,ease(Math.max(0,v)));arm(t);if(v===1)transition=null;
  }
  if(cameraTransition){
    const m=cameraTransition, v=Math.min(1,(now-m.time)/660);
    camera.position.lerpVectors(m.start,m.end,ease(Math.max(0,v)));
    controls.target.lerpVectors(m.look,m.target,ease(Math.max(0,v)));camera.lookAt(controls.target);
    if(v===1)cameraTransition=null;
  }else if(angle==='room')controls.update();
  renderer.render(scene,camera);
});
renderer.render(scene,camera);
by('status').hidden=true;
