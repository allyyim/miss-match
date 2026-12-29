import { Leaf } from 'lucide-react';
import type { Garment } from './model';
import { exchangeRateDate, exchangeRateSource, toUsd } from './currency';
import { priceReference } from './priceReferences';
import { materialBreakdown, materialMix } from './materialMix';

const usd = (amount: number) => new Intl.NumberFormat('en-US', {style:'currency', currency:'USD'}).format(amount);

export function OutfitImpact({ items }: { items: Garment[] }) {
 const results = items.map(item => {
  const reference = item.price === undefined ? priceReference(item) : undefined;
  const amount = item.price ?? reference?.price;
  const currency = reference?.currency ?? item.currency;
  const converted = amount === undefined ? undefined : toUsd(amount, currency);
  return {item, reference, amount, currency, converted, cpw: converted !== undefined && item.wears > 0 ? converted / item.wears : undefined};
 });
 const complete = results.length === 3 && results.every(result => result.cpw !== undefined);
 const estimated = results.some(result => result.reference || result.currency.trim().toUpperCase() !== 'USD');
 const average = complete ? results.reduce((sum, result) => sum + result.cpw!, 0) / results.length : undefined;
 const hasConversion = results.some(result => result.amount !== undefined && result.converted !== undefined && result.currency.trim().toUpperCase() !== 'USD');
 const clothing = items.filter(item => item.category === 'top' || item.category === 'bottom');
 const mixes = clothing.map(item => ({item, share: materialMix(item.material),breakdown:materialBreakdown(item.material)}));
 const mix = mixes.length === 2 && mixes.every(result => result.share !== undefined) ? (mixes[0].share! + mixes[1].share!) / 2 : undefined;
 const composition=mix===undefined?undefined:{natural:mixes.reduce((sum,result)=>sum+result.breakdown!.natural,0)/2,recycled:mixes.reduce((sum,result)=>sum+result.breakdown!.recycled,0)/2,other:mixes.reduce((sum,result)=>sum+result.breakdown!.other,0)/2};
 const fibers=new Map<string,number>();
 if(composition) for(const result of mixes) for(const fiber of result.breakdown!.fibers) fibers.set(fiber.name,(fibers.get(fiber.name) ?? 0)+fiber.percentage/2);
 const percent=(value:number)=>`${new Intl.NumberFormat('en-US',{maximumFractionDigits:2}).format(value)}%`;
 return <section className="impact" aria-labelledby="impact-heading">
  <div className="impact-header"><div><p className="impact-kicker">A CLOSER LOOK</p><h2 id="impact-heading">Outfit impact</h2><p className="impact-intro">Wear more of what you own. Explore material choices and cost per wear.</p></div></div>
  <div className="impact-overview"><div className="impact-cpw-card"><p className="impact-kicker">COST PER WEAR</p><h3>{items.some(item=>item.demoPrice) ? 'Demo average' : estimated ? 'Estimated average' : 'Average per piece'}</h3><p className="impact-cpw-number">{average===undefined?'Not ready yet':usd(average)}{average!==undefined && <small> / wear</small>}</p><p>{average===undefined?'Add a price and log a wear for each piece.':'Average across this top, bottom and shoes, not a total outfit cost.'}</p></div>
  <section className="material-impact" aria-labelledby="material-heading">
   <div className="material-heading"><Leaf size={22} aria-hidden="true"/><div><h3 id="material-heading">Material mix</h3><p>Fiber composition of your top and bottom</p></div></div>
   {!composition && <p className="material-value">Not enough material information</p>}
      {composition && mixes.some(({item})=>item.materialSource) && <p className="material-explanation">Reference estimate, not verified garment labels.</p>}
   {composition && <><div className="material-score"><strong>{new Intl.NumberFormat('en-US',{maximumFractionDigits:1}).format(composition.recycled)} / 100</strong><span>Recycled-content score</span></div><meter min={0} max={100} value={composition.recycled} aria-label="Recycled-content score"/><p className="material-explanation">One point per percent recycled fiber. A higher score means more recycled input, not a lower overall footprint.</p><dl className="material-breakdown"><div><dt>Natural</dt><dd>{percent(composition.natural)}</dd></div><div><dt>Recycled</dt><dd>{percent(composition.recycled)}</dd></div><div><dt>Other fibers</dt><dd>{percent(composition.other)}</dd></div></dl><p className="material-explanation">{percent(mix!)} natural or recycled in total. This is composition, not an environmental rating.</p></>}
   <p className="material-explanation">Keep pieces in use: rewear, care and repair before replacing.</p>
   <details className="material-method"><summary>Fiber details & sources</summary>
   {composition && <ul className="material-fibers">{[...fibers].sort((a,b)=>b[1]-a[1]).map(([name,share])=><li key={name}>{percent(share)} {name}</li>)}</ul>}
   {mixes.some(({item})=>item.materialSource) && <p className="material-explanation">Demo pieces use retailer reference compositions, not verified garment labels. Edit a piece to enter its actual composition.</p>}
   <p className="material-explanation">{mix === undefined ? 'Edit each piece in My wardrobe and enter complete fiber percentages, such as 95% cotton, 5% elastane.' : 'Average of the two pieces, weighted equally by item, not by garment weight.'}</p>
   <ul>{mixes.map(({item, breakdown}) => <li key={item.id}><strong>{item.name}:</strong> {breakdown === undefined ? 'Complete supported fiber percentages needed' : `${percent(breakdown.natural)} natural, ${percent(breakdown.recycled)} recycled, ${percent(breakdown.other)} other · ${item.material}`}{item.materialSource && <small> · <a href={item.materialSource.url} target="_blank" rel="noreferrer">{item.materialSource.retailer}: {item.materialSource.product}</a> ({item.materialSource.composition}; checked {item.materialSource.checked})</small>}</li>)}</ul>
   <p className="material-explanation">This is a fiber-mix indicator, not an environmental or sustainability score. Fiber type alone cannot measure water, emissions, production or durability. Shoes are excluded.</p>
   <p className="material-explanation">Supported fibers include cotton, linen, hemp, wool, cashmere, alpaca, silk, polyester, nylon, acrylic, elastane, viscose, rayon, lyocell and modal. Recycled fibers must be labeled as recycled. Recycled cotton or wool counts once, in Recycled rather than Natural. The category and fiber breakdowns average the two pieces equally. A cotton top plus a recycled-polyester bottom is 50% natural and 50% recycled, not a perfect environmental score.</p></details>
  </section></div>
  <div className="impact-cost-heading"><h3>Cost per wear</h3><p>Price divided by confirmed wears. All amounts are in USD.</p></div>
  <div className="impact-list">{results.map(({item, reference, amount, currency, converted, cpw}) => <article className="impact-item" key={item.id}>
   <div className="impact-item-heading"><div><span className="impact-category">{item.category}</span><h3>{item.name}</h3></div><strong>{cpw === undefined ? '—' : `${usd(cpw)} / wear`}</strong></div>
   {amount === undefined ? <p>Add a purchase price to calculate cost per wear.</p> : converted === undefined ? <p>Cannot convert {currency || 'this currency'} to USD; edit the currency or price.</p> : <p>{item.demoPrice ? 'Demo purchase price' : reference ? 'Estimated comparable price' : currency.trim().toUpperCase() === 'USD' ? 'Purchase price' : `Purchase price converted from ${currency.toUpperCase()}`}: <strong>{usd(converted)}</strong> · {item.wears} {item.wears === 1 ? 'wear' : 'wears'}{item.wears === 0 && ' — log a wear to calculate CPW'}</p>}
   {reference && <details className="impact-source-details"><summary>Price source</summary><p className="impact-source">Estimate, not your purchase price. <a href={reference.url} target="_blank" rel="noreferrer">{reference.retailer}: {reference.product}</a> · {reference.retailer === 'DSW' ? 'listed price indexed' : 'regular price checked'} {reference.checked}</p></details>}
   {item.demoPrice && priceReference(item) && <p className="impact-source">Demo input, not a verified purchase. <a href={priceReference(item)!.url} target="_blank" rel="noreferrer">{priceReference(item)!.retailer}: {priceReference(item)!.product}</a> ({priceReference(item)!.checked})</p>}
  </article>)}</div>
  <div className="impact-total"><span>{items.some(item=>item.demoPrice) ? 'Demo average CPW' : estimated ? 'Estimated average CPW' : 'Average CPW'}<small>Average cost per wear across all three pieces</small></span><strong>{average === undefined ? 'Not available yet' : `${usd(average)} / wear`}</strong></div>
  {average === undefined && <p className="impact-note">Add a price and log at least one wear for each piece to see the average.</p>}
  {hasConversion && <p className="impact-note">USD conversions are estimates using <a href={exchangeRateSource} target="_blank" rel="noreferrer">ECB reference rates</a> from {exchangeRateDate}, not historical purchase rates.</p>}
 </section>;
}
