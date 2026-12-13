# The Point to Point visual language

Use the company name **Point to Point Surveying Services** and the official tagline **Precision in Every Point**. Speak directly to owners and buyers in clear, conversational English. Introduce a technical term through what people can see, for example a boundary corner, a change in elevation, or a reading below the water surface.

## Palette and type

| Role | Color | Use |
|---|---|---|
| Survey navy | #061D31 | Main dark field, logo close |
| Deep blue | #0C2B42 | Secondary plane or water cross-section |
| Paper | #F3F6F7 | Plans, negative space and text on navy |
| Ink | #102B3B | Text and linework on paper |
| Pale blue-gray | #BDCFD5 | Secondary labels on navy |
| Survey cyan | #65D1E3 | The active point, bearing line or depth reading on navy |

On paper, pair pale geometry with a dark ink label or outline. Hold color steady as an object moves between scenes. The moving point earns the accent. For 1080-wide portrait start with Manrope 800 around 84–112 px for short headlines and Source Sans 3 around 48–60 px for captions. Both families and their OFL notices are bundled in `assets/fonts/`. These roles follow the current site typography. Give key labels generous side margins and keep captions and the CTA clear of the bottom and right-hand Reel controls. Check the result at 360 × 640.

## Drawing vocabulary

Use `lib/survey.js` for four original line glyphs and a constant-speed polyline reveal. `P2P.icon(ctx, family, x, y, size, color)` accepts land, aerial, water and consultation. `P2P.trace(ctx, points, progress, color, width)` accepts pixel coordinates and progress from 0 to 1. Enlarge the subject into a diagram when an icon alone cannot explain it.

| Service group | Subject and motion |
|---|---|
| Land Surveying | A tripod sights a prism. A measured line reaches a vertex. Draw the next side only when its point appears. |
| Aerial Surveying & GIS Mapping | Parallel flight lines pass across the study area. Shift into aligned map layers, with the active layer labeled. |
| Hydrographic & Bathymetric Surveying | Keep the surface level. Follow the sounding vertically to a bed profile. A measured depth spans water surface to bed. |
| Consultation & Technical Assistance | A client question leads to review of a plan or record. Highlight the relevant part and resolve on an agreed next step. |

Construct the map geometry yourself. For an example, use a small “Illustrative plan” or “Illustrative profile” label when the viewer might infer a real site. Use verified data for a named place. A locality marker identifies the area only. Tie claims about measurements, turnaround, deliverables, certifications and legal outcomes to an approved source for that project. A symbolic plan needs no invented coordinates, scale bar, official seal or signature.

## Motion and signature

Favor a measured draw-on, a brief instrument lock, or a camera move along the same line. Keep adjacent beats visually connected. For example, a cyan sight line can become the first ink edge on a paper plan. A clean change to a broad pale field can make the reveal stronger than a glow. Give spoken explanations enough stillness to read.

Use `assets/official-logo.svg`, derived directly from the supplied **ptp_logo_sharp_black_bg.svg**. Its white artwork is intact, with the black background removed and the viewBox tightened. Reveal it over navy with a quiet mask or opacity change. Keep its proportions and lettering intact. Avoid redrawing or retyping the wordmark. Give the end card roughly 2–3 seconds for the logo, tagline and, when relevant, one CTA. The company Messenger destination is https://m.me/ptp.surveying.
