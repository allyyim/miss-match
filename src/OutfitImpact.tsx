import type { Garment } from './model';
import { exchangeRateDate, exchangeRateSource, toUsd } from './currency';
import { priceReference } from './priceReferences';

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
 return <details className="impact"><summary>Outfit impact</summary>
  <p className="impact-intro">Three pieces, already in your wardrobe. Prices and cost per wear are shown in USD.</p>
  <div className="impact-list">{results.map(({item, reference, amount, currency, converted, cpw}) => <article className="impact-item" key={item.id}>
   <div className="impact-item-heading"><div><span className="impact-category">{item.category}</span><h3>{item.name}</h3></div><strong>{cpw === undefined ? '—' : `${usd(cpw)} / wear`}</strong></div>
   {amount === undefined ? <p>Add a purchase price to calculate cost per wear.</p> : converted === undefined ? <p>Cannot convert {currency || 'this currency'} to USD; edit the currency or price.</p> : <p>{reference ? 'Estimated comparable price' : currency.trim().toUpperCase() === 'USD' ? 'Purchase price' : `Purchase price converted from ${currency.toUpperCase()}`}: <strong>{usd(converted)}</strong> · {item.wears} {item.wears === 1 ? 'wear' : 'wears'}{item.wears === 0 && ' — log a wear to calculate CPW'}</p>}
   {reference && <p className="impact-source">Estimate, not your purchase price. <a href={reference.url} target="_blank" rel="noreferrer">{reference.retailer}: {reference.product}</a> · regular price checked {reference.checked}</p>}
  </article>)}</div>
  <div className="impact-total"><span>{estimated ? 'Estimated average CPW' : 'Average CPW'}</span><strong>{average === undefined ? 'Not available yet' : usd(average)}</strong></div>
  {average === undefined && <p className="impact-note">Add a price and log at least one wear for each piece to see the average.</p>}
  {hasConversion && <p className="impact-note">USD conversions are estimates using <a href={exchangeRateSource} target="_blank" rel="noreferrer">ECB reference rates</a> from {exchangeRateDate}, not historical purchase rates.</p>}
 </details>;
}
