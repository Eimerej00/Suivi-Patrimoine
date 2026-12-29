// Récupère les cours de clôture Euronext Paris (XPAR) des ETF suivis et
// écrit quotes.json. Lancé chaque soir de semaine par GitHub Actions
// (.github/workflows/quotes.yml), publié sur la branche quotes-data.
// Ne contient aucune donnée personnelle : tickers et cours publics seulement.
import { writeFileSync } from 'node:fs';

const INSTRUMENTS = [
  { ticker: 'CW8', isin: 'LU1681043599', yahoo: 'CW8.PA' },
  { ticker: 'DCAM', isin: 'FR001400U5Q4', yahoo: 'DCAM.PA' },
  { ticker: 'MWRD', isin: 'IE000BI8OT95', yahoo: 'MWRD.PA' },
];

const PREVIOUS_URL =
  'https://raw.githubusercontent.com/Eimerej00/Suivi-Patrimoine/quotes-data/quotes.json';

async function fetchYahoo(inst) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${inst.yahoo}?interval=1d&range=5d`;
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!res.ok) throw new Error(`Yahoo ${inst.yahoo}: HTTP ${res.status}`);
  const json = await res.json();
  const meta = json?.chart?.result?.[0]?.meta;
  const price = Number(meta?.regularMarketPrice);
  if (!Number.isFinite(price) || price <= 0) throw new Error(`Yahoo ${inst.yahoo}: prix invalide`);
  if (meta.currency !== 'EUR') throw new Error(`Yahoo ${inst.yahoo}: devise ${meta.currency}`);
  return {
    price: Math.round(price * 10000) / 10000,
    currency: 'EUR',
    marketTime: meta.regularMarketTime
      ? new Date(meta.regularMarketTime * 1000).toISOString()
      : null,
    source: 'yahoo-xpar',
  };
}

async function fetchTradingView(inst) {
  const res = await fetch('https://scanner.tradingview.com/global/scan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      symbols: { tickers: [`EURONEXT:${inst.ticker}`] },
      columns: ['name', 'close', 'currency', 'exchange'],
    }),
  });
  if (!res.ok) throw new Error(`TradingView ${inst.ticker}: HTTP ${res.status}`);
  const json = await res.json();
  const row = json?.data?.[0]?.d;
  const price = Number(row?.[1]);
  if (!Number.isFinite(price) || price <= 0) throw new Error(`TradingView ${inst.ticker}: prix invalide`);
  if (row[2] !== 'EUR') throw new Error(`TradingView ${inst.ticker}: devise ${row[2]}`);
  return {
    price: Math.round(price * 10000) / 10000,
    currency: 'EUR',
    marketTime: null,
    source: 'tradingview-euronext',
  };
}

async function fetchPrevious() {
  try {
    const res = await fetch(PREVIOUS_URL, { cache: 'no-store' });
    if (res.ok) return await res.json();
  } catch {}
  return null;
}

const previous = await fetchPrevious();
const quotes = {};
for (const inst of INSTRUMENTS) {
  let quote = null;
  const errors = [];
  for (const fn of [fetchYahoo, fetchTradingView]) {
    try {
      quote = await fn(inst);
      break;
    } catch (err) {
      errors.push(String(err?.message || err));
    }
  }
  if (!quote) throw new Error(`${inst.ticker}: aucune source (${errors.join(' ; ')})`);

  // Garde-fou : rejet d'une variation aberrante vs le fichier précédent.
  const prevPrice = Number(previous?.quotes?.[inst.ticker]?.price);
  if (Number.isFinite(prevPrice) && prevPrice > 0) {
    const change = Math.abs(quote.price - prevPrice) / prevPrice;
    if (change > 0.2) {
      throw new Error(
        `${inst.ticker}: variation suspecte ${(change * 100).toFixed(1)}% (${prevPrice} -> ${quote.price}), écriture refusée`
      );
    }
  }
  quotes[inst.ticker] = { isin: inst.isin, ...quote };
  console.log(`${inst.ticker}: ${quote.price} EUR (${quote.source})`);
}

const payload = {
  updatedAt: new Date().toISOString(),
  market: 'Euronext Paris (XPAR)',
  quotes,
};
writeFileSync('quotes.json', JSON.stringify(payload, null, 2) + '\n');
console.log('quotes.json écrit');
