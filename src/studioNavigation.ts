import type { Category, Garment, Outfit, Profile } from './model';
import { OutfitRecommendationService } from './services';
import type { RecommendationContext } from './weatherContext';

export function generateStudioLook(profile: Profile, prompt: string, context: RecommendationContext) {
 return OutfitRecommendationService.generate(profile, prompt, {}, [], {context});
}

export function studioPieceOptions(profile: Profile, prompt: string, outfit: Outfit, category: Category, context: RecommendationContext): Garment[] {
 const locked = {top: outfit.items[0], bottom: outfit.items[1], shoes: outfit.items[2]};
 return profile.wardrobe.filter(item => item.category === category && OutfitRecommendationService.generate(profile, prompt, {...locked, [category]: item.id}, [], {context, random: () => 0}).outfit !== undefined);
}
export function cycleStudioPiece(profile: Profile, prompt: string, outfit: Outfit, category: Category, direction: -1 | 1, context: RecommendationContext) {
 const options = studioPieceOptions(profile, prompt, outfit, category, context);
 if (options.length < 2) return {error: 'No other pieces fit this request. Try a broader prompt to see more options.'};
 const current = options.findIndex(item => outfit.items.includes(item.id));
 const next = options[(current + direction + options.length) % options.length];
 return OutfitRecommendationService.generate(profile, prompt, {top: outfit.items[0], bottom: outfit.items[1], shoes: outfit.items[2], [category]: next.id}, [], {context, random: () => 0});
}
