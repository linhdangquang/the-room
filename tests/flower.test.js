import { strict as assert } from 'node:assert';
import test from 'node:test';
import { buildFlowerMesh } from '../src/flower.js';

test('the flower fits the viewport and the 16-bit triangle index buffer', () => {
  const { vertices, indices, stride } = buildFlowerMesh();
  const count = vertices.length / stride;
  assert(count > 0 && count <= 65536);
  assert(vertices.every(Number.isFinite));
  assert(indices.length > 0 && indices.length % 3 === 0);
  assert(indices.every(index => index < count));

  for (let i = 0; i < vertices.length; i += stride) {
    const radius = Math.hypot(vertices[i], vertices[i + 1], vertices[i + 2]);
    assert(radius < 450, 'a rotation could clip the mesh');
  }
});

test('the six pinwheel blades repeat at equal angles around the bead', () => {
  const { vertices, stride } = buildFlowerMesh();
  const surface = vertices.length / 7; // Six blades and one centre.
  const sin = Math.sin(Math.PI / 3);
  for (let i = 0; i < 5 * surface; i += stride) {
    const x = vertices[i], y = vertices[i + 1];
    assert(Math.abs(vertices[i + surface] - (.5 * x - sin * y)) < .001);
    assert(Math.abs(vertices[i + surface + 1] - (sin * x + .5 * y)) < .001);
    assert.equal(vertices[i + surface + 2], vertices[i + 2]);
  }
});
