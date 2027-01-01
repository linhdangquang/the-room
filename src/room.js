import * as T from 'three';
import { drawDial, handAngles } from './clock.js';
import { addAquarium, addSeasonalDecor } from './decor.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const oak = 0xb67543, honey = 0xe4a467, walnut = 0x704730, ink = 0x323138;
const cream = 0xffedcd, jade = 0x10825c, moss = 0x538447;
const colors = [jade, 0xe4af42, 0x21594c, cream, 0x91b794, 0xc87845];

function paint(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'),width,height);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function landscape(period, weather = 'clear') {
  const texture=paint(400,240,()=>{});
  texture.generateMipmaps=false;
  texture.minFilter=T.LinearFilter;
  const ctx=texture.image.getContext('2d');
  ctx.scale(.5,.5);
  const w=800,h=480;
  function draw(seconds) {
    const night = period === 'night';
    const dusk = period === 'twilight';
    const wet = weather === 'rain' || weather === 'storm';
    const sky = ctx.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,night?'#082942':wet?'#567584':dusk?'#aa89ad':'#83dbcc');
    sky.addColorStop(.7,night?'#459388':wet?'#cededc':dusk?'#ffb479':'#fff1b5');
    ctx.fillStyle = sky;
    ctx.fillRect(0,0,w,h);
    ctx.fillStyle = '#fff9cc';
    ctx.beginPath();
    ctx.arc(568,dusk?248:146,65,0,2*Math.PI);
    ctx.fill();
    for (let i=0; i<28; i++) {
      if (night && weather==='clear') ctx.fillRect(i*71%800,i*41%220,3,3);
      else if(i<9) ctx.fillRect((i*245+seconds*6)%940-130,80+i*71%156,45+i*8,10);
    }
    if (weather !== 'clear') {
      ctx.fillStyle = night ? '#3c5664' : wet ? '#94acb7' : '#f8fff8';
      for(let i=0;i<9;i++) {
        const x=(i*289+seconds*10)%1010-105, y=100+i*59%113;
        ctx.fillRect(x-82,y,181,40);
        ctx.fillRect(x-51,y-26,105,32);
      }
    }
    const hills = night ? ['#306068','#234357','#102b38'] : ['#96c898','#4f9b71','#195d47'];
    hills.forEach((color,i)=>{
      ctx.fillStyle = color;
      for (let x=0;x<w;x+=8) {
        const y = 276 + i*62 + 44*Math.sin(x*.012+i*4)+17*Math.cos(x*.032+i);
        ctx.fillRect(x,y,8,h-y);
      }
    });
    if (weather==='fog') {
      ctx.fillStyle=night?'#c1ddd76b':'#fafbede0';
      ctx.fillRect(0,0,w,h);
    }
    if (wet || weather==='snow') {
      ctx.fillStyle='#e4f7ffe0';
      ctx.save();
      ctx.rotate(wet ? .22 : 0);
      for(let i=0;i<140;i++) {
        const y=(i*79+seconds*(wet?390:68))%720-210;
        ctx.fillRect(i*177%920+(wet?0:10*Math.sin(seconds+i)),y,wet?4:9,wet?28:9);
      }
      ctx.restore();
    }
    if (weather==='storm' && seconds%12<.55) {
      ctx.fillStyle='#fff5bf';
      ctx.beginPath();
      ctx.moveTo(540,18);ctx.lineTo(480,140);ctx.lineTo(525,140);
      ctx.lineTo(485,225);ctx.lineTo(590,116);ctx.lineTo(540,116);ctx.lineTo(572,18);
      ctx.fill();
    }
    if (!night && (weather==='clear'||weather==='cloudy')) {
      ctx.strokeStyle='#234b4a';
      ctx.lineWidth=5;
      for (let i=0;i<3;i++) {
        const x=seconds*46%1250-115-i*46, y=134+26*Math.sin(seconds*.7)+i*22;
        const flap=13*Math.sin(8*seconds+i);
        ctx.beginPath();
        ctx.moveTo(x-17,y-flap);ctx.lineTo(x,y);ctx.lineTo(x+17,y-flap);ctx.stroke();
      }
    }
    texture.needsUpdate=true;
  }
  draw(0);
  return {texture,draw};
}

export function calendarDate(date) {
  const [year,month,day]=new Intl.DateTimeFormat('sv-SE',{
    timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit',
  }).format(date).split('-');
  const tet=year==='2027' && month==='02' && ['06','07','08'].includes(day);
  const newYear=(month==='01' && day==='01') || (month==='12' && day==='31');
  return {year,month,day,celebration:tet?'TẾT':newYear?'★':''};
}

function monitor() {
  return paint(800,480,(ctx,w,h)=>{
      ctx.fillStyle = '#0b332b';
      ctx.fillRect(0,0,w,h);
      ctx.font = 'bold 72px monospace';
      ctx.fillStyle = '#fff2ce';
      ctx.fillText('dqlinh.dev',175,260);
      ctx.fillStyle = '#71efa9';
      ctx.fillRect(615,201,33,66);
      for(let i=0;i<3;i++) {
        ctx.fillStyle = ['#fb865c','#f2c95d','#93cf95'][i];
        ctx.beginPath();
        ctx.arc(38+i*32,35,9,0,2*Math.PI);
        ctx.fill();
      }
      ctx.fillStyle = '#79d8bf';
      ctx.font = '34px monospace';
      ctx.fillText('> github / linhdangquang',180,330);
  });
}

// Static pieces share one finish. Keep separate batches for indexed and plain geometry.
function batchFixtures(scene) {
  const batches = [[], []];
  scene.updateMatrixWorld();
  for (const root of [...scene.children]) {
    if (root.userData.action) continue;
    const pieces=[];
    root.traverse(mesh=>{
      if (mesh.isMesh && mesh.castShadow && mesh.material.isMeshStandardMaterial && !mesh.material.map) {
        pieces.push(mesh);
      }
    });
    for (const mesh of pieces) {
      const geometry=mesh.geometry;
      geometry.applyMatrix4(mesh.matrixWorld);
      geometry.deleteAttribute('uv');
      const colors=new Float32Array(geometry.attributes.position.count*3);
      for (let i=0;i<colors.length;i+=3) mesh.material.color.toArray(colors,i);
      geometry.setAttribute('color',new T.BufferAttribute(colors,3));
      batches[geometry.index ? 1 : 0].push(geometry);
      mesh.removeFromParent();
    }
  }
  const finish=new T.MeshStandardMaterial({vertexColors:true});
  for (const batch of batches) {
    if (!batch.length) continue;
    const mesh=new T.Mesh(mergeGeometries(batch),finish);
    mesh.castShadow=mesh.receiveShadow=true;
    scene.add(mesh);
  }
}

// One trip in local time. Clear the cushion before lowering the paws.
export function catWalk(t) {
  const ramp=(a,b)=>T.MathUtils.smoothstep(t,a,b);
  const stand=ramp(0,.09)-ramp(.91,1);
  const hop=ramp(.12,.21)-ramp(.79,.88);
  const stride=ramp(.21,.42)-ramp(.58,.79);
  const distance=1.09*hop+.63*stride;
  const turn=ramp(.44,.56)+ramp(.88,.96);
  const steps=4*(ramp(.21,.42)+ramp(.58,.79))+4*turn;
  return {
    x:1.95-distance, z:1.12+.22*distance,
    y:.35+.035*stand-.32*hop+.39*Math.sin(Math.PI*hop),
    rot:.22+Math.PI*turn, stand, steps,
    lift:Math.sin(Math.PI*hop),
  };
}

