import * as THREE from "./vendor/three.module.min.js"
import { makeRandom, routeBadge, shopPanel, timetable, woodTexture } from "./textures.js"
import { box, cable, decals, group, mesh, oval, panel, ring, rod, round, softBox, surface } from "./modeling.js"

const ivory = surface(0xe8dec4)
const pearl = surface(0xf9e9cb, { roughness: .42 })
const ink = surface(0x303435)
const rubber = surface(0x242a2a)
const steel = surface(0x8c9995, { metalness: .60, roughness: .31 })
const darkSteel = surface(0x495b54, { metalness: .40 })
const tin = surface(0x697775, { metalness: .20, roughness: .74 })
const copper = surface(0xa45b3c, { roughness: .67 })
const ochre = surface(0xd49356)
const sisal = surface(0xb09871)
const tan = surface(0xaa805b)
const rope = surface(0x575741)
const teal = surface(0x396e6c)
const window = surface(0x527266, { metalness: .13, roughness: .24 })
const amber = surface(0xc97b3d, { emissive: 0x622d0c, emissiveIntensity: .15 })
const lamp = surface(0xffe7b8, { emissive: 0xf5bf6e, emissiveIntensity: .43 })
const grain = woodTexture()
const timber = surface(0x9b795e, { map: grain })
const beam = surface(0x6d5644, { map: grain })
const seatWood = surface(0xb99d79, { map: grain })
const roofSteel = surface(0x625b50, { metalness: .23, roughness: .78, side: THREE.DoubleSide })

export function planks() {
  return [0xbba48b, 0xb19478, 0xae987d, 0xc2a483, 0xa58f7a].map(tone => surface(tone, { map: grain }))
}

function corrugated(parent, width, depth, front, back, tint = roofSteel) {
  const vertices = []
  const triangles = []
  const steps = Math.ceil(width / .035)
  for (let i = 0; i <= steps; i++) {
    const x = i / steps
    const ridge = .029 * Math.cos(x * Math.PI * 2 * Math.round(width / .105))
    vertices.push((x - .5) * width, back + ridge, -depth / 2, (x - .5) * width, front + ridge, depth / 2)
    if (i > 0) {
      const a = (i - 1) * 2
      triangles.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3))
  geometry.setIndex(triangles)
  geometry.computeVertexNormals()
  mesh(parent, geometry, tint)
}

export function passenger(parent, x, y, z, standing = false) {
  const actor = group(parent, [x, y, z], -.08)
  const person = group(actor, [0, standing ? .36 : 0, 0])
  const legs = []
  const skin = surface(0xd99470)
  const blush = surface(0xc0755f)
  const hair = surface(0x323735)
  const jacket = surface(0x597d65)
  const pants = surface(0x4a6763)
  const hat = surface(0xcf944d)
  const hatBand = surface(0xab6d39)
  const boot = surface(0x56463d)
  const bag = surface(0xb5784d)

  oval(person, jacket, [0, .48, -.008], [.207, .271, .136])
  oval(person, ivory, [0, .665, .029], [.142, .067, .118])
  box(person, tan, [0, .454, .125], [.018, .32, .014])
  for (const side of [-1, 1]) {
    if (standing) {
      const leg = group(actor, [side * .102, .60, .020])
      legs.push(leg)
      oval(leg, pants, [0, -.149, 0], [.091, .221, .088])
      rod(leg, pants, [0, -.281, .003], [0, -.488, .006], .069, .057)
      oval(leg, ivory, [0, -.490, .012], [.060, .065, .063])
      oval(leg, boot, [0, -.541, .067], [.079, .059, .125])
    } else {
      oval(person, pants, [side * .111, .27, .089], [.092, .089, .191])
      rod(person, pants, [side * .12, .257, .213], [side * .14, .08, .236], .066, .061)
      oval(person, ivory, [side * .14, .069, .233], [.063, .069, .062])
      oval(person, boot, [side * .142, .016, .275], [.077, .060, .122])
    }
    rod(person, jacket, [side * .173, .598, -.018], [side * .23, .361, .077], .076, .062)
    rod(person, jacket, [side * .23, .361, .077], [side * .155, .324, .198], .061, .055)
    oval(person, skin, [side * .145, .317, .204], [.059, .053, .061])
  }
  round(person, skin, [0, .685, 0], .079, .095, .14)
  const head = group(person, [0, .861, .007], .09)
  oval(head, hair, [0, .046, -.041], [.216, .242, .203])
  oval(head, skin, [0, -.009, .044], [.180, .182, .162])
  for (const side of [-1, 1]) {
    oval(head, skin, [side * .175, -.015, .038], [.047, .060, .057])
    oval(head, hair, [side * .163, .042, .014], [.061, .138, .109]).rotation.z = side * .20
    oval(head, ink, [side * .063, .006, .195], [.019, .026, .012])
    oval(head, ivory, [side * .063 - .004, .015, .205], [.005, .006, .004])
    oval(head, blush, [side * .104, -.051, .179], [.031, .012, .010]).rotation.y = side * .35
  }
  oval(head, skin, [0, -.028, .200], [.026, .029, .032])
  oval(head, hair, [-.055, .119, .141], [.113, .071, .081]).rotation.z = .30
  oval(head, hat, [0, .183, -.030], [.224, .131, .213]).rotation.z = -.12
  oval(head, hatBand, [0, .153, -.022], [.221, .043, .206]).rotation.z = -.12
  oval(head, hat, [.049, .312, -.047], [.063, .064, .061])
  softBox(person, bag, [.265, .275, -.020], [.126, .241, .205], .037).rotation.z = -.16
  rod(person, bag, [-.09, .643, .137], [.251, .375, .147], .018)
  return { actor, legs }
}

