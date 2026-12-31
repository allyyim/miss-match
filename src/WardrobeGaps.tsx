import type { Garment } from './model';
import { wardrobeGaps } from './wardrobeCoverage';

export function WardrobeGaps({wardrobe}: {wardrobe: Garment[]}) {
 const {missing, incomplete, untagged} = wardrobeGaps(wardrobe);
 return <details className="wardrobe-gaps">
  <summary>Explore wardrobe gaps</summary>
  <div className="wardrobe-gaps-body">
   <p>Based on your saved categories and occasion tags, not a shopping list. Try styling or retagging what you already own first.</p>
   {missing.length > 0 ? <p>To make a Studio look, your wardrobe needs: <strong>{missing.join(', ')}</strong>.</p> : <p>You have tops, bottoms and shoes for a Studio look.</p>}
   {incomplete.length > 0 && <><h3>Occasions to review</h3><ul>{incomplete.map(({occasion,missing}) => <li key={occasion.toLocaleLowerCase()}><strong>{occasion}</strong>: no {missing.join(', ')} tagged for this occasion.</li>)}</ul></>}
   {wardrobe.length > 0 && untagged === wardrobe.length ? <p>No pieces have occasion tags yet. Add tags to see occasion coverage.</p> : untagged > 0 ? <p>{untagged} {untagged === 1 ? 'piece has' : 'pieces have'} no occasion tags, so this is not a complete picture.</p> : wardrobe.length > 0 && incomplete.length === 0 ? <p>Every recorded occasion has all three categories tagged.</p> : null}
  </div>
 </details>;
}