// Approach the desk beside the chair, then jump over the front edge.
export function deskVisit(t) {
  const ramp=(a,b)=>T.MathUtils.smoothstep(t,a,b);
  const up=ramp(.13,.29)-ramp(.72,.87);
  const leap=Math.sin(up*Math.PI);
  const stand=ramp(0,.08)-ramp(.32,.4)+ramp(.61,.69)-ramp(.92,1);
  return {
    x:1.95-1.56*up+.36*leap,z:1.12-2.32*up,
    y:.35+1.02*up+1.22*leap+.035*stand,
    rot:.22-1.21*ramp(.02,.13)+1.21*ramp(.29,.4)+1.94*ramp(.61,.72)-1.94*ramp(.87,.99),
    lift:leap,stand,steps:2*(ramp(.02,.13)+ramp(.29,.4)+ramp(.61,.72)+ramp(.87,.99)),
  };
}

async function buildRoom(canvas) {
  const { scene: lamp } = await new GLTFLoader().loadAsync('/lamp.glb');
  const renderer = new T.WebGLRenderer({ canvas,alpha:true,antialias:true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-5,5,5,-5,.1,60);
  const materials = new Map();
  function put(geometry, color, x,y,z, group=scene) {
    if (!materials.has(color)) materials.set(color, color.isMaterial ? color : new T.MeshStandardMaterial({color}));
    const mesh = new T.Mesh(geometry,materials.get(color));
    mesh.position.set(x,y,z);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  }
  function box(x,y,z,w,h,d,c,r=0,group) {
    return put(r ? new RoundedBoxGeometry(w,h,d,r<.04?1:2,r) : new T.BoxGeometry(w,h,d), c,x,y,z,group);
  }
  function ball(x,y,z,w,h,d,c,group) {
    const m = put(new T.SphereGeometry(1,16,12),c,x,y,z,group);
    m.scale.set(w,h,d);
    return m;
  }
  function cyl(x,y,z,r,h,c,bottom=r,group) {
    return put(new T.CylinderGeometry(r,bottom,h,r<.09?12:40),c,x,y,z,group);
  }
  function rod(start,end,r,c,group) {
    const a = new T.Vector3(...start), b = new T.Vector3(...end);
    const p = a.clone().lerp(b,.5);
    const m = cyl(p.x,p.y,p.z,r,a.distanceTo(b),c,r,group);
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());
    return m;
  }
  function group(x,y,z,action) {
    const g = new T.Group();
    g.position.set(x,y,z);
    g.userData.action = action;
    scene.add(g);
    return g;
  }
  const shade = paint(128,128,ctx=>{
    const grad=ctx.createRadialGradient(64,64,0,64,64,64);
    grad.addColorStop(0,'#39180299');
    grad.addColorStop(1,'#39180200');
    ctx.fillStyle=grad;
    ctx.fillRect(0,0,128,128);
  });
  const shadow = new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false});
  function contact(x,y,z,w,d) {
    const m = put(new T.PlaneGeometry(w,d),shadow,x,y,z);
    m.castShadow = false;
    m.rotation.x=-Math.PI/2;
  }
  const ambient = new T.HemisphereLight(0xfff6ec,0xffc89f,1.72);
  const sun = new T.DirectionalLight(0xffebc6,3.05);
  sun.position.set(-6,6,3);
  Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.1,far:22});
  sun.shadow.mapSize.set(2048,2048);
  sun.shadow.normalBias=.012;
  sun.shadow.bias=-.00025;
  sun.shadow.radius=4;
  sun.castShadow=true;
  const light = new T.PointLight(0xffb04e,0,4,1.6);
  light.position.set(1.73,1.85,-1.32);
  const monitorGlow=new T.PointLight(0x77ffdc,0,2.4,1.5);
  monitorGlow.position.set(.29,1.91,-1.48);
  scene.add(sun,ambient,light,monitorGlow);

  // Cutaway walls, window opening and staggered oak planks.
  box(0,-.2,0,6.27,.34,5.27,walnut,.085);
  for(let i=0;i<14;i++) {
    const seam=1.45+(i*1.41)%3.2;
    for(const [x,w] of [[seam/2-3,seam],[seam/2,6-seam]]) {
      box(x,-.035,-2.5+(i+.5)*5/14,w-.01,.07,5/14-.008,[0xd39b69,0xd8a371,0xd9a575,0xe3ad79][(i+Math.round(w))%4],.012);
    }
  }
  // End the wall inside the posts so the green and wood faces never share a plane.
  box(0,1.98,-2.55,6.10,4,.17,0x82c4a2,.035);
  const wall=0xd3e5c4;
  const windowZ=-.68;
  box(-3.04,.64,0,.18,1.32,5.1,wall);
  box(-3.04,3.76,0,.18,.44,5.1,wall);
  for(const side of [-1,1]){
    box(-3.04,2.42,side*2+windowZ/2,.18,2.24,1.1-side*windowZ,wall);
  }
  for(const z of [-2.54,2.54]) box(-3.04,2,z,.23,4.06,.14,oak,.02);
  box(3.05,2,-2.56,.15,4.06,.22,oak,.02);
  box(0,4,-2.55,6.27,.1,.22,honey,.03);
  box(-3.04,4,0,.22,.1,5.24,honey,.03);
  box(0,.1,-2.42,6,.2,.08,oak,.018);
  box(-2.9,.1,0,.08,.2,5,oak,.018);
  let sky=landscape('day');
  const windowMaterial=new T.MeshBasicMaterial({map:sky.texture});
  const view=put(new T.PlaneGeometry(3.1,2.36),windowMaterial,-3.09,2.42,windowZ);
  view.rotation.y=Math.PI/2;
  view.castShadow=false;
  view.userData.action='window';
  const dustGeometry=new T.BufferGeometry();
  const dustPositions=new T.BufferAttribute(new Float32Array(48*3),3);
  dustGeometry.setAttribute('position',dustPositions);
  const dust=new T.Points(dustGeometry,new T.PointsMaterial({
    color:0xffefbb,size:2,sizeAttenuation:false,transparent:true,opacity:.42,depthWrite:false,
  }));
  dust.position.z=windowZ;
  dust.frustumCulled=false;
  scene.add(dust);
  function moveSky(seconds) {
    sky.draw(seconds);
    if(!dust.visible) return;
    for(let i=0;i<dustPositions.count;i++) {
      const x=(i*1.37+seconds*.046)%2.8;
      dustPositions.setXYZ(i,x-2.85,1.66+i*1.71%1.45-x*.48+.12*Math.sin(i+seconds),i*.819%2.36-1.2+.09*Math.cos(seconds+i));
    }
    dustPositions.needsUpdate=true;
  }
  const frame=group(0,0,windowZ);
  for(const z of [-1.47,0,1.47]) box(-2.96,2.42,z,.18,2.36,.105,cream,.018,frame);
  for(const y of [1.3,2.48,3.55]) box(-2.96,y,0,.18,.09,3.05,cream,.015,frame);
  box(-2.84,1.29,-.1,.51,.105,3.04,honey,.025,frame);
  box(-2.86,3.62,0,.26,.17,3.29,oak,.035,frame);
  for(let i=0;i<4;i++) box(-2.84,3.49-i*.087,0,.17,.035,3.1,cream,.01,frame).rotation.z=.37;
  rod([-2.76,3.6,1.53],[-2.76,2.81,1.53],.009,walnut,frame);
  ball(-2.76,2.79,1.53,.036,.064,.036,oak,frame);

  function plant(x,y,z,s,pot) {
    const g=group(x,y,z);
    g.scale.setScalar(s);
    cyl(0,.2,0,.25,.4,pot,.18,g);
    cyl(0,.38,0,.265,.085,pot,.265,g);
    cyl(0,.423,0,.22,.012,walnut,.22,g);
    for(let i=0;i<13;i++){
      const a=i*2.4, r=.32-i*.016, h=.55+i*.042;
      const dx=r*Math.sin(a), dz=r*Math.cos(a);
      rod([0,.4,0],[dx,h,dz],.012,0x456737,g);
      const leaf=ball(dx,h,dz,.115,.245,.05,[0x396540,0x759442,0x528553][i%3],g);
      leaf.rotation.order='YXZ';
      leaf.rotation.set(1.28-i*.065,a,0);
    }
    contact(x,y+.005,z,s*.8,s*.72);
  }
  plant(-2.78,1.35,.13,.52,cream);
  plant(-2.72,1.35,-1.91,.43,jade);
  const parts={group,box,rod,ball,cyl,put,contact};
  const decorate=addSeasonalDecor(parts);

  // One continuous sideboard: open shelves by the desk, closed storage under the tank.
  const top=1.05;
  const {swim,feed,target:fishTarget}=addAquarium(parts,-2.37,top,1.53);
  for(const y of [.15,top-.06]) box(-2.39,y,.08,1.02,.12,4.58,oak,.035);
  for(const z of [-2.14,-1.24,-.34,.67,2.3]) box(-2.39,.57,z,.96,.72,.09,honey,.01);
  box(-2.39,.57,1.49,.91,.72,1.57,walnut,.01);
  for(const z of [1.1,1.88]){
    box(-1.91,.57,z,.07,.695,.75,0xc38b54,.022);
    ball(-1.85,.61,z+(z<1.5 ? .27 : -.27),.041,.041,.041,0x225447);
  }
  for(let i=0;i<6;i++){
    const h=.44+i%3*.087;
    box(-2.2,.21+h/2,-.18+i*.13,.46,h,.116,colors[i],.013);
    box(-1.966,.33,-.18+i*.13,.012,.036,.1,cream);
  }
  box(-2.28,.46,-.79,.64,.48,.76,0xc69c72,.028);
  box(-1.95,.5,-.79,.015,.125,.3,cream,.01);
  box(-1.94,.5,-.79,.014,.05,.2,walnut,.008);
  for(let i=0;i<4;i++) box(-2.24,.27+i*.118,-1.69,.5,.11,.63,colors[i],.018);
  box(-2.73,2.84,1.66,.44,.085,1.27,oak,.02);
  plant(-2.72,2.89,1.93,.67,cream);
  for(let i=0;i<9;i++) ball(-2.49,3.04-i*.079,2.04+.06*Math.cos(i*3),.048,.081,.077,moss);
  for(let i=0;i<3;i++) box(-2.71,2.94+i*.103,1.36,.32,.098,.5,colors[3-i],.012);
  // Tabletop radio.
  const radio=group(.16,0,-.52,'radio');
  box(-2.44,1.31,.2,.37,.51,.85,0x286454,.08,radio);
  box(-2.243,1.31,.2,.025,.4,.74,0xffcf8a,.012,radio);
  for(let i=0;i<8;i++) box(-2.22,1.31,.15+i*.05,.022,.29,.022,walnut,.006,radio);
  for(const y of [1.23,1.4]) cyl(-2.195,y,-.04,.064,.06,ink,.064,radio).rotation.z=Math.PI/2;
  rod([-2.48,1.51,.47],[-2.53,2.06,.75],.012,ink,radio);

  // Framed print, floating shelf, trailing vine and wall clock.
  box(-2.02,2.63,-2.36,1.14,1.5,.095,walnut,.025);
  const print=paint(360,480,ctx=>{
    ctx.fillStyle='#fff2ce';ctx.fillRect(0,0,360,480);
    ctx.fillStyle='#f46a33';ctx.beginPath();ctx.arc(180,194,122,0,7);ctx.fill();
    for(let i=0;i<3;i++){
      ctx.fillStyle=['#90bb62','#32956a','#134f40'][i];
      ctx.beginPath();ctx.moveTo(24,412);
      for(let x=24;x<=336;x++) ctx.lineTo(x,272+i*45+32*Math.sin(x*.019+i*2));
      ctx.lineTo(336,412);ctx.fill();
    }
    ctx.fillStyle='#253f3b';ctx.font='bold 24px monospace';ctx.fillText('H À   N Ộ I',100,453);
  });
  put(new T.PlaneGeometry(1.04,1.39),new T.MeshStandardMaterial({map:print}),-2.02,2.63,-2.308);
  box(.18,3.08,-2.23,2.66,.095,.47,oak,.02);
  for(const x of [-.86,1.22]) box(x,2.94,-2.39,.065,.26,.1,walnut);
  for(let i=0;i<6;i++){
    const h=.37+i%3*.067;
    box(-.35+i*.139,3.13+h/2,-2.22,.126,h,.31,colors[5-i],.009);
    box(-.35+i*.139,3.23,-2.06,.115,.025,.012,cream);
  }
  plant(-.85,3.13,-2.23,.6,cream);
  for(let i=0;i<9;i++) ball(-.97+.065*Math.sin(i*3),3.29-i*.086,-1.98,.076,.083,.045,moss);
  box(.98,3.445,-2.24,.67,.63,.08,walnut,.02);
  const calendar=paint(300,280,()=>{});
  put(new T.PlaneGeometry(.63,.59),new T.MeshBasicMaterial({map:calendar}),.98,3.445,-2.193);
  for(const x of [.79,1.17]) box(x,3.75,-2.18,.042,.11,.036,ink,.009);
  let lastDate;
  function updateCalendar() {
    const {year,month,day,celebration}=calendarDate(new Date());
    if(lastDate===day+month+year) return;
    lastDate=day+month+year;
    decorate({year,month,day});
    renderer.shadowMap.needsUpdate=true;
    const ctx=calendar.image.getContext('2d');
    ctx.fillStyle='#fff7da';ctx.fillRect(0,0,300,280);
    ctx.fillStyle=celebration?'#c24929':'#167352';ctx.fillRect(0,0,300,84);
    ctx.textAlign='center';ctx.font='bold 47px Arial';ctx.fillStyle='#fff7da';
    ctx.fillText(`${celebration} ${month}/${year}`.trim(),150,64);
    ctx.fillStyle=celebration?'#c24929':'#183d33';ctx.font='bold 200px Arial';
    ctx.fillText(day,150,251);
    calendar.needsUpdate=true;
  }
  const clock=group(2.22,3.14,-2.39,'wall-clock');
  cyl(0,0,0,.504,.14,walnut,.504,clock).rotation.x=Math.PI/2;
  put(new T.TorusGeometry(.465,.019,8,64),honey,0,0,.071,clock);
  const face=new T.MeshStandardMaterial({map:paint(512,512,drawDial),emissive:0x342d1b});
  put(new T.CircleGeometry(.451,64),face,0,0,.073,clock);
  const hands=[.214,.319,.384].map((length,i)=>{
    const pivot=new T.Group();
    clock.add(pivot);
    pivot.position.z=.098+i*.022;
    const color=i===2 ? new T.MeshBasicMaterial({color:0xe4492f}) : ink;
    rod([0,i===2?-.09:0,0],[0,length,0],[.021,.015,.009][i],color,pivot).castShadow=false;
    return pivot;
  });
  ball(0,0,.152,.035,.035,.02,0xdf492c,clock);

  const deskY=1.23;
  box(.48,1.15,-1.59,4.43,.16,1.58,honey,.05);
  for(const z of [-2.16,-1]) box(-1.51,.54,z,.135,1.1,.135,walnut,.021);
  box(2.03,.55,-1.62,1.02,1.1,1.3,oak,.035);
  for(let i=0;i<3;i++){
    box(2.03,.21+i*.33,-.945,.96,.302,.075,honey,.023);
    box(2.03,.25+i*.33,-.895,.29,.05,.06,walnut,.015);
  }
  contact(2.02,.005,-1.6,2,2.2);
  const pc=group(.29,deskY,-1.89,'github');
  box(0,.04,0,.85,.075,.39,ink,.035,pc);
  box(0,.31,-.02,.18,.59,.14,ink,.017,pc);
  box(0,.87,0,2.06,1.23,.16,ink,.061,pc);
  const screen=new T.MeshBasicMaterial({map:monitor()});
  put(new T.PlaneGeometry(1.93,1.087),screen,0,.895,.083,pc);
  box(0,.307,.084,.083,.015,.01,cream,0,pc);
  for(const x of [-1.07,1.6]) {
    box(x,1.52,-1.93,.38,.58,.34,walnut,.036);
    for(const [y,r] of [[1.44,.134],[1.68,.066]]) {
      cyl(x,y,-1.748,r,.035,ink).rotation.x=Math.PI/2;
      ball(x,y,-1.72,r*.45,r*.45,.023,0x554949);
    }
  }
  box(.44,1.248,-1.227,2.02,.034,.66,0x184f41,.016);
  box(.19,1.295,-1.229,1.28,.07,.437,ink,.023);
  for(let i=0;i<12;i++) for(let j=0;j<4;j++){
    if(j===3 && i>2 && i<9) continue;
    box(-.36+.1*i,1.35,-1.38+j*.101,.09,.048,.089,i===0||i===11?jade:cream,.009);
  }
  box(.19,1.35,-1.077,.59,.048,.09,cream,.01);
  ball(1.113,1.305,-1.225,.11,.068,.174,cream);
  const book=group(-1.137,deskY,-1.203,'notebook');
  book.rotation.y=-.16;
  box(0,.047,0,.67,.09,.536,0x9b4428,.027,book);
  for(const x of [-.16,.16]){
    box(x,.098,0,.306,.058,.497,cream,.019,book);
    for(let j=0;j<5;j++) box(x,.129,-.14+j*.056,.19,.005,.01,0xb39163,0,book);
  }
  rod([.15,.149,-.18],[.23,.149,.18],.017,ink,book);
  lamp.position.set(2.34,deskY,-1.59);
  lamp.scale.setScalar(1.5);
  lamp.userData.action='lamp';
  lamp.traverse(m=>{
    if(!m.isMesh) return;
    m.castShadow=true;
    if (['shade','base'].includes(m.name)) m.material = new T.MeshStandardMaterial({color:jade});
  });
  scene.add(lamp);
  const bulb=lamp.getObjectByName('bulb');
  bulb.material=new T.MeshBasicMaterial({color:cream});
  contact(2.34,deskY+.005,-1.59,.95,.82);
  cyl(1.8,1.397,-1.102,.128,.33,cream,.116);
  cyl(1.8,1.565,-1.102,.113,.008,walnut);
  put(new T.TorusGeometry(.093,.024,10,24),cream,1.943,1.404,-1.102);

  // Woven rug, swivel chair and a sleeping ginger cat.
  for(const [i,r] of [1.68,1.59,1.56,1.46,1.42,1.32].entries()){
    const rug=cyl(.3,.018+i*.004,.57,r,.028,i%2?0xb7d89d:0x367658);
    rug.scale.z=.8;
  }
  contact(.08,.058,.08,2.25,1.95);
  const chair=group(.08,0,.14,'chair');
  chair.rotation.y=-.44;
  for(let i=0;i<5;i++){
    const a=i*Math.PI*2/5;
    const x=.57*Math.cos(a),z=.57*Math.sin(a);
    rod([0,.25,0],[x,.15,z],.043,ink,chair);
    ball(x,.12,z,.079,.079,.079,ink,chair);
  }
  cyl(0,.42,0,.074,.48,ink,.096,chair);
  box(0,.72,0,1.16,.235,1.05,0x387367,.11,chair);
  for(const x of [-.396,.396]) rod([x,.62,.38],[x,1.25,.59],.045,walnut,chair);
  box(0,1.39,.55,1.15,.82,.245,0x397568,.121,chair).rotation.x=.14;
  for(const x of [-.57,.57]){
    rod([x,.71,.1],[x,1.006,.1],.036,ink,chair);
    box(x,1.02,.07,.135,.086,.66,oak,.04,chair);
  }
  contact(1.96,.007,1.12,1.9,1.4);
  ball(1.96,.17,1.12,.79,.177,.606,0xc99562);
  ball(1.96,.25,1.12,.77,.142,.59,0xf6d495);
  const cat=group(1.95,.35,1.12,'cat');
  cat.rotation.y=.22;
  const torso=new T.Group();
  cat.add(torso);
  ball(.093,.211,-.055,.511,.259,.374,0xe68837,torso);
  const head=new T.Group();
  cat.add(head);
  ball(-.227,.224,.182,.312,.255,.243,0xf0963f,head);
  const ears=[];
  for(const x of [-.422,-.067]){
    ears.push(put(new T.ConeGeometry(.115,.239,4),0xe88232,x,.44,.168,head));
  }
  const eyes=[-.347,-.118].map(x=>box(x,.244,.41,.089,.019,.023,ink,.009,head));
  ball(-.23,.188,.413,.034,.022,.017,walnut,head);
  const mouth=ball(-.23,.127,.408,.047,.06,.014,0x73382d,head);
  mouth.visible=false;
  mouth.castShadow=false;
  // Rotate the face around its own centre, not the origin of the entire cat.
  const neck=new T.Vector3(-.227,.224,.182);
  for(const part of head.children) part.position.sub(neck);
  head.position.copy(neck);
  for(let i=0;i<3;i++) ball(.04+i*.143,.446,-.036,.035,.023,.126,0xb65d22,torso);
  const legs=[];
  for (const fore of [-1,1]) for (const side of [-1,1]) {
    const leg=new T.Group();
    cat.add(leg);
    const shin=ball(0,.17,0,.08,.18,.078,0xeb8d38,leg);
    const paw=ball(-.026,.055,0,.105,.061,.084,cream,leg);
    legs.push({leg,shin,paw,fore,side});
  }
  const tail = new T.CatmullRomCurve3([[.44,.2,0],[.52,.131,.202],[.37,.08,.32],[.125,.091,.334]].map(v=>new T.Vector3(...v)));
  const tailMesh=put(new T.TubeGeometry(tail,30,.071,12).translate(-.44,-.2,0),0xe77b2b,.44,.2,0,torso);
  ball(-.315,-.109,.334,.071,.071,.071,0xe77b2b,tailMesh);
  // A contact shadow follows the cat without baking its silhouette onto the bed.
  cat.traverse(part=>{part.castShadow=false;});
  const underCat=put(new T.PlaneGeometry(1.5,1),shadow,1.95,.398,1.12);
  underCat.castShadow=false;
  underCat.rotation.x=-Math.PI/2;
  let awake=false, attention=0, gaze=0;
  function lookAtPointer(x) {
    attention=T.MathUtils.clamp(x,-1,1);
  }
  function moveCat(seconds) {
    const phase=seconds%24;
    const cycle=Math.floor(seconds/24);
    const desk=cycle%3===1 && phase>=8 && phase<20;
    const trip=cycle%3===2 && phase>=8 && phase<20;
    const t=(phase-8)/12;
    // Rest on the rug for a few seconds between the two walking segments.
    const walkTime=t<.36 ? t*.42/.36 : t<.54 ? .42 : .42+(t-.54)*.58/.46;
    const w=desk ? deskVisit(t) : catWalk(trip ? walkTime : 0);
    if (trip) w.stand-=T.MathUtils.smoothstep(t,.36,.4)-T.MathUtils.smoothstep(t,.49,.54);
    const {stand,steps,lift}=w;
    const flick=Math.max(0,Math.sin(seconds*Math.PI/4));
    const step=Math.sin(steps*Math.PI);
    const bob=Math.abs(step)*.026;
    cat.position.set(w.x,w.y,w.z);
    underCat.position.set(w.x,desk && w.z<-.84 ? 1.38 : w.x>1.32 ? .398 : .059,w.z);
    underCat.visible=!desk || lift<.12;
    underCat.scale.setScalar(1-.4*lift);
    torso.position.y=.215*stand+bob;
    torso.scale.z=1-.27*stand;
    tailMesh.rotation.set(-1.32*stand,1.48*stand,-.41*Math.sin(seconds*3)*flick**3);
    for(const {leg,shin,paw,fore,side} of legs) {
      const swing=fore*side*step;
      const reach=fore*side*Math.cos(steps*Math.PI)*Math.sin(Math.PI*(steps%4)/4);
      const tucked=fore<0 ? -.227+side*.177 : .24;
      leg.position.set(
        T.MathUtils.lerp(tucked,.06+fore*.285+.115*reach,stand),
        .092*Math.max(0,swing)+.08*lift,
        T.MathUtils.lerp(fore<0 ? .32 : -.06,side*.15,stand)
      );
      shin.scale.y=.18*stand;
      shin.visible=stand>.01;
      paw.visible=fore<0 || stand>.3;
    }
    const stretch=Math.max(0,1-Math.abs(phase-5)/1.3);
    const yawn=stretch**2*(3-2*stretch);
    const curl=(T.MathUtils.smoothstep(phase,5,7)-T.MathUtils.smoothstep(phase,16,19))*(1-stand);
    head.position.set(neck.x-.2*stand,neck.y+yawn*.14+.33*stand+bob,neck.z-.16*stand);
    const targetGaze=stand<.1 ? attention : 0;
    const tracking=Math.abs(gaze-targetGaze)>.005;
    gaze=tracking ? gaze+(targetGaze-gaze)*.24 : targetGaze;
    head.rotation.y=-.42*curl-1.08*stand+.46*gaze;
    head.rotation.x=-.29*yawn;
    mouth.visible=yawn>.08;
    mouth.scale.y=.06*yawn;
    cat.rotation.y=w.rot+.38*curl;
    cat.scale.z=1-.18*curl;
    // Blink while awake; twitch an ear now and then.
    const alert=awake || stand>.1 || Math.abs(gaze)>.06;
    const blink=alert && (seconds%3.7)<.12;
    for(const eye of eyes) eye.scale.set(alert ? .51 : 1,blink ? .2 : alert ? 3.2 : 1,1);
    const twitch=(seconds%5.3)<.25;
    ears[1].rotation.z=twitch?.22*Math.sin(seconds*40):0;
    return desk || trip || tracking || flick>0 || alert || twitch || (phase>=3.7 && phase<=7) || (phase>=16 && phase<=19);
  }
  plant(2.59,0,-.38,.81,cream);
  contact(-2.39,.006,.08,1.64,5.05);
  contact(.29,deskY+.005,-1.91,1.8,.79);
  contact(1.8,deskY+.006,-1.1,.52,.46);
  for(const x of [-1.07,1.6]) contact(x,deskY+.006,-1.93,.8,.67);
  // Soft shafts through the blinds, brightest near the window.
  const shafts=new T.Group();
  shafts.position.z=windowZ;
  scene.add(shafts);
  const fade=paint(128,128,ctx=>{
    const gradient=ctx.createLinearGradient(0,0,128,0);
    gradient.addColorStop(0,'#fff6c5ae');
    gradient.addColorStop(1,'#fff6c500');
    ctx.fillStyle=gradient;
    ctx.fillRect(0,0,128,128);
  });
  const haze=new T.MeshBasicMaterial({map:fade,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending});
  for(let i=0;i<3;i++){
    const sheet=put(new T.PlaneGeometry(4.16,2.62),haze,-1.17,1.78-i*.26,.17,shafts);
    sheet.rotation.set(-Math.PI/2,0,-.54,'ZXY');
    sheet.castShadow=false;
  }
  batchFixtures(scene);

  let lastSky;
  function setLight(period, weather='clear') {
    const key=period+weather;
    if (key===lastSky) return;
    lastSky=key;
    const night=period==='night', dusk=period==='twilight';
    ambient.color.set(night ? 0x93cfed : 0xf6fff8);
    ambient.groundColor.set(night ? 0x648b89 : 0xffdab7);
    ambient.intensity=night ? .95 : dusk ? 1.25 : 1.72;
    sun.color.set(night ? 0x73c8ef : dusk ? 0xff995c : 0xffebc6);
    sun.intensity=(night?1.24:dusk?2.3:3.05)*(weather==='clear'?1:.62);
    sun.position.y=dusk?3:6;
    light.intensity=night?3.8:dusk?2:0;
    monitorGlow.intensity=night ? 1.1 : dusk ? .53 : .12;
    dust.visible=!night && weather==='clear';
    shafts.visible=dust.visible;
    haze.opacity=dusk ? .115 : .07;
    windowMaterial.map.dispose();
    sky=landscape(period,weather);
    windowMaterial.map=sky.texture;
    moveSky(0);
    view.material.map=windowMaterial.map;
    bulb.material.color.set(night||dusk?0xffed80:cream);
    renderer.shadowMap.needsUpdate=true;
  }
  moveCat(0);
  const windowTarget=view.position.clone().add(new T.Vector3(.12,.24,.52));
  const radioTarget=radio.localToWorld(new T.Vector3(-2.22,1.47,.3));
  return {renderer,scene,camera,setLight,hands,torso,moveCat,moveSky,lookAtPointer,updateCalendar,swim,feed,chair,fishTarget,windowTarget,radioTarget,setAwake:v=>{awake=v;}};
}

