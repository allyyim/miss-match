import { Globe } from 'lucide-react';
import type { Garment } from './model';
import { formatCarbon, formatWaste, formatWater, planetImpact, WEARS_PER_NEW_ITEM } from './planetImpact';

export function PlanetImpactSummary({items, expanded, onToggle}: {items: Garment[]; expanded: boolean; onToggle: () => void}) {
 const impact = planetImpact(items);
 return <section className="studio-summary planet-summary" aria-label="Planet impact">
  <div className="studio-summary-row"><Globe className="summary-icon" size={20} aria-hidden="true"/><div><span>Planet impact</span><strong>{impact.rewears ? `Saved over ${impact.rewears} ${impact.rewears === 1 ? 'rewear' : 'rewears'}` : 'Rewear to start saving'}</strong></div><button type="button" className="cost-details-toggle" aria-expanded={expanded} aria-controls="planet-content" onClick={onToggle}><span aria-hidden="true">{expanded ? '−' : '+'}</span><span className="sr-only"> planet impact details</span></button></div>
  <dl className="planet-stats">
   <div><dt>Carbon (CO₂e)</dt><dd>{formatCarbon(impact.carbonKg)}</dd></div>
   <div><dt>Water</dt><dd>{formatWater(impact.waterL)}</dd></div>
   <div><dt>Waste</dt><dd>{formatWaste(impact.wasteKg)}</dd></div>
  </dl>
  <div id="planet-content" hidden={!expanded}>
   <p>An estimate of what you avoid by rewearing instead of buying new. Each wear after a piece’s first counts as 1/{WEARS_PER_NEW_ITEM} of a new item. Log wears with I wore this.</p>
   <p><small>Rounded figures per new top, bottom and pair of shoes, not measurements of your garments. References: <a href="https://www.worldwildlife.org/stories/the-impact-of-a-cotton-t-shirt" target="_blank" rel="noreferrer">WWF on cotton T-shirt water</a>, <a href="https://levistrauss.com/wp-content/uploads/2015/03/Full-LCA-Results-Deck-FINAL.pdf" target="_blank" rel="noreferrer">Levi’s jeans life-cycle study</a> and <a href="https://news.mit.edu/2013/footwear-carbon-footprint-0522" target="_blank" rel="noreferrer">MIT on shoe carbon</a>. Top carbon, shoe water and item weights (waste) are our assumptions.</small></p>
  </div>
 </section>;
}
