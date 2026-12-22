# Waterfall planets

Five tiny animated planets painted live in watercolour and pastel, with waterfalls, flowers and a small hare that leaps between them.

**Live: https://waterfall-planets.rrostt.workers.dev**

## Controls

Drag to turn the planet, scroll or pinch to zoom, and click the ground to plant a flower. Jump between planets with the buttons at the top, the number keys 1–5 (click the scene first), or by clicking a planet in the sky.

Click the hare, or the Hare button, to see through its eyes:

| | Keyboard and mouse | Touch |
|---|---|---|
| Hop and turn | Arrow keys or WASD | Left thumb |
| Look around | Drag | Right thumb |
| Leap | Space | Leap button |
| Float | Hold Space | Hold Leap |
| Leave | Esc | Leave button |

## Run it locally

There is no build step. Serve the folder with any static server, then open http://localhost:8791:

```bash
python3 -m http.server 8791
```

three.js and the fonts load from public CDNs, so you need to be online.

## Deploy

With the [Cloudflare CLI](https://github.com/cloudflare/cf) installed and signed in:

```bash
cf deploy .
```

The site's name comes from `package.json`, and `.assetsignore` lists the files that aren't uploaded.

## Files

- `index.html`: the page, its styles and its buttons
- `planets.js`: the scene, camera, controls, jumps and hare's-eye view
- `land.js`: the shape of each planet, also run in web workers
- `things.js`: the plants, animals, houses and other objects
- `paint.js`: the shaders and the watercolour painting steps
