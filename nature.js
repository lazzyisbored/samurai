import * as THREE from "./vendor/three.module.min.js"
import { makeRandom, painted } from "./textures.js"
import { group, mesh, oval, rod, surface, tile } from "./modeling.js"

const moss = surface(0x4f6435)
const bark = surface(0x9e7351)
const barkLight = surface(0xb6875b)
const smallBark = surface(0x81704a)
const white = surface(0xffedcb)
const yellow = surface(0xe3a83c)
const rust = surface(0xbe6c33)
const black = surface(0x263338)

const canopyGeometry = new THREE.IcosahedronGeometry(1, 2)
const vertices = canopyGeometry.getAttribute("position")
for (let i = 0; i < vertices.count; i++) {
  const x = vertices.getX(i)
  const y = vertices.getY(i)
  const z = vertices.getZ(i)
  const ripple = 1 + Math.sin(x * 10 + z * 5) * Math.cos(y * 9 - x * 5) * .09
  vertices.setXYZ(i, x * ripple, y * ripple, z * ripple)
}
canopyGeometry.computeVertexNormals()

const leafGeometry = new THREE.BufferGeometry()
leafGeometry.setAttribute("position", new THREE.Float32BufferAttribute([
  0, -.02, -.65, -.36, 0, -.28, -.45, .01, .05, -.25, .04, .42,
  0, .02, .68, .26, .05, .42, .45, .03, .07, .33, 0, -.3, 0, .14, .02,
], 3))
leafGeometry.setIndex([8, 1, 0, 8, 2, 1, 8, 3, 2, 8, 4, 3, 8, 5, 4, 8, 6, 5, 8, 7, 6, 8, 0, 7])
leafGeometry.computeVertexNormals()
const leafMaterial = surface(0xffffff, { side: THREE.DoubleSide, roughness: .94 })
const canopyMaterials = [0x386a53, 0x548050, 0x63916e, 0x417866, 0x79944e, 0x8d9955, 0x568b68].map(color => surface(color))

export class Planting {
  constructor(seed) {
    this.random = makeRandom(seed)
    this.leaves = []
  }

  cluster(parent, at, radii, colors, quantity, size, solid = true) {
    if (solid) {
      const canopy = mesh(parent, canopyGeometry, canopyMaterials[colors[0]], at)
      canopy.scale.set(...radii.map(radius => radius * .84))
    }
    const [x, y, z] = at
    for (let i = 0; i < quantity; i++) {
      const vertical = this.random() * 2 - 1
      const angle = this.random() * Math.PI * 2
      const horizontal = Math.sqrt(1 - vertical * vertical)
      const distance = .55 + this.random() * .53
      const ox = Math.cos(angle) * horizontal
      const oz = Math.sin(angle) * horizontal
      const spot = [x + ox * radii[0] * distance, y + vertical * radii[1] * distance, z + oz * radii[2] * distance]
      const normal = [ox, .5 + vertical * .75, oz]
      const color = canopyMaterials[colors[Math.floor(this.random() * colors.length)]].color.clone()
      color.multiplyScalar(.91 + this.random() * .24 + vertical * .09)
      this.leaves.push({ spot, normal, color, angle: this.random() * Math.PI * 2, size: size * (.59 + this.random() * .62) })
    }
  }

