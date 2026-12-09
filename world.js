import * as THREE from "./vendor/three.module.min.js"
import { asphaltTexture, lanePaint, makeRandom, painted, paverTexture, stopMarking } from "./textures.js"
import { batchStatic, box, cable, decals, group, mesh, ring, rod, round, surface, tile } from "./modeling.js"
import { boat, bicycle, busSign, kiosk, lights, passenger, planks, pole, scooter, shelter, shop, streetClutter } from "./props.js"
import { floatingBird, Planting, waterPlants, waterSurface } from "./nature.js"

const quay = -4.72
export const pavingTop = .223
const lime = surface(0xe6e8e1, { map: lanePaint() })
const stone = surface(0x93978e)
const curb = [0xa2a49a, 0x9d9f94, 0xa8a99e, 0xabad9d].map(color => surface(color))
const masonry = [0x747e76, 0x879188, 0x6c7873, 0x818a7e].map(color => surface(color))
const soil = surface(0x514a39)
const cedar = surface(0x876951)
const cedarEdge = surface(0xa07d5d)
const greenIron = surface(0x435e4b, { roughness: .61, metalness: .26 })
const bronze = surface(0x64695b, { metalness: .54 })
const deckNail = surface(0x676052, { metalness: .28 })
const shadow = new THREE.MeshBasicMaterial({
  map: painted(128, 128, (ctx, w, h) => {
    const gradient = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2)
    gradient.addColorStop(0, "rgba(38, 43, 35, .68)")
    gradient.addColorStop(.43, "rgba(38, 43, 35, .36)")
    gradient.addColorStop(1, "rgba(38, 43, 35, 0)")
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, w, h)
  }),
  transparent: true,
  depthWrite: false,
})

function tiling(texture, width, depth, widthUnit, depthUnit = widthUnit) {
  const map = texture.clone()
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.repeat.set(width / widthUnit, depth / depthUnit)
  return surface(0xffffff, { map, bumpMap: map, bumpScale: .008, roughness: .97 })
}

function paving(parent, texture, x, z, width, depth, edging = true) {
  box(parent, stone, [x, .075, z], [width, .188, depth])
  tile(parent, tiling(texture, width, depth, 2.72), [x, pavingTop, z], width, depth)
  if (edging) {
    for (const side of [-1, 1]) {
      const countX = Math.ceil(width / .82)
      for (let i = 0; i < countX; i++) {
        box(parent, curb[i % 4], [x - width / 2 + width / countX * (i + .5), .128, z + side * depth / 2],
          [width / countX - .024, .19, .121])
      }
      const countZ = Math.ceil(depth / .82)
      for (let i = 0; i < countZ; i++) {
        box(parent, curb[(i + 1) % 4], [x + side * width / 2, .128, z - depth / 2 + depth / countZ * (i + .5)],
          [.121, .19, depth / countZ - .023])
      }
    }
  }
}

function marks(parent, points, width = .079, material = lime) {
  for (let i = 0; i < points.length - 1; i++) {
    const [x1, z1] = points[i]
    const [x2, z2] = points[i + 1]
    const distance = Math.hypot(x2 - x1, z2 - z1)
    const piece = box(parent, material, [(x1 + x2) / 2, .013, (z1 + z2) / 2], [distance + width * .31, .021, width])
    piece.rotation.y = -Math.atan2(z2 - z1, x2 - x1)
    piece.castShadow = false
  }
}

