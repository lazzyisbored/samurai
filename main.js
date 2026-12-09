import * as THREE from "./vendor/three.module.min.js"
import { makeWorld } from "./world.js"
import { walkingMode } from "./walk.js"

const canvas = document.getElementById("view")
const controls = document.getElementById("controls")
const status = document.getElementById("status")
const angleButtons = [...controls.querySelectorAll("[data-angle]")]
const walkButton = document.getElementById("walk")
const walkHelp = document.querySelector(".walk-help")
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)")

const views = {
  oblique: { yaw: .64, pitch: .82, zoom: 1.21 },
  front: { yaw: .03, pitch: .71, zoom: 1.26 },
}
const aim = new THREE.Vector3(-1.26, .87, -.03)
const distance = 28
const requested = { ...views.oblique }
const current = { ...views.oblique }
const pointers = new Map()
let renderer
let camera
let scene
let world
let walk
let press
let frameID = 0
let previousTime = 0
let animationTime = 0

function lightWorld() {
  scene.add(new THREE.HemisphereLight(0xeaf5ff, 0xb9ae91, 1.87))
  const sun = new THREE.DirectionalLight(0xffedd5, 2.87)
  sun.position.set(-10, 17, 12)
  sun.target.position.set(-.8, 0, -.9)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.camera.left = -17
  sun.shadow.camera.right = 17
  sun.shadow.camera.top = 20
  sun.shadow.camera.bottom = -19
  sun.shadow.camera.near = 1
  sun.shadow.camera.far = 54
  sun.shadow.normalBias = .024
  sun.shadow.bias = -.00018
  scene.add(sun, sun.target)
  const bounce = new THREE.DirectionalLight(0xc3e1ee, .51)
  bounce.position.set(8, 7, -10)
  scene.add(bounce)
}

function updateCamera() {
  const aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight)
  const height = Math.max(7.82, 5.82 / Math.max(aspect, .1)) / current.zoom
  camera.left = -height * aspect
  camera.right = height * aspect
  camera.top = height
  camera.bottom = -height
  camera.position.set(
    aim.x + Math.sin(current.yaw) * Math.cos(current.pitch) * distance,
    aim.y + Math.sin(current.pitch) * distance,
    aim.z + Math.cos(current.yaw) * Math.cos(current.pitch) * distance,
  )
  camera.lookAt(aim)
  camera.updateProjectionMatrix()
}

function resize() {
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6))
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
  updateCamera()
}

function markPreset(name) {
  for (const button of angleButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.angle === name))
  }
}

function changePreset(name) {
  const target = views[name]
  const fullTurn = Math.PI * 2
  const swing = THREE.MathUtils.euclideanModulo(target.yaw - current.yaw + Math.PI, fullTurn) - Math.PI
  Object.assign(requested, target, { yaw: current.yaw + swing })
  markPreset(name)
}

function orbit(dx, dy) {
  requested.yaw -= dx
  requested.pitch = THREE.MathUtils.clamp(requested.pitch + dy, .44, 1.35)
  markPreset("")
}

function zoom(amount) {
  requested.zoom = THREE.MathUtils.clamp(requested.zoom * amount, .64, 2.6)
  markPreset("")
}

function pinchDistance() {
  const [a, b] = pointers.values()
  return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0
}

