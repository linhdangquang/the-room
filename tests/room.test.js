import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { handAngles, labelPositions } from '../src/room.js';

test('Explore separates closely spaced labels on a landscape phone', () => {
  const points=[{x:306,y:213},{x:318,y:126},{x:232,y:152},{x:277,y:144},{x:350,y:148},{x:213,y:120}];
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
  assert.equal(hour,-3.5*Math.PI/6);
  assert.ok(Math.abs(minute+Math.PI)<1e-10);
  assert.deepEqual(handAngles('00:00'),handAngles('12:00'));
});

test('the lamp export includes both arms and the bulb used by the scene', async () => {
  const bytes = readFileSync(new URL('../public/lamp.glb',import.meta.url));
  const {scene} = await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'');
  for(const name of ['base','bulb','shade','joint_0','joint_1']) {
    assert.ok(scene.getObjectByName(name)?.isMesh,name);
  }
});