function road(parent, pavingMap) {
  const width = 47
  const depth = 94
  const asphalt = asphaltTexture()
  tile(parent, tiling(asphalt, width, depth, 5.5), [quay + width / 2, 0, 0], width, depth)
  paving(parent, pavingMap, -2.0, -.15, 5.40, 7.1)
  paving(parent, pavingMap, 14.33, .06, 15.86, 11.50)
  paving(parent, pavingMap, 10.60, -15.66, 30.63, 17.33)
  paving(parent, pavingMap, .49, 13.20, 10.40, 7.45)
  paving(parent, pavingMap, 14.525, 14.67, 16.25, 9.5)

  marks(parent, [[quay + .19, -4.03], [.38, -4.03], [.993, -3.47], [.993, 3.03], [.412, 3.728], [-4.38, 3.728],
    [-4.42, 7.71], [-3.99, 8.36], [5.55, 8.36], [6.22, 7.66], [6.22, -5.15], [5.56, -5.88],
    [-3.82, -5.88], [-4.39, -5.38], [-4.43, -4.12]])
  marks(parent, [[6.67, 6.25], [6.67, 9.12], [7.17, 9.61], [16, 9.61]])
  marks(parent, [[-4.44, -6.56], [1.74, -6.56], [2.15, -7.0], [16., -7.0]])
  marks(parent, [[7.1, -6.66], [15.9, -6.66], [16.48, -6.09], [16.48, -3.50]])
  marks(parent, [[-3.33, 5.87], [-1.63, 5.87]], .154)
  marks(parent, [[-.90, 5.87], [.27, 5.87]], .154)
  marks(parent, [[3.71, -5.16], [4.55, -5.16]], .131)
  marks(parent, [[-2.75, -5.14], [-1.86, -5.14]], .131)
  marks(parent, [[2.56, 5.87], [3.2, 5.45], [3.84, 5.87], [3.20, 6.32], [2.56, 5.87]], .101)
  marks(parent, [[1.64, -1.20], [4.53, -1.20]], .123)
  tile(parent, decals(stopMarking()), [3.41, .025, 1.67], .91, 2.74)
  for (let i = 0; i < 5; i++) {
    marks(parent, [[7.18 + i * .55, -9.06], [7.18 + i * .55, -8.13]], .27)
  }

  const manhole = group(parent, [4.79, .021, -3.34], -.37)
  round(manhole, bronze, [0, 0, 0], .34, .34, .026, 28)
  ring(manhole, stone, [0, .016, 0], .305, .012, [-Math.PI / 2, 0, 0], 28)
  for (let i = 0; i < 7; i++) {
    const angle = i * 2 * Math.PI / 7
    box(manhole, stone, [Math.cos(angle) * .18, .019, Math.sin(angle) * .18], [.030, .009, .077]).rotation.y = -angle
  }
  const tar = surface(0x454943)
  const random = makeRandom(951)
  for (let i = 0; i < 14; i++) {
    const x = random() * 9 - 2.95
    const z = i < 7 ? random() * 3 + 5.33 : -4.2 + random() * 9.4
    if (z < 4 && x < 1.3) continue
    marks(parent, [[x, z], [x + .065, z + .161], [x + .142, z + .227], [x + .127, z + .365]], .015, tar)
  }
}

