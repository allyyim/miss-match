import type { Profile } from './model';

export type OutfitTraits = (ids: string[]) => string[];

/**
 * Learns which kinds of pairings someone enjoys from liked, saved and worn looks, so a preference carries
 * over to pieces they have not tried together. Computed from the profile each time; nothing leaves the browser.
 */
export function learnTaste(profile: Profile, traits: OutfitTraits): (ids: string[]) => number {
 if (!profile.preferences.learning) return () => 0;
 const weights = new Map<string, number>();
 const learn = (ids: string[], weight: number) => traits(ids).forEach(trait => weights.set(trait, (weights.get(trait) ?? 0) + weight));
 for (const [signature, rating] of Object.entries(profile.outfitFeedback ?? {})) if (rating > 0) learn(signature.split('|'), Math.min(5, rating));
 for (const look of profile.saved) learn(look.items, look.favorite ? 2 : 1);
 for (const wear of profile.wears.slice(-60)) learn(wear.items, 1);
 // Capped well below the colour, print, shape and fabric guidelines, which learning refines but never replaces.
 return ids => Math.min(4, traits(ids).reduce((total, trait) => total + Math.min(3, weights.get(trait) ?? 0) * .3, 0));
}
