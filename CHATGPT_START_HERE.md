# Start here (for ChatGPT)

Project: WoodsWork website (handmade modular wooden tiny houses, Portugal). Static site, no build step: index.html, app.js, scene.js (Three.js 3D), assets/.

Read in this order before touching anything:
1. SITE_RULES.md - current state and rules (source of truth)
2. PROJECT_BRIEF.md - numbered decisions and history
3. TASK_CHECKLIST.md - what is pending

Rules:
- Keep the style: earthy palette (CSS variables in index.html), Instrument Sans/Serif self-hosted, clean, minimal, slightly luxurious, fun. No Google Fonts, no new colours, no cookies/analytics.
- Do not remove or break the scroll-driven 3D scene (scene.js) or the house model (assets/house-model.js).
- One change at a time, small edits, no rewrites of whole files.
- After EVERY change: add an entry to CHANGELOG_CHATGPT.md. Do not edit SITE_RULES.md, PROJECT_BRIEF.md or TASK_CHECKLIST.md (Claude maintains those).
- All house images are visualisations (no houses built yet). Label AI content as such.
- Ask the owner before spending money or adding services.
- Test the 3D in a real browser via a local server (python -m http.server); opening index.html directly will not load it.
