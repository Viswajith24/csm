# CareerStarts | Editorial scroll website

A standalone investor / public marketing website for CareerStarts, built with Next.js 16, React 19, TypeScript, Tailwind CSS 4, GSAP + ScrollTrigger, Lenis and Lucide.

## Visual direction

This version follows the supplied inspiration site's *motion language*: pinned full-screen scenes, kinetic oversized typography, deliberate palette shifts, graphic/sticker details, editorial layouts and staged reveals. The design is original to CareerStarts and uses its green identity, warm paper, charcoal and gold. The Gemini bridge video is **not** used as an animation or frame sequence. A single still bridge photograph is used only in the bridge-story scene.

## Run locally

Requirements: Node.js 20.9+.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Production check:

```bash
npm run build
npm run start
```

## Project structure

- `app/page.tsx` - complete marketing page and content
- `app/globals.css` - responsive design system and editorial layouts
- `components/SiteHeader.tsx` - responsive navigation
- `components/BridgeSequence.tsx` - pinned bridge storytelling scene
- `components/ScrollStory.tsx` - pinned kinetic type and colour transition scene
- `components/MotionShell.tsx` - shared smooth-scroll / motion shell
- `public/assets/careerstarts-logo.webp` - CareerStarts logo
- `public/assets/bridge-campus-to-work.png` - bridge still image
- `public/assets/CareerStarts-Investor-Brief.pdf` - investor brief reference

## Important content integrity notes

- Jobs and Practice are described as under development / internal testing.
- College Command Centre, Integrity Engine and Career Passport are described as product direction / long-term vision where appropriate.
- No unverified customer counts, testimonials, partnerships, traction or guaranteed hiring outcomes are claimed.
- Survey metrics include source labels and a note that samples and definitions differ.
- CTA links are internal anchors only. Add verified production contact / product URLs before launch.

## Before deployment

1. Run `npm install`, `npm run lint` and `npm run build` locally.
2. Test scroll interactions on Chrome, Safari and mobile devices.
3. Verify mobile reduced-motion and touch scrolling behaviour.
4. Add verified product, contact, privacy and terms destinations.
5. Deploy the standalone site to Vercel.

## Founder review corrections
- Removed the strong green cast over the bridge photograph and retained a subtle neutral contrast layer.
- Added a standalone CareerStarts solution chapter between the problem and evidence chapters: Learn → Practise → Demonstrate → Connect.
- Increased body-copy readability and adjusted typography for the problem, evidence, ecosystem, Integrity Engine, Career Passport, business model and closing sections.
- Reworked the header for a warm ivory background, dark readable navigation and a direct link to the new solution section.

## Latest founder-review pass (15 Dec 2026)
- Rebalanced the bridge scene toward the original sunset photography: removed the heavy green overlay, improved contrast on the overlaid headline, and animated the Education / Opportunity endpoints into view while the progress line draws across.
- Increased the legibility of the hero eyebrow, supporting copy, calls to action, small section labels and navigation-scale text.
- Fixed the kinetic headline sizing and wrapping so `VISIBLE.` remains inside the viewport; removed the bright-green background colour tween from that pinned section.
- Expanded the dedicated solution chapter with a graduate-to-city editorial image, a clearer ecosystem explanation, and detailed Learn / Practise / Demonstrate / Connect descriptions.
- Reworked the Integrity Engine area with a premium assessment-evidence still life and a clearer explanation of role-relevant tasks, similarity/anomaly signals, follow-up verification, auditable evidence and human review.
- Improved the title-and-description alignment in the evidence section and refined typography across the ecosystem, audience, passport, business model and closing sections.

Verification note: source files and assets are packaged. A full Next.js build could not be run in this environment because `npm install` timed out; run `npm install` and `npm run build` locally before deployment.


## Hero overlap correction
The hero headline and collage now occupy separate desktop zones. The headline has a controlled maximum width and responsive type scale; the collage sits in its own right-hand visual column. Tablet and mobile layouts stack the collage beneath the copy so it cannot overlap the headline.

## Redesign: modern minimal + 3D bridge journey

The homepage has been redesigned to a modern, minimal marketing layout while
keeping all existing content, statistics (with sources) and integrity caveats.

- **3D hero journey (`components/Bridge3D.tsx`)** — the first viewport is a
  living cinematic Three.js world filling the whole hero, sky included: a
  university (columns, clock tower, flag, banners) on one side, a glass
  corporate office on the other, and an arched bridge over a shimmering river
  between them, with layered skyline/hills, drifting clouds, birds,
  pollen/fireflies, a sail boat, swaying trees and foreground foliage.
  Scrolling down walks the realistic character (natural proportions, shirt,
  jeans, sneakers, backpack) from the college gate across the bridge to the
  office door — and the world travels with him: dawn warmth at the university,
  bright golden light mid-bridge, then a rich sunset as office windows, bridge
  lamps and the entrance light up. Glowing skill checkpoints (Learn →
  Practise → Demonstrate → Connect) collect in sequence with evidence cards,
  leaving a trail of light behind him. Staged text — "Where you begin." →
  "What you can do." → "Where you go." — a dawn/golden-hour/sunset chip and a
  University → Corporate office progress bar track the journey. Scrolling back
  up turns him around and he walks back towards college, with the sky, lights
  and checkpoints all reversing; he only walks while you scroll and eases to a
  stop when you stop. No external 3D model files are downloaded; everything is
  built in code. `three` is the only new runtime dependency.
