import type { Garment } from './model';
import { pieceSustainability, sustainabilityLabel } from './sustainability';

export function StudioMaterialSummary({items, expanded, onToggle}: {items: Garment[]; expanded: boolean; onToggle: () => void}) {
 const clothing = items.filter(item => item.category === 'top' || item.category === 'bottom');
 const rated = clothing.map(item => ({item, rating: pieceSustainability(item)}));
 const complete = rated.length === 2 && rated.every(entry => entry.rating !== undefined);
 const score = complete ? Math.round(rated.reduce((sum, entry) => sum + entry.rating!.score, 0) / 2) : undefined;
 return <section className="studio-summary" aria-label="Sustainability score">
  <div className="studio-summary-row"><div><span>Sustainability score</span><strong>{score === undefined ? 'Composition incomplete' : `${score} / 100 · ${sustainabilityLabel(score)}`}</strong><p>Estimate for top + bottom</p></div><button type="button" className="cost-details-toggle" aria-expanded={expanded} aria-controls="material-content" onClick={onToggle}><span aria-hidden="true">{expanded ? '−' : '+'}</span><span className="sr-only"> sustainability details</span></button></div>
  <div id="material-content" hidden={!expanded}><p>Based on each piece’s fibers and the claims in its description, which are not independently verified. It does not measure actual emissions or water use; shoes are excluded.</p>
   <ul>{rated.map(({item, rating}) => <li key={item.id}><strong>{item.name}:</strong> {rating ? `${rating.score} / 100 · ${item.material}${rating.reasons.length ? ` · ${rating.reasons.join(', ')}` : ''}` : 'Complete supported fiber percentages unavailable.'}{item.materialSource && <> Reference estimate, not a verified garment label. <a href={item.materialSource.url} target="_blank" rel="noreferrer">{item.materialSource.retailer} source</a>.</>}</li>)}</ul>
   {!complete && <p>Add complete fiber percentages in My wardrobe to see the score.</p>}
  </div>
 </section>;
}
