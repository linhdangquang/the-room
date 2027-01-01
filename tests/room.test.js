import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { labelPositions, catWalk } from '../src/room.js';
import { handAngles } from '../src/clock.js';

test('the cat walk starts and ends on the bed and stays inside the room', () => {
  const start=catWalk(0), end=catWalk(1), mid=catWalk(.48);
  assert.ok(Math.abs(start.x-1.95)<1e-6 && Math.abs(start.z-1.12)<1e-6);
  assert.ok(Math.abs(end.x-1.95)<1e-6 && Math.abs(end.y-.35)<1e-6);
  assert.ok(mid.x<.55 && mid.z>1.2 && mid.y<.1);
  let prev=start;
  for(let i=1;i<=300;i++){
    const p=catWalk(i/300);
    assert.ok(p.x>0 && p.x<3 && p.z>0 && p.z<2.5 && p.y>=.05 && p.y<=.4+.39*p.lift);
    if (p.x>1.24) assert.ok(p.y>=.35, 'paws must clear the cushion');
    assert.ok(Math.abs(p.rot-prev.rot)<.21,'no abrupt rotation');
    assert.ok(Math.hypot(p.x-prev.x,p.y-prev.y,p.z-prev.z)<.1,'no teleporting');
    prev=p;
  }
  assert.ok(Math.abs(end.rot-start.rot-2*Math.PI)<1e-6);
});

test('Explore separates closely spaced labels on a landscape phone', () => {
  const points=[{x:306,y:213},{x:318,y:126},{x:232,y:152},{x:277,y:144},{x:350,y:148},{x:213,y:120},{x:285,y:180},{x:370,y:104}];
  const labels=labelPositions(points,568,320);
  for (const [i,label] of labels.entries()) {
    assert.ok(label.x>=62 && label.x<=506 && label.y>=65 && label.y<=250);
    for (const other of labels.slice(0,i)) {
      assert.ok(Math.abs(other.x-label.x)>=116 || Math.abs(other.y-label.y)>=35);
    }
  }
});

test('wall clock advances the hour hand between hours', () => {
  const [hour, minute] = handAngles('15:30');
  assert.equal(hour,3.5*Math.PI/6);
  assert.ok(Math.abs(minute-Math.PI)<1e-10);
  const [h,m,s]=handAngles('15:30:15');
  assert.ok(h>hour && m>minute);
  assert.ok(Math.abs(s-Math.PI/2)<1e-10);
  assert.deepEqual(handAngles('00:00'),handAngles('12:00'));
});

test('the lamp export includes both arms and the bulb used by the scene', async () => {
  const bytes = readFileSync(new URL('../public/lamp.glb',import.meta.url));
  const {scene} = await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'');
  for(const name of ['base','bulb','shade','joint_0','joint_1']) {
    assert.ok(scene.getObjectByName(name)?.isMesh,name);
  }
});
