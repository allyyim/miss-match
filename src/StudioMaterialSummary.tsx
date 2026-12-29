import type { Garment } from './model';
import { materialBreakdown } from './materialMix';

export function StudioMaterialSummary({items, expanded, onToggle}: {items: Garment[]; expanded: boolean; onToggle: () => void}) {
 const clothing = items.filter(item => item.category === 'top' || item.category === 'bottom');
 const breakdowns = clothing.map(item => ({item, breakdown: materialBreakdown(item.material)}));
 const complete = breakdowns.length === 2 && breakdowns.every(entry => entry.breakdown !== undefined);
 const recycled = complete ? breakdowns.reduce((sum, entry) => sum + entry.breakdown!.recycled, 0) / 2 : undefined;
 const percent = (value: number) => `${new Intl.NumberFormat('en-US', {maximumFractionDigits: 1}).format(value)}%`;
 return <section className="studio-summary" aria-label="Material-only indicator">
  <div className="studio-summary-row"><div><span>Material-only indicator</span><strong>{recycled === undefined ? 'Composition incomplete' : `${percent(recycled)} recycled fiber`}</strong><p>Top + bottom only · not an overall footprint</p></div><button type="button" className="cost-details-toggle" aria-expanded={expanded} aria-controls="material-content" onClick={onToggle}><span aria-hidden="true">{expanded ? '−' : '+'}</span><span className="sr-only"> material details</span></button></div>
  <div id="material-content" hidden={!expanded}><p>Overall environmental impact is unavailable. Fiber composition alone cannot measure emissions, water, manufacturing or durability; shoes are excluded. The indicator averages the two pieces equally, not by weight.</p>
   <ul>{breakdowns.map(({item, breakdown}) => <li key={item.id}><strong>{item.name}:</strong> {breakdown ? `${percent(breakdown.natural)} natural, ${percent(breakdown.recycled)} recycled, ${percent(breakdown.other)} other · ${item.material}` : 'Complete supported fiber percentages unavailable.'}{item.materialSource && <> Reference estimate, not a verified garment label. <a href={item.materialSource.url} target="_blank" rel="noreferrer">{item.materialSource.retailer} source</a>.</>}</li>)}</ul>
   {!complete && <p>Add complete fiber percentages in My wardrobe to see the indicator.</p>}
  </div>
 </section>;
}
