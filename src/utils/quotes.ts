import { StockLine } from '../types';

export interface StockCatalogEntry {
  ticker: string; // e.g. 'EURONEXT:CW8'
  yahooTicker: string; // e.g. 'CW8.PA'
  name: string;
  defaultPrice: number;
  type: 'pea' | 'cto';
}

// Verified ISIN -> Ticker & metadata catalog (Euronext Paris XPAR & US NASDAQ/NYSE)
export const STOCK_CATALOG_BY_ISIN: Record<string, StockCatalogEntry> = {
  // ETFs PEA & Monde (Euronext Paris - XPAR)
  'FR001400U5Q4': {
    ticker: 'EURONEXT:DCAM',
    yahooTicker: 'DCAM.PA',
    name: 'Amundi PEA Monde (MSCI World) UCITS ETF (DCAM)',
    defaultPrice: 6.148,
    type: 'pea',
  },
  'IE000BI8OT95': {
    ticker: 'EURONEXT:MWRD',
    yahooTicker: 'MWRD.PA',
    name: 'Amundi Core MSCI World UCITS ETF (MWRD)',
    defaultPrice: 159.26,
    type: 'pea',
  },
  'LU1681043599': {
    ticker: 'EURONEXT:CW8',
    yahooTicker: 'CW8.PA',
    name: 'Amundi MSCI World Swap UCITS ETF (CW8)',
    defaultPrice: 688.72,
    type: 'pea',
  },
  'FR0011550185': {
    ticker: 'EURONEXT:ESE',
    yahooTicker: 'ESE.PA',
    name: 'BNP Paribas Easy S&P 500 UCITS ETF (ESE)',
    defaultPrice: 33.76,
    type: 'pea',
  },
  'FR0007052782': {
    ticker: 'EURONEXT:CAC',
    yahooTicker: 'CAC.PA',
    name: 'Amundi CAC 40 UCITS ETF Dist (CAC)',
    defaultPrice: 81.98,
    type: 'pea',
  },
  'FR0011871128': {
    ticker: 'EURONEXT:PSP5',
    yahooTicker: 'PSP5.PA',
    name: 'Amundi PEA S&P 500 UCITS ETF (PSP5)',
    defaultPrice: 58.58,
    type: 'pea',
  },
  'FR0013412285': {
    ticker: 'EURONEXT:PE500',
    yahooTicker: 'PE500.PA',
    name: 'Amundi PEA S&P 500 Screened UCITS ETF (PE500)',
    defaultPrice: 53.46,
    type: 'pea',
  },
  'FR0013412269': {
    ticker: 'EURONEXT:PANX',
    yahooTicker: 'PANX.PA',
    name: 'Amundi PEA Nasdaq-100 UCITS ETF (PANX)',
    defaultPrice: 76.74,
    type: 'pea',
  },
  'FR0013412020': {
    ticker: 'EURONEXT:PAEEM',
    yahooTicker: 'PAEEM.PA',
    name: 'Amundi PEA Emergent MSCI Emerging UCITS ETF (PAEEM)',
    defaultPrice: 32.63,
    type: 'pea',
  },

  // Actions Françaises & Européennes (Euronext Paris - XPAR)
  'FR0000121014': { ticker: 'EURONEXT:MC', yahooTicker: 'MC.PA', name: 'LVMH Moët Hennessy Louis Vuitton', defaultPrice: 391.90, type: 'pea' },
  'FR0000120271': { ticker: 'EURONEXT:TTE', yahooTicker: 'TTE.PA', name: 'TotalEnergies SE', defaultPrice: 79.16, type: 'pea' },
  'FR0000120073': { ticker: 'EURONEXT:AI', yahooTicker: 'AI.PA', name: 'Air Liquide SA', defaultPrice: 189.14, type: 'pea' },
  'FR0000120321': { ticker: 'EURONEXT:OR', yahooTicker: 'OR.PA', name: "L'Oréal SA", defaultPrice: 436.55, type: 'pea' },
  'FR0000121972': { ticker: 'EURONEXT:SU', yahooTicker: 'SU.PA', name: 'Schneider Electric SE', defaultPrice: 235.25, type: 'pea' },
  'FR0000120578': { ticker: 'EURONEXT:SAN', yahooTicker: 'SAN.PA', name: 'Sanofi SA', defaultPrice: 83.79, type: 'pea' },
  'FR0000120628': { ticker: 'EURONEXT:CS', yahooTicker: 'CS.PA', name: 'AXA SA', defaultPrice: 45.39, type: 'pea' },
  'FR0000131104': { ticker: 'EURONEXT:BNP', yahooTicker: 'BNP.PA', name: 'BNP Paribas SA', defaultPrice: 92.05, type: 'pea' },
  'FR0000120644': { ticker: 'EURONEXT:BN', yahooTicker: 'BN.PA', name: 'Danone SA', defaultPrice: 67.78, type: 'pea' },
  'FR0000125007': { ticker: 'EURONEXT:SGO', yahooTicker: 'SGO.PA', name: 'Saint-Gobain', defaultPrice: 72.98, type: 'pea' },
  'FR0000125486': { ticker: 'EURONEXT:DG', yahooTicker: 'DG.PA', name: 'Vinci SA', defaultPrice: 112.10, type: 'pea' },
  'FR0000131906': { ticker: 'EURONEXT:RNO', yahooTicker: 'RNO.PA', name: 'Renault SA', defaultPrice: 27.16, type: 'pea' },
  'FR0000120172': { ticker: 'EURONEXT:CA', yahooTicker: 'CA.PA', name: 'Carrefour SA', defaultPrice: 13.52, type: 'pea' },
  'FR0000133308': { ticker: 'EURONEXT:ORA', yahooTicker: 'ORA.PA', name: 'Orange SA', defaultPrice: 15.04, type: 'pea' },
  'NL0000235190': { ticker: 'EURONEXT:AIR', yahooTicker: 'AIR.PA', name: 'Airbus SE', defaultPrice: 198.14, type: 'pea' },
  'FR0000073272': { ticker: 'EURONEXT:SAF', yahooTicker: 'SAF.PA', name: 'Safran SA', defaultPrice: 301.10, type: 'pea' },
  'FR0000052292': { ticker: 'EURONEXT:RMS', yahooTicker: 'RMS.PA', name: 'Hermès International', defaultPrice: 1272.00, type: 'pea' },
  'FR0000125338': { ticker: 'EURONEXT:CAP', yahooTicker: 'CAP.PA', name: 'Capgemini SE', defaultPrice: 116.05, type: 'pea' },
  'FR0000121667': { ticker: 'EURONEXT:EL', yahooTicker: 'EL.PA', name: 'EssilorLuxottica', defaultPrice: 176.80, type: 'pea' },
  'NL0000226223': { ticker: 'EURONEXT:STMPA', yahooTicker: 'STMPA.PA', name: 'STMicroelectronics NV', defaultPrice: 41.17, type: 'pea' },

  // Actions Internationales (CTO)
  'US0378331005': { ticker: 'NASDAQ:AAPL', yahooTicker: 'AAPL', name: 'Apple Inc.', defaultPrice: 317.69, type: 'cto' },
  'US5949181045': { ticker: 'NASDAQ:MSFT', yahooTicker: 'MSFT', name: 'Microsoft Corporation', defaultPrice: 453.33, type: 'cto' },
  'US67066G1040': { ticker: 'NASDAQ:NVDA', yahooTicker: 'NVDA', name: 'NVIDIA Corporation', defaultPrice: 132.81, type: 'cto' },
  'US02079K3059': { ticker: 'NASDAQ:GOOGL', yahooTicker: 'GOOGL', name: 'Alphabet Inc. (Google)', defaultPrice: 248.05, type: 'cto' },
  'US0231351067': { ticker: 'NASDAQ:AMZN', yahooTicker: 'AMZN', name: 'Amazon.com, Inc.', defaultPrice: 234.14, type: 'cto' },
  'US88160R1014': { ticker: 'NASDAQ:TSLA', yahooTicker: 'TSLA', name: 'Tesla, Inc.', defaultPrice: 340.62, type: 'cto' },
  'US30303M1027': { ticker: 'NASDAQ:META', yahooTicker: 'META', name: 'Meta Platforms, Inc.', defaultPrice: 542.41, type: 'cto' },
};

