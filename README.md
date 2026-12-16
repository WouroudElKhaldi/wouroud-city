# Wouroud's City

The 3D portfolio of **Wouroud El Khaldi**, Mid-level Full Stack Software Engineer (Tripoli, Lebanon).

Instead of scrolling a page, you walk a small city. Central Plaza connects eight districts, and every
building in them is generated from portfolio data:

| District | What's inside |
| --- | --- |
| Business District | Work experience: floors = months worked, glass HQ towers |
| Skill Downtown | One tower per skill, height = level, each with its own shape and 3D logo |
| Project Harbor | One warehouse per project, tinted in its brand color |
| Campus | Studies |
| Training Park | Certificates, bootcamp and scholarship pavilions |
| Polyglot Quarter | Arabic, English, French |
| Hobby Quarter | Art studios, and an easel where you can paint and save your picture |
| Arcade Pier | **Full Stack**, a block-stacking game (HTML → CSS → JS → React → Node…) |

Recruiters can skip straight to the 2D résumé at `/resume` or download the PDF CV.

## Screenshots

<p align="center">
  <img src="docs/screenshots/plaza-laptop.webp" width="74%" alt="Central Plaza on a laptop" />
  <img src="docs/screenshots/plaza-phone.webp" width="22%" alt="Central Plaza on a phone" />
</p>

<p align="center">
  <img src="docs/screenshots/skill-downtown-laptop.webp" width="74%" alt="Skill Downtown on a laptop" />
  <img src="docs/screenshots/skill-downtown-phone.webp" width="22%" alt="Skill Downtown on a phone" />
</p>

## Features

- Third-person character (girl with optional hijab and modest outfits, guy, or robot)
- Welcome screen with personas: recruiter, developer or visitor, each with its own guided tour
- Round districts: central plaza and fountain, park, ring road with traffic, clustered buildings, market stalls
- Every building is unique: rooftop emblem, brand color and silhouette per skill / project / job
- Info panels with cross-links (tech → skill tower → projects and jobs that use it)
- Minimap and full map with click-to-navigate waypoints
- Day / night, rain / snow / fog, night spotlight
- Lots to play with: trees, flowers, balls, cones, pigeons, cars, lamps, fountain coins, benches, NPC chat
- Phones: joystick, jump and action buttons, compact HUD, lighter graphics preset
- SEO: Open Graph image, sitemap, robots, JSON-LD

## Controls

| Desktop | Phone |
| --- | --- |
| `W A S D` / arrows: walk, `Shift`: run, `Space`: jump | Joystick (push to the edge to run), jump button |
| `E`: interact, `M`: map, `Esc`: close | Action button, tap the minimap |
| Drag: look, scroll: zoom | Drag: look, pinch: zoom |

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npx tsc --noEmit   # type-check
npx eslint src     # lint
```

Set `NEXT_PUBLIC_SITE_URL` in production so share links and the sitemap use the real domain.

## Stack

Next.js 16 (App Router) · TypeScript · React Three Fiber · drei · Rapier physics · Ecctrl character
controller · Zustand · Zod · @react-three/postprocessing · Tailwind CSS 4.

All content lives in `src/content/seed.ts`, validated by `src/content/schema.ts`. The world is pure
data → layout (`src/world/`) → components (`src/components/city/`). See `HANDOFF.md` for the
architecture and `tasks.md` for the roadmap.

## Credits

- People: [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) avatars and animations (MIT)
- Cars: [Kenney](https://kenney.nl) Car Kit (CC0)
- Sky light: [Poly Haven](https://polyhaven.com) (CC0); bark texture: Poly Haven "Bark Brown 02" (CC0)
- Font for 3D labels: Inter (SIL OFL 1.1), via Fontsource
- Everything else (trees and plants, outdoor textures, buildings, rooms, games, sounds) is generated in code
