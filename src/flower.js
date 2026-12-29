// Each row is a pair of points on the two edges of a petal, from root to tip.
// Z bends each petal out of the plane and weaves it over its neighbours.
const petalCount = 6;
const petal = [
  [0, 0, 0, 0, 0, 0],
  [-32, 78, 36, 78, 54, -52],
  [-61, 151, 60, 107, 146, -94],
  [-112, 208, 85, 83, 276, -74],
  [-174, 242, 68, -9, 350, -8],
  [-234, 263, 57, -177, 324, 70],
  [-268, 280, 82, -268, 280, 82],
];

const vertex = `#version 300 es
uniform vec2 angle;
layout(location=0) in vec3 position;
layout(location=1) in vec3 across;
layout(location=2) in vec3 along;
layout(location=3) in vec2 uv;
out vec3 normal;
out vec3 tangent;
out vec2 coord;

vec3 turn(vec3 p) {
  vec2 s = sin(angle), c = cos(angle);
  // Spin around the bead, then tilt the whole wheel in depth.
  p.xy = mat2(c.x,-s.x,s.x,c.x) * p.xy;
  p.yz = mat2(c.y,-s.y,s.y,c.y) * p.yz;
  return p;
}

void main() {
  vec3 p = turn(position);
  p.xy *= 1. - .15 * abs(sin(angle.y));
  gl_Position = vec4(p.xy / 450., -p.z / 500., 1.);
  normal = normalize(turn(cross(across, along)));
  tangent = normalize(turn(across));
  coord = uv;
}`;

const fragment = `#version 300 es
precision highp float;
in vec3 normal;
in vec3 tangent;
in vec2 coord;
out vec4 color;

void main() {
  vec3 n = normalize(normal);
  if (n.z < 0.) n = -n;
  float u = coord.x, v = coord.y;
  vec3 t = normalize(tangent);
  float tip = smoothstep(.79,.98,v);
  float edge = pow(abs(u*2.-1.), 14.);
  float phase = 94.25*u + 1.7*t.z + .4*sin(15.*u);
  float flutes = (1. - edge) * (1. - tip) * step(0.,v) * (1. - smoothstep(2.,6.,fwidth(phase)));
  float rib = (.65*sin(phase) - .25*sin(2.*phase)) * flutes;
  vec3 facet = normalize(n + t * .24 * rib);
  vec3 r = reflect(vec3(0.,0.,-1.), facet);

  // The ribs refract alternating bands of light and dark across the glass.
  float shade = .25 + .1*facet.y + .22*facet.z + .12*facet.x;
  float strip = exp(-16.*abs(r.y-.68)) + exp(-23.*abs(r.x+.82)) + exp(-12.*abs(r.y+.78));
  float glow = pow(max(0., dot(facet, normalize(vec3(-.44,.62,.8)))), 32.);
  float rim = pow(1. - abs(facet.z), 2.3);
  float frost = smoothstep(.12,.57, v) * (1.-.65*edge) * (1.-.6*tip) * smoothstep(-.15,.28,u);
  float caustic = smoothstep(-.14,.72, rib) * (.42 + .55*abs(t.z));
  float crest = exp(-185.*pow(abs(v-.62-.13*t.z),2.)) * (1.-edge);
  float gleam = exp(-26.*abs(r.z+.38));
  vec3 tint = mix(vec3(.0,.46,.58), vec3(.65,.76,.8), frost);
  vec3 light = vec3(.95,1.,1.);
  vec3 base = tint * (shade + caustic*.62 + rib*.17) + light * (
    .2*strip + glow*.44 + crest*.3 + rim*.68 + .08*edge + .16*tip);
  base += vec3(.04,.46,.57) * (edge + tip + 1. - frost) * (.6*gleam + .31*rim + .31*strip);
  base += light * (.11 + .3 * (tip + edge)) * exp(-21.*abs(r.x-.67));
  if (v < 0.) {
    base = tint * (.41 + .24*r.y) + light*(glow + strip*.34 + rim*.68 + gleam*.21);
  }
  color = vec4(base, 1.);
}`;

// Catmull-Rom interpolation keeps the rim smooth at the control points.
function section(rails, t) {
  const i = Math.floor(t);
  const a = rails[Math.max(0, i - 1)], b = rails[i];
  const c = rails[Math.min(i + 1, 6)], d = rails[Math.min(i + 2, 6)];
  const f = t - i;
  return b.map((x, k) => {
    const start = (c[k] - a[k]) / 2, end = (d[k] - x) / 2;
    return x + f * (start + f * ((3 - 2*f) * (c[k] - x) + (f - 2) * start + (f - 1) * end));
  });
}