// Also allow lookup by common short ticker symbols (e.g. CW8, DCAM, MWRD)
const TICKER_TO_ISIN: Record<string, string> = {
  CW8: 'LU1681043599',
  DCAM: 'FR001400U5Q4',
  MWRD: 'IE000BI8OT95',
  ESE: 'FR0011550185',
  CAC: 'FR0007052782',
  PSP5: 'FR0011871128',
  PE500: 'FR0013412285',
  PANX: 'FR0013412269',
  PAEEM: 'FR0013412020',
};

const ISIN_REGEX = /^[A-Z]{2}[A-Z0-9]{9}[0-9]$/;

export interface ResolvedQuote {
  priceEur: number;
  rawPrice: number;
  currency: string;
  name?: string;
  symbol?: string;
  isin?: string;
  source: 'live' | 'fallback';
  asOf?: string; // ISO date of the quote when known (daily closing file)
}

interface TradingViewRow {
  s: string;
  d: [string, string, number, string, string, string]; // [name, description, close, currency, exchange, isin]
}

export function roundPrice(price: number): number {
  if (!Number.isFinite(price) || price <= 0) return 0;
  return Math.round(price * 10000) / 10000;
}

/**
 * Extract normalized ISIN or TradingView ticker from a StockLine or user input string.
 * Supports: "FR001400U5Q4", "XPAR CW8", "XPAR:DCAM", "EPA:MWRD", "CW8.PA", "EURONEXT:CW8", etc.
 */