function seafront(parent, planting) {
  box(parent, masonry[0], [quay + .07, -.27, 0], [.22, .55, 94])
  for (let i = 0; i < 58; i++) {
    const z = (i - 27) * .77
    box(parent, masonry[i % 4], [quay - .039, -.107, z], [.164, .217, .745])
    box(parent, curb[(i + 1) % 4], [quay - .023, .046, z + .028], [.247, .116, .754])
  }

  const deckMaterials = planks()
  for (let i = 0; i < 35; i++) {
    const x = quay - .16 - i * .29
    box(parent, deckMaterials[i % 5], [x, .052, -9.93], [.271, .206, 6.98 + Math.sin(i * .8) * .053])
    for (const z of [-12.72, -10.3, -7.4, -6.72]) {
      box(parent, deckNail, [x + .057, .156, z + (i % 3) * .016], [.023, .003, .023])
    }
  }
  box(parent, cedar, [-9.72, -.022, -6.46], [10.16, .198, .21])
  box(parent, cedar, [-14.77, .018, -10.00], [.195, .251, 7.19])
  for (let i = 0; i < 7; i++) {
    const x = quay - .3 - i * 1.6
    round(parent, cedar, [x, -.048, -6.61], .135, .149, .914, 13)
    round(parent, bronze, [x, .344, -6.61], .109, .118, .115)
    round(parent, greenIron, [x, -.10, -6.61], .154, .155, .089)
  }
  for (const x of [-13.65, -9.88, -6.21]) {
    round(parent, greenIron, [x, .251, -7.27], .11, .09, .25)
    round(parent, greenIron, [x, .402, -7.27], .161, .161, .085)
  }

  for (let i = 0; i < 7; i++) {
    const z = -3.12 + i * .995
    const planters = group(parent, [quay + .272, .105, z])
    const width = .630
    const depth = .944
    box(planters, cedar, [0, .296, 0], [width, .48, depth])
    box(planters, soil, [0, .544, 0], [width - .1, .022, depth - .08])
    for (const x of [-.305, .305]) box(planters, cedarEdge, [x, .531, 0], [.067, .061, depth])
    for (const edge of [-.447, .447]) box(planters, cedarEdge, [0, .531, edge], [width, .06, .062])
    for (const side of [-1, 1]) box(planters, cedarEdge, [side * .312, .225, 0], [.045, .054, depth])
    planting.cluster(parent, [quay + .29, .66, z], [.43, .28, .61], [1, 2, 4, 6], 122, .15)
    planting.cluster(parent, [quay - .027, .432, z + .01], [.30, .39, .54], [2, 4, 6], 96, .119, false)
    if (i % 2 === 0) planting.flowers(parent, quay + .25, .745, z, 4, .238)
  }

  for (const z of [5.93, 7.23, 8.54, 9.85, 11.16]) {
    rod(parent, greenIron, [quay + .16, .04, z], [quay + .16, .88, z], .047)
    round(parent, bronze, [quay + .16, .056, z], .097, .110, .069, 10)
    round(parent, greenIron, [quay + .16, .858, z], .058, .058, .074, 10)
  }
  for (const y of [.481, .834]) {
    rod(parent, greenIron, [quay + .16, y, 5.86], [quay + .16, y, 11.23], y > .6 ? .046 : .034)
  }
  pole(parent, -4.26, .055, 4.66)
  pole(parent, -3.63, .176, -8.1, true)
}

function shopDistrict(parent, planting) {
  shop(parent, 8.27, pavingTop, .82, -.72, {
    wallColor: 0xcfbf9e, roofColor: 0xa2ac7c, name: "小波商店", awningColor: 0xe2d4a9,
    width: 3.84, depth: 2.77, height: 3.08,
  })
  kiosk(parent, 7.31, pavingTop, 3.21, -.233)
  shop(parent, 11.52, pavingTop, -3.57, -.27, {
    wallColor: 0x98715c, roofColor: 0x73756a, name: "珈琲", awningColor: 0xb4a17c,
    width: 3.18, depth: 3.15, height: 3.86,
  })
  shop(parent, -.98, pavingTop, -10.03, -.08, {
    wallColor: 0xb99174, roofColor: 0x726754, name: "海辺の郵便", awningColor: 0x8c9b84,
    width: 4.32, depth: 3.36, height: 3.46,
  })
  shop(parent, 3.22, pavingTop, -10.53, .05, {
    wallColor: 0xcbc0a7, roofColor: 0x768663, name: "朝市", awningColor: 0xa48268,
    width: 3.36, depth: 3.63, height: 3.91,
  })
  shop(parent, 7.52, pavingTop, -10.56, .06, {
    wallColor: 0xa98a70, roofColor: 0x6e7a73, name: "船具", awningColor: 0x9ea070,
    width: 4.25, depth: 3.53, height: 3.58,
  })

  bicycle(parent, -.41, pavingTop, -7.31, 1.36, 0xd2a866)
  bicycle(parent, 1.28, pavingTop, -7.64, 1.57, 0x995f4d)
  bicycle(parent, 7.66, pavingTop, -3.42, .16, 0x789a89)
  for (const [x, z] of [[7.2, 1.16], [8.48, 3.12], [9.37, -1.06], [2.12, -8.42], [-2.28, -7.29]]) {
    round(parent, cedar, [x, pavingTop + .183, z], .301, .208, .356)
    round(parent, soil, [x, pavingTop + .356, z], .283, .283, .036)
    rod(parent, cedar, [x, pavingTop + .34, z], [x + .065, pavingTop + .99, z], .039, .018)
    planting.cluster(parent, [x + .03, pavingTop + .84, z], [.334, .60, .363], [0, 1, 6, 4], 116, .185)
  }
  planting.shrub(parent, 6.91, pavingTop + .09, 5.07, .83, [4, 5, 2])
  planting.shrub(parent, 6.71, pavingTop + .06, 4.71, .51, [2, 4, 6])
  planting.tree(parent, 3.82, pavingTop, -11.59, 4.78)
  planting.tree(parent, 9.53, pavingTop, 7.38, 4.02, true)
}

