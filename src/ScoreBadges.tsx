import type { Garment } from './model';
import { garmentCost } from './GarmentCost';
import { pieceSustainability } from './sustainability';
import { formatCarbon, planetImpact } from './planetImpact';

export function ScoreBadges({items,onCost,onMaterial,onPlanet}:{items:Garment[];onCost:()=>void;onMaterial:()=>void;onPlanet:()=>void}) {
 const costs=items.map(item=>garmentCost(item).cpw);
 const total=costs.every(cost=>cost!==undefined)?costs.reduce<number>((sum,cost)=>sum+cost!,0):undefined;
 const ratings=items.filter(item=>item.category!=='shoes').map(item=>pieceSustainability(item)?.score);
 const score=ratings.length===2&&ratings.every(rating=>rating!==undefined)?Math.round((ratings[0]!+ratings[1]!)/2):undefined;
 return <div className="score-badges" role="group" aria-label="Outfit scores">
  <button type="button" className="score-cost" onClick={onCost}><strong>{total===undefined?'Not yet':`$${total.toFixed(2)}`}</strong><span>per wear</span><small aria-hidden="true">›</small></button>
  <button type="button" className="score-green" onClick={onMaterial}><strong>{score===undefined?'Not rated':`${score}/100`}</strong><span>sustainability</span><small aria-hidden="true">›</small></button>
  <button type="button" className="score-planet" onClick={onPlanet}><strong>{formatCarbon(planetImpact(items).carbonKg)}</strong><span>CO₂e saved</span><small aria-hidden="true">›</small></button>
 </div>;
}
