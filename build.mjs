// Makes one self-contained page: demo/index.html
import { build } from "esbuild"; import fs from "node:fs"
const r = await build({ entryPoints: ["src/main.jsx"], bundle: true, minify: true, write: false, format: "iife", target: "es2021", jsx: "automatic", define: { "process.env.NODE_ENV": '"production"' }, charset: "utf8" })
const font = fs.readFileSync("node_modules/@fontsource/inter/files/inter-latin-300-normal.woff2").toString("base64"), css = fs.readFileSync("src/app.css", "utf8")
fs.mkdirSync("demo", { recursive: true })
fs.writeFileSync("demo/index.html", `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Broad Street</title><meta name="description" content="A three-minute game about money and life, played on a real 3D map of Philadelphia."><meta name="viewport" content="width=device-width,initial-scale=1"><style>@font-face{font-family:Inter;font-weight:200 300;src:url(data:font/woff2;base64,${font})}${css}</style></head><body><div id="root"></div><script>${r.outputFiles[0].text.replaceAll("</script", "<\\/script")}</script></body></html>`)
console.log(Math.round(fs.statSync("demo/index.html").size / 1000), "KB")