// Keep a clear lane for each label as the camera turns.
export function labelPositions(points,width,height) {
  const labels=[];
  const top=height<=520 ? 65 : width<=870 ? 126 : 94;
  const bottom=height-(width<=760 && height>=width ? 128 : 70);
  for (const {x,y} of points) {
    const left=T.MathUtils.clamp(x,62,width-62);
    const above=y-Math.min(56,Math.max(34,height*.06));
    const candidates=[above,y+42,above-38,y+80,above-76,y+118,above-114,top,bottom];
    let best, cost=Infinity;
    for (const cx of [left,left-60,left+60,left-116,left+116]) {
      if (cx<62 || cx>width-62) continue;
      for (const cy of candidates) {
        if (cy<top || cy>bottom) continue;
        const overlaps=labels.some(label=>Math.abs(label.x-cx)<116 && Math.abs(label.y-cy)<35);
        const covers=points.some(point=>Math.abs(point.x-cx)<55 && Math.abs(point.y-cy)<23);
        const distance=Math.abs(cx-x)*(height<=520 ? .7 : 2)+Math.abs(cy-y);
        const score=(overlaps?1000:0)+(covers?100:0)+distance+(cy>y?12:0);
        if (score<cost) {
          best={x:cx,y:cy};
          cost=score;
        }
      }
    }
    labels.push(best ?? {x:left,y:above});
  }
  return labels;
}