export function parseIdentifier(rawCode: string, fallbackName?: string): {
  isin: string | null;
  tvTicker: string | null;
  shortTicker: string | null;
} {
  const cleaned = (rawCode || '').toUpperCase().trim().replace(/\s+/g, ' ');

  if (ISIN_REGEX.test(cleaned)) {
    const entry = STOCK_CATALOG_BY_ISIN[cleaned];
    return {
      isin: cleaned,
      tvTicker: entry?.ticker || null,
      shortTicker: entry ? entry.ticker.split(':')[1] : null,
    };
  }

  // Handle "XPAR CW8", "XPAR:CW8", "EPA:CW8", "EURONEXT:CW8"
  const xparMatch = cleaned.match(/^(?:XPAR|EPA|EURONEXT)[:\s]+([A-Z0-9.-]+)$/);
  if (xparMatch) {
    const sym = xparMatch[1].replace(/\.PA$/, '');
    return {
      isin: TICKER_TO_ISIN[sym] || null,
      tvTicker: `EURONEXT:${sym}`,
      shortTicker: sym,
    };
  }

  // Handle Yahoo suffix "CW8.PA", "DCAM.PA", "MWRD.PA"
  if (cleaned.endsWith('.PA')) {
    const sym = cleaned.slice(0, -3);
    return {
      isin: TICKER_TO_ISIN[sym] || null,
      tvTicker: `EURONEXT:${sym}`,
      shortTicker: sym,
    };
  }

  // Handle direct short ticker ("CW8", "DCAM", "MWRD")
  if (/^[A-Z0-9]{2,6}$/.test(cleaned)) {
    const mappedIsin = TICKER_TO_ISIN[cleaned] || null;
    const entry = mappedIsin ? STOCK_CATALOG_BY_ISIN[mappedIsin] : null;
    return {
      isin: mappedIsin,
      tvTicker: entry?.ticker || `EURONEXT:${cleaned}`,
      shortTicker: cleaned,
    };
  }

  // Try extracting hint from line name like "(CW8)" or "(DCAM)" or "(MWRD)"
  if (fallbackName) {
    const upperName = fallbackName.toUpperCase();
    for (const [sym, isin] of Object.entries(TICKER_TO_ISIN)) {
      if (upperName.includes(`(${sym})`) || new RegExp(`\\b${sym}\\b`).test(upperName)) {
        return {
          isin,
          tvTicker: STOCK_CATALOG_BY_ISIN[isin]?.ticker || `EURONEXT:${sym}`,
          shortTicker: sym,
        };
      }
    }
  }

  return { isin: null, tvTicker: null, shortTicker: null };
}

/**
 * Fetch live EUR exchange rates from Frankfurter (ECB, full CORS support).
 */
async function fetchEurFxRates(): Promise<Record<string, number>> {
  try {
    const res = await fetch('https://api.frankfurter.dev/v1/latest?base=EUR');
    if (res.ok) {
      const data = await res.json();
      if (data?.rates && typeof data.rates === 'object') {
        return { EUR: 1, ...data.rates };
      }
    }
  } catch {}
  // Reasonable static safety FX rates only if Frankfurter is unreachable
  return { EUR: 1, USD: 1.099, GBP: 0.836, CHF: 0.926 };
}

