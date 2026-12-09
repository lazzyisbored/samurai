import { copyFile, mkdir } from "node:fs/promises"

const output = new URL("../dist/", import.meta.url)
const source = new URL("../", import.meta.url)
const files = [
  "index.html", "style.css", "harbor.png", "main.js", "walk.js", "world.js",
  "modeling.js", "nature.js", "props.js", "textures.js",
  "vendor/three.module.min.js", "vendor/three.core.min.js", "vendor/LICENSE",
]

await mkdir(new URL("vendor/", output), { recursive: true })
await Promise.all(files.map(file => copyFile(new URL(file, source), new URL(file, output))))
console.log("Static app ready in dist/")