export async function mountRoom(stage,effect) {
  const canvas = stage.querySelector('canvas');
  const {renderer,scene,camera,setLight,hands,torso,moveCat,moveSky,lookAtPointer,updateCalendar,swim,feed,chair,fishTarget,windowTarget,radioTarget,setAwake} = await buildRoom(canvas);
  const locations = {
    cat: new T.Vector3(1.89,.65,1.22),
    chair: new T.Vector3(.08,1.62,.45),
    github: new T.Vector3(.29,2.13,-1.78),
    radio: radioTarget,
    steam: new T.Vector3(1.8,1.57,-1.102),
    notebook: new T.Vector3(-1.14,1.47,-1.18),
    lamp: new T.Vector3(1.98,2.15,-1.59),
    window: windowTarget,
    'wall-clock': new T.Vector3(2.22,3.14,-2.25),
    fish: fishTarget,
  };
  const ray = new T.Raycaster();
  const initial = .72;
  let yaw=initial, elevation=.51, pointer, frame=0, size=1;
  const offset=new T.Vector2();
  const focus=new T.Vector2();
  let targetZoom=1, targetYaw=yaw, targetElevation=elevation, previousFrame=0;
  const touches=new Map();
  const steam=document.querySelector('#steam');
  const motion=document.querySelector('#motion');
  const explore=document.querySelector('#explore');
  let exploring=false;
  const povCam=new T.PerspectiveCamera(55,1,.05,60);
  let pov=false, flight=null;
  let detail=0, detailTarget=null;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let running, elapsed=0, last=0, timer, moving=false;
  function render(now) {
    frame=0;
    if(pov || flight){
      povCam.aspect=stage.clientWidth/stage.clientHeight;
      const progress=flight && running && !reduced.matches ? T.MathUtils.smoothstep(now-flight.start,0,720) : 1;
      const mix=pov ? progress : 1-progress;
      const center=new T.Vector3(focus.x,focus.y,0).applyQuaternion(camera.quaternion);
      center.y+=1.7;
      center.lerp(new T.Vector3(.29,2.05,-1.8),mix);
      const direction=new T.Vector3(0,0,1).applyQuaternion(camera.quaternion);
      const end=new T.Vector3(-.17,-.47,2.46);
      const height=T.MathUtils.lerp(5*stage.clientHeight/(size*camera.zoom),end.length()*Math.tan(55*Math.PI/360),mix);
      const distance=1/T.MathUtils.lerp(1/140,1/end.length(),mix);
      direction.lerp(end.normalize(),mix).normalize();
      povCam.position.copy(center).addScaledVector(direction,distance);
      povCam.far=distance+30;
      povCam.fov=T.MathUtils.radToDeg(2*Math.atan(height/distance));
      povCam.lookAt(center);
      povCam.updateProjectionMatrix();
      chair.visible=mix<.8;
      renderer.render(scene,povCam);
      if (progress<1) request();
      else if (flight) {
        const done=flight.done;
        flight=null;
        if(!pov) {
          document.body.classList.remove('pov');
          request();
        }
        done?.();
      }
      return;
    }
    const dt=Math.min(40,now-previousFrame);
    previousFrame=now;
    const ease=reduced.matches || pointer?.moved || touches.size>1 ? 1 : 1-Math.exp(-dt/62);
    function approach(value,target) {
      const next=value+(target-value)*ease;
      if (Math.abs(target-next)<.0005) return target;
      request();
      return next;
    }
    yaw=approach(yaw,targetYaw);
    elevation=approach(elevation,targetElevation);
    camera.zoom=approach(camera.zoom,targetZoom);
    focus.x=approach(focus.x,offset.x);
    focus.y=approach(focus.y,offset.y);
    detail=approach(detail,detailTarget?.dialog.open ? 1 : 0);
    if (!detail) detailTarget=null;
    const width=stage.clientWidth, height=stage.clientHeight;
    const halfWidth=width*5/size, halfHeight=height*5/size;
    camera.left=focus.x-halfWidth;
    camera.right=focus.x+halfWidth;
    camera.top=focus.y+halfHeight;
    camera.bottom=focus.y-halfHeight;
    camera.updateProjectionMatrix();
    document.body.classList.toggle('zoomed',camera.zoom>1.06);
    camera.position.set(12*Math.sin(yaw),1.7+12*Math.tan(elevation),12*Math.cos(yaw));
    camera.lookAt(0,1.7,0);
    if (detail) {
      const target=detailTarget.point.clone().sub(new T.Vector3(0,1.7,0))
        .applyQuaternion(camera.quaternion.clone().invert());
      const scale=1+detail*.7;
      const x=T.MathUtils.lerp(focus.x,target.x,detail*.85);
      const y=T.MathUtils.lerp(focus.y,target.y,detail*.85);
      camera.left=x-halfWidth/scale;
      camera.right=x+halfWidth/scale;
      camera.top=y+halfHeight/scale;
      camera.bottom=y-halfHeight/scale;
      camera.updateProjectionMatrix();
    }
    renderer.render(scene,camera);
    torso.localToWorld(locations.cat.set(0,.26,0));
    const points=[];
    for (const [id,location] of Object.entries(locations)) {
      const p = location.clone().project(camera);
      const marker=document.getElementById(id);
      marker.hidden=Math.abs(p.x)>1 || Math.abs(p.y)>1;
      marker.style.left=`${(1+p.x)*50}%`;
      marker.style.top=`${(1-p.y)*50}%`;
      if (exploring && !marker.hidden && marker!==steam) {
        points.push({marker,x:(1+p.x)*width/2,y:(1-p.y)*height/2});
      }
    }
    if (points.length) {
      const labels=labelPositions(points,width,height);
      points.forEach(({marker,x,y},i)=>{
        const dx=labels[i].x-x, dy=labels[i].y-y;
        marker.style.setProperty('--label-lift',`${-dy}px`);
        marker.style.setProperty('--shift',`${dx}px`);
        marker.style.setProperty('--line',`${Math.hypot(dx,dy)}px`);
        marker.style.setProperty('--angle',`${Math.atan2(dx,-dy)}rad`);
      });
    }
    steam.style.width=`${size*.033*camera.zoom}px`;
    steam.style.height=`${size*.05*camera.zoom}px`;
  }
  function request() {
    if (!frame && !document.hidden && !renderer.getContext().isContextLost()) frame = requestAnimationFrame(render);
  }
  for (const id of ['window','wall-clock','github']) {
    const button=document.getElementById(id);
    const dialog=document.getElementById(button.getAttribute('aria-controls'));
    button.addEventListener('click',()=>{
      if (!running || reduced.matches || !dialog.open) return;
      detailTarget={dialog,point:locations[id]};
      request();
    });
    dialog.addEventListener('close',request);
  }
  // Many objects share materials. Only swap meshes belonging to highlighted objects.
  const highlights = new Map();
  const targets=scene.children.filter(object=>object.userData.action);
  for (const object of targets) {
    const id=object.userData.action;
    const parts=[];
    object.traverse(mesh=>{
      if (!mesh.isMesh) return;
      const base=mesh.material;
      const lit=base.clone();
      if (lit.emissive) lit.emissive.setHex(0x665333);
      else lit.color.multiplyScalar(id==='window'?1.3:2);
      parts.push({mesh,base,lit});
    });
    highlights.set(id,parts);
  }
  let active;
  function showLabels() {
    for (const [key,parts] of highlights) {
      const lit=exploring || key===active;
      document.getElementById(key).classList.toggle('lit',lit);
      for (const part of parts) {
        if (part.base.map) part.lit.map=part.base.map;
        part.mesh.material=lit ? part.lit : part.base;
      }
    }
    request();
  }
  function highlight(id) {
    if (exploring || id===active) return;
    active=id;
    showLabels();
  }
  explore.onclick=()=>{
    exploring=!exploring;
    active=undefined;
    stage.classList.toggle('exploring',exploring);
    explore.setAttribute('aria-pressed',String(exploring));
    if (exploring && targetZoom>1) zoom(1);
    showLabels();
  };
  stage.onfocusin=e=>{
    if (e.target.matches('.spot:focus-visible')) highlight(e.target.id);
  };
  stage.onfocusout=()=>highlight();
  stage.onpointerleave=()=>{lookAtPointer(0);highlight();};
  if (matchMedia('(hover: none)').matches && !reduced.matches) {
    let seen=false;
    try { seen=sessionStorage.getItem('room-tour')==='seen'; } catch {}
    if (!seen) {
      const tour=['github','notebook','radio','lamp','window','wall-clock','chair','fish','cat'];
      const events=new AbortController();
      let timeout;
      function endTour() {
        clearTimeout(timeout);
        events.abort();
        highlight();
        try { sessionStorage.setItem('room-tour','seen'); } catch {}
      }
      function next() {
        if (!tour.length || document.hidden) return endTour();
        highlight(tour.shift());
        timeout=setTimeout(next,1200);
      }
      for (const event of ['pointerdown','keydown','wheel']) {
        document.addEventListener(event,endTour,{capture:true,signal:events.signal,passive:true});
      }
      timeout=setTimeout(next,600);
    }
  }
  let lastSkyFrame=0;
  function animate() {
    const now=performance.now();
    const dt=Math.min(.2,(now-last)/1000);
    last=now;
    if (pov || flight || document.querySelector('dialog[open]') || renderer.getContext().isContextLost()) return;
    elapsed+=dt;
    const changed=moveCat(elapsed);
    const skyDue=now-lastSkyFrame>=120;
    if (skyDue) {
      moveSky(elapsed);
      lastSkyFrame=now;
    }
    if (skyDue || changed || moving) {
      swim(elapsed);
      request();
    }
    moving=changed;
  }
  function setMotion(on) {
    running=on;
    clearInterval(timer);
    motion.classList.toggle('paused',!running);
    motion.title=running ? motion.dataset.pause : motion.dataset.play;
    motion.setAttribute('aria-label',motion.title);
    last=performance.now();
    if (running && !document.hidden) timer=setInterval(animate,40);
    request();
  }
  motion.onclick=()=>setMotion(!running);
  reduced.onchange=()=>setMotion(!reduced.matches);
  document.addEventListener('visibilitychange',()=>setMotion(running));
  setMotion(!reduced.matches);
  const fish=document.querySelector('#fish');
  let meal;
  fish.onclick=()=>{
    feed(elapsed);
    fish.classList.add('fed');
    clearTimeout(meal);
    meal=setTimeout(()=>{
      fish.classList.remove('fed');
      if (!running) {swim(elapsed+3.4);request();}
    },1500);
    request();
  };
  const cat = document.querySelector('#cat');
  let nap, pets=0, petWindow=0;
  function pet(awake) {
    cat.classList.toggle('happy',awake);
    setAwake(awake);
    moveCat(elapsed);
    request();
  }
  cat.onclick = () => {
    clearTimeout(nap);
    pet(true);
    const now=performance.now();
    pets = now-petWindow<5000 ? pets+1 : 1;
    petWindow=now;
    if(pets>=3){ effect('purr'); pets=0; }
    nap = setTimeout(()=>pet(false),1400);
  };
  let lastMinute;
  function syncClock(time) {
    const minute=time.slice(0,5);
    if (lastMinute===minute && (!running || pov)) return;
    if (lastMinute!==minute) updateCalendar();
    lastMinute=minute;
    handAngles(time).forEach((angle,i)=>{hands[i].rotation.z=-angle;});
    request();
  }
  function zoom(value, x=0, y=0, dx=0, dy=0) {
    const next=T.MathUtils.clamp(value,.8,2.2);
    if (next!==targetZoom) effect(next>targetZoom ? 'in' : 'out');
    const delta=1/targetZoom-1/next;
    const limit=Math.max(0,5-5/next);
    offset.x=T.MathUtils.clamp(offset.x+x*delta-10*dx/(size*targetZoom),-limit,limit);
    offset.y=T.MathUtils.clamp(offset.y+y*delta+10*dy/(size*targetZoom),-limit,limit);
    targetZoom=next;
    document.querySelector('#out').disabled=next===.8;
    document.querySelector('#in').disabled=next===2.2;
    request();
  }
  function resize() {
    const w=stage.clientWidth, h=stage.clientHeight;
    size=stage.querySelector('img').clientWidth || 1;
    const ratio=Math.min(2,Math.max(devicePixelRatio,1.4),2300/Math.max(w,h));
    renderer.setSize(Math.round(w*ratio),Math.round(h*ratio),false);
    zoom(targetZoom);
  }
  resize();
  new ResizeObserver(resize).observe(stage);
  function zoomAt(value,x,y,dx,dy) {
    const rect=canvas.getBoundingClientRect();
    zoom(value,10*(x-rect.left-rect.width/2)/size,10*(rect.top+rect.height/2-y)/size,dx,dy);
  }
  const pageZoomed=()=>window.visualViewport?.scale>1;
  stage.addEventListener('wheel',e=>{
    if(e.ctrlKey || e.metaKey || pageZoomed() || pov || flight) return;
    e.preventDefault();
    zoomAt(targetZoom*Math.exp(-e.deltaY*(e.deltaMode ? .05 : .0015)),e.clientX,e.clientY);
  },{passive:false});
  function hit(e) {
    const rect=canvas.getBoundingClientRect();
    ray.setFromCamera({x:2*(e.clientX-rect.left)/rect.width-1,y:1-2*(e.clientY-rect.top)/rect.height},camera);
    let object=ray.intersectObjects(targets)[0]?.object;
    while (object && !object.userData.action) object=object.parent;
    return object?.userData.action;
  }
  function rotate(x,y) {
    const nextYaw=T.MathUtils.clamp(x,.08,1.24);
    const nextElevation=T.MathUtils.clamp(y,.32,.84);
    if (targetYaw!==nextYaw || targetElevation!==nextElevation) effect('turn');
    targetYaw=nextYaw;
    targetElevation=nextElevation;
    request();
  }
  let distance=0;
  const gap=([a,b])=>Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
  // Once the browser has zoomed the page, give it both pinch and pan until 1x.
  function clearGesture() {
    pointer=null;
    distance=0;
    for (const id of touches.keys()) {
      if (stage.hasPointerCapture(id)) stage.releasePointerCapture(id);
    }
    touches.clear();
    stage.style.cursor='';
  }
  function syncViewport() {
    const browserZoom=pageZoomed();
    stage.classList.toggle('page-zoom',browserZoom);
    if (browserZoom) clearGesture();
  }
  window.visualViewport?.addEventListener('resize',syncViewport);
  window.addEventListener('pageshow',syncViewport);
  window.addEventListener('blur',clearGesture);
  syncViewport();
  stage.onpointerdown=e=>{
    if (e.button!==0 || pageZoomed() || pov || flight) return;
    highlight();
    if (e.pointerType==='touch') {
      touches.set(e.pointerId,e);
      if (touches.size===2) {
        pointer=null;
        distance=gap([...touches.values()]);
        for (const id of touches.keys()) stage.setPointerCapture(id);
        return;
      }
    }
    if (!e.isPrimary || e.target!==stage) return;
    stage.setPointerCapture(e.pointerId);
    pointer={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,elevation,moved:false,pan:e.shiftKey && targetZoom>1};
  };
  stage.onpointermove=e=>{
    if (pageZoomed() || pov || flight) return;
    const previous=touches.get(e.pointerId);
    if (previous) touches.set(e.pointerId,e);
    if (previous && touches.size===2) {
      const pair=[...touches.values()];
      const [a,b]=pair, next=gap(pair);
      if (distance && next) {
        zoomAt(targetZoom*next/distance,(a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2,
          (e.clientX-previous.clientX)/2,(e.clientY-previous.clientY)/2);
      }
      distance=next;
      return;
    }
    if (!pointer) {
      if (e.pointerType==='mouse') {
        const bounds=cat.getBoundingClientRect();
        const dx=e.clientX-bounds.left-22,dy=e.clientY-bounds.top-22;
        lookAtPointer(Math.hypot(dx,dy)<size*.23 ? dx/(size*.16) : 0);
        const action=e.target.closest('.spot')?.id || hit(e);
        stage.style.cursor=action?'pointer':'';
        highlight(action);
      }
      return;
    }
    if (pointer.id!==e.pointerId) return;
    const dx=e.clientX-pointer.x, dy=e.clientY-pointer.y;
    if (!pointer.moved && Math.hypot(dx,dy)<5) return;
    pointer.moved=true;
    stage.style.cursor='grabbing';
    if (pointer.pan) {
      zoom(targetZoom,0,0,dx,dy);
      pointer.x=e.clientX;
      pointer.y=e.clientY;
      return;
    }
    rotate(pointer.yaw-dx*2/size,pointer.elevation+dy/size);
  };
  stage.onpointerup=e=>{
    touches.delete(e.pointerId);
    if (pointer?.id!==e.pointerId || pointer.moved) return;
    const action=hit(e);
    if (action) document.getElementById(action).click();
  };
  stage.onpointercancel=e=>touches.delete(e.pointerId);
  stage.onlostpointercapture=e=>{
    if (pointer?.id===e.pointerId) pointer=null;
    stage.style.cursor='';
  };
  function reset() {
    effect('reset');
    zoom(1);
    rotate(initial,.51);
  }
  document.querySelector('#reset').onclick=reset;
  document.querySelector('#in').onclick=()=>zoom(targetZoom*1.2);
  document.querySelector('#out').onclick=()=>zoom(targetZoom/1.2);
  document.addEventListener('keydown',e=>{
    if (flight || document.querySelector('dialog[open]') || e.target.closest('#stations') || e.altKey || e.metaKey || e.ctrlKey) return;
    switch (e.key) {
      case 'Escape':
        if (!exploring || document.querySelector(':popover-open')) return;
        explore.click();
        break;
      case 'ArrowLeft': rotate(targetYaw-.1,targetElevation); break;
      case 'ArrowRight': rotate(targetYaw+.1,targetElevation); break;
      case 'ArrowUp': rotate(targetYaw,targetElevation+.06); break;
      case 'ArrowDown': rotate(targetYaw,targetElevation-.06); break;
      case '+': case '=': zoom(targetZoom*1.2); break;
      case '-': zoom(targetZoom/1.2); break;
      case 'Home': case '0': reset(); break;
      default:return;
    }
    e.preventDefault();
  });
  canvas.onwebglcontextlost=e=>{
    e.preventDefault();
    document.body.classList.remove('ready');
  };
  canvas.onwebglcontextrestored=()=>{
    renderer.shadowMap.needsUpdate=true;
    document.body.classList.add('ready');
    request();
  };
  function enterPOV(done){
    if(pov || flight) return;
    clearGesture();
    if (exploring) {
      exploring=false;
      stage.classList.remove('exploring');
      explore.setAttribute('aria-pressed','false');
    }
    active=undefined;
    showLabels();
    pov=true;
    flight={start:performance.now(),done};
    document.body.classList.add('pov');
    effect('sit');
    request();
  }
  function exitPOV(){
    if(!pov || flight) return;
    pov=false;
    flight={start:performance.now()};
    request();
  }
  return {
    syncClock,
    redraw:(period,weather)=>{setLight(period,weather);request();},
    enterPOV, exitPOV, isPOV:()=>pov,
  };
}
