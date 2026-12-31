import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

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

function landscape(night, monitor = false) {
  return paint(800,480,(ctx,w,h)=>{
    const sky = ctx.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,night?'#082942':'#83dbcc');
    sky.addColorStop(.7,night?'#459388':'#fff1b5');
    ctx.fillStyle = sky;
    ctx.fillRect(0,0,w,h);
    ctx.fillStyle = '#fff9cc';
    ctx.beginPath();
    ctx.arc(568,146,65,0,2*Math.PI);
    ctx.fill();
    for (let i=0; i<28; i++) {
      if (night) ctx.fillRect(i*71%800,i*41%220,3,3);
      else if(i<9) ctx.fillRect(i*245%800,80+i*71%156,45+i*8,10);
    }
    const hills = night ? ['#306068','#234357','#102b38'] : ['#96c898','#4f9b71','#195d47'];
    hills.forEach((color,i)=>{
      ctx.fillStyle = color;
      for (let x=0;x<w;x+=8) {
        const y = 276 + i*62 + 44*Math.sin(x*.012+i*4)+17*Math.cos(x*.032+i);
        ctx.fillRect(x,y,8,h-y);
      }
    });
    if (monitor) {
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
    }
  });
}

export function handAngles(time) {
  const [hour,minute] = time.split(':').map(Number);
  return [-(hour%12 + minute/60)*Math.PI/6, -minute*Math.PI/30];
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
    return put(r ? new RoundedBoxGeometry(w,h,d,2,r) : new T.BoxGeometry(w,h,d), c,x,y,z,group);
  }
  function ball(x,y,z,w,h,d,c,group) {
    const m = put(new T.SphereGeometry(1,24,16),c,x,y,z,group);
    m.scale.set(w,h,d);
    return m;
  }
  function cyl(x,y,z,r,h,c,bottom=r,group) {
    return put(new T.CylinderGeometry(r,bottom,h,40),c,x,y,z,group);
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
  sun.shadow.radius=3;
  sun.castShadow=true;
  const light = new T.PointLight(0xffb04e,0,4,1.6);
  light.position.set(1.73,1.85,-1.32);
  scene.add(sun,ambient,light);

  // Cutaway walls, window opening and staggered oak planks.
  box(0,-.2,0,6.27,.34,5.27,walnut,.085);
  for(let i=0;i<14;i++) {
    const seam=1.45+(i*1.41)%3.2;
    for(const [x,w] of [[seam/2-3,seam],[seam/2,6-seam]]) {
      box(x,-.035,-2.5+(i+.5)*5/14,w-.01,.07,5/14-.008,[0xd39b69,0xd8a371,0xd9a575,0xe3ad79][(i+Math.round(w))%4],.012);
    }
  }
  box(0,1.98,-2.55,6.25,4,.17,0x82c4a2,.035);
  const wall=0xd3e5c4;
  box(-3.04,.64,0,.18,1.32,5.1,wall);
  box(-3.04,3.76,0,.18,.44,5.1,wall);
  for(const z of [-2,2]) box(-3.04,2.42,z,.18,2.24,1.1,wall);
  for(const z of [-2.54,2.54]) box(-3.04,2,z,.23,4.06,.14,oak,.02);
  box(3.05,2,-2.56,.15,4.06,.22,oak,.02);
  box(0,4,-2.55,6.27,.1,.22,honey,.03);
  box(-3.04,4,0,.22,.1,5.24,honey,.03);
  box(0,.1,-2.42,6,.2,.08,oak,.018);
  box(-2.9,.1,0,.08,.2,5,oak,.018);
  const skies=[landscape(false),landscape(true)];
  const windowMaterial=new T.MeshBasicMaterial({map:skies[0]});
  const view=put(new T.PlaneGeometry(3.1,2.36),windowMaterial,-3.09,2.42,0);
  view.rotation.y=Math.PI/2;
  view.castShadow=false;
  for(const z of [-1.47,0,1.47]) box(-2.96,2.42,z,.18,2.36,.105,cream,.018);
  for(const y of [1.3,2.48,3.55]) box(-2.96,y,0,.18,.09,3.05,cream,.015);
  box(-2.84,1.29,0,.51,.105,3.25,honey,.025);
  box(-2.86,3.62,0,.26,.17,3.29,oak,.035);
  for(let i=0;i<4;i++) box(-2.84,3.49-i*.087,0,.17,.035,3.1,cream,.01).rotation.z=.37;
  rod([-2.76,3.6,1.53],[-2.76,2.81,1.53],.009,walnut);
  ball(-2.76,2.79,1.53,.036,.064,.036,oak);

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
  plant(-2.78,1.35,.97,.54,cream);
  plant(-2.72,1.35,-.89,.43,jade);
  plant(-2.2,0,1.76,1.38,0xbe613b);

  // The low bookcase under the window.
  for(const y of [.15,.99]) box(-2.5,y,-.24,.8,.12,2.82,oak,.035);
  for(const z of [-1.58,-.71,.24,1.1]) box(-2.5,.56,z,.78,.8,.085,honey,.01);
  for(let i=0;i<6;i++){
    const h=.44+i%3*.087;
    box(-2.35,.21+h/2,.36+i*.12,.46,h,.111,colors[i],.013);
    box(-2.116,.33,.36+i*.12,.012,.036,.1,cream);
  }
  box(-2.41,.46,-.23,.64,.48,.76,0xc69c72,.028);
  box(-2.08,.5,-.23,.015,.125,.3,cream,.01);
  box(-2.07,.5,-.23,.014,.05,.2,walnut,.008);
  for(let i=0;i<4;i++) box(-2.4,.27+i*.118,-1.14,.5,.11,.63,colors[i],.018);
  // Tabletop radio.
  box(-2.44,1.31,.2,.37,.51,.85,0x286454,.08);
  box(-2.243,1.31,.2,.025,.4,.74,0xffcf8a,.012);
  for(let i=0;i<8;i++) box(-2.22,1.31,.15+i*.05,.022,.29,.022,walnut,.006);
  for(const y of [1.23,1.4]) cyl(-2.195,y,-.04,.064,.06,ink).rotation.z=Math.PI/2;
  rod([-2.48,1.51,.47],[-2.53,2.06,.75],.012,ink);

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
  box(.98,3.39,-2.24,.5,.54,.08,walnut,.02);
  box(.98,3.39,-2.193,.43,.46,.02,cream);
  cyl(.98,3.39,-2.17,.135,.02,0xe79033).rotation.x=Math.PI/2;
  for(const [z,r,c] of [[-2.39,.461,walnut],[-2.33,.404,cream]]) cyl(2.22,3.14,z,r,.092,c).rotation.x=Math.PI/2;
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    box(2.22+.342*Math.sin(a),3.14+.342*Math.cos(a),-2.277,.019,.049,.018,ink).rotation.z=-a;
  }
  const hands=[.214,.29].map((length,i)=>{
    const pivot=group(2.22,3.14,-2.26+i*.012);
    rod([0,0,0],[0,length,0],i ? .014 : .021,ink,pivot).castShadow=false;
    return pivot;
  });
  ball(2.22,3.14,-2.23,.039,.039,.024,jade);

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
  const screen=new T.MeshBasicMaterial({map:landscape(false,true)});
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
  const chair=group(.08,0,.14);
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
  ball(.093,.211,-.055,.511,.259,.374,0xe68837,cat);
  ball(-.227,.224,.182,.312,.255,.243,0xf0963f,cat);
  for(const x of [-.422,-.067]){
    put(new T.ConeGeometry(.115,.239,4),0xe88232,x,.44,.168,cat);
    ball(x,.055,.32,.125,.07,.121,cream,cat);
  }
  const eyes=[-.347,-.118].map(x=>box(x,.244,.41,.089,.019,.023,ink,.009,cat));
  ball(-.23,.188,.413,.034,.022,.017,walnut,cat);
  for(let i=0;i<3;i++) ball(.04+i*.143,.446,-.036,.035,.023,.126,0xb65d22,cat);
  const tail = new T.CatmullRomCurve3([[.44,.2,0],[.52,.131,.202],[.37,.08,.32],[.125,.091,.334]].map(v=>new T.Vector3(...v)));
  put(new T.TubeGeometry(tail,30,.071,12),0xe77b2b,0,0,0,cat);
  plant(2.59,0,-.38,.81,cream);

  function setNight(night) {
    ambient.color.set(night ? 0x93cfed : 0xf6fff8);
    ambient.groundColor.set(night ? 0x648b89 : 0xffdab7);
    ambient.intensity=night ? .82 : 1.72;
    sun.color.set(night ? 0x73c8ef : 0xffebc6);
    sun.intensity=night?1.24:3.05;
    light.intensity=night?3.8:0;
    windowMaterial.map=skies[Number(night)];
    bulb.material.color.set(night?0xffed80:cream);
    renderer.shadowMap.needsUpdate=true;
  }
  return {renderer,scene,camera,setNight,hands,eyes};
}

