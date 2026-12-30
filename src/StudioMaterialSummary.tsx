import { Leaf } from 'lucide-react';
import type { Garment } from './model';
import { pieceSustainability, sustainabilityLabel } from './sustainability';

export function StudioMaterialSummary({items, expanded, onToggle}: {items: Garment[]; expanded: boolean; onToggle: () => void}) {
 const clothing = items.filter(item => item.category === 'top' || item.category === 'bottom');
 const rated = clothing.map(item => ({item, rating: pieceSustainability(item)}));
 const complete = rated.length === 2 && rated.every(entry => entry.rating !== undefined);
 const score = complete ? Math.round(rated.reduce((sum, entry) => sum + entry.rating!.score, 0) / 2) : undefined;
 return <section className="studio-summary material-summary" aria-label="Sustainability score">
  <div className="studio-summary-row"><Leaf className="summary-icon" size={20} aria-hidden="true"/><div><span>Sustainability score</span><strong>{score === undefined ? 'Composition incomplete' : `${score} / 100 · ${sustainabilityLabel(score)}`}</strong><p>Average fiber score of your top and bottom</p></div><button type="button" className="cost-details-toggle" aria-expanded={expanded} aria-controls="material-content" onClick={onToggle}><span aria-hidden="true">{expanded ? '−' : '+'}</span><span className="sr-only"> sustainability details</span></button></div>
  <div id="material-content" hidden={!expanded}>
   <p>How it’s calculated: each fiber has a score out of 100 (linen and hemp 80, cotton and wool 50, polyester 30, elastane 15), weighted by how much of the piece it makes up. Recycled, organic and certified fibers score higher. Your top and bottom scores are then averaged.</p>
   <ul className="material-pieces">{rated.map(({item, rating}) => <li key={item.id}>
    <div><strong>{item.name}</strong>{rating && <b>{rating.score} / 100</b>}</div>
    <p>{rating ? item.material : 'Complete supported fiber percentages unavailable.'}</p>
    {rating && rating.reasons.length > 0 && <p className="material-reasons">{rating.reasons.join(' · ')}</p>}
    {item.materialSource && <p><small>Estimated composition from <a href={item.materialSource.url} target="_blank" rel="noreferrer">{item.materialSource.retailer}</a></small></p>}
   </li>)}</ul>
   <p><small>Based on fibers and brand claims, not independently verified; not a measure of emissions or water. Shoes are excluded.</small></p>
   {!complete && <p>Add complete fiber percentages in My wardrobe to see the score.</p>}
  </div>
 </section>;
}
