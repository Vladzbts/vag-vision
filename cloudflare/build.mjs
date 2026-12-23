import { build } from 'esbuild'
import { writeFile, mkdir, rm, copyFile, cp } from 'node:fs/promises'
import { renderToString } from 'react-dom/server'
import { createElement } from 'react'
const dir = 'outputs/cloudflare'
await rm(dir, { recursive: true, force: true })
await mkdir(dir, {recursive:true})
const options = {
  bundle:true, jsx:'automatic', minify:true,
  define:{'process.env.NODE_ENV':'"production"', 'process.env.VAG_STATIC_DEMO':'"1"'}
}
await build({...options,entryPoints:['app/page.tsx'],platform:'node',packages:'external',format:'esm',outfile:'outputs/page.mjs'})
const {default: Page} = await import('../outputs/page.mjs')
const html = renderToString(createElement(Page))
await build({...options,entryPoints:['cloudflare/client.tsx'],outfile:dir+'/app.js'})
for(const path of ['car.png','favicon.svg']) await copyFile('public/'+path,dir+'/'+path)
await cp("public/fonts",dir+"/fonts",{recursive:true})
await copyFile('app/globals.css',dir+'/style.css')
await writeFile(dir+'/_headers','/*\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n  Cache-Control: no-cache\n')
await writeFile(dir+'/index.html',`<!doctype html><html lang="uk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>VAG Vision — Київ · Демо</title><link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/style.css"></head><body><div id="root">${html}</div><script src="/app.js" defer></script></body></html>`)