export function makeWorld(scene) {
  const fixed = group(scene)
  const water = waterSurface(scene)
  const pavers = paverTexture()
  const planting = new Planting(4581)

  road(fixed, pavers)
  seafront(fixed, planting)
  shopDistrict(fixed, planting)

  tile(fixed, shadow, [-.91, pavingTop + .004, .49], 3.72, 2.86)
  const waitingArea = shelter(fixed, -.96, pavingTop, .53)
  busSign(fixed, -2.78, pavingTop, 1.39)
  streetClutter(fixed, -3.52, pavingTop, 2.83)
  scooter(fixed, 3.44, -.23, -.25)
  tile(fixed, shadow, [3.45, .023, -.25], 1.76, 2.28)
  lights(fixed, -3.81, .48, pavingTop, -1.42)
  planting.tree(fixed, -3.41, pavingTop, -.95, 4.28)
  box(fixed, cedar, [-.52, pavingTop + .124, -2.54], [1.74, .268, 1.16])
  box(fixed, soil, [-.52, pavingTop + .27, -2.54], [1.61, .035, 1.04])
  planting.tree(fixed, -.62, pavingTop + .27, -2.64, 3.62, true)
  planting.shrub(fixed, -.02, pavingTop + .22, -2.41, .45)
  planting.shrub(fixed, -4.10, pavingTop + .032, -2.75, .44)
  for (const [x, z, radius] of [[-3.41, -.95, 1.32], [-2.78, 1.39, .84], [-.68, -2.57, 1.58], [-4.18, 3.28, .55]]) {
    tile(fixed, shadow, [x, pavingTop + .004, z], radius, radius)
  }
  planting.shrub(fixed, -3.94, .061, 6.84, .62, [0, 4, 6])
  planting.flowers(fixed, -3.93, .319, 6.89, 5, .36)
  for (const [x, z, seed] of [[-5.81, 4.95, 24], [-6.22, -.45, 91], [-8.83, 3.07, 31], [-7.12, 7.66, 96]]) {
    waterPlants(fixed, x, z, seed)
  }
  planting.finish(fixed)
  batchStatic(fixed)
  const { actor: seated } = passenger(waitingArea, .56, .62, .514)
  seated.scale.setScalar(1.13)
  const footShadow = tile(scene, shadow, [0, 0, 0], .75, .58)
  footShadow.visible = false

  const boats = [
    boat(scene, -6.90, -2.76, -.10, 0x427d9e, 0xe89551, 1.17),
    boat(scene, -9.11, -6.60, .035, 0xa26348, 0x688778, .88),
    boat(scene, -11.78, -6.43, .110, 0x667a76, 0x767b5c, .91),
  ]
  tile(scene, shadow, [-6.62, -.286, -2.75], 2.57, 4.41)
  tile(scene, shadow, [-9.02, -.286, -6.55], 2.03, 3.18)
  tile(scene, shadow, [-11.67, -.286, -6.38], 2.11, 3.28)
  const mooring = surface(0x71674f)
  cable(scene, mooring, [[-6.26, .355, -6.47], [-6.42, .195, -5.44], [-6.80, .230, -4.43]], .016, 20)
  const bird = floatingBird(scene)
  const secondBird = floatingBird(scene)
  secondBird.scale.setScalar(.80)
  return { water, boats, seated, footShadow, birds: [bird, secondBird] }
}
