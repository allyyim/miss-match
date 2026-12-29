# Outfit Muse

Your wardrobe. Your style. Your muse.

A local-first wardrobe and outfit-styling app for wearing more of what you already own. Recommendations are starting points, not rules.

[Open Outfit Muse](https://outfit-muse-ha6x.vercel.app/)

## Explore

1. Start in Studio and describe your plans or a piece you want to wear.
2. Generate a look, then swipe a piece or use the arrows to refine it.
3. Save a combination, give feedback, or log **I wore this** after actually wearing it.

Studio is the landing page; there is no separate Home tab. The mobile header shows the same eight-ray SVG logo and Outfit Muse wordmark as desktop, with YOUR WARDROBE, REIMAGINED in smaller text underneath; the mark does not depend on device fonts. Clicking the brand on any device returns to Studio. The circular Help (?) control beside the profile picker opens Replay introduction and About Outfit Muse. First-time visitors still get the skippable three-step introduction automatically; completion is remembered once per browser, independently of profiles, and Help can replay it at any time. About combines a concise value proposition and quick start with expandable explanations of technology, accessibility, CPW, materials and privacy.

<details open>
<summary>Wardrobe and outfits</summary>

- Add, edit, search and favorite garments, with photos, purchase prices, material compositions and wear counts. Wardrobe is grouped in this order: short-sleeve tops, long-sleeve tops, jeans, trousers, skirts, sneakers, boots, flats, Mary Janes, loafers, sandals, heels and other pieces. Empty groups are hidden; search and category filters apply before grouping, and changing a piece updates its section automatically.
- Generate a top, bottom and shoes from your wardrobe. Change one piece with arrows, touch swipes, mouse dragging, horizontal trackpad gestures or keyboard arrows on its photo. The latest look stays visible in Studio and persists across reloads, separately for each profile; Save outfit still bookmarks a look in Saved.
- Regenerate the whole look with **Generate**. Saved combinations are unique regardless of item order, ID or prompt. Older duplicates are consolidated when loaded or saved, retaining the first snapshot and any favorite flag. Love it / Not a match are always-visible feedback choices. Undo & look options explains Undo last swap versus Restore starting look, with secondary controls collapsed to avoid mobile clutter.
- Studio shows one compact, swipeable doll wearing fitted real garment photographs, including every shoe and boot. Swipe or drag a clothing region, scroll horizontally, use its arrows or focus it and press Left/Right. The sparkle **DRESS ME** button and secondary **Generate** button rerank the same eligible outfits. A readable live list identifies the selected pieces. Save, confirmed-wear logging, feedback, undo and restore remain available. Request controls wrap on narrow screens; the wardrobe editor keeps Save / Cancel visible while its fields scroll.
- I wore this immediately updates the selected pieces' wear counts and CPW in Wardrobe, without reloading. The sample collection has 27 pieces, with one white tennis-shoe entry and one black knee-high boot entry. Existing duplicate references migrate to their retained entries; boot wear counts and favorites combine, personal details are retained, and saved looks and wear history stay linked.
- Chunky block-heel loafers and their standalone SVG are removed from the collection and offline cache. Existing profiles retire that piece without deleting historical saved outfits or wear records; regular black loafers remain.
- White tennis-shoe artwork follows the supplied all-white Adidas Superstar-style reference: shell-toe ribs, tonal side panels, perforations, white laces and a white rubber cupsole. Wardrobe uses the detailed pair SVG, the doll includes shell-toe details, and Studio, Saved and the editor use the supplied `white sneakers.webp` photo.
- Black, brown and merlot knee-high boots retain detailed standalone SVG artwork in Wardrobe; Studio always uses their real photographs. The brown boot uses the replacement `brown new boots.jpg`, with dark chocolate leather-look color and crossed ankle straps reflected in its SVG. The retained legacy black-boot SVG is compatibility artwork, not another wardrobe item.
- All 27 sample garments have locally fitted photographic layers. Tops meet shoulder and waist anchors, neck openings omit photographed rear collars, trouser hems occlude boot shafts, and short hems have an opaque modesty layer over separate legs. Custom uploads remain their own images with an explicit uncalibrated-placement warning; changing metadata does not recolor a photograph. Known old brown-boot and houndstooth photo references migrate at seed 23 without replacing custom uploads or adding duplicate pieces.
- Black-loafer artwork follows the real reference's penny straps, rounded-square toes, stitched apron seams, brown lining and glossy textured leather-look finish; its real photo remains unchanged.
- **Lemonade knit crewneck cardigan** replaces the old butter-yellow boatneck T-shirt with short cap sleeves, a round neckline, scalloped button front and ribbed waist hem. Its SVG is widened 10% without changing its length, neckline, knit detail or button count; Wardrobe and the retained illustration renderer use the same wider artwork; Studio uses the fitted photograph. Its AVIF-derived JPEG remains unchanged, and saved references and personal data are preserved. Owner-provided details: **$78.40 USD sale price**, **60% viscose / 40% polyester** main fabric; trim **46% viscose / 30% polyester / 22% nylon / 2% elastane**; **Hand wash**, imported. Main and trim compositions are kept separate, and the former automatic sweater estimate is replaced without overwriting manual purchase entries.
- **Blush bodysuit** retains its round neckline, sheer dusty-blush blouson overlay, full sleeves and fitted brief. Opaque skin/lining sits beneath sheer fabric, and hair is behind the body rather than showing through the shoulders. Photographic long sleeves meet shared shoulder and cuff anchors; wrist and hand skin use a continuous fill without an artificial wrist seam.
- **Poolside Blue crewneck cardigan** adds the supplied pale aqua-blue long-sleeve reference and original detailed SVG: round neckline, dropped shoulders, eight tonal buttons and ribbed cuffs/waist. Owner price **$118 USD**; main **61% viscose / 39% polyester**; separate trim **46% viscose / 30% polyester / 22% nylon / 2% elastane**; **Hand wash**, imported. ECOVERO sourcing and lower-impact claims remain attributed product information, not an independently verified environmental score.
- **Black super low-rise flared trousers** replace the straight black trousers using the new AVIF reference: slim flat-front hips/thighs, clean low waistband and gently flared legs in brushed-back stretch twill. Owner price **$118.40 USD**; **47% viscose / 44% polyester / 6% acrylic / 3% elastane**; **Machine wash**, imported.
- **Little Ribbed Icon crewneck T-Shirt** retains its stable teddy-tee ID and historical photo filename, with a red fitted ribbed SVG and small upper-chest teddy. Owner price **$30 USD**; **57% cotton / 38% polyester / 5% elastane**, exclusive of ornamentation; **Machine wash**, imported.
- **Black floral twirl midi skirt** retains a detailed floral SVG in Wardrobe and the compatibility illustration renderer: fine rose/lilac/pink sprigs, an opaque lining, subtle fanned chiffon pleats and a translucent lower hem. Main **100% polyester**; separate lining **96% polyester / 4% elastane**, exclusive of elastic; **Machine wash**, imported.
- **Heather grey high-rise pleated micro skirt** is added at **$88 USD**, with the original AVIF, compatible photo and a matching heather-weave SVG. It has a wide clean waistband, two narrow belt loops, a smooth front yoke, two broad lower inverted box pleats and a short A-line hem. Composition and care remain unconfirmed. Both new pieces migrate once to existing My Profile wardrobes; later deletion is respected.
- **Nude ballet flats** retain Nine West in their product notes, a detailed transparent-background pair SVG, and the supplied real photo. The existing **$90 USD** remains an owner-entered price: an exact Nine West model and current matching product price have not been verified. Existing My Profile wardrobes receive the flats once; known default names migrate while personal edits and later deletions are preserved.
- **Black and White Houndstooth Mini Skirt** has an owner-provided actual price of **$70 USD**, not a retailer estimate. Existing default names, colors and missing/automatic prices migrate without replacing manually edited prices, saved outfits or wear records.
- The new **Mocha brown ribbed boatneck long-sleeve top** has a fitted, hip-length SVG, long sleeves, a shallow boat neckline and fine ribbing. Its real photo is converted from the supplied AVIF to a compatible JPEG for Studio, Saved and the editor. The owner supplied its **100% cotton** composition; its Aritzia [HomeStretch Rib Airwave Longsleeve reference](https://www.aritzia.com/us/en/product/homestretch%E2%84%A2-rib-airwave-longsleeve/114404.html?color=18891) is linked from View / edit. No purchase price or wear history is invented. Existing My Profile wardrobes receive the new sample once; Test User stays empty until a demo is loaded, and fresh demos include it. Deleting the new sample after migration is respected.
- Browse saved looks in a mobile swipe carousel, with previous/next buttons as an alternative.
- Palette-matched notifications have centered text, appear at the top and dismiss after 2 seconds, or immediately using the close button.
- Wardrobe uses sample SVG artwork, including the denim mini skirt, on every device and in both profiles. The denim skirt's doll preview reuses that exact detailed SVG: washed slate-blue twill, waistband and belt loops, metal button, riveted curved/coin pockets, stitched fly, center seam and worn sewn hem. Studio, Saved and the editor retain its supplied real photo. Studio switchers use the Magnolia, black-trouser and detailed knee-boot SVGs; other pieces use their real reference images. Saved and View / edit retain real garment references, including those SVG exceptions. Pieces without a supplied photo show an Add a photo message in Saved. Custom uploads are never replaced by sample migrations.
- Settings presents wear history as dated cards with garment thumbnails and names, most recent first. Five entries appear initially, with Show more / Show fewer controls for longer histories. Removing a log still requires admin approval and adjusts its garments' wear counts; viewing history never invents wears.

</details>

<details>
<summary>Personal style and suggestions</summary>

My Style uses selectable chips for styles, colors, patterns, materials, fits and occasions. Existing custom preferences remain available, with optional custom choices and personal notes. Changes save automatically; Save preferences provides an explicit confirmation when finished.

Try asking uses short conversational requests based on the current look, edited wardrobe, preferences, favorites, saves and wears. Ideas stay focused on clothes and plans. No weather or temperature suffix is appended from preferences or the previous request; add those conditions yourself only when wanted. Refresh ideas rotates them manually. Recent generated/replaced looks are remembered during the session; saved outfits, wears and preferences persist in this browser.

The local ranker exhaustively scores every eligible top x bottom x shoes combination after mandatory inclusions, exclusions and locks. A small, compositional semantic vocabulary maps mood words to color, softness, movement and styling traits: for example, icy/fairytale language can favor cool blues, light neutrals and flowing details. It scores edited garment metadata, not fixed outfits, brands or sample IDs, and combines complementary traits across pieces. Other supported cues include coastal, earthy, gothic, sporty and understated moods. Negated moods are down-weighted, repeated words do not stack, and inferred traits stay soft when matching pieces are absent. Unknown references are not fully understood. This is free, local rule-based semantic matching, not Watson, a language model or an external AI API. A sweater request includes top-category cardigans, knits, henleys, pullovers, sweater vests and knit polos; narrower requests and exclusions remain intact. Skating is treated as an activity, not proof of snow; the explanation distinguishes everyday pictured shoes from actual ice skates. It ranks complementary/neutral color harmony and clashes, silhouette balance, pattern/fabric coherence, shared styles, occasion fit, weather/temperature, local daypart, personal preferences, favorites, feedback and recent repetition. Generation randomly selects among up to five leading compatible combinations; whole-look Generate uses the same ranking path. Individual dimensions and ordered candidates are exposed for regression tests. Color requirements match a garment's base color, not a small pattern accent. Choose a city in **Settings > Weather & location** for current Open-Meteo temperature, precipitation and wind, plus the city's local time. Without a city, device-local time is used. Weather and city searches go to Open-Meteo; precise device location is not requested. City selection stays browser-local per profile. Loading, errors and stale/offline states are explicit, with no fabricated sunny fallback. Stale/unavailable weather is excluded from ranking. Conditions and daypart stated in the request override inferred context; weather is not appended to inspiration chips. Love it learns garments and combinations locally, shows a confirmation and fills the heart red-pink. The filled heart stays with the current look after the notification disappears, navigation or reload; generating a new look or changing a piece starts with an unfilled heart. Not a match clears the current heart and down-ranks the combination without penalizing each piece. Learning can be disabled or cleared in Settings. Explicit requests remain mandatory. It is not a language model or an image-understanding recommendation system. Open-Meteo supplies weather without an API key for non-commercial use; attribution is shown in Studio and Settings. Reference-only preference notes remain identified.

</details>

<details>
<summary>Photographic styling preview</summary>

Studio uses one photo-dressed doll, with calibrated, transparent layers sampled from the 27 supplied garment cutouts. These are approximate 2D meshes, not physical draping, body measurements or size-accurate try-on. Source limitations, folded fabric and missing edges cannot be reconstructed. Custom uploads are not automatically segmented or calibrated. The following illustration details apply only to retained standalone Wardrobe/compatibility artwork, not Studio's photographs.

The retained illustrated renderer shows approximate garment colors, sleeve lengths, fits and patterns from metadata, including a right-waist wrap bow for the pink poplin blouse. Garments follow a contoured torso and hip outline; trousers have distinct rises and leg cuts, and the hands use a smaller, gently grouped-finger silhouette. Skirts and shorts cover the upper leg junction; boot shafts follow the calf outline. Clothing silhouettes stay opaque for clarity so stray skin and hair layers do not show through. Sheer and chiffon tops include a nude camisole with a clipped fabric-color overlay to suggest the underlayer without making the whole doll transparent. It is not a photo-based or size-accurate try-on. The original garment photo remains the reference.

The taupe-trouser standalone SVG now follows the supplied photo's warm caramel-brown leather-look finish, high waist, curved pockets, button/fly, seams and creases. The pink poplin SVG follows its photo's pointed collar, rolled short sleeves, three-button placket, overlapping wrap and low right-hip tie. Fabric effects are illustrative, not verification of fiber content or a photo-based try-on.

Edit a piece's name, color or notes to refine the preview. Explicit Preview sleeves and Preview neckline controls override description guesses; sample tops carry these values directly. Descriptions such as `wide-leg`, `skinny`, `flare` and `cropped` affect the illustration. The pink poplin blouse has short sleeves, a cropped hem and a wrap bow at the right waist near the hip. The houndstooth and denim skirts have matching above-knee mini hems in their cards and doll previews. The green cashmere top has a pointed collar. The argyle sweater uses the standalone artwork's gray and pink palette with plain sleeves. The red teddy tee is fitted through the hip, not cropped. The Black floral twirl midi skirt has an opaque lining, subtle chiffon pleats and a translucent lower hem. Jeans and the matching denim mini-skirt include subtle denim twill. Long trousers have a lower, narrower rounded inner-leg join, and no skin-leg layer is rendered beneath full-length trousers. Boot cards and doll now use the same detailed three-quarter leather-look illustration, including zippers and visible block heels. Hips and thighs have slightly softer curves; the thigh/garment inseam separation is lower. Full-length trousers remain opaque without a skin-leg layer beneath the inseam. Nude flats and loafers are placed individually at ankle anchors: heel collars render behind continuous skin feet and the vamps/toe caps render in front, avoiding empty insoles and floating shoes, including beneath trousers.

</details>

<details>
<summary>Cost per wear and demo prices</summary>

Cost per wear (CPW) is purchase price divided by confirmed wears. It appears on wardrobe cards and in Outfit impact. Generating, liking or saving an outfit never records a wear.

- **Both profiles:** available Aritzia, DSW and Steve Madden source amounts are stored in the sample garments' editable purchase-price fields and used directly for CPW. Existing unpriced samples receive these in a one-time migration; loading a demo wardrobe also seeds them. Entered prices, including zero, are preserved. Unknown amounts stay blank, and no wear history is invented.
- The black sheer ruffle V-neck blouse uses the Aritzia Wilfred Frenchy Blouse source, at its $98 USD regular-price snapshot. Retailer-sourced sample inputs are not verified personal spending or live prices.
- **Test User only:** existing and newly added jeans use Levi's; boots and loafers use Franco Sarto; ballet flats, espadrilles and Mary Janes use Steve Madden; sneakers use Adidas. Matched categories receive dated source amounts as purchase inputs when a price is missing. Prior automatically seeded demo prices migrate to these sources; manually entered prices and My Profile's retailer choices are preserved. Other pieces keep their existing sources. These are category references, not claims that an uploaded item is the linked product.
- Demo wear counts begin at zero. Use I wore this to calculate CPW; no usage history is invented.
- Prices and CPW display in USD. Supported currencies use the dated ECB snapshot from 2026-12-28; conversions are estimates, not historical purchase rates. Unsupported currencies require correction.
- Studio always shows **total outfit cost per wear**: the sum of each piece's USD cost per wear, not the per-item average. All three pieces need a usable price and confirmed wear; otherwise the summary explains what is missing. Demo/estimated inputs are labeled. A **+ / -** disclosure opens per-piece purchase/wear details. A separate material-only row immediately below it has its own **+ / -** disclosure and honest environmental-impact limitations; neither control uses an information icon.

Reference products, retailers, amounts, dates and links are maintained in `src/priceReferences.ts`. DSW references use indexed listed prices; other existing references use regular prices. These are snapshots, not live feeds, and may differ from today's price.

</details>

<details>
<summary>Materials</summary>

Enter complete compositions such as `95% cotton, 5% elastane` on both the top and bottom. Outfit impact separates natural, recycled and other fibers and lists the weighted individual fibers, equally weighted by piece. Recycled natural fibers count only in Recycled, not twice. The recycled-content score gives one point per percent recycled fiber (0–100), using the same equal-piece average. It measures recycled input only, not overall environmental performance; a natural-fiber piece is not automatically better or worse. Retailer-based inputs are labeled as reference estimates. The combined natural-or-recycled total remains supplementary composition information, not an environmental rating. Fiber/source details stay collapsed by default, and cards keep their natural height rather than stretching into empty boxes. Rewearing, care and repair remain the key wardrobe habits emphasized by the app. Shoes are excluded. Unrecognized or incomplete compositions remain unavailable rather than receiving an invented score.

Demo pieces in both profiles fill missing top and non-jeans bottom compositions from dated Aritzia category references, and jeans from Levi's 501. New custom Test User pieces use the same defaults; custom My Profile pieces do not. Source products, compositions and links appear in the material panel. The user identified the gray argyle and green knit tops as cashmere; their demo percentage uses Aritzia's 100% cashmere reference, not a verified label or a claimed internet-wide average. The two sheer blouses are chiffon, which is a fabric construction rather than a fiber; their sample recycled-polyester composition stays explicitly labeled as a retailer reference. Entered compositions are preserved. Previously automatic merino references on the two cashmere tops are corrected; no real garment percentages are inferred from a photo.

This material-mix indicator is **not an environmental or sustainability score**. Composition alone cannot determine production impacts, water use, emissions or durability.

</details>

## FAQ

<details>
<summary>Where is my wardrobe stored?</summary>

Only in this browser's local storage. My Profile and Test User are separate local profiles, not online accounts. There is no cloud synchronization. Clearing browser data can remove your wardrobe; do not treat the app as your only copy.

</details>

<details>
<summary>Why can I not switch a particular piece?</summary>

The current prompt may require it or exclude the alternatives. Broaden the prompt when only one piece matches. For laptop navigation, drag the photo horizontally, use a horizontal trackpad gesture, click the arrows, or focus the photo and press Left/Right. Vertical scrolling remains available.

</details>

<details>
<summary>Why is cost per wear (CPW) unavailable?</summary>

CPW is the stored purchase price divided by confirmed wears. Add a purchase price in View / edit, then choose I wore this after wearing the outfit. Retailer-sourced sample prices are already filled where available, but a new sample still has zero confirmed wears, so its CPW is unavailable until a wear is logged. Generating, liking or saving does not count as wearing. Missing/invalid prices and unsupported currencies are reported explicitly. Sample price inputs are not verified personal spending.

</details>

<details>
<summary>Why do I still see an older doll or garment photo?</summary>

Pushing publishes only committed changes, and Vercel must finish its production deployment before they appear. Keep using the production URL above, not an older deployment-specific preview URL. Updated clients check for a new build on opening, returning to the tab and every minute while visible; choose Refresh to update when the notice appears. For a tab opened before this feature was published, refresh it manually once. Refreshing does not clear your saved wardrobe. Personalized uploaded photos are intentionally not overwritten by sample-image migrations.

</details>

<details>
<summary>Does voice input work offline?</summary>

It depends on the browser and platform service. Browser speech recognition may require connectivity and microphone permission; some mobile browsers do not support it. Speak starts a fresh request when the first words arrive, instead of appending to an earlier prompt or preferences. It shows interim words live in the request box, preserves them when stopped, and stops automatically after five seconds without speech. Early mobile recognition endings resume within that same silence deadline. Typing, selecting an idea, generating or leaving the page stops dictation. Permission/support errors suggest browser settings or the mobile keyboard microphone. Outfit Muse does not store audio. You can always type instead.

</details>

<details>
<summary>How can I reset or test safely?</summary>

Switch to Test User using the profile picker or Settings. Load its demo collection from the empty wardrobe page. Reset/clear controls, garment and saved-look deletion, wear-log removal and clearing a preview require a fresh admin-password approval for each action. Incorrect passwords, unavailable connectivity or missing server configuration leave data unchanged. Loading a demo into an empty wardrobe is not destructive and does not require the password. Deleting a wardrobe piece does not silently erase saved-look or wear references.

</details>

## Development

<details>
<summary>Install, run and verify</summary>

Requires Node.js 20 or later.

```sh
npm install
npm run dev
npm test
npm run build
npm run preview
```

React, TypeScript, Vite and Vitest power the app. The configured production build is `npm run build` (`tsc -b` followed by Vite), with output in `dist`. Visual Studio workspace diagnostics can use a different TypeScript project context; the configured build is the deployment check.

### Regenerate bundled photo cutouts

The optional Python 3.11 pipeline runs locally on CPU; garment photos are never uploaded. Install `scripts/requirements-cutouts.txt` in a separate virtual environment, then run `python scripts/cutout_photos.py`. The first run downloads public matting and clothing-segmentation weights; `.cutout-work/` caches these models and predictions and is not published. `python scripts/cutout_photos.py --check` validates existing RGBA PNGs, transparent padding, connected garment components and source-matched opaque colors without loading models. Original photos are never overwritten. Inspect newly supplied references and their garment masks before publishing; segmentation is not exact virtual try-on. After updating cutouts, run `python scripts/fit_photos.py` to regenerate the calibrated full-canvas layers and `src/photoFits.json`, then `python scripts/fit_photos.py --check` to verify dimensions, transparency, shoulder/torso/waist coverage and short-hem modesty coverage. This step uses Pillow, NumPy and SciPy locally; it does not download a model or upload photos.

</details>

<details>
<summary>Deployment and offline behavior</summary>

In the Vercel dashboard, open the project ? **Settings ? Environment Variables**. Add `ADMIN_PASSWORD` with your chosen value for **Production**, save, then open **Deployments ? latest deployment ? Redeploy** (or deploy a new commit). Environment-variable changes do not modify an already-built deployment. Add it to Preview separately if password approval is needed there. For local dev/preview, use an ignored `.env.local` file (see `.env.example`); never use a `VITE_` prefix, commit the password or embed it in client JavaScript. The approval endpoint validates same-origin JSON POST requests, sends no-store responses and limits repeated failures per warm server instance. It requires connectivity; deploy without the secret and destructive controls fail closed with an explicit configuration message. This is an accidental-change guard for local browser data, not account authorization: someone controlling the browser can still clear or edit local storage. Production-grade shared-data permissions would require server-owned data and durable authorization/rate limits.

Pushes to the connected `main` branch trigger Vercel deployment. Check that the production deployment is Ready and its source commit matches the pushed commit. `vercel.json` provides SPA rewrites and no-store headers for the HTML shell and service worker; navigation also bypasses the browser's HTTP cache. Bundled assets use content-hashed filenames. HTTPS is required for service workers and may be required for speech recognition.

The service worker caches the shell, organized SVG artwork, source photos and transparent sample cutouts after a successful online visit. Old flat image URLs resolve to their organized assets in development, preview, production rewrites and the offline cache. Updates activate without waiting for all tabs to close, but an already-running tab needs refreshing to load new JavaScript. Profile data uses the existing `closet-muse:v1:<profile>` storage keys independently of the asset cache.

</details>

<details>
<summary>Assets, limitations and next steps</summary>

See `public/images/wardrobe/ASSETS.md` for sample artwork notes. Bundled sample photos have transparent garment-only PNG derivatives; supplied originals remain unchanged. `illustrations/` holds shared SVGs, `photos/` holds compatible photo sources, `originals/` retains AVIF uploads and `cutouts/` holds tightly cropped transparent PNGs. Custom in-app uploads are not automatically segmented; not every custom piece has a photo or price reference. The heeled black-boot reference uses the existing black-boots upload. Magnolia poplin shirt uses the supplied photo converted to `magnolia-poplin-shirt.jpg`, plus its renamed fitted magnolia-white SVG; its stable `ivory-shirt` ID preserves saved looks. Black super low-rise flared trousers use the replacement `flared-black trousers.avif` and compatible `flared-black-trousers.jpg`. The denim mini skirt uses the same detailed photo-matched SVG in Wardrobe and on the doll, including offline; Studio, Saved and the editor keep its actual JPEG. The mocha boatneck includes both its original AVIF and a compatible JPEG plus an original ribbed SVG. Sample migrations update known defaults without replacing personal photos, names, prices, wears or saved-look references. Removed legacy SVG URLs are no longer required by the offline cache; the red tee keeps its illustration under a descriptive filename while retaining its stable garment ID.

There is no cloud account, exact or size-accurate virtual try-on, full natural-language understanding or comprehensive sustainability assessment. Keyboard, touch and responsive behavior have targeted tests, but a full accessibility audit and exhaustive device/offline testing remain outstanding. Browser storage limits can affect uploads; save failures are reported.

Future priorities include data export/import, richer garment metadata, improved intent matching and broader accessibility/device testing.

</details>
