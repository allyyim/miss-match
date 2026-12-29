# Outfit Muse

Your wardrobe. Your style. Your muse.

Outfit Muse is a local-first wardrobe and styling application for rediscovering what you already own. It encourages personal expression and thoughtful care without shopping pressure or unsupported environmental claims. Recommendations are starting points, not rules.

## Development

Requires Node.js 20 or later.

```sh
npm install
npm run dev
npm test
npm run build
npm run preview
```

The Vite production output is `dist`. `vercel.json` provides an SPA rewrite for Vercel. The live app is https://outfit-muse-ha6x.vercel.app/; pushes to the connected `main` branch trigger deployment. HTTPS is required for service workers and may be required for browser speech recognition.

## Current features

- My Profile starts with 26 sample pieces and editable style notes. Test User starts with an empty wardrobe and preferences and can load a demo collection. Switch profiles in Settings; data is stored under separate versioned localStorage keys. There is no account or cloud sync. Clearing browser data removes local profiles.
- Add, edit, search, favorite and delete garments, including optional local image uploads, purchase price and confirmed wear counts. Sample images include supplied photos and local SVG illustrations; see `public/images/wardrobe/ASSETS.md`.
- Enter a prompt in Home or Studio. The Try asking chips adapt to the selected pieces, wardrobe edits, preferences, saved outfits and recorded wears. Refresh ideas rotates them without a timer; generated and replaced looks refresh ideas during the current session, while saved looks, wears and preferences carry across visits. Browser-native speech recognition, where available, inserts editable text into the same prompt. Recognition processing varies by browser and may require connectivity; the app does not record audio itself.
- Switch the top, bottom or shoes independently using previous/next arrows or swiping a piece's photo. Replacements preserve the other two pieces and the current prompt's requirements; broaden the request if only one piece matches. Regenerate is in the top-right of the doll card. Save, wear, like and replacement actions show a dismissible notification at the top of the screen without taking keyboard focus. Mobile saved outfits form a swipeable, scroll-snapping carousel with labeled arrow controls.
- Every wardrobe card shows USD cost per wear or explains the missing price/wear information. Comparables and currency conversions remain clearly marked estimates, and actual purchase prices take precedence. Garment photos use contained image sizing on mobile; original photo backgrounds have not been removed.
- The local deterministic ranker filters recognized garment requirements and exclusions, evaluates top/bottom/shoe combinations, and scores recognized style and occasion terms, style, color, pattern, texture, silhouette and custom-tag preferences, limited cold/rain and spring/picnic/cute context signals, color and pattern balance, recent pieces, saved-combination repetition, and optional feedback. Recently generated and replaced looks are considered during the active session; saved looks also contribute to history. It generally favors contrast between top and bottom; requests for monochrome or tonal outfits favor matching color families instead. Replacing a piece uses the same ranking while keeping the other two pieces. It does not use a language model. Missing recognized requirements produce an explanation instead of inventing a garment. Vocabulary and compatibility are deliberately limited, so check the result.
- View generated outfits on a stylized illustrated avatar alongside the garment images. The avatar uses approximate garment shapes, colors and patterns, not a realistic try-on. Sleeve length and trouser fit are inferred from garment descriptions; add “short sleeves”, “long sleeves”, “wide-leg”, “skinny”, “flare” or “cropped” in a piece's notes when needed. Save and favorite outfits, replace pieces, and log confirmed wears. CPW is purchase price divided by confirmed wears. For some sample pieces without a purchase price, the outfit impact view uses a dated Aritzia, Steve Madden or DSW comparable as a clearly labeled estimate, not verified spending. DSW amounts are listed prices from indexed product pages and may have changed; other references are regular prices. Prices and CPW are shown in USD, using the ECB reference-rate snapshot dated 2026-12-28 for supported currencies; converted amounts are estimates, not historical purchase rates. Unknown currencies cannot be converted. The average requires a price or estimate and confirmed wears for all three pieces and is labeled estimated when it uses a comparable or conversion. Generating or saving never logs a wear. Rediscovery requests can give a small bonus to less-worn pieces; this is not a full CPW-based optimizer.
- Outfit impact includes a material-mix indicator when both the top and bottom have complete recognized fiber percentages (for example, `95% cotton, 5% elastane`). It averages the percentage of natural or recycled fiber in each item equally; shoes are excluded. This is not a measure of environmental impact or overall sustainability.
- Settings include profile-specific data clearing, feedback reset, and preference resets. Likes produce small capped per-garment local ranking adjustments when enabled; they do not rewrite explicit preferences.
- A service worker caches the app shell and sample artwork after a successful online visit. Offline support requires a browser that supports service workers. Voice recognition may not work offline.

## Current limitations

This is an initial implementation, not a complete implementation of the requested product. Live forecasts, location and manual weather controls are not integrated. There is no onboarding flow, full metadata editor, complete style/comfort constraint handling, detailed learning review, or sophisticated occasion/weather compatibility. Not every preference field influences the ranker. Recommendation quality, WCAG 2.2 AA conformance, browser-specific speech behavior, responsive layouts, and PWA installation/offline behavior have not been comprehensively verified. Some sample images are illustrations rather than photographs. Browser storage can fill up, especially with uploaded images; saving failures are reported. Do not rely on the app as the only copy of important wardrobe data.

## Future directions

Priorities include better intent and outfit-level compatibility, accessible onboarding and dialogs, optional forecast integration with a suitable free provider, richer garment metadata, data export and import, and broader automated and device testing. Future ideas include garment photography and cross-device synchronization.