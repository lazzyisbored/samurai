import * as THREE from "./vendor/three.module.min.js"

export function makeRandom(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export function painted(width, height, draw) {
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext("2d"), width, height)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

export function grain(context, width, height, amount, seed) {
  const random = makeRandom(seed)
  const picture = context.getImageData(0, 0, width, height)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4
      const drift = Math.sin(x * 0.061 + Math.cos(y * .057) * 1.7) * Math.cos(y * .093) * amount * .22
      const offset = (random() + random() - 1) * amount + drift
      for (let channel = 0; channel < 3; channel++) picture.data[i + channel] += offset
    }
  }
  context.putImageData(picture, 0, 0)
}

export function asphaltTexture() {
  return painted(512, 512, (ctx, w, h) => {
    const random = makeRandom(52)
    ctx.fillStyle = "#515759"
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 11000; i++) {
      const x = random() * w
      const y = random() * h
      const size = .5 + random() * 2.4
      ctx.fillStyle = ["#31363a5e", "#8f969054", "#424b4c84", "#d8e1da40"][i % 4]
      ctx.beginPath()
      ctx.ellipse(x, y, size, size * .57, random() * Math.PI, 0, Math.PI * 2)
      ctx.fill()
    }
    grain(ctx, w, h, 28, 23)
  })
}

export function paverTexture() {
  return painted(512, 512, (ctx, w, h) => {
    const random = makeRandom(731)
    ctx.fillStyle = "#555c58"
    ctx.fillRect(0, 0, w, h)
    const tones = ["#9fa49b", "#aaa99d", "#929c97", "#b1b1a4", "#a3a9a2", "#969b90", "#b1b1a9", "#9da49f"]
    const size = w / 4
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        const left = x * size
        const top = y * size
        const gradient = ctx.createLinearGradient(left, top, left + size, top + size)
        gradient.addColorStop(0, "#bcc0b1")
        gradient.addColorStop(.14, tones[(x * 5 + y * 7) % tones.length])
        gradient.addColorStop(.87, tones[(x * 5 + y * 7) % tones.length])
        gradient.addColorStop(1, "#797f75")
        ctx.fillStyle = gradient
        ctx.fillRect(left + 2, top + 2, size - 4, size - 4)
        for (let mark = 0; mark < 7; mark++) {
          const centerX = left + 8 + random() * (size - 16)
          const centerY = top + 8 + random() * (size - 16)
          const radius = 4 + random() * 18
          const patch = ctx.createRadialGradient(centerX, centerY, .1, centerX, centerY, radius)
          patch.addColorStop(0, mark % 2 ? "#57655d32" : "#eff0d838")
          patch.addColorStop(1, "#6d756900")
          ctx.fillStyle = patch
          ctx.fillRect(left + 2, top + 2, size - 4, size - 4)
        }
      }
    }
    grain(ctx, w, h, 25, 9)
  })
}

export function lanePaint() {
  return painted(128, 64, (ctx, w, h) => {
    const random = makeRandom(643)
    ctx.fillStyle = "#f2f1e4"
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 195; i++) {
      ctx.fillStyle = i % 3 ? "#777c7245" : "#5b625877"
      ctx.fillRect(random() * w, random() * h, .6 + random() * 2.6, .5 + random() * 1.7)
    }
  })
}

export function woodTexture() {
  return painted(128, 512, (ctx, w, h) => {
    const random = makeRandom(338)
    ctx.fillStyle = "#ae8664"
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 220; i++) {
      const x = random() * w
      const start = random() * h
      ctx.strokeStyle = i % 5 === 0 ? "#efc58e68" : "#583e293c"
      ctx.lineWidth = .4 + random() * 1.25
      ctx.beginPath()
      ctx.moveTo(x, start - 160)
      ctx.bezierCurveTo(x + 3, start - 55, x - 3, start + 70, x + random() * 7, start + 280)
      ctx.stroke()
    }
    grain(ctx, w, h, 14, 243)
  })
}

export function stopMarking() {
  return painted(128, 448, (ctx, w, h) => {
    ctx.fillStyle = "#f4efe0"
    ctx.textBaseline = "middle"
    ctx.textAlign = "center"
    ctx.font = 'bold 107px "Noto Sans CJK JP", "Hiragino Sans", sans-serif'
    for (const [index, character] of [..."止まれ"].entries()) {
      ctx.fillText(character, w / 2, (index + .58) * h / 3)
    }
    const mask = ctx.getImageData(0, 0, w, h)
    const random = makeRandom(131)
    for (let i = 3; i < mask.data.length; i += 4) {
      if (random() < .18) mask.data[i] *= .22 + random() * .65
    }
    ctx.putImageData(mask, 0, 0)
  })
}

export function routeBadge() {
  return painted(256, 256, (ctx, w, h) => {
    const center = w / 2
    const circles = [[128, "#326966"], [113, "#e9b985"], [105, "#914c32"], [99, "#f3dfb8"]]
    for (const [radius, color] of circles) {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(center, center, radius, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.strokeStyle = "#316962"
    ctx.lineWidth = 9
    ctx.lineCap = "round"
    for (const rise of [0, 19, 38]) {
      ctx.beginPath()
      ctx.moveTo(62, 133 + rise)
      ctx.bezierCurveTo(86, 152 + rise, 107, 113 + rise, 137, 133 + rise)
      ctx.quadraticCurveTo(165, 154 + rise, 194, 133 + rise)
      ctx.stroke()
    }
    ctx.fillStyle = "#b65c37"
    ctx.beginPath()
    ctx.arc(129, 98, 22, Math.PI, 0)
    ctx.lineTo(151, 98)
    ctx.lineTo(107, 98)
    ctx.fill()
    for (let i = 0; i < 6; i++) {
      const angle = Math.PI + i * Math.PI / 5
      ctx.beginPath()
      ctx.arc(129 + Math.cos(angle) * 35, 98 + Math.sin(angle) * 35, 2.9, 0, Math.PI * 2)
      ctx.fill()
    }
  })
}

export function timetable() {
  return painted(192, 256, (ctx, w, h) => {
    ctx.fillStyle = "#ebd8ac"
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = "#324f49"
    ctx.fillRect(0, 0, w, 61)
    ctx.fillStyle = "#f2dec0"
    ctx.font = "bold 24px Georgia"
    ctx.fillText("MINATO", 20, 37)
    ctx.fillStyle = "#8c5337"
    ctx.fillRect(0, 61, w, 6)
    for (let row = 0; row < 7; row++) {
      const y = 82 + row * 23
      ctx.fillStyle = row % 2 ? "#d4c09a" : "#e9d6b0"
      ctx.fillRect(15, y, 162, 18)
      ctx.fillStyle = "#394b43"
      ctx.font = "bold 11px monospace"
      ctx.fillText(`${String(row + 8).padStart(2, "0")} :  10   32   54`, 25, y + 13)
    }
  })
}

export function shopPanel(label, bg, fg) {
  return painted(384, 128, (ctx, w, h) => {
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = fg
    ctx.lineWidth = 3
    ctx.strokeRect(8, 8, w - 16, h - 16)
    ctx.fillStyle = fg
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.font = 'bold 54px "Noto Serif CJK JP", Georgia, serif'
    ctx.fillText(label, w / 2, h / 2, w - 36)
    grain(ctx, w, h, 10, 19)
  })
}