export function shelter(parent, x, y, z) {
  const frame = group(parent, [x, y, z], -.045)
  for (const x of [-1.26, 1.26]) {
    for (const z of [-.70, .68]) {
      box(frame, beam, [x, 1.20, z], [.122, 2.38, .147])
      box(frame, darkSteel, [x, .062, z], [.170, .125, .18])
      rod(frame, timber, [x, 1.97, z], [x * .73, 2.30, z], .046, .049, 6)
    }
    box(frame, timber, [x, .61, .04], [.132, .123, 1.35])
    rod(frame, timber, [x, 1.63, -.69], [x, 2.25, -.28], .038, .046, 6)
  }
  for (const z of [-.70, .69]) box(frame, beam, [0, 2.27, z], [2.77, .12, .146])
  for (let i = 0; i < 8; i++) {
    box(frame, timber, [0, .33 + i * .247, -.73], [2.44, .136, .075])
  }
  for (let i = 0; i < 6; i++) {
    box(frame, seatWood, [0, .58, .467 - i * .163], [2.43, .074, .137])
  }
  box(frame, beam, [0, .50, .287], [2.45, .092, .110])
  for (const z of [.23, -.38]) box(frame, timber, [0, 1.23, z], [2.45, .112, .054])
  for (let i = 0; i < 4; i++) {
    box(frame, beam, [1.295, .36 + i * .391, -.022], [.068, .356, 1.360])
  }
  box(frame, darkSteel, [1.35, 1.428, .035], [.05, .824, .63])
  panel(frame, decals(timetable()), [1.38, 1.428, .035], .565, .760, Math.PI / 2)
  box(frame, darkSteel, [1.35, .512, .360], [.05, .31, .44])
  panel(frame, decals(shopPanel("停留所", "#64786d", "#e9d6af")),
    [1.38, .513, .36], .373, .187, Math.PI / 2)
  corrugated(frame, 3.0, 2.00, 2.55, 2.33)
  rod(frame, darkSteel, [-1.51, 2.523, 1.00], [1.51, 2.523, 1.00], .027)
  for (const x of [-1.36, -.66, 0, .66, 1.36]) {
    oval(frame, steel, [x, 2.556, .95], [.023, .012, .024])
  }

  return frame
}

export function busSign(parent, x, y, z) {
  const sign = group(parent, [x, y, z], .20)
  round(sign, teal, [0, .072, 0], .325, .365, .145, 32)
  round(sign, teal, [0, .155, 0], .139, .196, .07, 24)
  round(sign, ivory, [0, 1.273, 0], .055, .085, 2.35)
  round(sign, darkSteel, [0, .255, 0], .084, .084, .055)
  const edge = round(sign, teal, [0, 2.61, 0], .494, .494, .122, 48)
  edge.rotation.x = Math.PI / 2
  const plate = round(sign, darkSteel, [0, 2.61, .069], .464, .464, .032, 48)
  plate.rotation.x = Math.PI / 2
  panel(sign, decals(routeBadge(), { metalness: .14, roughness: .55 }), [0, 2.61, .091], .924, .924)
}

