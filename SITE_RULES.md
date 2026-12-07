# WoodsWork website · SITE_RULES

What the site is right now. Current state only, no history (that lives in PROJECT_BRIEF.md).

## Files
- `index.html`: all sections and their styles (one small `<style>` per section).
- `app.js`: nav, reveals, configurator, gallery, material hotspots, truck, form.
- `scene.js`: the Three.js plan-to-house scroll scene. Three r0.170 from jsdelivr via import map.
- `assets/house-model.js`: the house.glb as base64. `assets/img/`: jpg + webp of every image. `assets/fonts/`: self-hosted woff2.

## Rules that never break
- Brand palette only: Paper #FAF6EF, Shell #F4EDE2, Sand #E5C9A2, Sand2 #EADBC4, Cocoa #563F39, Soil #2F241F, Clay #C76F4D (accents and big shapes, never small text), Sage #ABB79B, Pine #3C4636.
- Fonts: Instrument Sans 400/500/600 and Instrument Serif italic, self-hosted. No Google Fonts.
- Never retype the logo: use the SVG files.
- Every house image says "Visualisation" until real photos exist.
- No cookies, no analytics, no tracking.
- "Preview" never means publishing to the real domain. Only "web" or "directo" means live.
- Ask before spending money.

## Type scale
Hero 46–112px · H2 34–60px · H3 22–27px · body 17px · small 14px · captions 12.5px. Headlines regular weight, letter-spacing −0.025em, one italic serif word.

## Motion
Ease cubic-bezier(.22,1,.36,1). Reveals 1s. 3D scene scroll-scrubbed with smoothing 0.09. Everything readable with reduced motion.
