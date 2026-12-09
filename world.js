import * as THREE from "./vendor/three.module.min.js"
import { batchStatic, box, cable, decals, group, mesh, oval, panel, rod, round, surface, tile } from "./modeling.js"
import { makeRandom, painted } from "./textures.js"
import { Planting } from "./nature.js"

const { smoothstep, lerp } = THREE.MathUtils
const limit = (value, low, high) => Math.max(low, Math.min(high, value))
export const roadLimits = { near: 18, far: -54 }
export const fork = -3.35

export function lane(z, branch = false) {
  const depth = -z
  const mainX = .1 + .63 * Math.sin((z + 11) * .09) + .22 * Math.max(0, depth - 3) + 6.2 * smoothstep(depth, 7, 38) + 1.55 * smoothstep(depth, 8, 17)
  const mainY = -.036 * (12 - z) + 2.9 * smoothstep(depth, 12, 63)
  const split = smoothstep(depth, -fork, 17.5)
  return branch
    ? { x: mainX - split * (13.2 + Math.max(0, depth - 17) * .35), y: mainY - split * (.50 + Math.max(0, depth - 12) * .21), w: 1.87 }
    : { x: mainX, y: mainY, w: 2.58 }
}

export function roadAt(x, z) {
  const main = lane(z)
  const lower = lane(z, true)
  return z < fork && Math.abs(x - lower.x) < Math.abs(x - main.x) ? lower : main
}

export function terrainHeight(x, z) {
  const road = roadAt(x, z)
  const off = Math.abs(x - road.x)
  const east = Math.max(0, x - lane(z).x - 2.5)
  const west = Math.max(0, lane(z, z < fork).x - x - 2)
  const plateau = .52 * east + Math.sin(x * .19 + z * .083) * (1 + east * .08)
  const bank = Math.min(15, west * .74)
  const roll = Math.sin(z * .21 + x * .38) * .43 + Math.sin(x * .54 - z * .17) * .25
  return road.y + (plateau - bank + roll) * smoothstep(off, road.w + .12, road.w + 4.6)
}

function brushTexture() {
  return painted(512, 512, (ctx, w, h) => {
    const rand = makeRandom(590)
    ctx.fillStyle = "#d4d6c6"
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 9200; i++) {
      const x = rand() * w
      const y = rand() * h
      ctx.fillStyle = ["#f4e2ab2b", "#657c562a", "#e4d7ac34", "#526a6532", "#c8ceac49"][i % 5]
      ctx.fillRect(x, y, 3 + rand() * 17, .55 + rand() * 2.5)
    }
  })
}

function hills(parent, brush) {
  const geometry = new THREE.PlaneGeometry(134, 176, 204, 230)
  geometry.rotateX(-Math.PI / 2)
  geometry.translate(7, 0, -45)
  const positions = geometry.attributes.position
  const uv = geometry.attributes.uv
  const rand = makeRandom(31)
  const colors = []
  const dark = new THREE.Color(0x427849)
  const fresh = new THREE.Color(0x89aa62)
  const earth = new THREE.Color(0xabaa70)
  const color = new THREE.Color()
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i)
    const z = positions.getZ(i)
    const y = terrainHeight(x, z)
    positions.setY(i, y)
    const broad = .49 + Math.sin(x * .31 + Math.cos(z * .12)) * .20 + Math.cos(z * .42 + x * .15) * .14
    color.copy(dark).lerp(fresh, limit(broad + rand() * .23, 0, 1))
    if (Math.abs(x - roadAt(x, z).x) < 4.7) color.lerp(earth, .30)
    if (y < -7.8) color.lerp(earth, .25)
    colors.push(color.r, color.g, color.b)
    uv.setXY(i, x / 11, z / 11)
  }
  geometry.computeVertexNormals()
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3))
  return mesh(parent, geometry, surface(0xffffff, { map: brush, vertexColors: true }), undefined, false)
}

