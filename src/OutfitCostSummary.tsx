import { Wallet } from 'lucide-react';
import type { Garment } from './model';
import { GarmentCost, garmentCost } from './GarmentCost';

export function OutfitCostSummary({items,expanded,onToggle}:{items:Garment[];expanded:boolean;onToggle:()=>void}) {
 const costs=items.map(garmentCost);
 const complete=costs.length===3 && costs.every(cost=>cost.cpw!==undefined);
 const total=complete?costs.reduce((sum,cost)=>sum+cost.cpw!,0):undefined;
 const label=items.some(item=>item.demoPrice)?'Demo total cost per wear':costs.some(cost=>cost.estimated)?'Estimated total cost per wear':'Total cost per wear';
 const needsPrice=costs.some(cost=>cost.status==='missing-price');
 const invalid=costs.some(cost=>cost.status==='invalid-price'||cost.status==='unsupported-currency');
 return <section id="outfit-insights" className="studio-summary outfit-cost-summary" aria-label="Outfit cost per wear">
  <div className="studio-summary-row"><Wallet className="summary-icon" size={20} aria-hidden="true"/><div><span>{label}</span><strong aria-live="polite">{total===undefined?'Not ready yet':new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(total)}{total!==undefined && <small> / wear</small>}</strong><p>{total!==undefined?'Top + bottom + shoes, in USD':invalid?'Correct the price or currency in Wardrobe':needsPrice?'Add missing prices and log confirmed wears':'Log a wear for each piece to see the total'}</p></div>
  <button type="button" className="cost-details-toggle" aria-expanded={expanded} aria-controls="cost-content" onClick={onToggle}><span aria-hidden="true">{expanded?'−':'+'}</span><span className="sr-only"> cost per wear details</span></button></div>
  <div id="cost-content" hidden={!expanded}><p>Cost per wear is each piece’s price divided by how often you’ve worn it, added up for the whole look. It drops every time you rewear.</p>{items.map(item=><div className="studio-cost-item" key={item.id}><strong>{item.name}</strong> · {item.wears} {item.wears===1?'wear':'wears'}<GarmentCost item={item}/></div>)}</div>
 </section>;
}
