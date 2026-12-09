import * as THREE from "./vendor/three.module.min.js"
import { ring, surface } from "./modeling.js"
import { passenger } from "./props.js"
import { pavingTop } from "./world.js"

const start = new THREE.Vector2(-.39, 1.95)
const origin = new THREE.Vector2()
const minX = -2.12
const maxX = 3.06
const minZ = 1.89
const maxZ = 5.30

function groundHeight(x, z) {
  return x < .70 && z < 3.40 ? pavingTop : 0
}

const directions = {
  arrowup: [0, -1], w: [0, -1],
  arrowdown: [0, 1], s: [0, 1],
  arrowleft: [-1, 0], a: [-1, 0],
  arrowright: [1, 0], d: [1, 0],
}

export function walkingMode(scene, seated, footShadow) {
  const { actor, legs } = passenger(scene, start.x, pavingTop, start.y, true)
  actor.visible = false
  actor.traverse(object => { object.castShadow = false })
  actor.scale.setScalar(1.12)
  const marker = ring(scene, surface(0xf7ddab, { emissive: 0x664b22, emissiveIntensity: .22 }),
    [0, .035, 0], .173, .016, [-Math.PI / 2, 0, 0], 24)
  marker.castShadow = false
  marker.visible = false
  const position = start.clone()
  const target = start.clone()
  const step = new THREE.Vector2()
  const ray = new THREE.Raycaster()
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
  const paving = new THREE.Plane(new THREE.Vector3(0, 1, 0), -pavingTop)
  const point = new THREE.Vector3()
  const held = new Set()
  let stride = 0
  let height = pavingTop

  return {
    get active() { return actor.visible },
    toggle() {
      actor.visible = !actor.visible
      seated.visible = !actor.visible
      footShadow.visible = actor.visible
      held.clear()
      target.copy(position)
      marker.visible = false
      return actor.visible
    },
    clearKeys() { held.clear() },
    key(event, down) {
      const key = event.key.toLowerCase()
      if (!actor.visible || !Object.hasOwn(directions, key)) return false
      if (down) {
        held.add(key)
        marker.visible = false
      } else {
        held.delete(key)
      }
      return true
    },
    choose(x, y, camera) {
      if (!actor.visible) return
      ray.setFromCamera({ x, y }, camera)
      if (!ray.ray.intersectPlane(paving, point)) return
      if (!groundHeight(point.x, point.z) && !ray.ray.intersectPlane(ground, point)) return
      if (point.x < minX || point.x > maxX || point.z < minZ || point.z > maxZ) return
      target.set(point.x, point.z)
      marker.position.set(point.x, groundHeight(point.x, point.z) + .027, point.z)
      marker.visible = true
    },
    update(elapsed, yaw, reducedMotion) {
      if (!actor.visible) return
      if (held.size) {
        step.set(0, 0)
        for (const key of held) {
          const [x, z] = directions[key]
          step.x += x
          step.y += z
        }
        step.normalize().rotateAround(origin, -yaw).multiplyScalar(elapsed * 2.05)
      } else {
        step.subVectors(target, position).clampLength(0, elapsed * 1.78)
      }

      const previousX = position.x
      const previousZ = position.y
      position.add(step)
      position.x = THREE.MathUtils.clamp(position.x, minX, maxX)
      position.y = THREE.MathUtils.clamp(position.y, minZ, maxZ)
      step.set(position.x - previousX, position.y - previousZ)
      if (held.size) target.copy(position)

      const length = step.length()
      if (length > .0001) {
        stride += length * 10
        const facing = Math.atan2(step.x, step.y)
        const turn = Math.atan2(Math.sin(facing - actor.rotation.y), Math.cos(facing - actor.rotation.y))
        actor.rotation.y += reducedMotion ? turn : turn * Math.min(1, elapsed * 13)
      } else {
        marker.visible = false
      }
      for (const [index, leg] of legs.entries()) {
        const swing = index ? 1 : -1
        leg.rotation.x = length > .0001 && !reducedMotion ? Math.sin(stride) * .30 * swing : 0
      }
      height = THREE.MathUtils.damp(height, groundHeight(position.x, position.y), 15, elapsed)
      footShadow.position.set(position.x, groundHeight(position.x, position.y) + .005, position.y)
      actor.position.set(position.x, height + (length && !reducedMotion ? Math.abs(Math.sin(stride)) * .022 : 0), position.y)
    },
  }
}
