import * as THREE from "./vendor/three.module.min.js"
import { makeWorld } from "./world.js"
import { makeRider } from "./ride.js"

const canvas = document.getElementById("view")
const status = document.getElementById("status")
const controls = document.getElementById("controls")
const pad = document.getElementById("direction-pad")
const play = document.getElementById("play")
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)")
const directions = {
  w: "w", arrowup: "w", a: "a", arrowleft: "a", s: "s", arrowdown: "s", d: "d", arrowright: "d",
}
const held = new Map()
const motion = { forward: false, back: false, steer: 0, cruise: false }
const startEye = new THREE.Vector3(-1.70, 5.23, 12.25)
const startView = new THREE.Vector3(-.62, -.68, -16.2)
const offset = new THREE.Vector3()
const translation = new THREE.Vector3()
let scene, renderer, camera, water, rider, start, frameID, previousTime
let time = 0

function syncPlay() {
  play.setAttribute("aria-pressed", String(motion.cruise))
  play.textContent = motion.cruise ? "Jeda" : "Mulai jalan"
}

function resize() {
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.55))
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
  camera.aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight)
  camera.fov = camera.aspect < .9 ? 56 : 42
  camera.updateProjectionMatrix()
}

function paintSky() {
  const background = document.createElement("canvas")
  background.width = 4
  background.height = 256
  const ctx = background.getContext("2d")
  const fill = ctx.createLinearGradient(0, 0, 0, background.height)
  fill.addColorStop(0, "#64addf")
  fill.addColorStop(.44, "#9bd1e2")
  fill.addColorStop(1, "#c1d6cd")
  ctx.fillStyle = fill
  ctx.fillRect(0, 0, background.width, background.height)
  const sky = new THREE.CanvasTexture(background)
  sky.colorSpace = THREE.SRGBColorSpace
  return sky
}

function wireControls() {
  play.addEventListener("click", () => {
    motion.cruise = !motion.cruise
    syncPlay()
    canvas.focus({ preventScroll: true })
  })
  document.getElementById("reset").addEventListener("click", () => {
    held.clear()
    motion.cruise = false
    rider.reset()
    offset.set(0, 0, 0)
    syncPlay()
    canvas.focus({ preventScroll: true })
  })
  window.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const direction = directions[event.key.toLowerCase()]
    if (!direction) return
    event.preventDefault()
    held.set(event.code || event.key, direction)
  })
  window.addEventListener("keyup", event => held.delete(event.code || event.key))
  window.addEventListener("blur", () => held.clear())
  for (const button of pad.querySelectorAll("[data-walk-key]")) {
    button.addEventListener("pointerdown", event => {
      button.setPointerCapture(event.pointerId)
      held.set(event.pointerId, button.dataset.walkKey)
    })
    for (const name of ["pointerup", "pointercancel", "lostpointercapture"]) {
      button.addEventListener(name, event => held.delete(event.pointerId))
    }
  }
}

function follow(elapsed) {
  const position = rider.root.position
  translation.set((position.x - start.x) * .96, position.y - start.y, (position.z - start.z) * .98)
  offset.lerp(translation, reduceMotion.matches ? 1 : 1 - Math.exp(-elapsed * 3.8))
  camera.position.copy(startEye).add(offset)
  camera.lookAt(startView.x + offset.x, startView.y + offset.y, startView.z + offset.z)
}

function frame(now) {
  const elapsed = previousTime ? Math.min((now - previousTime) / 1000, .11) : .016
  previousTime = now
  const keys = new Set(held.values())
  motion.forward = keys.has("w")
  motion.back = keys.has("s")
  motion.steer = Number(keys.has("d")) - Number(keys.has("a"))
  if (!reduceMotion.matches) time += elapsed
  rider.update(elapsed, motion, time, !reduceMotion.matches)
  water.uniforms.time.value = time
  follow(elapsed)
  renderer.render(scene, camera)
  frameID = requestAnimationFrame(frame)
}

function loadingError(message) {
  status.textContent = message
  status.hidden = false
  controls.hidden = true
  pad.hidden = true
  canvas.removeAttribute("data-ready")
}

async function main() {
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" })
  } catch (error) {
    console.error(error)
    loadingError("Aktifkan WebGL 2 untuk bermain.")
    return
  }
  await document.fonts.ready
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.08
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  scene = new THREE.Scene()
  scene.background = paintSky()
  scene.fog = new THREE.FogExp2(0xa8c7c5, .0061)
  scene.add(new THREE.HemisphereLight(0xe5f4f9, 0xb3b392, 1.57))
  const sun = new THREE.DirectionalLight(0xffedd0, 2.70)
  sun.position.set(-22, 28, -13)
  sun.target.position.set(1, 0, -16)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 43, bottom: -42, near: 1, far: 94 })
  sun.shadow.normalBias = .055
  sun.shadow.bias = -.00026
  scene.add(sun, sun.target)
  camera = new THREE.PerspectiveCamera(42, 1, .14, 545)
  water = makeWorld(scene)
  rider = makeRider(scene)
  start = rider.root.position.clone()
  wireControls()
  resize()
  follow(1)
  renderer.shadowMap.needsUpdate = true
  renderer.render(scene, camera)
  const ready = () => {
    status.hidden = true
    controls.hidden = false
    pad.hidden = false
    canvas.dataset.ready = "true"
  }
  canvas.addEventListener("webglcontextlost", event => {
    event.preventDefault()
    cancelAnimationFrame(frameID)
    loadingError("Grafis terputus. Permainan akan lanjut saat grafis pulih.")
  })
  canvas.addEventListener("webglcontextrestored", () => {
    previousTime = 0
    renderer.shadowMap.needsUpdate = true
    ready()
    frameID = requestAnimationFrame(frame)
  })
  addEventListener("resize", resize)
  ready()
  frameID = requestAnimationFrame(frame)
}

main().catch(error => {
  console.error(error)
  loadingError("Pemandangan gagal dimuat. Muat ulang halaman untuk mencoba lagi.")
})