function wireControls() {
  for (const button of angleButtons) button.addEventListener("click", () => changePreset(button.dataset.angle))
  document.getElementById("reset").addEventListener("click", () => changePreset("oblique"))
  walkButton.addEventListener("click", () => {
    const active = walk.toggle()
    walkButton.setAttribute("aria-pressed", String(active))
    walkHelp.hidden = !active
    renderer.shadowMap.needsUpdate = true
    if (active) canvas.focus()
  })

  canvas.addEventListener("pointerdown", event => {
    if (event.pointerType === "mouse" && event.button !== 0) return
    canvas.setPointerCapture(event.pointerId)
    press = pointers.size === 0 ? { id: event.pointerId, x: event.clientX, y: event.clientY } : undefined
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
  })
  canvas.addEventListener("pointermove", event => {
    const prior = pointers.get(event.pointerId)
    if (!prior) return
    const width = pinchDistance()
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
    if (walk.active && press) {
      if (Math.hypot(event.clientX - press.x, event.clientY - press.y) < 5) return
      press = undefined
    }
    if (width > 4) {
      zoom(pinchDistance() / width)
    } else if (pointers.size === 1) {
      orbit((event.clientX - prior.x) * .0057, (event.clientY - prior.y) * .0049)
    }
  })
  canvas.addEventListener("pointerup", event => {
    if (press?.id === event.pointerId && walk.active) {
      const bounds = canvas.getBoundingClientRect()
      walk.choose((event.clientX - bounds.left) * 2 / bounds.width - 1,
        1 - (event.clientY - bounds.top) * 2 / bounds.height, camera)
    }
    press = undefined
    pointers.delete(event.pointerId)
  })
  for (const eventName of ["pointercancel", "lostpointercapture"]) {
    canvas.addEventListener(eventName, event => {
      if (press?.id === event.pointerId) press = undefined
      pointers.delete(event.pointerId)
    })
  }
  canvas.addEventListener("wheel", event => {
    event.preventDefault()
    const scale = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 20
      : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? canvas.clientHeight : 1
    zoom(Math.exp(-event.deltaY * scale * .00125))
  }, { passive: false })
  canvas.addEventListener("keyup", event => walk.key(event, false))
  canvas.addEventListener("blur", () => walk.clearKeys())
  window.addEventListener("blur", () => walk.clearKeys())
  canvas.addEventListener("keydown", event => {
    if (walk.key(event, true)) {
      event.preventDefault()
      return
    }
    const actions = {
      ArrowLeft: () => orbit(-.18, 0),
      ArrowRight: () => orbit(.18, 0),
      ArrowUp: () => orbit(0, .10),
      ArrowDown: () => orbit(0, -.10),
      "+": () => zoom(1.12),
      "=": () => zoom(1.12),
      "-": () => zoom(1 / 1.12),
      Home: () => changePreset("oblique"),
    }
    if (!Object.hasOwn(actions, event.key)) return
    event.preventDefault()
    actions[event.key]()
  })
}

function moveWorld(time) {
  world.water.uniforms.time.value = time
  for (const [index, boat] of world.boats.entries()) {
    const swell = time * .93 + index * 1.73
    boat.position.y = -.195 + Math.sin(swell) * .038
    boat.rotation.z = Math.cos(swell * .81) * .028
    boat.rotation.x = Math.sin(swell * .91) * .017
  }
  for (const [index, bird] of world.birds.entries()) {
    const phase = time * (.20 + index * .1) + index * 4
    bird.position.set(-8.96 - index * 3.68 + Math.sin(phase) * .58,
      -.278 + .007 * Math.sin(time * 3 + index), 1.00 + index * 4.0 + Math.cos(phase) * .58)
    bird.rotation.y = Math.PI * .56 + Math.sin(phase) * .68 + index * 2.2
  }
}

function frame(time) {
  const elapsed = previousTime ? Math.min(.07, (time - previousTime) / 1000) : .016
  previousTime = time
  if (!reduceMotion.matches) animationTime += elapsed
  const easing = reduceMotion.matches ? 1 : 1 - Math.exp(-elapsed * 12)
  for (const key of ["yaw", "pitch", "zoom"]) current[key] += (requested[key] - current[key]) * easing
  moveWorld(animationTime)
  walk.update(elapsed, current.yaw, reduceMotion.matches)
  updateCamera()
  renderer.render(scene, camera)
  frameID = requestAnimationFrame(frame)
}

function unavailable(message) {
  status.textContent = message
  status.hidden = false
  controls.hidden = true
  canvas.removeAttribute("data-ready")
}

async function start() {
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" })
  } catch (error) {
    console.error(error)
    unavailable("WebGL 2 tidak tersedia. Coba buka dengan peramban yang mendukung akselerasi grafis.")
    return
  }
  await document.fonts.ready
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = .98
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  scene = new THREE.Scene()
  scene.background = new THREE.Color(0x779e94)
  scene.fog = new THREE.FogExp2(0x9aaea2, .0046)
  camera = new THREE.OrthographicCamera(-10, 10, 8, -8, .10, 130)
  lightWorld()
  world = makeWorld(scene)
  walk = walkingMode(scene, world.seated, world.footShadow)

  canvas.addEventListener("webglcontextlost", event => {
    event.preventDefault()
    cancelAnimationFrame(frameID)
    unavailable("Grafis terputus. Diorama akan dimuat kembali saat koneksi grafis pulih.")
  })
  canvas.addEventListener("webglcontextrestored", () => {
    renderer.shadowMap.needsUpdate = true
    status.hidden = true
    controls.hidden = false
    canvas.dataset.ready = "true"
    previousTime = 0
    frameID = requestAnimationFrame(frame)
  })
  window.addEventListener("resize", resize)
  wireControls()
  moveWorld(0)
  resize()
  renderer.shadowMap.needsUpdate = true
  renderer.render(scene, camera)
  canvas.dataset.ready = "true"
  controls.hidden = false
  status.hidden = true
  frameID = requestAnimationFrame(frame)
}

start().catch(error => {
  console.error(error)
  unavailable("Diorama gagal dimuat. Muat ulang halaman untuk mencoba lagi.")
})
