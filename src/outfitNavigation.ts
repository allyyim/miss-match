import type { Category, Garment, Outfit, Profile } from './model';
import { OutfitRecommendationService } from './services';

export function pieceOptions(profile: Profile, prompt: string, outfit: Outfit, category: Category): Garment[] {
 const locked = {top:outfit.items[0], bottom:outfit.items[1], shoes:outfit.items[2]};
 return profile.wardrobe.filter(garment => garment.category === category && OutfitRecommendationService.generate(profile, prompt, {...locked, [category]:garment.id}).outfit !== undefined);
}

export function cyclePiece(profile: Profile, prompt: string, outfit: Outfit, category: Category, direction: -1 | 1): {outfit?: Outfit; error?: string} {
 const options = pieceOptions(profile, prompt, outfit, category);
 if (options.length < 2) return {error:'No other pieces fit this request. Try a broader prompt to see more options.'};
 const current = options.findIndex(item => outfit.items.includes(item.id));
 const next = options[(current + direction + options.length) % options.length];
 return OutfitRecommendationService.generate(profile, prompt, {top:outfit.items[0], bottom:outfit.items[1], shoes:outfit.items[2], [category]:next.id});
}