export async function mountRoom(stage) {
  const canvas = stage.querySelector('canvas');
  const {renderer,scene,camera,setNight,hands,eyes} = await buildRoom(canvas);
  const locations = {
    github: new T.Vector3(.29,2.35,-1.78),
    notebook: new T.Vector3(-1.14,1.47,-1.18),
    lamp: new T.Vector3(2.09,2.5,-1.59),
    cat: new T.Vector3(1.89,.65,1.22),
  };
  const ray = new T.Raycaster();
  const initial = .61;
  let yaw=initial, elevation=.51, pointer, frame=0;
  function render() {
    frame=0;
    camera.position.set(12*Math.sin(yaw),1.7+12*Math.tan(elevation),12*Math.cos(yaw));
    camera.lookAt(0,1.7,0);
    renderer.render(scene,camera);
    for (const [id,location] of Object.entries(locations)) {
      const p = location.clone().project(camera);
      const marker=document.getElementById(id);
      marker.style.left=`${(1+p.x)*50}%`;
      marker.style.top=`${(1-p.y)*50}%`;
    }
  }
  function request() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  const cat = document.querySelector('#cat');
  let nap;
  function pet(awake) {
    cat.classList.toggle('happy',awake);
    for (const eye of eyes) eye.scale.set(awake ? .51 : 1,awake ? 3.2 : 1,1);
    request();
  }
  cat.onclick = () => {
    clearTimeout(nap);
    pet(true);
    nap = setTimeout(()=>pet(false),1400);
  };
  const clock = document.querySelector('time');
  function syncClock() {
    handAngles(clock.textContent).forEach((angle,i)=>{hands[i].rotation.z=angle;});
    request();
  }
  new MutationObserver(syncClock).observe(clock,{childList:true});
  syncClock();
  new ResizeObserver(()=>{
    const size = Math.min(1800, Math.round(stage.clientWidth * Math.max(devicePixelRatio,1.5)));
    renderer.setSize(size,size,false);
    request();
  }).observe(stage);
  function hit(e) {
    const rect=canvas.getBoundingClientRect();
    ray.setFromCamera({x:2*(e.clientX-rect.left)/rect.width-1,y:1-2*(e.clientY-rect.top)/rect.height},camera);
    let object=ray.intersectObjects(scene.children)[0]?.object;
    while (object && !object.userData.action) object=object.parent;
    return object?.userData.action;
  }
  function rotate(x,y) {
    yaw=T.MathUtils.clamp(x,.08,1.24);
    elevation=T.MathUtils.clamp(y,.32,.84);
    request();
  }
  stage.onpointerdown=e=>{
    if (!e.isPrimary || e.button!==0 || e.target!==stage) return;
    stage.setPointerCapture(e.pointerId);
    pointer={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,elevation,moved:false};
  };
  stage.onpointermove=e=>{
    if (!pointer) {
      if (e.pointerType==='mouse') stage.style.cursor=hit(e)?'pointer':'';
      return;
    }
    if (pointer.id!==e.pointerId) return;
    const dx=e.clientX-pointer.x, dy=e.clientY-pointer.y;
    if (!pointer.moved && Math.hypot(dx,dy)<5) return;
    pointer.moved=true;
    stage.style.cursor='grabbing';
    rotate(pointer.yaw-dx*2/stage.clientWidth,pointer.elevation+dy/stage.clientWidth);
  };
  stage.onpointerup=e=>{
    if (pointer?.id!==e.pointerId || pointer.moved) return;
    const action=hit(e);
    if (action) document.getElementById(action).click();
  };
  stage.onlostpointercapture=()=>{pointer=null;stage.style.cursor='';};
  document.querySelector('#reset').onclick=()=>rotate(initial,.51);
  document.addEventListener('keydown',e=>{
    if (document.querySelector('dialog[open]') || e.altKey || e.metaKey || e.ctrlKey) return;
    switch (e.key) {
      case 'ArrowLeft': rotate(yaw-.1,elevation); break;
      case 'ArrowRight': rotate(yaw+.1,elevation); break;
      case 'ArrowUp': rotate(yaw,elevation+.06); break;
      case 'ArrowDown': rotate(yaw,elevation-.06); break;
      case 'Home': rotate(initial,.51); break;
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
  return night=>{setNight(night);render();};
}
