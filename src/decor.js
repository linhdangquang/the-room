import * as T from 'three';

export function seasonFor({year,month,day}) {
  const date=month+day;
  if (year==='2027' && date>='0130' && date<='0212') return 'tet';
  if (date>='1212' && date<='1226') return 'christmas';
  if (date>='1230' || date<='0103') return 'new-year';
  return 'regular';
}

export function addSeasonalDecor({group,box,rod,ball,cyl,put}) {
  const decor=group(0,0,0);
  const warm=new T.MeshBasicMaterial({color:0xffcf65});
  const white=new T.MeshBasicMaterial({color:0xfff2c4});
  // Seasonal pieces are built once per change of date range.
  let current;
  return date=>{
    const season=seasonFor(date);
    if (current===season) return;
    current=season;
    decor.traverse(m=>m.geometry?.dispose());
    decor.clear();
    if (season==='regular') return;

    const red=0xcb3925, gold=0xffc552, pink=0xffaac3;
    const cord=i=>[-2.84+i*.31,3.88-.23*Math.sin(Math.PI*i/18),-2.32];
    for (let i=0;i<=18;i++) {
      if (i) rod(cord(i-1),cord(i),.009,0x3a382c,decor);
      const [x,y,z]=cord(i);
      if (season==='tet' && i%4===1) {
        cyl(x,y-.067,z,.074,.13,gold,.074,decor);
        ball(x,y-.19,z,.13,.15,.13,red,decor);
        cyl(x,y-.37,z,.018,.12,gold,.035,decor);
      } else {
        ball(x,y-.039,z,.045,.061,.045,i%2?warm:white,decor).castShadow=false;
      }
    }
    if (season==='christmas') {
      const x=2.55,z=.5;
      cyl(x,.19,z,.085,.38,0x915935,.085,decor);
      for (let i=0;i<3;i++) {
        put(new T.ConeGeometry(.42-.08*i,.64,10),i===1?0x19734c:0x125737,x,.59+.26*i,z,decor);
        for(let j=0;j<7;j++){
          const a=j*.898+i, r=.35-i*.08;
          ball(x+r*Math.cos(a),.36+.26*i,z+r*Math.sin(a),.056,.056,.056,j%2?red:gold,decor);
        }
      }
      put(new T.OctahedronGeometry(.12),gold,x,1.46,z,decor);
    } else if (season==='tet') {
      const vase=[-2.45,1.06,-1.13];
      cyl(-2.45,1.24,-1.13,.16,.36,red,.21,decor);
      for (let i=0;i<5;i++) {
        const tip=[-2.46+.18*Math.sin(i*2),2.1+.2*Math.cos(i*3),-1.13+(i-2)*.21];
        rod(vase,tip,.018,0x69371e,decor);
        for(let j=0;j<6;j++){
          const [x,y,z]=tip;
          ball(x+.07*Math.sin(j*4),y-j*.077,z+.055*Math.cos(j),.065,.063,.059,j%2?pink:0xf37690,decor);
        }
      }
      for(let i=0;i<2;i++) {
        box(2.48,.1+i*.2,.43,.4,.2,.4,0x4f7633,.02,decor);
        box(2.48,.1+i*.2,.43,.04,.21,.41,0xf1dea3,0,decor);
        box(2.48,.1+i*.2,.43,.41,.21,.04,0xf1dea3,0,decor);
      }
      box(-1.52,1.25,-1.61,.25,.02,.42,red,.008,decor).rotation.y=-.22;
      cyl(-1.52,1.265,-1.61,.06,.01,gold,.06,decor);
    }
  };
}

export function addAquarium({group,box,ball,put,contact},x,top,z) {
  const tank=group(x,top-.615,z,'fish');
  tank.rotation.y=Math.PI/2;
  const teal=0x21524a;
  contact(x,top+.004,z,1.16,1.95);
  box(0,.66,0,1.53,.09,.85,teal,.024,tank);
  for(const edge of [-1,1]) {
    box(0,1.55,edge*.39,1.5,.054,.054,teal,.01,tank);
    box(edge*.723,1.55,0,.054,.054,.74,teal,.01,tank);
  }
  box(0,.755,0,1.43,.11,.77,0xe5bc74,.03,tank);
  const water=new T.MeshBasicMaterial({color:0x48d6db,transparent:true,opacity:.32,depthWrite:false});
  const back=new T.MeshBasicMaterial({color:0x21606b});
  box(0,1.12,-.385,1.43,.81,.025,back,0,tank);
  const glass=box(0,1.10,0,1.46,.78,.8,water,.025,tank);
  glass.castShadow=false;
  const reflection=new T.MeshBasicMaterial({color:0xc3fff4});
  for (const [x,z,length] of [[-.42,.19,.32],[-.29,.25,.15],[.28,-.24,.27]]) {
    box(x,1.495,z,length,.008,.018,reflection,0,tank).castShadow=false;
  }
  for(let i=0;i<10;i++) {
    const x=(i%2?1:-1)*(.41+i%5*.05), h=.09+.035*(i%5);
    ball(x,.82+h*.7,-.22,.061,h,.039,i%2?0x78cd6c:0x41977a,tank).rotation.z=.35*Math.sin(i);
    ball(.125*i-.56,.81,.17*Math.sin(i),.085,.046,.063,i%2?0x826644:0x947b64,tank);
  }
  const fish=[0xff8437,0xffd65c,0xff9758].map((color,i)=>{
    const body=new T.Group();
    tank.add(body);
    const scales=new T.MeshBasicMaterial({color});
    ball(0,0,0,.122,.072,.051,scales,body);
    const tail=put(new T.ConeGeometry(.083,.13,4),scales,-.13,0,0,body);
    tail.rotation.z=-Math.PI/2;
    for (const z of [-.042,.042]) ball(.058,.02,z,.015,.015,.015,0x12232b,body);
    body.scale.setScalar(1-i*.11);
    return {body,tail};
  });
  const pearl=new T.MeshBasicMaterial({color:0xc7fff8});
  const bubbles=Array.from({length:7},()=>ball(0,0,0,.014,.014,.014,pearl,tank));
  const food=fish.map(()=>ball(0,0,0,.027,.027,.027,pearl,tank));
  for (const {body} of fish) body.traverse(part=>{part.castShadow=false;});
  for (const part of [...bubbles,...food]) part.castShadow=false;
  let fed=-10;
  function swim(seconds) {
    const age=seconds-fed;
    const attraction=T.MathUtils.smoothstep(age,0,.9)-T.MathUtils.smoothstep(age,1.7,3.3);
    fish.forEach(({body,tail},i)=>{
      const phase=seconds*.8+i*2.1;
      const x=(i-1)*.28;
      body.position.set(T.MathUtils.lerp(.49*Math.sin(phase),x,attraction),
        T.MathUtils.lerp(1.01+i*.14+.055*Math.sin(phase*2),1.32,attraction),.14-i*.12);
      body.rotation.y=Math.atan2(.15*Math.sin(phase),Math.cos(phase));
      body.rotation.z=attraction*.33;
      tail.rotation.y=.46*Math.sin(seconds*8+i);
      food[i].visible=age<1.35;
      food[i].position.set(x,1.47-age*.092,.14-i*.12);
    });
    bubbles.forEach((bubble,i)=>{
      bubble.position.set(.49+.03*Math.cos(seconds*2+i),.85+(seconds*.21+i*.26)%.61,.15);
    });
  }
  swim(0);
  const target=tank.localToWorld(new T.Vector3(0,1.13,.4));
  return {target,swim,feed:seconds=>{fed=seconds;swim(seconds);}};
}
