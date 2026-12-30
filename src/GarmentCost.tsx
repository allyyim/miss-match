import { exchangeRateDate, exchangeRateSource, toUsd } from './currency';
import type { Garment } from './model';
import { priceReference, type PriceReference } from './priceReferences';

export interface GarmentCostSummary {
 status: 'ok' | 'no-wears' | 'missing-price' | 'invalid-price' | 'unsupported-currency';
 /** Price in USD. */
 price?: number;
 /** Cost per wear in USD; only set when status is 'ok'. */
 cpw?: number;
 wears: number;
 currency: string;
 /** True for comparable-price references and for converted currencies. */
 estimated: boolean;
 reference?: PriceReference;
}

export function garmentCost(item: Garment): GarmentCostSummary {
 const reference = item.price === undefined ? priceReference(item) : undefined;
 const amount = item.price ?? reference?.price;
 const currency = (reference?.currency ?? item.currency).trim().toUpperCase();
 const wears = Number.isFinite(item.wears) && item.wears > 0 ? item.wears : 0;
 const base = {wears, currency, reference, estimated: Boolean(reference) || currency !== 'USD'};
 if (amount === undefined) return {...base, status: 'missing-price', estimated: false};
 if (!Number.isFinite(amount) || amount < 0) return {...base, status: 'invalid-price'};
 const price = toUsd(amount, currency);
 if (price === undefined) return {...base, status: 'unsupported-currency'};
 if (!wears) return {...base, status: 'no-wears', price};
 return {...base, status: 'ok', price, cpw: price / wears};
}

const usd = (amount: number) => new Intl.NumberFormat('en-US', {style:'currency', currency:'USD'}).format(amount);

function message({status, cpw, currency, estimated}: GarmentCostSummary): string {
 switch (status) {
  case 'ok': return `${estimated ? 'Estimated ' : ''}${usd(cpw!)} / wear`;
  case 'no-wears': return `Log a wear to see ${estimated ? 'estimated ' : ''}cost per wear.`;
  case 'missing-price': return 'Add a price to see cost per wear.';
  case 'invalid-price': return 'Edit the price to see cost per wear.';
  case 'unsupported-currency': return `Cannot convert ${currency || 'this currency'} to USD. Edit the currency to see cost per wear.`;
 }
}

export function GarmentCost({ item }: { item: Garment }) {
 const cost = garmentCost(item);
 const {reference, price, currency} = cost;
 const demoSource=item.demoPrice ? priceReference(item) : undefined;
 const converted = !reference && price !== undefined && currency !== 'USD';
 return <div className="garment-cost">
  {price !== undefined && <p className="cost-price">{reference ? 'Comparable price' : 'Price'} {usd(price)}</p>}
  <p className="cost-summary"><strong>{message(cost)}</strong></p>
  <div className="cost-source">
  {demoSource && <p><small>Sample purchase price: {usd(item.price!)} from <a href={demoSource.url} target="_blank" rel="noreferrer">{demoSource.retailer}</a> ({demoSource.checked}), not a verified purchase.</small></p>}
  {reference && <p><small>Comparable price, not your purchase price: <a href={reference.url} target="_blank" rel="noreferrer" title={`${reference.product}, checked ${reference.checked}`}>{reference.retailer} source</a></small></p>}
  {converted && <p><small>Your {currency} price, converted at <a href={exchangeRateSource} target="_blank" rel="noreferrer">ECB rates</a> from {exchangeRateDate}.</small></p>}
  {!reference && !converted && !item.demoPrice && cost.status === 'ok' && <p><small>Based on your purchase price.</small></p>}
  </div>
 </div>;
}
