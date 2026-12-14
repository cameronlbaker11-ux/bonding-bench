# Bonding Sandbox

A free chemistry lab where you can see the atoms. Build any molecule, watch it take its real shape, and set reactions going in 3D: every element, bonds that form and break by the physics, labs, games and a full course. It is a single HTML file with no build step.

**Live:** https://bondingsandbox.com · **About, teachers and privacy:** https://bondingsandbox.com/about.html

## Use it on another site

```html
<iframe src="https://bondingsandbox.com/"
        style="width:100%;height:90vh;border:0" allow="fullscreen"></iframe>
```

## Files

- `index.html`: the whole app
- `about.html`: about, for teachers, privacy policy
- `manifest.webmanifest`, `sw.js`, `icon-*.png`: installing as an app and working offline
- `og-image.png`: the picture shown when the link is shared
- `tests/`: Node checks (`node tests/realism.js` and the others)
