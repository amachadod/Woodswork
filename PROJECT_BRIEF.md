# WoodsWork website · PROJECT_BRIEF

The single source of truth. Every decision gets a numbered section and a reason. Never rewrite old sections: add new ones.

## 1. Who and what (5 Dec 2026)
- Client: Aaron Woods, Irish woodworker, workshop in Atouguia da Baleia (near Peniche), Silver Coast, Portugal.
- Company: WoodsWork. Handmade wooden tiny houses, built in modules that come apart, travel by road and are rejoined on the buyer's land.
- Stage: new company. No built houses yet, so every house image is a visualisation and is labelled as one.
- Audience (first guess, to check with real enquiries): 1) glamping, rural tourism, alojamento local; 2) private buyers with land; 3) international buyers looking at Portugal; 4) surfers and remote workers (good for the brand, fewer sales).

## 2. References
- ampleco.com.au: calm bands, big landscape photos, regular-weight grotesk, short headlines with a full stop, floor-plan cards, collection vs commissions. Full teardown in the Claude doc "Ampleco teardown + design brief".
- WoodsWork brand kit (folder `WoodsWork/WoodsWork logo kit` and the brand guidelines PDF): colours, logo, voice.

## 3. Look (decided 5 Dec 2026)
- Logo: the official wordmark (`WoodsWork_wordmark_reverse.svg`) with the letters recoloured to off-white #FBF8F2 for the hero, because Alberto asked for white letters. The Clay house is unchanged. Over light backgrounds the nav swaps to the official Cocoa/Clay wordmark.
- Type: Instrument Sans (regular, like Ampleco's Helvetica but not the same) and Instrument Serif italic for one word per headline. Self-hosted woff2 files, no Google Fonts. Note: the brand guidelines say Rubik Mono One + Rubik. The website uses Instrument by request; the logo stays in its own shapes.
- Colours: brand palette (Shell, Dune, Cocoa, Clay, Sage) plus a deep pine green #3C4636 and soil brown #2F241F for bands, as Alberto asked for green, brown, dirt and sand. Off-white, never pure white.
- Feel: clean and calm with small playful details: dimension-line labels, a marquee with the house symbol, a moving truck, footer windows that light up.

## 4. Structure (decided 5 Dec 2026)
Hero (forest render with smoke) → intro + 3 facts → 3D "plan to place" scroll scene → module configurator → houses gallery → marquee → materials with hotspots → who it's for → process with truck → custom commissions → about Aaron → contact form → footer.

## 5. The 3D scene
- Uses the real model `house.glb` from the old WoodsWork folder, packed as `assets/house-model.js` because the artifact host does not serve .glb.
- Steps tied to scroll: plan lines draw → walls rise as a white model (clipping plane) → real materials wipe across → the house splits into 3 modules → back together, warm light.

## 6. Invented for the preview (replace with real info)
- Sizes: module ≈ 2.4 × 2.5 m (6 m²), standard house 3 modules, 18 m², 7.2 m long.
- Process timings (weeks 1–4 design, 5–16 build).
- Aaron's story, quote and the caption on his photo.
- House names: o pinhal., a fogueira., a floresta.
- Email woodswork@gmail.com is taken from the v1 site README.

## 7. Aaron's photo
Colour cooled (less red and yellow, slightly less saturated) as asked.

## 8. Discarded
- Nothing yet.
