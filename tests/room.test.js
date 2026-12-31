import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { handAngles } from '../src/room.js';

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
