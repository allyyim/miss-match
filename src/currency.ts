// ECB reference rates in currency units per euro, published 2026-12-28.
export const exchangeRateDate = '2026-12-28';
export const exchangeRateSource = 'https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml';
const perEuro: Record<string, number> = {
 EUR:1, USD:1.0677, JPY:173.58, CZK:24.518, DKK:7.4747, GBP:0.83538, HUF:365.85,
 PLN:4.4430, RON:5.3487, SEK:11.2335, CHF:0.9237, ISK:135.60, NOK:10.6288, TRY:55.1446,
 AUD:1.6424, BRL:6.0621, CAD:1.5321, CNY:7.1355, HKD:8.3699, IDR:19696.93, ILS:3.55,
 INR:99.8255, KRW:1430.08, MXN:21.3089, MYR:4.4496, NZD:1.9853, PHP:68.815,
 SGD:1.3892, THB:36.345, ZAR:19.0743
};
export function toUsd(amount: number, currency: string): number | undefined {
 const rate = perEuro[currency.trim().toUpperCase()];
 return Number.isFinite(amount) && amount >= 0 && rate ? amount / rate * perEuro.USD : undefined;
}