function roadRibbon(parent, branch, from, to, offset, width, material, elevation = .045) {
  const vertices = []
  const indices = []
  const uvs = []
  const count = Math.ceil((from - to) / .31)
  for (let i = 0; i <= count; i++) {
    const z = lerp(from, to, i / count)
    const track = lane(z, branch)
    for (const side of [-1, 1]) {
      const x = track.x + offset + side * width / 2
      vertices.push(x, track.y + elevation, z)
      uvs.push(x / 7, z / 7)
    }
    if (i) {
      const p = (i - 1) * 2
      indices.push(p, p + 1, p + 2, p + 1, p + 3, p + 2)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3))
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return mesh(parent, geometry, material, undefined, false)
}

function roads(parent, brush) {
  const asphalt = surface(0x8f9587, { map: brush })
  const lower = surface(0x77897f, { map: brush })
  const shoulder = surface(0xc4c1a1, { map: brush })
  const paint = surface(0xe0dcc3, { map: brush })
  for (const branch of [false, true]) {
    const first = branch ? fork - .1 : 27
    const road = lane(first, branch)
    roadRibbon(parent, branch, first, -93, 0, (road.w + .27) * 2, shoulder, .039)
    roadRibbon(parent, branch, first, -93, 0, road.w * 2, branch ? lower : asphalt, branch ? .055 : .068)
  }
  for (const [branch, first, side, offset] of [[false, 24, 1, 2.40], [false, 24, -1, 2.41], [true, -7.4, -1, 1.72]]) {
    for (let z = first; z > -62; z -= 1.45) {
      if (!branch && side < 0 && z < fork - .45 && z > fork - 9.7) continue
      roadRibbon(parent, branch, z, z - 1.04, offset * side, .09, paint, .084)
    }
  }
  const iron = surface(0x505c53)
  for (const [x, z] of [[.20, -9.4], [1.01, -9.43], [5.29, -17]]) {
    round(parent, iron, [x, roadAt(x, z).y + .078, z], .24, .24, .023, 18).castShadow = false
  }
}