- **3D models across the page (`components/Model3D.tsx`)** — rotating book,
  target, verified badge and connected-nodes models for Learn / Practise /
  Demonstrate / Connect, a trust shield for the Integrity Engine, and a
  pointer-tilting Career Passport. Models render only while on screen, cap
  pixel ratio and dispose cleanly.
- **Modern minimal restyle (`app/page.tsx`, `app/globals.css`)** — sentence-case
  headlines with normal word spacing, sticky header with a clear CTA, clean
  cards, readable labels and contrast, a proper footer with repeated
  navigation, and the previous scroll-pinned kinetic section condensed into a
  short "Don't just learn. Make skills visible." band. Cream / deep-green /
  emerald identity and sparing italic-serif accents are kept.
- **Accessibility & fallbacks** — all copy is real HTML text (canvases are
  `aria-hidden`), `prefers-reduced-motion` gets the static sunset scene with all journey
  text readable, and if WebGL is unavailable the original bridge photograph is
  shown instead. Fully responsive with no horizontal overflow.

Run it the usual way:

```bash
npm install
npm run dev
```

Then open http://localhost:3000 and scroll slowly through the hero — then
scroll back up and watch him turn around.

## Investor narrative below the hero (Dec 2026)

Everything below the bridge hero is now structured as an investor story —
each chapter earns the next scroll, with a slim chapter rail (desktop) and
reading-progress bar tracking where you are:

- **The gap** — the five disconnected systems (Learning × Practice × Proof ×
  Hiring × Follow-up) visibly connect as the section arrives, above the three
  problem cards (readiness, visibility, trust).
- **Why now — the signals** — the sourced stats as animated data
  visualisation: the 9% vs 68% Day-1 readiness perception gap (HirePro 2026)
  as comparison bars, 42.6% employable (Mercer 2025) as a donut, ~75% of HEIs
  not industry-ready (TeamLease EdTech 2026) and 21% of corporates beyond
  CGPA (HirePro 2026) as bars, with the source-context caveat kept prominent.
- **Solution** — an interactive Learn → Practise → Demonstrate → Connect
  stepper (click, hover, arrow keys, or gentle auto-advance that pauses on
  interaction) with the 3D model for each step and its evidence output.
- **Ecosystem** — Practice, Jobs and College Command Centre cards with honest
  status badges (in development / internal testing; product direction) and
  illustrative mini interface sketches. No invented metrics.
- **Who it serves** — keyboard-accessible Candidates / Recruiters / Colleges
  tabs with illustrative product windows.
- **Trust moat** — cinematic dark Integrity Engine section: 3D shield, the
  four-step fair-verification flow animating in, and the "automated flags are
  not proof of misconduct" disclaimer kept prominent.
- **Career Passport** — a tilting holographic passport card whose skill,
  project, learning and experience entries appear as it arrives.
- **Business model** — who pays and why for student, recruiter and
  institutional plans, plus a "what we are validating — not assuming" panel
  (pricing, unit economics, willingness to pay, repeat usage).
- **Roadmap** — Now → Next → Then → Throughout validation timeline echoing
  the bridge, with early-stage honesty intact.
- **Finale** — sunset closing with the bridge arc, "Download the investor
  brief" (the existing PDF asset), start-a-conversation and walk-the-bridge
  CTAs, and a full footer.

Interactive pieces live in `components/InvestorInteractive.tsx`; all animation
respects `prefers-reduced-motion`, pauses off-screen where applicable, and
the page remains fully responsive with no horizontal overflow.

## Update: 2D bridge walk with travelling stage card

The hero walking scene is back to a 2D image, as in the original version:
the sunset bridge photograph (`public/assets/bridge-campus-to-work.png`) is
the full-bleed hero scene, and an animated 2D character
(`components/Bridge2D.tsx`, inline SVG — no new assets) walks across its
deck as you scroll, from the university to the corporate office, turning
and walking back towards college when you scroll up. He only walks while
scrolling and eases into a standing pose at rest. The man baked into the
photograph is covered by a feathered sky patch matched to the photo, so
the animated walker is the only person on the bridge.

The stage text card now travels with him: it starts under him at the
bottom-left ("Where you begin."), slides along beneath him mid-bridge
("What you can do.") and ends at the bottom-right near the office
("Where you go."), reversing with him on the way back, with a connector
from his feet to the card and the University → Corporate office progress
bar below. On phones the photograph pans to follow him so he never walks
off-screen. Reduced-motion users get a static scene with all three stage
texts. The 3D models below the hero (`components/Model3D.tsx`) and the
investor-narrative sections are unchanged; `components/Bridge3D.tsx` has
been removed.

The walker himself also matches the man in the original photograph: a
slim, backlit side-profile figure at the photo's own scale — short dark
hair, light shirt, dark trousers and dark backpack with subtle golden
rim light — rather than a large colourful illustration.