export function convertToEur(price: number, currency: string, fxRates: Record<string, number>): number {
  if (!Number.isFinite(price) || price <= 0) return 0;
  const curr = (currency || 'EUR').trim();
  if (curr === 'EUR') return price;
  // LSE quotes in pence (GBX / GBp)
  if (curr === 'GBX' || curr === 'GBp') {
    const gbpRate = fxRates['GBP'] || 0.836;
    return (price / 100) / gbpRate;
  }
  const upperCurr = curr.toUpperCase();
  const rate = fxRates[upperCurr];
  if (rate && rate > 0) {
    return price / rate;
  }
  return price;
}

function scoreTradingViewRow(row: TradingViewRow): number {
  const [tickerName, , close, currency, exchange] = row.d;
  if (!Number.isFinite(close) || close <= 0) return -1;

  let score = 0;
  // Strongly prefer Euronext Paris primary listing in EUR
  if (exchange === 'EURONEXT') score += 1000;
  else if (['XETR', 'VIE', 'EUROTLX', 'FWB', 'GETTEX', 'TRADEGATE'].includes(exchange)) score += 600;
  else if (['NASDAQ', 'NYSE', 'AMEX'].includes(exchange)) score += 500;
  else if (['LSE', 'SIX'].includes(exchange)) score += 300;
  else score += 100;

  if (currency === 'EUR') score += 200;
  else if (currency === 'USD') score += 50;

  // Penalize secondary Euronext liquidity lines like CW8-ETFP / MWRD-ETFP
  if (tickerName.includes('-')) score -= 150;

  return score;
}

function pickBestRow(rows: TradingViewRow[]): TradingViewRow | null {
  if (!rows || rows.length === 0) return null;
  let best: TradingViewRow | null = null;
  let bestScore = -1;
  for (const row of rows) {
    const s = scoreTradingViewRow(row);
    if (s > bestScore) {
      bestScore = s;
      best = row;
    }
  }
  return best;
}

/**
 * Fetch live quotes in EUR for a single identifier (ISIN or ticker like XPAR CW8).
 * Works directly in the browser on GitHub Pages (CORS-enabled) AND locally via /api/quote.
 */
export async function fetchLiveQuote(rawIdentifier: string, fallbackName?: string): Promise<ResolvedQuote | null> {
  const results = await fetchLiveQuotesBatch([{ id: 'single', isin: rawIdentifier, name: fallbackName || '', quantity: 1, purchasePrice: 0, currentPrice: 0 }]);
  return results.get('single') || null;
}

const DAILY_QUOTES_URL =
  'https://raw.githubusercontent.com/Eimerej00/Suivi-Patrimoine/quotes-data/quotes.json';
const DAILY_QUOTES_MAX_AGE_MS = 4 * 24 * 60 * 60 * 1000;

interface DailyQuoteEntry {
  isin?: string;
  price?: number;
  currency?: string;
  marketTime?: string | null;
}

/**
 * Daily closing quotes (Euronext Paris) published by GitHub Actions on the
 * quotes-data branch. Same-origin friendly (raw.githubusercontent sends CORS
 * headers), no personal data. Returns null when unreachable or stale.
 */
async function fetchDailyQuotes(): Promise<{ updatedAt: string; byTicker: Map<string, DailyQuoteEntry>; byIsin: Map<string, DailyQuoteEntry> } | null> {
  try {
    const res = await fetch(DAILY_QUOTES_URL, { cache: 'no-store' });
    if (!res.ok) return null;
    const json = await res.json();
    const updatedAt = typeof json?.updatedAt === 'string' ? json.updatedAt : '';
    const updatedMs = Date.parse(updatedAt);
    if (!Number.isFinite(updatedMs) || Date.now() - updatedMs > DAILY_QUOTES_MAX_AGE_MS) return null;
    const byTicker = new Map<string, DailyQuoteEntry>();
    const byIsin = new Map<string, DailyQuoteEntry>();
    for (const [ticker, entry] of Object.entries(json?.quotes || {})) {
      const e = entry as DailyQuoteEntry;
      if (typeof e?.price !== 'number' || e.price <= 0 || e.currency !== 'EUR') continue;
      byTicker.set(ticker.toUpperCase(), e);
      if (e.isin) byIsin.set(e.isin.toUpperCase(), e);
    }
    if (byTicker.size === 0) return null;
    return { updatedAt, byTicker, byIsin };
  } catch {
    return null;
  }
}

