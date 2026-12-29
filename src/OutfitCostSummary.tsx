import { Info } from 'lucide-react';
import type { Garment } from './model';
import { garmentCost } from './GarmentCost';

export function OutfitCostSummary({items,expanded,onToggle}:{items:Garment[];expanded:boolean;onToggle:()=>void}) {
 const costs=items.map(garmentCost);
 const complete=costs.length===3 && costs.every(cost=>cost.cpw!==undefined);
 const total=complete?costs.reduce((sum,cost)=>sum+cost.cpw!,0):undefined;
 const label=items.some(item=>item.demoPrice)?'Demo total cost per wear':costs.some(cost=>cost.estimated)?'Estimated total cost per wear':'Total cost per wear';
 const needsPrice=costs.some(cost=>cost.status==='missing-price');
 const invalid=costs.some(cost=>cost.status==='invalid-price'||cost.status==='unsupported-currency');
 return <section className="outfit-cost-summary" aria-label="Outfit cost per wear">
  <div><span>{label}</span><strong aria-live="polite">{total===undefined?'Not ready yet':new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(total)}{total!==undefined && <small> / wear</small>}</strong><p>{total!==undefined?'Top + bottom + shoes, in USD':invalid?'Correct the price or currency in Wardrobe':needsPrice?'Add missing prices and log confirmed wears':'Log a wear for each piece to see the total'}</p></div>
  <button type="button" className="cost-details-toggle" aria-expanded={expanded} aria-controls="impact-content" onClick={onToggle}><Info size={17} aria-hidden="true"/>{expanded?'Less':'See more'}</button>
 </section>;
}