function sea(parent) {
  const water = new THREE.ShaderMaterial({
    uniforms: { time: { value: 0 } },
    vertexShader: `
      varying vec3 p;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        p = world.xyz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
    fragmentShader: `
      uniform float time;
      varying vec3 p;
      void main() {
        float depth = smoothstep(18.0, 210.0, -p.z);
        vec3 color = mix(vec3(.075,.39,.48), vec3(.075,.29,.49), depth);
        float wave = sin(p.z * 1.4 + sin(p.x * .11) * .075 + time * .35);
        float streak = sin(p.z * 2.4 + sin(p.x * .12) * .45 - time * .23);
        color += vec3(.023,.072,.093) * wave * (.17 + depth * .26);
        color += vec3(.075,.09,.10) * smoothstep(.89, .998, streak) * (.06 + .19 * depth);
        float mist = smoothstep(185.0, 430.0, -p.z);
        color = mix(color, vec3(.21,.49,.66), mist);
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }`,
  })
  tile(parent, water, [-156, -9.6, -228], 640, 620)
  return water
}

function distantCoast(parent) {
  const rand = makeRandom(822)
  for (let layer = 0; layer < 3; layer++) {
    const geometry = new THREE.BufferGeometry()
    const positions = []
    const indices = []
    const distance = -365 + layer * 43
    for (let i = 0; i <= 120; i++) {
      const x = -260 + i * 3
      const profile = Math.sin(i * .095 + layer) * 6 + Math.sin(i * .23 + layer * 2) * 3 + Math.sin(i * .46) * 1.2
      const y = (layer === 2 ? -7 : 1) + profile * (layer === 2 ? .14 : .58)
      positions.push(x, -9.69, distance, x, y + rand() * .40, distance)
      if (i) {
        const p = (i - 1) * 2
        indices.push(p, p + 2, p + 1, p + 1, p + 2, p + 3)
      }
    }
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3))
    geometry.setIndex(indices)
    mesh(parent, geometry, new THREE.MeshBasicMaterial({ color: [0x96aabd, 0x7e9db0, 0x708d98][layer], side: THREE.DoubleSide }),
      undefined, false)
  }
}

const ivory = surface(0xf2e5c9)
const trim = surface(0xbdb496)
const shade = surface(0x768b72)
const shutters = surface(0x4f6850)
const glass = surface(0x435c5d, { roughness: .53 })
const iron = surface(0x424e45)
const terracotta = [0xa96048, 0xbc7252, 0xc1825d, 0xad7256].map(color => surface(color, { side: THREE.DoubleSide }))

function opening(parent, x, y, z, width, height) {
  box(parent, trim, [x, y, z], [width + .14, height + .14, .12])
  box(parent, glass, [x, y, z + .065], [width, height, .061])
  box(parent, shutters, [x, y, z + .108], [.052, height, .047])
  box(parent, shutters, [x, y, z + .110], [width, .057, .047])
  box(parent, ivory, [x, y - height / 2 - .091, z + .068], [width + .235, .102, .224])
  for (const side of [-1, 1]) {
    box(parent, shutters, [x + side * (width / 2 + .130), y, z + .104], [.20, height, .071])
  }
}

function house(parent, x, z, width, depth, height, color, yaw = 0, small = false) {
  const y = terrainHeight(x, z)
  const home = group(parent, [x, y - .046, z], yaw)
  const plaster = surface(color)
  box(home, plaster, [0, height / 2 - .68, 0], [width, height + 1.36, depth])
  const roof = height + width * .24
  const eave = width * .54
  const length = depth * .56
  const ends = new THREE.BufferGeometry()
  ends.setAttribute("position", new THREE.Float32BufferAttribute([
    -width / 2, height, depth / 2, width / 2, height, depth / 2, 0, roof, depth / 2,
    width / 2, height, -depth / 2, -width / 2, height, -depth / 2, 0, roof, -depth / 2,
  ], 3))
  ends.computeVertexNormals()
  mesh(home, ends, plaster)
  for (const side of [-1, 1]) {
    const roofing = new THREE.BufferGeometry()
    roofing.setAttribute("position", new THREE.Float32BufferAttribute([
      0, roof, -length, side * eave, height - .08, -length,
      side * eave, height - .08, length, 0, roof, length,
    ], 3))
    roofing.setIndex([0, 1, 2, 0, 2, 3])
    roofing.computeVertexNormals()
    mesh(home, roofing, terracotta[small ? 3 : 1])
    for (let i = 0; i < Math.ceil(depth * 4); i++) {
      const row = -length + (i + .5) * depth * 1.12 / Math.ceil(depth * 4)
      rod(home, terracotta[i % 4], [0, roof + .037, row], [side * eave, height - .028, row], .040, .042, 7)
    }
    rod(home, shade, [side * eave, height - .095, -length], [side * eave, height - .095, length], .074)
  }
  rod(home, terracotta[2], [0, roof + .04, -length], [0, roof + .04, length], .091)
  box(home, ivory, [-width * .19, roof - .12, -depth * .13], [.36, .86, .36])
  for (const side of [-1, 1]) {
    opening(home, side * width * .27, height * .60, depth / 2 + .016, width * .20, height * .215)
  }
  box(home, shade, [.05, .77, depth / 2 + .028], [.78, 1.54, .090])
  if (!small) {
    const right = group(home, [width / 2, 0, 0], Math.PI / 2)
    for (const at of [-depth * .26, depth * .24]) opening(right, at, height * .62, .023, .71, .99)
    box(right, ivory, [depth * .21, height * .47, .41], [1.62, .16, .91])
    for (let i = 0; i < 7; i++) {
      const at = depth * .21 - .75 + i * .25
      rod(right, iron, [at, height * .47, .82], [at, height * .47 + .52, .82], .024)
    }
    rod(right, iron, [depth * .21 - .79, height * .47 + .52, .82],
      [depth * .21 + .79, height * .47 + .52, .82], .039)
  }
  return home
}

function directionsSign(parent, x, z, yaw) {
  const base = terrainHeight(x, z)
  const sign = group(parent, [x, base, z], yaw)
  rod(sign, iron, [0, -.03, 0], [0, 2.31, 0], .048)
  const boards = [[2.15, "Valle  ↑", "#bc8f9e"], [1.85, "Costa  ←", "#e0c18b"], [1.55, "Borgo  →", "#cca05e"]]
  for (const [y, words, bg] of boards) {
    const material = decals(painted(192, 52, (ctx, w, h) => {
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, w, h)
      ctx.strokeStyle = "#645a48"
      ctx.lineWidth = 4
      ctx.strokeRect(2, 2, w - 4, h - 4)
      ctx.fillStyle = "#3d4639"
      ctx.font = "bold 27px Georgia"
      ctx.textBaseline = "middle"
      ctx.fillText(words, 16, 28)
    }))
    box(sign, trim, [0, y, 0], [1.03, .256, .045])
    panel(sign, material, [0, y, .026], 1.03, .256)
  }
}

function utility(parent) {
  const cedar = surface(0x8d7f5b)
  const positions = [[-4.48, 3.61, 11.1], [2.5, -15, 7.5], [9.6, -24, 5.8], [15.4, -39, 5.2], [21, -54, 5.0]]
  const attach = []
  for (const [x, z, h] of positions) {
    const y = terrainHeight(x, z)
    const leaning = .18
    rod(parent, cedar, [x, y - .15, z], [x + leaning, y + h, z], .100, .068, 8)
    rod(parent, iron, [x - .38 + leaning, y + h - .43, z], [x + .40 + leaning, y + h - .43, z], .036)
    for (const shift of [-.25, .02, .27]) {
      round(parent, ivory, [x + leaning + shift, y + h - .353, z], .037, .049, .13, 8)
    }
    if (z < 0) {
      cable(parent, iron, [[x, y + h - 1.25, z], [x + .54, y + h - .61, z], [x + 1.16, y + h - .53, z]], .041, 10)
      oval(parent, ivory, [x + 1.16, y + h - .55, z], [.25, .061, .113])
    }
    attach.push([x + leaning, y + h - .29, z])
  }
  for (let i = 1; i < attach.length; i++) {
    const a = attach[i - 1]
    const b = attach[i]
    for (const offset of [-.25, .02, .27]) {
      cable(parent, iron, [[a[0] + offset, a[1], a[2]],
        [(a[0] + b[0]) / 2 + offset, (a[1] + b[1]) / 2 - .95, (a[2] + b[2]) / 2],
        [b[0] + offset, b[1], b[2]]], .013, 20)
    }
  }
}

function village(parent, planting) {
  house(parent, -.59, -15.5, 5.24, 4.32, 5.0, 0xffefd6, -.29)
  house(parent, -.12, -21.4, 3.3, 3.3, 3.25, 0xe8cc8b, -.20, true)
  house(parent, -9.1, -18.6, 3.4, 3.4, 2.78, 0xdec8aa, .22, true)
  house(parent, -13.5, -21.5, 2.9, 2.72, 2.66, 0xe1b69e, .04, true)
  house(parent, -16.9, -26.5, 3.16, 3.28, 2.32, 0xf2e0af, .17, true)
  house(parent, -15.3, -10.2, 3.1, 3.16, 2.35, 0xe5d8b1, .29, true)
  house(parent, 12.2, -20.3, 6.15, 4.65, 4.82, 0xd6bd89, -.25)
  house(parent, 15.78, -36.3, 3.22, 3.36, 2.54, 0xe1caab, -.18, true)
  house(parent, 23.5, -47.5, 3.75, 3.66, 2.83, 0xe1c49b, -.12, true)
  const rand = makeRandom(438)
  for (let i = 0; i < 38; i++) {
    const x = -50 + rand() * 39
    const z = -45 - rand() * 70
    if (terrainHeight(x, z) < -9.0 || Math.abs(x - roadAt(x, z).x) < 3.5) continue
    house(parent, x, z, .7 + rand() * 1.5, 1 + rand() * 1.6, .67 + rand() * 1.16,
      [0xe5c99d, 0xe4d8b3, 0xe1ad8e, 0xe1d8ad][i % 4], rand() * .6, true)
  }

  const plaster = surface(0xb4b294)
  for (let i = 0; i < 12; i++) {
    const x = -2.15 + i * .49
    const z = -12.58 - i * .089
    const root = terrainHeight(x, z)
    box(parent, plaster, [x, root + .28, z], [.50, .86, .29])
    if (i % 3 === 0) box(parent, ivory, [x, root + .56, z], [.18, 1.26, .37])
    if (i % 2 === 0) planting.shrub(parent, x, root + .005, z + .39, .46 + rand() * .18, [1, 2, 4])
  }
  directionsSign(parent, 6.64, -10.6, -.13)
  directionsSign(parent, -.55, -11.53, .22)
  for (const [x, z, h] of [[-7.02, 3.59, 8.62], [-8.8, 1.4, 4.5], [-10.5, -15.0, 5.1], [2.7, -18.84, 3.48],
    [9.9, -16.07, 4.2], [11.8, -29.6, 4.8], [15.4, -24.5, 6.15], [21.3, -35.4, 5.1], [21.9, -50.7, 6.8]]) {
    planting.tree(parent, x, terrainHeight(x, z), z, h, x === -10.5)
  }
  for (const [x, z] of [[-3.5, 4.2], [-3.05, -.0], [-1.07, -11.3], [6.8, -10.2], [5.0, -6.7], [9.5, -15.7]]) {
    planting.flowers(parent, x, terrainHeight(x, z) + .03, z, 7, .42)
  }
}

function meadow(parent) {
  const random = makeRandom(964)
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute("position", new THREE.Float32BufferAttribute([
    -.075, 0, 0, .06, 0, 0, .084, .27, .015, -.005, .60, .031,
    -.10, 0, .025, .032, .22, .063, -.14, .43, .066,
    .005, 0, .005, .135, .20, -.035, .215, .43, -.115,
  ], 3))
  geometry.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 7, 8, 9])
  geometry.computeVertexNormals()
  const grass = new THREE.InstancedMesh(geometry, surface(0xffffff, { side: THREE.DoubleSide }), 8200)
  const colors = [0x738c4a, 0x8b9f55, 0xa9ad67, 0x588253, 0x688b48, 0xb0ae72].map(color => new THREE.Color(color))
  const transform = new THREE.Object3D()
  let count = 0
  for (let i = 0; i < 13500 && count < grass.count; i++) {
    const x = -24 + random() * 62
    const z = 17 - random() * 82
    const road = roadAt(x, z)
    const y = terrainHeight(x, z)
    if (y < -9.27 || Math.abs(x - road.x) < road.w + .36) continue
    if ((x > -3.0 && x < 2.4 && z < -12 && z > -24) || (x > 8.5 && x < 15.8 && z < -17.8 && z > -23.8)) continue
    transform.position.set(x, y - .02, z)
    transform.rotation.y = random() * Math.PI * 2
    const size = .37 + random() * .84
    transform.scale.set(size * 1.25, size, size)
    transform.updateMatrix()
    grass.setMatrixAt(count, transform.matrix)
    grass.setColorAt(count, colors[i % colors.length])
    count++
  }
  grass.count = count
  grass.receiveShadow = true
  grass.computeBoundingSphere()
  parent.add(grass)
}

function ridgeTrees(parent) {
  const random = makeRandom(729)
  const geometry = new THREE.IcosahedronGeometry(1, 1)
  const plants = new THREE.InstancedMesh(geometry, surface(0xffffff), 550)
  const transform = new THREE.Object3D()
  const tones = [0x426d48, 0x577b50, 0x608155, 0x537652].map(color => new THREE.Color(color))
  let count = 0
  for (let i = 0; i < 1100 && count < plants.count; i++) {
    const x = 10 + random() * 59
    const z = -24 - random() * 112
    const terrain = terrainHeight(x, z)
    if (terrain < -8 || x < lane(z).x + 4) continue
    const size = .65 + random() * 1.83
    transform.position.set(x, terrain + size * .68, z)
    transform.scale.set(size, size * 1.06, size)
    transform.rotation.y = random() * Math.PI
    transform.updateMatrix()
    plants.setMatrixAt(count, transform.matrix)
    plants.setColorAt(count, tones[i % tones.length])
    count++
  }
  plants.count = count
  plants.computeBoundingSphere()
  parent.add(plants)
}

export function makeWorld(scene) {
  const fixed = group(scene)
  const water = sea(scene)
  distantCoast(fixed)
  const brush = brushTexture()
  brush.wrapS = brush.wrapT = THREE.RepeatWrapping
  hills(fixed, brush)
  roads(fixed, brush)
  meadow(fixed)
  ridgeTrees(fixed)
  const planting = new Planting(86401)
  village(fixed, planting)
  utility(fixed)
  planting.finish(fixed)
  batchStatic(fixed)
  return water
}