function petalRing(rails, t) {
  const [x, y, z, X, Y, Z] = section(rails, t);
  const dx = X-x, dy = Y-y, dz = Z-z;
  const width = Math.hypot(dx, dy, dz);
  const next = section(rails, Math.min(6, t + .01));
  const prev = section(rails, Math.max(0, t - .01));
  const [a, b, c] = [0,1,2].map(i => next[i]-prev[i]+next[i+3]-prev[i+3]);
  const nx = dy*c-dz*b, ny = dz*a-dx*c, nz = dx*b-dy*a;
  const length = Math.hypot(nx, ny, nz) || 1;
  const lip = 31 * Math.exp(-3 * (6-t)) * Math.sqrt(6-t);
  return (theta) => {
    const u = .5 - .5 * Math.cos(theta);
    const s = width ? u - lip * Math.cos(theta) / width : u;
    const height = width * (.16 * Math.sin(u * Math.PI) + .09 * Math.exp(-65 * (u-.2)**2));
    const thickness = width * .065 + lip;
    const h = (height * .4 + thickness * Math.sin(theta)) / length;
    return [x + dx*s + h*nx, y + dy*s + h*ny, z + dz*s + h*nz + .6*height, u, t/6];
  };
}

function centreRing(v) {
  const radius = 44 * Math.sin(v * Math.PI);
  return (theta) => {
    const r = radius * (1 + .01*Math.cos(7*theta + 3*v));
    return [r * Math.cos(theta), r * Math.sin(theta), 21 + 59 * Math.cos(v * Math.PI), 0, -1];
  };
}

export function buildFlowerMesh() {
  const cols = 96, rows = 72;
  const stride = 11; // Position, two surface tangents and a UV pair.
  const count = (petalCount + 1) * cols;
  const vertices = new Float32Array(count * (rows + 1) * stride);
  const indices = new Uint16Array(count * rows * 6);
  let index = 0, offset = 0;
  function surface(ringAt) {
    for (let y = 0; y <= rows; y++) {
      const point = ringAt(y / rows);
      for (let x = 0; x < cols; x++) {
        const [px, py, pz, u, v] = point(x * 2 * Math.PI / cols);
        const a = offset + y * cols + x;
        vertices.set([px, py, pz], a * stride);
        vertices.set([u, v], a * stride + 9);
        if (y) {
          const b = x === cols - 1 ? a - x : a + 1;
          indices.set([a, b, a - cols, b, b - cols, a - cols], index);
          index += 6;
        }
      }
    }
    // Central differences use the nearest full ring at each pole.
    for (let y = 0; y <= rows; y++) {
      const row = offset + Math.max(1, Math.min(rows-1, y)) * cols;
      for (let x = 0; x < cols; x++) {
        const a = (offset + y * cols + x) * stride;
        const prev = row + (x + cols - 1) % cols, next = row + (x + 1) % cols;
        for (let i = 0; i < 3; i++) {
          vertices[a+3+i] = vertices[next*stride+i] - vertices[prev*stride+i];
          vertices[a+6+i] = vertices[(row+x+cols)*stride+i] - vertices[(row+x-cols)*stride+i];
        }
      }
    }
    offset += (rows+1)*cols;
  }
  for (let i = 0; i < petalCount; i++) {
    const angle = i * 2 * Math.PI / petalCount;
    const c = Math.cos(angle), s = Math.sin(angle);
    const rails = petal.map(([x,y,z,X,Y,Z]) => [
      c*x - s*y, s*x + c*y, z, c*X - s*Y, s*X + c*Y, Z,
    ]);
    surface(v => petalRing(rails, v * 6));
  }
  surface(centreRing);
  return { vertices, indices, stride };
}

/** @param {WebGL2RenderingContext} gl */
export function createFlower(gl) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program));
  }
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const { vertices, indices, stride } = buildFlowerMesh();
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  for (let i = 0; i < 4; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, i === 3 ? 2 : 3, gl.FLOAT, false, stride * 4, i * 12);
  }
  const angle = gl.getUniformLocation(program, 'angle');
  return (spin, tilt) => {
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(angle, spin, tilt);
    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
  };
}
