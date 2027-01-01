<img src="public/icon.svg" alt="miss match app icon" width="96" />

# miss match

**Girl Math, meet real math.**

A visual wardrobe and personal stylist inspired by the artistry of ballet. Fall in love with your wardrobe again, create outfits that feel like you, and make more mindful choices for your wallet and the planet.

**More outfits. Less waste. Smarter spending.**

Raspberry, teal, warm brown and paper neutrals give the interface a familiar, expressive identity. Inspired by ballet and classical music, its balance of softness and structure puts personal expression and practical information side by side.

**[Open miss match](https://outfit-muse-ha6x.vercel.app/)**

## Styling baseline and learning

Every profile, browser and device starts from the same rules: colors match or complement, prints on top and bottom work together, and shapes and materials balance. Liked, saved and worn looks then tune suggestions on that device only; learned taste does not sync.

## Founder story

I’ve always been a fashion girlie and an environmental science girlie at heart. As a kid, I watched Project Runway and sewed clothes for my dolls. Today, I still find new possibilities in the pieces I already own. As a software engineer, I built **miss match** to bring that creativity together with practical tools, a little girl math and a more thoughtful way to get dressed. The artistry of ballet and the music of Tchaikovsky inspire its balance of strength and softness. I hope it helps you see your wardrobe with fresh eyes, feel good in what you wear and pause before buying more.

The About page pairs this story with the supplied founder illustration. Its 320×320 transparent cutout in `public/images/about/founder-cutout.png` already includes the cream circle behind the figure, so the page does not add a background.

## Interface design

**miss match** uses fashion-editorial typography, delicate musical-score-inspired dividers and restrained references to movement rather than a literal ballet theme. The shared tokens in `src/design-system.css` define raspberry actions (`--mm-raspberry`), teal accents (`--mm-teal`), warm brown text (`--mm-ink`), neutral surfaces, borders, radius and shadow. `src/editorial-theme.css` adds striped paper framing, a dress-up stage and off-white garment backdrops. Fraunces is bundled locally for display headings under the [SIL Open Font License](public/fraunces-license.txt); body text uses the system sans-serif stack for readability. `src/brandContrast.test.ts` checks selected text and state combinations; it is not a substitute for checking each new foreground/background pairing. Focus indicators must remain visible, and motion must respect reduced-motion preferences.

Two layers sit on top of the shared styles for specific screen sizes. `src/mobile-ui.css` covers phones (up to 767 px), with a bottom navigation bar, compact doll header and a feedback row that fits 320 px screens. `src/desktop-ui.css` covers laptops (from 1025 px), with a wider studio and side-by-side panels. Both load last in `src/main.tsx`, so they override the shared rules at equal specificity.

Settings keeps its native expandable sections and adds a section index: a side index on wider screens and a wrapping index at narrower widths. Links open their target section; profile data, reset confirmation and disclosure controls remain unchanged.

## Accessibility (WCAG 2.1 AA)

Miss Match targets **WCAG 2.1 Level AA** across web and mobile browsers. The practices below are the working standard for new and changed UI:

- **Contrast:** text is at least 4.5:1 against its background (3:1 for large text and essential UI such as icon buttons, focus rings and form borders).
- **Keyboard:** every control is reachable and operable with a keyboard, in a logical order, with no keyboard traps.
- **Focus:** focus indicators stay visible on every interactive element.
- **Touch targets:** interactive controls are at least 44×44 CSS px on touch screens.
- **Names and state:** icon-only buttons have an accessible name, and toggles expose their state (for example `aria-pressed`). Decorative icons are hidden from assistive technology.
- **Motion:** animation respects `prefers-reduced-motion`.
- **Live updates:** status and error messages are announced through live regions.

This is a design target, not a certified audit. Automated checks cover the colour pairings in `src/brandContrast.test.ts`; keyboard, screen reader and mobile browser testing still need to be done by hand for each release.

## Contents

<details>
<summary>Explore this README</summary>

- [Styling baseline and learning](#styling-baseline-and-learning)
- [Founder story](#founder-story)
- [Interface design](#interface-design)
- [Accessibility (WCAG 2.1 AA)](#accessibility-wcag-21-aa)
- [Quick start](#quick-start)
- [Features](#features)
- [How recommendations work](#how-recommendations-work)
- [Privacy and data](#privacy-and-data)
- [FAQ](#faq)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Development](#development)
- [Project layout](#project-layout)
- [Deployment](#deployment)
- [Limitations](#limitations)

</details>

## Quick start

1. In **Studio**, describe your plans, mood, weather or a piece you want to wear.
2. Tap **DRESS ME** or **Generate**.
3. Swipe the doll's top, bottom or shoes (or use the arrows) to change a piece.
4. Tap the bookmark icon beside **Love it** and **Not a match** to save the look, rate it, or tap **I wore this** after wearing it.

## Features

| Area | What you can do |
| --- | --- |
| **Studio** | See your look on one doll dressed in real garment photos. Swipe, drag, scroll, or use the arrow buttons or arrow keys to change pieces. Type or speak a request; the current request appears above the look and Generate stays available on screen. |
| **Planet impact** | See the estimated carbon, water and waste saved by rewearing the pieces in your outfit. |
| **Wardrobe** | Add, edit, search and favorite pieces. Choose a photo or take one with a camera in supported browsers; styling, fit, cost and care fields are in expandable sections. Explore wardrobe gaps compares saved categories and occasion tags in the unfiltered active wardrobe; missing tags may make coverage look incomplete and it does not recommend buying. Search stays visible; expand **Category & color** to filter, see active choices, and clear filters together. Each section grouped by type shows two rows, with **See more** revealing two more rows at a time and **See less** to collapse. Cards show the purchase price and cost per wear. Within a section, pieces are ordered by color, then style and fabric. |
| **Saved looks** | A tab inside **Wardrobe** for browsing bookmarked looks. Duplicate combinations are merged. |
| **Style Aura** | A slowly pulsing pastel halo read from My Style, your wardrobe and saved, loved and worn looks, with a changing sentence and colour key. It appears once something is set in My Style and you have a saved or loved look, or a top and a bottom, and grows more detailed as you add more. |
| **My Style** | Pick preferences or describe them by voice or text. Use a compatible browser model or set up a free on-device semantic model that suggests existing choices for you to select. Alison's demo changes still require admin approval. |
| **About** | The founder story, the app's goals and how it works, one tap from the navigation. |
| **Settings** | Dropdown sections for profiles, learning, weather and location, data reset, wear history and privacy. |
| **Help (?)** | Replay the introduction or read About. |

On phones, **Settings** is in the bottom navigation bar.

**Cost per wear** is purchase price divided by confirmed wears. Generating, liking or saving never counts as a wear. Prices show in USD; retailer-sourced sample prices are dated references, not your actual spending.

**Planet impact:** each logged wear after a piece’s first counts as 1/30 of a new item you did not need to buy.

| Per new item | Carbon (CO₂e) | Water | Waste |
| --- | --- | --- | --- |
| Top | 7 kg | 2,700 L | 0.2 kg |
| Bottom | 33.4 kg | 3,781 L | 0.6 kg |
| Shoes | 14 kg | 4,000 L | 0.8 kg |

These are rounded estimates, not measurements of your garments. Water for tops follows [WWF](https://www.worldwildlife.org/stories/the-impact-of-a-cotton-t-shirt), bottoms follow [Levi’s jeans life-cycle study](https://levistrauss.com/wp-content/uploads/2015/03/Full-LCA-Results-Deck-FINAL.pdf) and shoe carbon follows [MIT](https://news.mit.edu/2013/footwear-carbon-footprint-0522). The other figures are assumptions.

**Materials:** enter compositions such as `95% cotton, 5% elastane` to see the natural, recycled and other fiber mix. This is not a sustainability score.

**Profiles:** *Alison* (the default demo user, petite, Seattle weather) and *Test User* are stored separately, so you can experiment safely. In Wardrobe, tap a category chip to see just that group. Style Aura also names your aura archetype.

## How recommendations work

Styling runs on your device: a local, rule-based ranker scores every eligible top, bottom and shoe combination. No external AI service sees your wardrobe.

- **Your words come first.** Requested and excluded pieces or colors are respected.
- **Moods are understood.** "Ice princess" favors cool blues, light neutrals and flowing details; "very girly" counts for more than "a little girly".
- **Layered requests** are split into parts. In "office siren + romantic twist for girls night that shows off upper body gains", office siren leads, romantic is one accent, girls night favors evening pieces and upper body favors sleeveless, fitted tops. Legs and waist work too, as does "cover my arms".
- **Sweaters** include cardigans, knits and knit tops, henleys, pullovers, jumpers, hoodies, sweatshirts, sweater vests and polo sweaters.
- **Bodysuits** always count as tops.
- **Style signals** include color harmony, silhouette, pattern, fabric, occasion, preferences, favorites, feedback and recent wear.
- **Weather and time:** choose a city in Settings for live weather from [Open-Meteo](https://open-meteo.com/) (free for non-commercial use).
  - Temperatures display in **Fahrenheit** and times as **AM/PM**.
  - A temperature typed without a unit is read as Fahrenheit. Celsius also works if you include `C`.
  - Conditions you type override live weather. Stale or offline weather is not used.

## Privacy and data

- Your wardrobe, looks, history and preferences stay in **this browser's local storage**. There is no account or cloud sync, so clearing browser data removes them.
- City searches and forecasts go to Open-Meteo. Precise device location is never requested.
- Camera access is optional and requires browser permission. On phones, **Take a photo** requests the device's rear camera through its native capture interface when supported. Library and camera images are prepared locally before you select **Save piece**; large images are resized to fit browser storage, and demo edits may require approval. Browser storage limits still apply. The optional Google Lens link opens a separate site; photos are not sent there automatically, and any match and details must be checked and entered manually.
- Voice input uses your browser's speech service, which may need a connection. miss match does not store audio. My Style uses a compatible browser model when available. Otherwise, you can set up a free quantized DeBERTa natural-language-inference model: the first download is approximately 120 MB, needs internet and storage, and fetches model files from Hugging Face and runtime files from jsDelivr. Interpretation runs locally; descriptions are not sent to either host. It suggests from the existing style, color, pattern, material, fit and occasion choices, not arbitrary custom phrases. Suggestions can be wrong or misunderstand dislikes, so select each one before adding it. Performance and support vary by device; custom details can be entered manually. Browser storage may evict model files. The transcript is not saved automatically.
- Resets and deletions require the admin password, checked online for each action. This prevents accidents; it is not account security. New pieces for Alison's demo are maintained in the application source rather than added in the frontend. Editing or deleting existing demo pieces and saving My Style changes require approval; Studio and Saved stay open. Personal wardrobes retain the add-piece control.

## FAQ

<details><summary>Why can't I switch a piece?</summary>

Your request may require it or exclude the alternatives. Try a broader request.

</details>
<details><summary>Why is cost per wear unavailable?</summary>

Add a purchase price, then log at least one wear with **I wore this**.

</details>
<details><summary>Why do I still see an old version?</summary>

Wait for the deployment to finish, then choose **Refresh** when the update notice appears, or reload the page. Your data is kept.

</details>
<details><summary>How do I test without touching my wardrobe?</summary>

Switch to **Test User** and load its demo collection.

</details>

## Tech stack

| Layer | Technology |
| --- | --- |
| Interface | React, TypeScript, CSS, lucide-react icons |
| Build and tests | Vite, TypeScript, Vitest |
| Local semantic inference | Transformers.js and quantized DeBERTa, running in a Web Worker |
| Storage | Browser localStorage and a service worker cache |
| External services | Open-Meteo for optional city weather; Vercel serverless function for admin approval |
| Optional browser capabilities | Speech recognition, camera, and compatible on-device Language Model API |
| Image preparation | Python scripts for garment cutouts and fitting |

## Architecture

The React application in `src/App.tsx` owns page navigation and profile state. Components render the wardrobe, Style Aura, Settings and Studio; the doll composes garment imagery using `OutfitAvatar.tsx` and photo-fit helpers. `services.ts` and related modules perform recommendation, feedback, wear-history and cost calculations locally. Profiles and their data persist in the browser rather than a database or account service.

Weather requests use Open-Meteo only when a city is selected. Protected demo changes call `api/admin-authorize.ts` for approval; the API does not provide wardrobe storage. The service worker caches the application shell and assets for subsequent offline visits. Speech recognition and on-device language interpretation depend on browser support, as described in [Privacy and data](#privacy-and-data).

## Development

Built with React, TypeScript, Vite and Vitest. Requires Node.js 20 or later.

```sh
npm install
npm run dev       # local development
npm test          # unit and rendering tests
npm run build     # type-check and production build into dist/
npm run preview   # serve the production build
```

### Regenerate garment images (optional)

Requires Python 3.11 and `scripts/requirements-cutouts.txt`, ideally in a virtual environment. Everything runs locally.

```sh
python scripts/cutout_photos.py --only bottoms/grey-pleated-micro-skirt  # process one piece
python scripts/cutout_photos.py --check  # validate all cutout-original.png files
python scripts/flatten_cutouts.py        # write the lighting-evened cutout.png from each original
python scripts/flatten_cutouts.py --check
python scripts/fit_photos.py             # rebuild all fitted layers and the manifest
python scripts/fit_photos.py --check     # validate size and coverage
```

To add a piece, convert its photo to `photo.jpg` (or `photo.png`) in `public/images/wardrobe/<category>/<piece>/`, run `cutout_photos.py --only <category>/<piece>`, then `flatten_cutouts.py`, then `fit_photos.py`. Pieces without a fitted layer still appear, but as an uncalibrated photo placement. Do not commit photos that show a person. The first cutout run downloads public model weights into `.cutout-work/`. Review new cutouts before publishing, and preserve existing illustrations unless they need updating. The fit command rebuilds every fitted layer and `src/photoFits.json`; check its changes before publishing. When images or styles change, bump the cache version in `public/sw.js`.

## Project layout

| Path | Contents |
| --- | --- |
| `src/App.tsx` | Pages and navigation |
| `src/mobile-ui.css`, `src/desktop-ui.css` | Phone (up to 767 px) and laptop (from 1025 px) layers, loaded after the shared styles |
| `src/closets/` | Profile seed garments and shared asset mappings |
| `src/photoFits.json` | Cutout-to-Studio image mapping |
| `src/OutfitAvatar.tsx` | The doll |
| `src/services.ts`, `src/stylingMood.ts` | Recommendations and mood matching |
| `src/weatherContext.ts` | Weather and local time |
| `scripts/` | Image cutout and fitting tools |
| `originals/` | Unprocessed source photos as supplied; not served by the app. Photos showing a person stay out of git |
| `public/images/wardrobe/` | Per-piece originals, cutouts, fitted layers and illustrations; older assets may remain for compatibility ([asset notes](public/images/wardrobe/ASSETS.md)) |
| `public/icon*.{svg,png}`, `public/apple-touch-icon.png` | App icons: a two-tone bow over an equals sign |
| `api/admin-authorize.ts` | Admin password check |

## Deployment

Pushes to `main` deploy to Vercel.

1. In Vercel, open **Settings > Environment Variables** and add `ADMIN_PASSWORD` for Production.
2. Redeploy so the value takes effect.

For local use, put it in an ignored `.env.local` (see `.env.example`). Never commit it or give it a `VITE_` prefix. Without it, resets and deletions stay disabled.

A service worker caches the app and images for offline use after a successful online visit.

## Limitations

- The doll is a 2D styling preview, not a size-accurate or physical try-on.
- In Test User, uploaded photos are cut out and traced into SVG artwork in the browser. Plain, contrasting backdrops work best; uploads are placed on the doll approximately, not warped to fit.
- Request matching is rule-based and does not understand every phrase.
- Data export/import and a full accessibility audit are still to come.
