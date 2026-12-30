import type { PriceReference } from './priceReferences';
import type { MaterialReference } from './materialReferences';

import { demoWardrobe, myPreferences } from './closets/alison';
import { aliceProfile } from './closets/alice';
import { emptyPreferences } from './closets/shared';

export { demoWardrobe, myPreferences } from './closets/alison';
export { refreshAlice } from './closets/alice';
export { emptyPreferences, illustrationPath, sourcePhotoPath } from './closets/shared';

export type Category = 'top' | 'bottom' | 'shoes';
export interface Garment {
  id: string; name: string; category: Category; image: string; illustration?: string; color: string; pattern: string; texture: string;
  styles: string[]; seasons: string[]; occasions: string[]; warmth: 'light' | 'medium' | 'warm' | 'unknown';
  sleeveLength?: 'short' | 'long' | 'sleeveless'; neckline?: 'round' | 'v-neck' | 'square' | 'boatneck' | 'collared';
  material: string; materialSource?: MaterialReference; silhouette: string; notes: string; price?: number; demoPrice?: boolean; priceSource?: PriceReference; currency: string; wears: number; sample: boolean; favorite: boolean; productUrl?: string;
}
export interface Outfit { id: string; items: [string, string, string]; prompt: string; explanation: string; favorite: boolean; liked?: boolean; created: number }
export interface Wear { id: string; items: string[]; date: number }
export interface Preferences { styles: string; colors: string; patterns: string; textures: string; silhouettes: string; jewelry: string; comfort: string; occasions: string; seasons: string; weather: string; sustainability: string; customTags: string; learning: boolean; cpw: boolean; showImpact: boolean; onboarded: boolean; colorSeason?: string }
export const profileNames = { 'my-profile': 'Alison', 'test-user': 'Test User', alice: 'Alice' } as const;
// Alice is disabled: her closet stays in the code but cannot be selected.
export const profileOptions = Object.entries(profileNames).filter(([id]) => id !== 'alice');
export interface Profile { id: keyof typeof profileNames; wardrobe: Garment[]; preferences: Preferences; saved: Outfit[]; currentOutfit?: Outfit; wears: Wear[]; feedback: Record<string, number>; outfitFeedback?: Record<string, number>; history: string[]; seedVersion?: number; demoPricingVersion?: number }
// A bodysuit is worn as a top, whatever category it was saved under.
export const asTop = (g: Garment): Garment => g.category !== 'top' && /\bbody[\s-]?suits?\b/i.test(g.name) ? {...g, category: 'top'} : g;
export function initialProfile(id: Profile['id']): Profile { if (id === 'alice') return aliceProfile(); return {id, wardrobe: id === 'my-profile' ? demoWardrobe() : [], preferences: id === 'my-profile' ? myPreferences() : emptyPreferences(), saved: [], wears: [], feedback: {}, history: [], seedVersion: 26}; }