export function lights(parent, x1, x2, y, z) {
  const a = 3.20
  for (const x of [x1, x2]) {
    rod(parent, beam, [x, y, z], [x, y + a, z], .080, .059)
    oval(parent, seatWood, [x, y + a, z], [.082, .052, .080])
  }
  const cordHeight = t => y + a - .09 - Math.sin(Math.PI * t) * .48
  const dx = x2 - x1
  cable(parent, rope, Array.from({ length: 9 }, (_, i) =>
    [x1 + dx * i / 8, cordHeight(i / 8), z]), .0115)
  for (let i = 1; i <= 8; i++) {
    const fraction = i / 9
    const x = x1 + dx * fraction
    const h = cordHeight(fraction)
    round(parent, darkSteel, [x, h - .061, z], .037, .045, .111)
    oval(parent, lamp, [x, h - .142, z], [.070, .080, .069])
  }
}

const sections = [[-1.58, .56], [-1.40, .715], [-.62, .785], [.25, .745], [.88, .63], [1.39, .40], [1.75, .06], [1.81, .01]]

function hullBand(parent, material, lower, upper) {
  const makeLoop = ([height, width, length]) => [
    ...sections.map(([z, x]) => [-x * width, height, z * length]),
    ...sections.slice().reverse().map(([z, x]) => [x * width, height, z * length]),
  ]
  const bottom = makeLoop(lower)
  const top = makeLoop(upper)
  const points = [...bottom, ...top].flat()
  const n = bottom.length
  const index = []
  for (let a = 0; a < n; a++) {
    const b = (a + 1) % n
    index.push(a, b, a + n, b, b + n, a + n)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  mesh(parent, geometry, material)
}

export function boat(parent, x, z, yaw, hullColor, awningColor, scale = 1) {
  const hull = group(parent, [x, -.195, z], yaw)
  hull.scale.setScalar(scale)
  const paintedHull = surface(hullColor, { roughness: .51, side: THREE.DoubleSide })
  const fiberglass = surface(0xeee4c8, { roughness: .48, side: THREE.DoubleSide })
  const liner = surface(0xcfc7ab, { roughness: .62, side: THREE.DoubleSide })
  const canvas = surface(awningColor, { side: THREE.DoubleSide, roughness: .93 })
  const piping = surface(new THREE.Color(awningColor).multiplyScalar(.81))
  hullBand(hull, paintedHull, [-.26, .54, .84], [.115, .926, .968])
  hullBand(hull, fiberglass, [.115, .926, .968], [.375, 1, 1])
  hullBand(hull, paintedHull, [.131, .933, .971], [.168, .948, .979])
  hullBand(hull, fiberglass, [.365, 1.012, 1.012], [.394, 1.009, 1.012])
  hullBand(hull, fiberglass, [.394, 1.009, 1.012], [.390, .914, .923])
  hullBand(hull, liner, [.390, .914, .923], [.109, .819, .865])

  for (let i = 0; i < 7; i++) {
    const width = i < 5 ? 1.07 : 1.07 - .26 * (i - 4)
    box(hull, i % 2 ? timber : seatWood, [0, .105, -.99 + .334 * i], [width, .075, .316])
  }
  for (const z of [-1.16, .09, .80]) softBox(hull, ivory, [0, .273, z], [z === .80 ? 1.00 : 1.21, .095, .325], .028)
  softBox(hull, fiberglass, [0, .489, -.723], [1.24, .303, .69], .078)
  softBox(hull, window, [0, .645, -.345], [1.00, .228, .034], .028).rotation.x = -.23
  rod(hull, pearl, [.032, .294, -.33], [.032, 2.045, -.33], .039, .025)
  rod(hull, pearl, [0, .79, -.96], [0, .79, .293], .026)
  cable(hull, rope, [[.03, 2.018, -.329], [.05, 1.14, .79], [.11, .4, 1.54]], .008)
  cable(hull, rope, [[.03, 2.018, -.329], [-.14, 1.02, -.95], [-.42, .43, -1.34]], .008)

  const shelterVertices = []
  const shelterIndex = []
  for (let i = 0; i <= 12; i++) {
    const f = i / 12
    const crown = .143 * Math.sin(f * Math.PI)
    shelterVertices.push((f - .5) * 1.52, .715 + crown, -1.045, (f - .5) * 1.50, .840 + crown, .305)
    if (i > 0) {
      const a = (i - 1) * 2
      shelterIndex.push(a, a + 1, a + 2, a + 2, a + 1, a + 3)
    }
  }
  const roof = new THREE.BufferGeometry()
  roof.setAttribute("position", new THREE.Float32BufferAttribute(shelterVertices, 3))
  roof.setIndex(shelterIndex)
  roof.computeVertexNormals()
  mesh(hull, roof, canvas)
  for (const z of [-1.045, .302]) {
    const edge = z < 0 ? .716 : .839
    cable(hull, piping, Array.from({ length: 9 }, (_, i) => {
      const position = i / 8
      return [(position - .5) * 1.51, edge + .143 * Math.sin(position * Math.PI), z]
    }), .017, 18)
  }
  for (const side of [-1, 1]) {
    rod(hull, steel, [side * .55, .395, .337], [side * .735, .828, .300], .019)
    rod(hull, steel, [side * .55, .39, -.993], [side * .73, .711, -1.029], .019)
    cable(hull, canvas, [[side * .760, .716, -1.05], [side * .758, .774, -.36], [side * .750, .839, .304]], .017, 12)
    oval(hull, ivory, [side * .777, .218, -.710], [.065, .163, .067])
  }
  ring(hull, sisal, [.28, .328, .765], .115, .033, [-Math.PI / 2, 0, 0], 20)
  rod(hull, darkSteel, [-.097, .423, 1.404], [.097, .423, 1.404], .017)
  for (const x of [-.061, .061]) rod(hull, steel, [x, .386, 1.404], [x, .427, 1.404], .019)
  return hull
}

function wheel(parent, x, y, z, radius, spokes = false) {
  const rotation = [0, Math.PI / 2, 0]
  ring(parent, rubber, [x, y, z], radius, spokes ? .027 : .081, rotation)
  ring(parent, steel, [x, y, z], radius * (spokes ? .93 : .69), spokes ? .012 : .036, rotation)
  rod(parent, darkSteel, [x - .088, y, z], [x + .088, y, z], radius * .23, radius * .23)
  if (spokes) {
    for (let i = 0; i < 10; i++) {
      const theta = i / 10 * Math.PI * 2
      rod(parent, steel, [x, y, z], [x, y + Math.cos(theta) * radius * .90, z + Math.sin(theta) * radius * .90], .0075)
    }
  }
}

export function scooter(parent, x, z, yaw) {
  const ride = group(parent, [x, .025, z], yaw)
  const green = surface(0xbac5a6, { roughness: .37, metalness: .14 })
  const leather = surface(0x805538, { roughness: .74 })
  wheel(ride, 0, .257, -.59, .179)
  wheel(ride, 0, .257, .59, .179)
  oval(ride, green, [0, .448, -.48], [.282, .318, .378])
  oval(ride, green, [0, .413, .025], [.221, .118, .522])
  softBox(ride, darkSteel, [0, .474, .077], [.28, .042, .423], .027)
  oval(ride, green, [0, .734, .36], [.265, .333, .142]).rotation.x = -.20
  oval(ride, pearl, [0, .708, .418], [.202, .226, .091]).rotation.x = -.20
  oval(ride, green, [0, .383, .620], [.169, .128, .257])
  oval(ride, leather, [0, .747, -.389], [.202, .080, .304]).rotation.x = -.09
  rod(ride, steel, [0, .40, .47], [0, 1.020, .366], .053, .043)
  rod(ride, steel, [-.34, 1.036, .329], [.34, 1.036, .329], .028)
  for (const side of [-1, 1]) {
    rod(ride, leather, [side * .24, 1.038, .329], [side * .366, 1.038, .329], .039)
    rod(ride, steel, [side * .236, 1.048, .334], [side * .299, 1.208, .375], .015)
    oval(ride, steel, [side * .30, 1.220, .38], [.071, .045, .027])
    oval(ride, amber, [side * .152, .960, .445], [.042, .041, .033])
  }
  oval(ride, steel, [0, 1.006, .422], [.116, .105, .114])
  oval(ride, lamp, [0, 1.006, .501], [.085, .078, .048])
  oval(ride, copper, [0, .614, -.799], [.081, .039, .031])
  rod(ride, darkSteel, [-.13, .343, -.18], [-.24, .014, -.22], .020)
}

export function bicycle(parent, x, y, z, yaw, color) {
  const bike = group(parent, [x, y, z], yaw)
  const frame = surface(color, { roughness: .44, metalness: .26 })
  const rear = [0, .34, -.56]
  const front = [0, .34, .56]
  const pedal = [0, .40, -.02]
  const seat = [0, .83, -.22]
  const bars = [0, .88, .38]
  wheel(bike, ...rear, .314, true)
  wheel(bike, ...front, .314, true)
  for (const [from, to] of [[rear, seat], [rear, pedal], [seat, pedal], [seat, bars], [bars, pedal], [bars, front]]) {
    rod(bike, frame, from, to, .024)
  }
  rod(bike, steel, seat, [0, .959, -.253], .021)
  rod(bike, steel, bars, [0, 1.04, .415], .022)
  rod(bike, steel, [-.177, 1.04, .415], [.177, 1.04, .415], .019)
  oval(bike, ink, [0, .961, -.269], [.104, .041, .134])
  rod(bike, darkSteel, [-.12, .4, -.02], [.12, .4, -.02], .025)
  box(bike, ink, [-.112, .392, -.036], [.1, .033, .126])
  box(bike, ink, [.112, .405, .010], [.1, .033, .126])
}

export function pole(parent, x, y, z, tall = false) {
  const post = group(parent, [x, y, z], tall ? -.20 : .24)
  const concrete = surface(0x818882)
  const height = tall ? 5.0 : 3.96
  round(post, concrete, [0, height / 2, 0], .101, .168, height, 14)
  round(post, steel, [0, height - .012, 0], .111, .110, .049, 14)
  for (const elevation of [height - .63, height - 1.12, .36]) {
    round(post, darkSteel, [0, elevation, 0], .137, .137, .052, 14)
  }
  for (let i = 0; i < 2; i++) {
    const h = height - .46 - i * .75
    box(post, i ? tin : seatWood, [0, h, 0], [1.25 - i * .12, .073, .116])
    for (const offset of [-.48, .47]) {
      round(post, ivory, [offset, h + .08, .012], .046, .06, .094)
      round(post, darkSteel, [offset, h + .139, .012], .029, .029, .035)
    }
  }
  round(post, tin, [.28, height - 1.19, .078], .182, .187, .44, 12)
  for (let i = 0; i < 4; i++) {
    round(post, darkSteel, [.28, height - 1.02 - i * .08, .078], .194, .194, .030, 12)
  }
  rod(post, steel, [.12, height * .57, -.07], [.139, height * .91, -.065], .022)
}

export function streetClutter(parent, x, y, z) {
  const parcel = surface(0xb6ae92, { map: grain })
  for (let i = 0; i < 5; i++) {
    box(parent, parcel, [x + i * .008, y + .033 + i * .066, z], [.60, .058, .43]).rotation.y = .105 - .024 * i
  }
  for (const dx of [-.185, .188]) box(parent, sisal, [x + dx, y + .331, z], [.030, .012, .425])
  const random = makeRandom(39)
  const sackMaterial = surface(0xc4ad5c)
  for (let i = 0; i < 2; i++) {
    const sack = group(parent, [x + .37 + i * .43, y + .012, z - .58 - i * .19], -.4 + i * .89)
    oval(sack, sackMaterial, [0, .252, 0], [.245, .276, .202])
    for (let f = 0; f < 8; f++) {
      const theta = random() * Math.PI * 2
      oval(sack, sackMaterial, [Math.cos(theta) * .11, .372 + random() * .087, Math.sin(theta) * .080], [.141, .097, .124])
    }
    rod(sack, sackMaterial, [0, .421, 0], [.061, .582, -.027], .087, .044)
    oval(sack, sisal, [.048, .526, -.017], [.077, .043, .052])
  }
  const green = surface(0x428365)
  const cone = group(parent, [x + .19, .015, z + 1.5], -.38)
  softBox(cone, green, [0, .037, 0], [.57, .074, .57], .024)
  round(cone, green, [0, .365, 0], .056, .214, .60, 24)
  round(cone, ivory, [0, .277, 0], .149, .175, .100, 24)
  round(cone, ivory, [0, .495, 0], .098, .118, .068, 24)
}

export function shop(parent, x, y, z, yaw, settings) {
  const building = group(parent, [x, y, z], yaw)
  const { wallColor, roofColor, name, awningColor, width = 3.6, depth = 2.5, height = 3.2 } = settings
  const facade = surface(wallColor)
  const roof = surface(roofColor, { side: THREE.DoubleSide, metalness: .13, roughness: .72 })
  const awning = surface(awningColor, { side: THREE.DoubleSide })
  box(building, facade, [0, height / 2, 0], [width, height, depth])
  box(building, tin, [0, .155, 0], [width + .065, .31, depth + .06])
  for (const side of [-1, 1]) {
    box(building, beam, [side * (width / 2 - .047), height / 2, depth / 2 + .034], [.082, height, .084])
    rod(building, tin, [side * width / 2, height, 0], [side * width / 2, .32, 0], .032)
  }
  corrugated(building, width + .24, depth + .25, height + .07, height + .18, roof)
  box(building, timber, [0, height - .34, depth / 2 + .027], [width, .47, .09])
  panel(building, decals(shopPanel(name, "#486155", "#fff0ce")), [0, height - .34, depth / 2 + .080], width * .74, .345)

  const doorX = -width * .276
  box(building, beam, [doorX, 1.058, depth / 2 + .028], [.83, 1.92, .090])
  box(building, window, [doorX, 1.137, depth / 2 + .077], [.70, 1.51, .038])
  box(building, timber, [doorX, .430, depth / 2 + .093], [.72, .45, .055])
  rod(building, steel, [doorX + .26, .92, depth / 2 + .111], [doorX + .26, 1.10, depth / 2 + .111], .025)

  const windowX = width * .16
  box(building, beam, [windowX, 1.36, depth / 2 + .038], [width * .50, 1.21, .09])
  box(building, window, [windowX, 1.36, depth / 2 + .090], [width * .45, 1.06, .03])
  const curtains = surface(0xcbb388)
  for (let i = 0; i < 9; i++) {
    box(building, i % 2 ? ivory : curtains, [windowX - width * .213 + i * width * .052, 1.686, depth / 2 + .104],
      [width * .055, .418, .018])
  }
  box(building, beam, [windowX, 1.36, depth / 2 + .120], [.064, 1.13, .042])
  box(building, timber, [windowX, .735, depth / 2 + .117], [width * .53, .088, .255])
  box(building, beam, [width / 2 + .023, 1.67, .047], [.09, .91, depth * .48])
  box(building, window, [width / 2 + .077, 1.67, .047], [.025, .73, depth * .42])
  for (const offset of [-.27, 0, .27]) {
    box(building, timber, [width / 2 + .095, 1.67, .047 + offset * depth * .53], [.038, .74, .035])
  }
  for (let i = 0; i < 6; i++) {
    box(building, i % 2 ? timber : seatWood, [width / 2 + .027, .48 + i * .089, 0], [.065, .065, depth - .054])
  }
  const hood = group(building, [0, 0, depth / 2 + .38])
  corrugated(hood, width + .038, .85, 2.096, 2.536, awning)
  for (let i = 0; i < 7; i++) {
    box(building, i % 2 ? facade : awning, [(i - 3) * width / 7, 2.068, depth / 2 + .808], [width / 7 - .012, .11, .065])
  }
  for (const side of [-1, 1]) {
    rod(building, timber, [side * width * .44, 1.804, depth / 2 + .036], [side * width * .44, 2.083, depth / 2 + .760], .032)
  }
  return building
}

export function kiosk(parent, x, y, z, yaw) {
  const stand = group(parent, [x, y, z], yaw)
  const paint = surface(0xcdbf92)
  softBox(stand, paint, [0, .480, .025], [1.41, .93, .64], .044)
  box(stand, teal, [0, .113, .026], [1.42, .148, .649])
  const display = softBox(stand, teal, [0, .924, .075], [1.34, .114, .625], .022)
  display.rotation.x = .27
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xb4d6ce, roughness: .13, transparent: true, opacity: .43, depthWrite: false })
  const glassFrame = group(stand, [0, 1.034, .075])
  glassFrame.rotation.x = .27
  box(glassFrame, glass, [0, .033, 0], [1.235, .022, .546])
  for (const side of [-1, 1]) {
    box(glassFrame, steel, [side * .635, .021, 0], [.039, .055, .593])
    box(glassFrame, steel, [0, .021, side * .291], [1.277, .055, .029])
  }
  for (let i = 0; i < 5; i++) {
    const colors = [0xce9470, 0xd9c590, 0x9faf86, 0xdca78d, 0x83a99e]
    const packageColor = surface(colors[i])
    box(glassFrame, packageColor, [(i - 2) * .221, -.035, -.018], [.177, .073, .267])
  }
  panel(stand, decals(shopPanel("港の売店", "#ded1aa", "#4d7570")), [0, .462, .349], 1.095, .360)
}
