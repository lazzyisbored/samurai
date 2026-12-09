import * as THREE from "./vendor/three.module.min.js"

const cube = new THREE.BoxGeometry()
const globe = new THREE.SphereGeometry(1, 18, 12)
const roundShapes = new Map()
const roundedBoxes = new Map()
const yAxis = new THREE.Vector3(0, 1, 0)

export function surface(color, parameters = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: .8, ...parameters })
}

export function group(parent, position = [0, 0, 0], yaw = 0) {
  const object = new THREE.Group()
  object.position.set(...position)
  object.rotation.y = yaw
  parent.add(object)
  return object
}

export function mesh(parent, geometry, material, position = [0, 0, 0], shadows = true) {
  const object = new THREE.Mesh(geometry, material)
  object.position.set(...position)
  object.castShadow = shadows
  object.receiveShadow = true
  parent.add(object)
  return object
}

export function box(parent, material, position, dimensions) {
  const object = mesh(parent, cube, material, position)
  object.scale.set(...dimensions)
  return object
}

export function softBox(parent, material, position, dimensions, radius) {
  const name = [...dimensions, radius].join(",")
  if (!roundedBoxes.has(name)) {
    const [width, height, depth] = dimensions
    const bevel = Math.min(radius, depth * .22)
    const x = width / 2 - bevel
    const y = height / 2 - bevel
    const innerRadius = Math.min(radius, x, y) * .7
    const outline = new THREE.Shape()
    outline.moveTo(-x + innerRadius, -y)
    outline.lineTo(x - innerRadius, -y)
    outline.quadraticCurveTo(x, -y, x, -y + innerRadius)
    outline.lineTo(x, y - innerRadius)
    outline.quadraticCurveTo(x, y, x - innerRadius, y)
    outline.lineTo(-x + innerRadius, y)
    outline.quadraticCurveTo(-x, y, -x, y - innerRadius)
    outline.lineTo(-x, -y + innerRadius)
    outline.quadraticCurveTo(-x, -y, -x + innerRadius, -y)
    const geometry = new THREE.ExtrudeGeometry(outline, {
      depth: depth - 2 * bevel, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 3, steps: 1,
    })
    geometry.translate(0, 0, -(depth - 2 * bevel) / 2)
    roundedBoxes.set(name, geometry)
  }
  return mesh(parent, roundedBoxes.get(name), material, position)
}

export function oval(parent, material, position, radius) {
  const object = mesh(parent, globe, material, position)
  object.scale.set(...radius)
  return object
}

export function round(parent, material, position, top, bottom, height, sides = 16) {
  const key = [top / bottom, sides].join(",")
  if (!roundShapes.has(key)) {
    roundShapes.set(key, new THREE.CylinderGeometry(top / bottom, 1, 1, sides))
  }
  const object = mesh(parent, roundShapes.get(key), material, position)
  object.scale.set(bottom, height, bottom)
  return object
}

export function rod(parent, material, from, to, radius, top = radius, sides = 10) {
  const start = new THREE.Vector3(...from)
  const difference = new THREE.Vector3(...to).sub(start)
  const object = round(parent, material, start.clone().addScaledVector(difference, .5).toArray(),
    top, radius, difference.length(), sides)
  object.quaternion.setFromUnitVectors(yAxis, difference.normalize())
  return object
}

export function panel(parent, material, position, width, height, rotation = 0) {
  const object = mesh(parent, new THREE.PlaneGeometry(width, height), material, position, false)
  object.rotation.y = rotation
  return object
}

export function tile(parent, material, position, width, length, turn = 0) {
  const object = panel(parent, material, position, width, length)
  object.rotation.set(-Math.PI / 2, 0, turn)
  return object
}

export function ring(parent, material, position, radius, tube, rotation = [0, 0, 0], sides = 32) {
  const object = mesh(parent, new THREE.TorusGeometry(radius, tube, 8, sides), material, position)
  object.rotation.set(...rotation)
  return object
}

export function cable(parent, material, points, radius = .012, segments = 24) {
  const curve = new THREE.CatmullRomCurve3(points.map(point => new THREE.Vector3(...point)))
  return mesh(parent, new THREE.TubeGeometry(curve, segments, radius, 6, false), material)
}

export function decals(texture, parameters = {}) {
  return new THREE.MeshStandardMaterial({ map: texture, transparent: true, depthWrite: false, roughness: .9, ...parameters })
}

export function batchStatic(root) {
  root.updateMatrixWorld(true)
  const common = new Map()
  root.traverse(object => {
    if (!object.isMesh || object.isInstancedMesh || object.material.transparent || Array.isArray(object.material)) return
    const key = [object.geometry.id, object.material.id, object.castShadow, object.receiveShadow].join(",")
    if (!common.has(key)) common.set(key, [])
    common.get(key).push(object)
  })
  const inverseRoot = root.matrixWorld.clone().invert()
  const transform = new THREE.Matrix4()
  for (const objects of common.values()) {
    if (objects.length < 4) continue
    const [first] = objects
    const copies = new THREE.InstancedMesh(first.geometry, first.material, objects.length)
    copies.castShadow = first.castShadow
    copies.receiveShadow = first.receiveShadow
    for (const [index, object] of objects.entries()) {
      copies.setMatrixAt(index, transform.multiplyMatrices(inverseRoot, object.matrixWorld))
      object.removeFromParent()
    }
    copies.computeBoundingSphere()
    root.add(copies)
  }
}