  tree(parent, x, y, z, height, slim = false) {
    const radius = slim ? .12 : .29
    rod(parent, slim ? smallBark : bark, [x, y, z], [x + .13, y + height * .72, z - .08], radius, radius * .43)
    const spread = slim ? .59 : .94
    for (let branch = 0; branch < 6; branch++) {
      const angle = branch * 2.4 + .4
      const dx = Math.cos(angle) * spread * (.65 + this.random() * .58)
      const dz = Math.sin(angle) * spread * (.75 + this.random() * .28)
      const dy = height * (.61 + this.random() * .26)
      rod(parent, slim ? smallBark : barkLight, [x, y + dy * .61, z],
        [x + dx * .93, y + dy, z + dz * .95], radius * (slim ? .60 : .34), radius * .15)
      this.cluster(parent, [x + dx, y + dy + .29, z + dz],
        [spread * .83, spread * (slim ? 1.03 : .96), spread * .81],
        slim ? [1, 4, 6, 2] : [0, 3, 6, 2], slim ? 145 : 272, slim ? .15 : .275, !slim)
    }
    this.cluster(parent, [x + .16, y + height - .08, z - .08],
      [spread * .92, spread * 1.04, spread * .91], slim ? [6, 1, 4] : [6, 0, 3, 2], 231, slim ? .15 : .295, !slim)
    if (!slim) {
      for (let root = 0; root < 5; root++) {
        const angle = root * Math.PI * .4 + .27
        rod(parent, bark, [x + Math.cos(angle) * .57, y + .045, z + Math.sin(angle) * .54],
          [x + .04, y + .56, z], .095, .17)
      }
      for (let i = 0; i < 7; i++) {
        const angle = i * .86
        const sliver = oval(parent, barkLight, [x + Math.cos(angle) * .25, y + .65 + i * .15, z + Math.sin(angle) * .26], [.038, .32, .04])
        sliver.rotation.z = .08 * (i - 3)
      }
    }
  }

  shrub(parent, x, y, z, size, palette = [1, 4, 6]) {
    this.cluster(parent, [x, y + size * .32, z], [size, size * .58, size * .75], palette, 80, size * .37)
  }

  flowers(parent, x, y, z, count, height = .37, accent = white) {
    for (let i = 0; i < count; i++) {
      const px = x + (this.random() - .5) * .71
      const pz = z + (this.random() - .5) * .71
      const stemHeight = height * (.60 + this.random() * .68)
      const tx = px + (this.random() - .5) * .19
      const tz = pz + (this.random() - .5) * .14
      rod(parent, moss, [px, y, pz], [tx, y + stemHeight, tz], .015, .008, 5)
      const head = group(parent, [tx, y + stemHeight, tz], this.random() * Math.PI)
      head.rotation.x = .14 + this.random() * .55
      for (let petal = 0; petal < 5; petal++) {
        const a = petal * Math.PI * .4
        const object = oval(head, accent, [Math.cos(a) * .07, 0, Math.sin(a) * .07], [.071, .026, .044])
        object.rotation.y = -a
      }
      oval(head, yellow, [0, .022, 0], [.048, .021, .048])
    }
  }

  finish(parent) {
    const plantMesh = new THREE.InstancedMesh(leafGeometry, leafMaterial, this.leaves.length)
    plantMesh.castShadow = true
    plantMesh.receiveShadow = true
    const transform = new THREE.Object3D()
    const up = new THREE.Vector3(0, 1, 0)
    const facing = new THREE.Vector3()
    for (const [index, leaf] of this.leaves.entries()) {
      transform.position.set(...leaf.spot)
      transform.scale.setScalar(leaf.size)
      transform.quaternion.setFromUnitVectors(up, facing.set(...leaf.normal).normalize())
      transform.rotateY(leaf.angle)
      transform.updateMatrix()
      plantMesh.setMatrixAt(index, transform.matrix)
      plantMesh.setColorAt(index, leaf.color)
    }
    plantMesh.computeBoundingSphere()
    parent.add(plantMesh)
  }
}

