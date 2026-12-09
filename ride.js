import * as THREE from "./vendor/three.module.min.js"
import { group, oval, rod, softBox, surface, tile } from "./modeling.js"
import { painted } from "./textures.js"
import { scooter } from "./props.js"
import { fork, lane, roadAt, roadLimits } from "./world.js"

const { damp, clamp } = THREE.MathUtils
const startZ = .35
const startX = lane(startZ).x + .92

export function makeRider(scene) {
  const root = group(scene)
  const bike = scooter(root, 0, 0, 0, 0xb43f30)
  const navy = surface(0x344e54)
  const teal = surface(0x507d75)
  const mint = surface(0x84aa99)
  const jacket = surface(0xdfd1a0)
  const denim = surface(0x496271)
  const boot = surface(0x3e443d)
  const skin = surface(0xc58f68)
  const helmet = surface(0x4c5350)
  oval(bike, denim, [0, .792, -.38], [.19, .13, .22])
  const body = group(bike, [0, .80, -.36])
  oval(body, jacket, [0, .22, .04], [.208, .277, .143]).rotation.x = .15
  const backpack = softBox(body, teal, [0, .193, -.119], [.32, .36, .165], .048)
  backpack.rotation.x = -.16
  softBox(body, mint, [0, .156, -.212], [.247, .15, .052], .021)
  for (const side of [-1, 1]) {
    rod(body, navy, [side * .104, .317, -.167], [side * .122, .014, -.210], .017)
    rod(bike, denim, [side * .115, .816, -.4], [side * .222, .637, -.031], .104, .073)
    rod(bike, denim, [side * .222, .637, -.031], [side * .182, .445, .142], .073, .054)
    oval(bike, boot, [side * .188, .433, .192], [.072, .059, .107])
    rod(bike, jacket, [side * .163, 1.171, -.262], [side * .276, .981, -.034], .075, .058)
    rod(bike, jacket, [side * .276, .981, -.034], [side * .317, 1.036, .259], .059, .041)
    oval(bike, skin, [side * .322, 1.039, .302], [.047, .051, .062])
  }
  const head = group(body, [0, .49, .116])
  oval(head, skin, [0, -.014, .029], [.137, .137, .142])
  oval(head, helmet, [0, .059, -.014], [.165, .157, .166])
  oval(head, navy, [0, .017, .118], [.143, .050, .071])
  const shadow = tile(scene, new THREE.MeshBasicMaterial({
    map: painted(64, 64, (ctx, w, h) => {
      const fill = ctx.createRadialGradient(w / 2, h / 2, 3, w / 2, h / 2, w / 2)
      fill.addColorStop(0, "#29332bc4")
      fill.addColorStop(.45, "#29332b63")
      fill.addColorStop(1, "#29332b00")
      ctx.fillStyle = fill
      ctx.fillRect(0, 0, w, h)
    }),
    transparent: true, depthWrite: false,
  }), [startX, 0, startZ], 1.2, 2.32)
  root.traverse(object => { object.castShadow = false })

  let speed = 0
  let angle = Math.PI
  function reset() {
    speed = 0
    angle = Math.PI
    root.position.set(startX, lane(startZ).y + .07, startZ)
    root.rotation.set(0, angle, 0)
    bike.rotation.z = 0
  }
  reset()

  return {
    root,
    reset,
    update(elapsed, motion, time, animate) {
      const position = root.position
      const throttle = motion.forward ? 5.3 : motion.back ? -1.62 : motion.cruise ? 2.54 : 0
      speed = damp(speed, throttle, motion.back ? 9 : 4.2, elapsed)
      const oldX = position.x
      const oldZ = position.z
      const branch = oldZ < fork
        && Math.abs(oldX - lane(oldZ, true).x) + .08 < Math.abs(oldX - lane(oldZ).x)
      const z = clamp(oldZ - speed * elapsed, roadLimits.far, roadLimits.near)
      const steer = motion.steer * elapsed * Math.min(3.05, Math.abs(speed))
      const centered = oldX + lane(z, branch).x - lane(oldZ, branch).x + steer
      const road = roadAt(centered, z)
      const x = clamp(centered, road.x - road.w + .25, road.x + road.w - .25)
      const distance = Math.hypot(x - oldX, z - oldZ)
      if (distance > .0004) {
        const heading = Math.atan2((x - oldX) * Math.sign(speed || 1), (z - oldZ) * Math.sign(speed || 1))
        angle += Math.atan2(Math.sin(heading - angle), Math.cos(heading - angle)) * Math.min(1, elapsed * 6.2)
      }
      root.rotation.y = angle
      root.rotation.x = damp(root.rotation.x, distance > .001 ? (lane(z - .1, branch).y - lane(z + .1, branch).y) * 5 : 0, 7, elapsed)
      bike.rotation.z = damp(bike.rotation.z, motion.steer * -.14, 7, elapsed)
      const trail = animate ? Math.sin(time * 15) * Math.min(.016, distance * .22) : 0
      head.rotation.y = damp(head.rotation.y, motion.steer * .24, 6, elapsed)
      body.position.y = .80 + trail * .7
      position.set(x, road.y + .07 + trail, z)
      shadow.position.set(x, road.y + .085, z)
      shadow.rotation.z = -angle
    },
  }
}
