# Colorfigures local runtime

Author: April Zhu. Source: https://april-zhu.com/colorfigures/colorfigures.zip
Downloaded and inspected 2026-12-02; archive SHA-256:
`0841885eee5ce555657f7cad767db0b55990e1fce69af07b56e14f96ba4cf4e2`.

`scripts/build.py` and `LICENSE` retain the upstream files. `assets/core.js`
retains upstream content with trailing blank-line whitespace normalized.
The course build script is `../pump-colorfigures/build.py`. It applies local
Chinese label metrics, text size, control positioning and finite camera input
fallbacks before embedding the engine in `pump.html`. The MIT license is also
embedded in the generated HTML. No CDN or hosted model is needed at runtime.

This engine projects manually constructed 3D coordinates into SVG. It does not
calculate gas physics; `pump-model.js` owns the separate teaching model.