export function waterSurface(parent) {
  const look = new THREE.ShaderMaterial({
    uniforms: { time: { value: 0 } },
    vertexShader: `
      varying vec2 waterPosition;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        waterPosition = worldPosition.xz;
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,
    fragmentShader: `
      uniform float time;
      varying vec2 waterPosition;

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 v = f * f * (3.0 - 2.0 * f);
        float a = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5453);
        float b = fract(sin(dot(i + vec2(1, 0), vec2(127.1, 311.7))) * 43758.5453);
        float c = fract(sin(dot(i + vec2(0, 1), vec2(127.1, 311.7))) * 43758.5453);
        float d = fract(sin(dot(i + vec2(1, 1), vec2(127.1, 311.7))) * 43758.5453);
        return mix(mix(a, b, v.x), mix(c, d, v.x), v.y);
      }

      void main() {
        vec2 p = waterPosition;
        float t = time * .66;
        float swells = sin(p.y * 11.2 - p.x * 1.4 + sin(p.x * 6.0 + t) * .8 + t);
        float crossWave = sin(p.x * 9.5 + p.y * 8.8 + cos(p.y * 3.8 - t) - t * .87);
        float turbulence = noise(p * 2.5 + vec2(t * .05, 0.0));
        float shallows = smoothstep(-11.8, -4.8, p.x);
        vec3 sea = mix(vec3(.033, .26, .34), vec3(.051, .32, .32), shallows);
        sea += vec3(.015, .030, .022) * sin(p.y * .9 + cos(p.x) * .7);
        sea += vec3(.028, .078, .052) * turbulence;
        float ripple = smoothstep(.82, 1.0, swells * .62 + crossWave * .38);
        float glints = ripple * smoothstep(.33, .83, noise(p * 11.2 - vec2(t * .12, 0.)));
        sea += vec3(.057, .113, .121) * glints;
        float lace = cos(p.y * 31.5 + p.x * 15.2 + cos(p.x * 19.0 + t) * 1.3)
                   * sin(p.y * 23.2 - p.x * 27.1 + sin(p.y * 19.3 - t) * 1.5);
        float speckle = noise(p * 43.0 + vec2(t * .1, -t * .2)) - .5;
        sea += vec3(.079, .058, .021) * speckle * (.51 + shallows * .52);
        sea += vec3(.068, .073, .022) * smoothstep(.61, .95, lace) * (.42 + shallows * .53);
        float shore = smoothstep(-5.45, -4.74, p.x);
        sea -= vec3(.03, .16, .14) * shore;
        float quayWave = exp(-abs(p.x + 4.81 + .045 * sin(p.y * 8.0 + t * 1.5)) * 38.0);
        sea += vec3(.13, .18, .14) * quayWave * (.32 + turbulence * .58);
        gl_FragColor = vec4(sea, 1.0);
        #include <colorspace_fragment>
      }
    `,
  })
  tile(parent, look, [-29.72, -.29, 0], 50, 100)
  return look
}

export function waterPlants(parent, x, z, seed) {
  const random = makeRandom(seed)
  const leaves = [0x437779, 0x468177, 0x417474, 0x54897a].map(color =>
    surface(color, { side: THREE.DoubleSide, roughness: .54 }))
  const geometry = new THREE.CircleGeometry(1, 12, .27, Math.PI * 1.85)
  for (let i = 0; i < 28; i++) {
    const width = .033 + random() * .104
    const lily = mesh(parent, geometry, leaves[i % leaves.length],
      [x + (random() - .5) * 1.72, -.283 + random() * .008, z + (random() - .5) * 1.4], false)
    lily.rotation.set(-Math.PI / 2, 0, random() * Math.PI * 2)
    lily.scale.set(width, width * .78, 1)
  }
}

export function floatingBird(parent) {
  const drake = group(parent)
  oval(drake, white, [0, .10, -.05], [.19, .125, .30])
  oval(drake, white, [0, .19, .15], [.105, .13, .11])
  oval(drake, white, [0, .265, .23], [.102, .099, .115])
  oval(drake, rust, [0, .235, .329], [.064, .029, .079])
  oval(drake, white, [0, .16, -.26], [.073, .055, .13]).rotation.x = .37
  for (const side of [-1, 1]) {
    oval(drake, black, [side * .083, .281, .263], [.014, .015, .013])
    const wing = oval(drake, surface(0xe3d5b8), [side * .141, .132, -.095], [.055, .070, .20])
    wing.rotation.x = .14
  }
  const wakeMaterial = new THREE.MeshBasicMaterial({
    map: painted(128, 128, (ctx, w, h) => {
      for (let ring = 1; ring <= 3; ring++) {
        ctx.strokeStyle = "rgba(204, 238, 220, " + (.48 - ring * .10) + ")"
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.arc(w / 2, h / 2, 17 + 14 * ring, .23, Math.PI - .23)
        ctx.stroke()
      }
    }),
    transparent: true, depthWrite: false,
  })
  tile(drake, wakeMaterial, [0, .002, -.27], 1.38, 1.36, Math.PI)
  return drake
}
