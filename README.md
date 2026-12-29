# Closet Muse

Your wardrobe. Your style. Your muse.

Closet Muse is a local-first wardrobe and styling application for rediscovering what you already own. It encourages personal expression and thoughtful care without shopping pressure or unsupported environmental claims. Recommendations are starting points, not rules.

## Development

Requires Node.js 20 or later.

```sh
npm install
npm run dev
npm test
npm run build
npm run preview
```

The Vite production output is `dist`. `vercel.json` provides an SPA rewrite for Vercel; no deployment has been performed. HTTPS is required for service workers and may be required for browser speech recognition.

## Current features

- My Profile starts with 17 sample pieces and editable style notes, including the two later-requested tops. Test User starts with an empty wardrobe and preferences and can load a demo collection. Switch profiles in Settings; data is stored under separate versioned localStorage keys. There is no account or cloud sync. Clearing browser data removes local profiles.
- Add, edit, search, favorite and delete garments, including optional local image uploads, purchase price and confirmed wear counts. Sample artwork consists of 17 original local SVG illustrations, not product photographs; see `public/images/wardrobe/ASSETS.md`.
- Enter a prompt in Home or Studio. Browser-native speech recognition, where available, inserts editable text into the same prompt. Recognition processing varies by browser and may require connectivity; the app does not record audio itself.
- The local deterministic ranker filters recognized garment requirements and exclusions, evaluates top/bottom/shoe combinations, and scores recognized style and occasion terms, limited cold/rain signals, pattern balance, saved-combination repetition, and optional feedback. It does not use a language model. Missing recognized requirements produce an explanation instead of inventing a garment. Vocabulary and compatibility are deliberately limited, so check the result.
- Save and favorite outfits, replace pieces, and log confirmed wears. CPW is purchase price divided by confirmed wears. An average is shown only when all three pieces have a valid CPW in the same currency. Generating or saving never logs a wear. Rediscovery requests can give a small bonus to less-worn pieces; this is not a full CPW-based optimizer.
- Settings include profile-specific data clearing, feedback reset, and preference resets. Likes produce small capped per-garment local ranking adjustments when enabled; they do not rewrite explicit preferences.
- A service worker caches the app shell and sample artwork after a successful online visit. Offline support requires a browser that supports service workers. Voice recognition may not work offline.

## Current limitations

This is an initial implementation, not a complete implementation of the requested product. Live forecasts, location and manual weather controls are not integrated. There is no onboarding flow, full metadata editor, complete style/comfort constraint handling, detailed learning review, or sophisticated occasion/weather compatibility. Not every preference field influences the ranker. Recommendation quality, WCAG 2.2 AA conformance, browser-specific speech behavior, responsive layouts, and PWA installation/offline behavior have not been comprehensively verified. The current SVGs are illustrations, not photorealistic cutouts. Browser storage can fill up, especially with uploaded images; saving failures are reported. Do not rely on the app as the only copy of important wardrobe data.

## Future directions

Priorities include better intent and outfit-level compatibility, accessible onboarding and dialogs, optional forecast integration with a suitable free provider, richer garment metadata, data export and import, and broader automated and device testing. Future ideas include garment photography and cross-device synchronization.