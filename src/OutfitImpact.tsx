import { Leaf } from 'lucide-react';
import type { Garment } from './model';
import { exchangeRateDate, exchangeRateSource, toUsd } from './currency';
import { priceReference } from './priceReferences';
import { materialMix } from './materialMix';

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
 const mixes = clothing.map(item => ({item, share: materialMix(item.material)}));
 const mix = mixes.length === 2 && mixes.every(result => result.share !== undefined) ? (mixes[0].share! + mixes[1].share!) / 2 : undefined;
 return <section className="impact" aria-labelledby="impact-heading">
  <div className="impact-header"><div><p className="impact-kicker">A CLOSER LOOK</p><h2 id="impact-heading">Outfit impact</h2><p className="impact-intro">Explore the materials and cost per wear of this look.</p></div></div>
  <section className="material-impact" aria-labelledby="material-heading">
   <div className="material-heading"><Leaf size={22} aria-hidden="true"/><div><h3 id="material-heading">Material mix</h3><p>Natural or recycled fibers in your top and bottom</p></div></div>
   <p className="material-value">{mix === undefined ? 'Not enough material information' : `${new Intl.NumberFormat('en-US', {maximumFractionDigits:1}).format(mix)}%`}</p>
   <p className="material-explanation">{mix === undefined ? 'Edit each piece in My wardrobe and enter complete fiber percentages, such as 95% cotton, 5% elastane.' : 'Average of the two pieces, weighted equally by item, not by garment weight.'}</p>
   <ul>{mixes.map(({item, share}) => <li key={item.id}><strong>{item.name}:</strong> {share === undefined ? 'Complete supported fiber percentages needed' : `${share}% natural or recycled fiber`}</li>)}</ul>
   <p className="material-explanation">This is a fiber-mix indicator, not an environmental or sustainability score. Fiber type alone cannot measure water, emissions, production or durability. Shoes are excluded.</p>
   <p className="material-explanation">Supported fibers include cotton, linen, hemp, wool, cashmere, alpaca, silk, polyester, nylon, acrylic, elastane, viscose, rayon, lyocell and modal. Recycled fibers must be labeled as recycled.</p>
  </section>
  <div className="impact-cost-heading"><h3>Cost per wear</h3><p>Price divided by confirmed wears. All amounts are in USD.</p></div>
  <div className="impact-list">{results.map(({item, reference, amount, currency, converted, cpw}) => <article className="impact-item" key={item.id}>
   <div className="impact-item-heading"><div><span className="impact-category">{item.category}</span><h3>{item.name}</h3></div><strong>{cpw === undefined ? '—' : `${usd(cpw)} / wear`}</strong></div>
   {amount === undefined ? <p>Add a purchase price to calculate cost per wear.</p> : converted === undefined ? <p>Cannot convert {currency || 'this currency'} to USD; edit the currency or price.</p> : <p>{reference ? 'Estimated comparable price' : currency.trim().toUpperCase() === 'USD' ? 'Purchase price' : `Purchase price converted from ${currency.toUpperCase()}`}: <strong>{usd(converted)}</strong> · {item.wears} {item.wears === 1 ? 'wear' : 'wears'}{item.wears === 0 && ' — log a wear to calculate CPW'}</p>}
   {reference && <p className="impact-source">Estimate, not your purchase price. <a href={reference.url} target="_blank" rel="noreferrer">{reference.retailer}: {reference.product}</a> · {reference.retailer === 'DSW' ? 'listed price indexed' : 'regular price checked'} {reference.checked}</p>}
  </article>)}</div>
  <div className="impact-total"><span>{estimated ? 'Estimated average CPW' : 'Average CPW'}<small>Average cost per wear across all three pieces</small></span><strong>{average === undefined ? 'Not available yet' : `${usd(average)} / wear`}</strong></div>
  {average === undefined && <p className="impact-note">Add a price and log at least one wear for each piece to see the average.</p>}
  {hasConversion && <p className="impact-note">USD conversions are estimates using <a href={exchangeRateSource} target="_blank" rel="noreferrer">ECB reference rates</a> from {exchangeRateDate}, not historical purchase rates.</p>}
 </section>;
}
