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
