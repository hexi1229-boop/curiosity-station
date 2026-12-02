# Pump course build

From the repository root:

```sh
python3 tools/pump-colorfigures/build.py
node --test tests/pump-model.test.js tests/pump-course.test.js
```

Sources: `pump-model.js` (physics), `pump-figure.js` (illustration and controls),
`pump-content.js` (task metadata and validated restoration), `pump-course.js`
(teaching and existing record integration), `pump-course.css` (course layout).
`pump.html` is generated and committed for GitHub Pages. It embeds the vendored
engine but loads course scripts/styles locally.

The illustration engine recreates the body while mounting. Runtime dependencies
needed before mounting are in the head; the figure script has a head preload link
so the site's existing offline resource collector can still discover it after
mounting. Course, record and offline initialization run after the illustration.