/**
 * Fetch live EUR quotes for multiple StockLine entries in minimal requests.
 * Priority:
 *  1. Direct TradingView Global Scanner API (CORS-enabled, works on GitHub Pages & locally, exact XPAR EUR quotes) + Frankfurter ECB FX
 *  2. Local Express backend `/api/quote` (if available)
 *  3. Verified catalog fallback only if completely offline
 */
export async function fetchLiveQuotesBatch(lines: StockLine[]): Promise<Map<string, ResolvedQuote>> {
  const resultMap = new Map<string, ResolvedQuote>();
  if (!lines || lines.length === 0) return resultMap;

  const parsedByLineId = new Map<string, ReturnType<typeof parseIdentifier>>();
  const tvTickers = new Set<string>();
  const isins = new Set<string>();
  const shortTickers = new Set<string>();

  for (const line of lines) {
    const parsed = parseIdentifier(line.isin, line.name);
    parsedByLineId.set(line.id, parsed);
    if (parsed.tvTicker) tvTickers.add(parsed.tvTicker);
    if (parsed.isin) isins.add(parsed.isin);
    if (parsed.shortTicker) shortTickers.add(parsed.shortTicker);
  }

  // Step 0: daily closing quotes file (primary source for Euronext ETFs)
  const daily = await fetchDailyQuotes();
  const dailyResolvedIds = new Set<string>();
  if (daily) {
    for (const line of lines) {
      const parsed = parsedByLineId.get(line.id)!;
      const entry =
        (parsed.shortTicker && daily.byTicker.get(parsed.shortTicker)) ||
        (parsed.isin && daily.byIsin.get(parsed.isin)) ||
        null;
      if (entry && typeof entry.price === 'number' && entry.price > 0) {
        resultMap.set(line.id, {
          priceEur: roundPrice(entry.price),
          rawPrice: entry.price,
          currency: 'EUR',
          symbol: parsed.tvTicker || undefined,
          isin: entry.isin || parsed.isin || undefined,
          source: 'live',
          asOf: entry.marketTime || daily.updatedAt,
        });
        dailyResolvedIds.add(line.id);
      }
    }
  }

  let fxRates: Record<string, number> | null = null;
  const getFxRates = async () => {
    if (!fxRates) fxRates = await fetchEurFxRates();
    return fxRates;
  };

  const rowsByTicker = new Map<string, TradingViewRow>();
  const rowsByIsin = new Map<string, TradingViewRow[]>();
  const rowsByShortName = new Map<string, TradingViewRow[]>();

  const indexRows = (rows: TradingViewRow[]) => {
    for (const row of rows) {
      if (!row?.d || typeof row.d[2] !== 'number' || row.d[2] <= 0) continue;
      rowsByTicker.set(row.s.toUpperCase(), row);
      const isin = (row.d[5] || '').toUpperCase().trim();
      if (isin) {
        const arr = rowsByIsin.get(isin) || [];
        arr.push(row);
        rowsByIsin.set(isin, arr);
      }
      const shortName = (row.d[0] || '').toUpperCase().trim();
      if (shortName) {
        const arr = rowsByShortName.get(shortName) || [];
        arr.push(row);
        rowsByShortName.set(shortName, arr);
      }
    }
  };

  // Step 1A: Query TradingView directly by exact exchange:ticker (fastest & cleanest for known tickers)
  if (tvTickers.size > 0) {
    try {
      const res = await fetch('https://scanner.tradingview.com/global/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symbols: { tickers: Array.from(tvTickers) },
          columns: ['name', 'description', 'close', 'currency', 'exchange', 'isin'],
        }),
      });
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json?.data)) indexRows(json.data);
      }
    } catch {}
  }

  // Step 1B: For any unresolved ISINs, query TradingView by ISIN filter
  const missingIsins = Array.from(isins).filter((isin) => {
    const entry = STOCK_CATALOG_BY_ISIN[isin];
    const hasExactTicker = entry && rowsByTicker.has(entry.ticker.toUpperCase());
    return !hasExactTicker && !rowsByIsin.has(isin);
  });

  if (missingIsins.length > 0) {
    try {
      const res = await fetch('https://scanner.tradingview.com/global/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filter: [{ left: 'isin', operation: 'in_range', right: missingIsins }],
          columns: ['name', 'description', 'close', 'currency', 'exchange', 'isin'],
        }),
      });
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json?.data)) indexRows(json.data);
      }
    } catch {}
  }

  // Step 1C: For any remaining short tickers (like CW8 / DCAM / MWRD without ISIN), search by name
  const missingShorts = Array.from(shortTickers).filter(
    (s) => !rowsByTicker.has(`EURONEXT:${s}`) && !rowsByShortName.has(s)
  );
  if (missingShorts.length > 0) {
    try {
      const res = await fetch('https://scanner.tradingview.com/global/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filter: [{ left: 'name', operation: 'in_range', right: missingShorts }],
          columns: ['name', 'description', 'close', 'currency', 'exchange', 'isin'],
        }),
      });
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json?.data)) indexRows(json.data);
      }
    } catch {}
  }

  // Resolve each remaining line from TradingView results
  for (const line of lines) {
    if (dailyResolvedIds.has(line.id)) continue;
    const parsed = parsedByLineId.get(line.id)!;
    let matchedRow: TradingViewRow | null = null;

    if (parsed.tvTicker && rowsByTicker.has(parsed.tvTicker.toUpperCase())) {
      matchedRow = rowsByTicker.get(parsed.tvTicker.toUpperCase())!;
    } else if (parsed.isin && rowsByIsin.has(parsed.isin)) {
      matchedRow = pickBestRow(rowsByIsin.get(parsed.isin)!);
    } else if (parsed.shortTicker && rowsByShortName.has(parsed.shortTicker)) {
      matchedRow = pickBestRow(rowsByShortName.get(parsed.shortTicker)!);
    }

    if (matchedRow) {
      const [, description, close, currency, , isin] = matchedRow.d;
      const rates = currency === 'EUR' ? { EUR: 1 } : await getFxRates();
      const priceEur = roundPrice(convertToEur(close, currency, rates));
      if (priceEur > 0) {
        resultMap.set(line.id, {
          priceEur,
          rawPrice: close,
          currency,
          name: description,
          symbol: matchedRow.s,
          isin: isin || parsed.isin || undefined,
          source: 'live',
        });
        continue;
      }
    }

    // Step 2: Offline catalog fallback (only if all live sources failed)
    const fallbackIsin = parsed.isin;
    if (fallbackIsin && STOCK_CATALOG_BY_ISIN[fallbackIsin]) {
      const entry = STOCK_CATALOG_BY_ISIN[fallbackIsin];
      resultMap.set(line.id, {
        priceEur: entry.defaultPrice,
        rawPrice: entry.defaultPrice,
        currency: 'EUR',
        name: entry.name,
        symbol: entry.ticker,
        isin: fallbackIsin,
        source: 'fallback',
      });
    }
  }

  return resultMap;
}

/**
 * Fetch live Bitcoin price in EUR (local API -> Binance CORS -> CoinGecko CORS -> TradingView CORS).
 */
export async function fetchLiveBitcoinEur(): Promise<{ price: number; live: boolean } | null> {
  // 1. Binance public CORS API
  try {
    const res = await fetch('https://api.binance.com/api/v3/ticker/price?symbol=BTCEUR');
    if (res.ok) {
      const data = await res.json();
      const price = parseFloat(data?.price);
      if (Number.isFinite(price) && price > 0) {
        return { price: Math.round(price * 100) / 100, live: true };
      }
    }
  } catch {}

  // 2. CoinGecko public CORS API
  try {
    const res = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=eur');
    if (res.ok) {
      const data = await res.json();
      const price = Number(data?.bitcoin?.eur);
      if (Number.isFinite(price) && price > 0) {
        return { price: Math.round(price * 100) / 100, live: true };
      }
    }
  } catch {}

  // 3. Local backend /api/btc
  try {
    const res = await fetch('/api/btc');
    if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
      const data = await res.json();
      const price = Number(data?.price);
      if (Number.isFinite(price) && price > 0) {
        return { price: Math.round(price * 100) / 100, live: !data.fallback };
      }
    }
  } catch {}

  return null;
}