- Bridge walker redrawn as a faithful silhouette of the original photograph man (small adult head, slim light shirt, dark trousers/backpack, warm backlit rim light, photo scale), replacing the earlier illustrated figure.

## Update: glass-veil header and calmer hero copy

The header is now a frosted-glass veil floating over the hero
photograph — the image continues behind it, softened by blur and a
warm tint — instead of a solid white bar; the veil deepens slightly
on scroll so the nav stays readable over later sections, and the
mobile menu is a matching glass panel. The hero copy block was
re-gridded with more breathing room (shared left edge for eyebrow,
headline, lede and buttons; buttons equal-height on one baseline
with glass secondary), a soft dawn halo, staggered entrance, an
animated underline on "speak louder" and gentle button hover
effects. The bridge walk, travelling card and investor sections are
unchanged.

## Update: bold button header, no glass veil

The glass-veil header has been removed. The header is now fully
transparent over the hero photograph and gains a clean solid warm-paper
background with a hairline and soft shadow once the page scrolls, so it
stays readable over dark sections. Navigation type is larger and bold,
and every nav item is an unmistakable button: a solid pill with a
deep-green outline, hard offset shadow and green dot that fills green
and lifts on hover and presses down on click, with a clear keyboard
focus ring. "Let's connect" stands out further with a gold offset
shadow. The mobile menu is a solid warm-paper panel of large bold
button rows. Hero, bridge walk, travelling card and investor sections
are unchanged.

## Update: logo badge, extended hero image, falling-guy gap background

The CareerStarts logo now sits on a solid cream pill badge (matching the
nav buttons) and the hero photograph is scaled slightly smaller, so the
logo no longer merges with the university tower. The hero "Explore
CareerStarts" / "Why a different approach?" buttons have been removed
and the copy rebalanced. The bridge photograph now extends through the
manifesto section ("Don't just learn. Make skills visible.") under a
warm cream veil, with larger, darker text for readability, fading into
the marquee. The gap section gained a low-opacity background scene
(`components/GapFallingBackground.tsx`, inline SVG): the bridge is
broken in the middle and the same guy falls through the break,
continuing to fall (with a slow tumble) as the user scrolls through
the section, reversing on scroll up; static under reduced motion.

## Update: bigger header/hero type, plain logo, manifesto + gap backgrounds

Header nav buttons and "Let's connect" are larger with bolder type
(nav collapses to the menu earlier so it never crowds), and the hero
headline/eyebrow/lede are larger. The logo badge/button look is
removed — the plain logo sits over pale sky (the hero photo is zoomed
slightly and shifted left so the university tower moves away from it)
with only a soft warm halo on the artwork. The manifesto section no
longer repeats the hero photograph (the hero already shows the
photo's bottom edge, so re-using it looked like a separate image);
it now continues the scene by design — hero greenery tones melting
into dawn gold and warm paper, a sun glow, grain, and a bridge-arch
path carrying Learn / Practise / Demonstrate / Connect checkpoints.
The gap section's falling-guy / broken-bridge background opacity is
raised substantially so it reads clearly, with larger, darker, bolder
gap text and near-solid cards keeping everything readable.

## Update: calculator burst transition + reconstructing bridge (Why now)

Moving from the gap section into "03 / Why now — The gap is
measurable" now plays a scroll-driven transition first
(`components/SignalsTransition.tsx`): the screen blurs behind a
veil, a calculator pops up centre-screen and calculates the
section's own sourced figures (42.6% employability, 9% vs 68%
Day-1 readiness, ~75% not industry-ready, 21% beyond CGPA) with
keys lighting up, then bursts into a spray of numbers/symbols as
the blur clears and reveals the statistics page. Scrolling back up
reassembles it. Behind the statistics, the broken bridge from the
gap section is slowly reconstructed as the user scrolls — deck
segments, arch pieces, support pillar, scaffolding, crane and
deck lights, with the guy walking out along the rebuilt deck. It
is deliberately never finished: reconstruction caps at ~82%, the
final segment stays dangling from the crane, and a portion of the
deck/railing remains broken at the end of the page. All stats,
sources and caveats are unchanged. Reduced motion skips the
transition/runway and shows the bridge statically part-rebuilt.

## Update: calculator transition is now a fast 2-second sequence

The calculator transition into "The gap is measurable" is no longer
scroll-scrubbed across a runway. As soon as the section starts
entering the viewport from the disconnected page above, the
calculator pops up over the blurred screen and starts calculating
automatically; over ~2 seconds it cycles faster and faster through
the sourced figures, visibly overloading (flashing keys, flickering
display, intensifying shake and heat glow), then bursts and reveals
the statistics page already underneath — no extra scrolling needed
and scroll is never trapped. Scrolling back up above the section
re-arms it so the next entry replays; anchor jumps ("Why now") and
entry from below skip straight to the revealed page. The
reconstructing-bridge background is unchanged: scroll-driven,
capping at ~82% with the final segment still dangling. Reduced
motion still skips the transition entirely.
