import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3000;

  app.use(express.json());

  // API: Get live Bitcoin price in EUR
  app.get('/api/btc', async (req, res) => {
    try {
      const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=eur', {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
      });
      if (!response.ok) throw new Error('CoinGecko fetch failed');
      const data = await response.json();
      const priceEur = data?.bitcoin?.eur;
      if (!priceEur) throw new Error('Invalid price data');
      res.json({ price: Number(priceEur), currency: 'EUR', timestamp: Date.now() });
    } catch (err) {
      // Fallback via Binance public API
      try {
        const binanceRes = await fetch('https://api.binance.com/api/v3/ticker/price?symbol=BTCEUR');
        if (binanceRes.ok) {
          const bData = await binanceRes.json();
          if (bData?.price) {
            res.json({ price: parseFloat(bData.price), currency: 'EUR', source: 'binance', timestamp: Date.now() });
            return;
          }
        }
      } catch {}
      res.json({ price: 64500, currency: 'EUR', fallback: true, timestamp: Date.now() });
    }
  });

  const POPULAR_ISINS: Record<string, { ticker: string; name: string; defaultPrice: number }> = {
    // ETFs PEA & Monde (Euronext Paris - XPAR)
    'FR001400U5Q4': { ticker: 'DCAM.PA', name: 'Amundi PEA Monde (MSCI World) UCITS ETF (DCAM)', defaultPrice: 6.148 },
    'IE000BI8OT95': { ticker: 'MWRD.PA', name: 'Amundi Core MSCI World UCITS ETF (MWRD)', defaultPrice: 159.26 },
    'LU1681043599': { ticker: 'CW8.PA', name: 'Amundi MSCI World Swap UCITS ETF (CW8)', defaultPrice: 688.72 },
    'FR0011550185': { ticker: 'ESE.PA', name: 'BNP Paribas Easy S&P 500 UCITS ETF (ESE)', defaultPrice: 33.76 },
    'FR0007052782': { ticker: 'CAC.PA', name: 'Amundi CAC 40 UCITS ETF Dist (CAC)', defaultPrice: 81.98 },
    'FR0011871128': { ticker: 'PSP5.PA', name: 'Amundi PEA S&P 500 UCITS ETF (PSP5)', defaultPrice: 58.58 },
    'FR0013412285': { ticker: 'PE500.PA', name: 'Amundi PEA S&P 500 Screened UCITS ETF (PE500)', defaultPrice: 53.46 },
    'FR0013412269': { ticker: 'PANX.PA', name: 'Amundi PEA Nasdaq-100 UCITS ETF (PANX)', defaultPrice: 76.74 },
    'FR0013412020': { ticker: 'PAEEM.PA', name: 'Amundi PEA Emergent MSCI Emerging UCITS ETF (PAEEM)', defaultPrice: 32.63 },

    // Actions Françaises & Européennes (Euronext Paris - XPAR)
    'FR0000121014': { ticker: 'MC.PA', name: 'LVMH Moët Hennessy Louis Vuitton', defaultPrice: 391.90 },
    'FR0000120271': { ticker: 'TTE.PA', name: 'TotalEnergies SE', defaultPrice: 79.16 },
    'FR0000120073': { ticker: 'AI.PA', name: 'Air Liquide SA', defaultPrice: 189.14 },
    'FR0000120321': { ticker: 'OR.PA', name: "L'Oréal SA", defaultPrice: 436.55 },
    'FR0000121972': { ticker: 'SU.PA', name: 'Schneider Electric SE', defaultPrice: 235.25 },
    'FR0000120578': { ticker: 'SAN.PA', name: 'Sanofi SA', defaultPrice: 83.79 },
    'FR0000120628': { ticker: 'CS.PA', name: 'AXA SA', defaultPrice: 45.39 },
    'FR0000131104': { ticker: 'BNP.PA', name: 'BNP Paribas SA', defaultPrice: 92.05 },
    'FR0000120644': { ticker: 'BN.PA', name: 'Danone SA', defaultPrice: 67.78 },
    'FR0000125007': { ticker: 'SGO.PA', name: 'Saint-Gobain', defaultPrice: 72.98 },
    'FR0000125486': { ticker: 'DG.PA', name: 'Vinci SA', defaultPrice: 112.10 },
    'FR0000131906': { ticker: 'RNO.PA', name: 'Renault SA', defaultPrice: 27.16 },
    'FR0000120172': { ticker: 'CA.PA', name: 'Carrefour SA', defaultPrice: 13.52 },
    'FR0000133308': { ticker: 'ORA.PA', name: 'Orange SA', defaultPrice: 15.04 },
    'NL0000235190': { ticker: 'AIR.PA', name: 'Airbus SE', defaultPrice: 198.14 },
    'FR0000073272': { ticker: 'SAF.PA', name: 'Safran SA', defaultPrice: 301.10 },
    'FR0000052292': { ticker: 'RMS.PA', name: 'Hermès International', defaultPrice: 1272.00 },
    'FR0000125338': { ticker: 'CAP.PA', name: 'Capgemini SE', defaultPrice: 116.05 },
    'FR0000121667': { ticker: 'EL.PA', name: 'EssilorLuxottica', defaultPrice: 176.80 },
    'NL0000226223': { ticker: 'STMPA.PA', name: 'STMicroelectronics NV', defaultPrice: 41.17 },

    // Actions US (CTO)
    'US0378331005': { ticker: 'AAPL', name: 'Apple Inc.', defaultPrice: 317.69 },
    'US5949181045': { ticker: 'MSFT', name: 'Microsoft Corporation', defaultPrice: 453.33 },
    'US67066G1040': { ticker: 'NVDA', name: 'NVIDIA Corporation', defaultPrice: 132.81 },
    'US02079K3059': { ticker: 'GOOGL', name: 'Alphabet Inc.', defaultPrice: 248.05 },
    'US0231351067': { ticker: 'AMZN', name: 'Amazon.com, Inc.', defaultPrice: 234.14 },
    'US88160R1014': { ticker: 'TSLA', name: 'Tesla, Inc.', defaultPrice: 340.62 },
    'US30303M1027': { ticker: 'META', name: 'Meta Platforms, Inc.', defaultPrice: 542.41 }
  };

  async function convertCurrencyToEur(amount: number, currency: string): Promise<number> {
    const curr = (currency || 'EUR').trim();
    if (curr === 'EUR') return amount;
    try {
      const fxRes = await fetch('https://api.frankfurter.dev/v1/latest?base=EUR');
      if (fxRes.ok) {
        const fxData = await fxRes.json();
        const rates = fxData?.rates || {};
        if (curr === 'GBX' || curr === 'GBp') {
          const gbp = rates['GBP'];
          if (gbp > 0) return (amount / 100) / gbp;
        }
        const rate = rates[curr.toUpperCase()];
        if (rate > 0) return amount / rate;
      }
    } catch {}
    return amount;
  }

  // API: Get live quote in EUR for any stock ISIN or ticker (supports XPAR CW8, ISINs, etc.)
  app.get('/api/quote', async (req, res) => {
    const rawQuery = (req.query.isin as string || '').toUpperCase().trim().replace(/\s+/g, ' ');
    const info = POPULAR_ISINS[rawQuery];

    let tickerToFetch: string | null = info ? info.ticker : null;

    // Parse XPAR CW8 / XPAR:CW8 / EPA:CW8 / CW8.PA / short ticker
    if (!tickerToFetch) {
      const xparMatch = rawQuery.match(/^(?:XPAR|EPA|EURONEXT)[:\s]+([A-Z0-9.-]+)$/);
      if (xparMatch) {
        tickerToFetch = `${xparMatch[1].replace(/\.PA$/, '')}.PA`;
      } else if (rawQuery.includes('.')) {
        tickerToFetch = rawQuery;
      } else if (/^[A-Z0-9]{2,6}$/.test(rawQuery)) {
        tickerToFetch = `${rawQuery}.PA`;
      }
    }

    // Dynamic Yahoo Finance search by ISIN if not resolved yet
    if (!tickerToFetch && rawQuery.length >= 4) {
      try {
        const searchRes = await fetch(`https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(rawQuery)}`, {
          headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
        });
        if (searchRes.ok) {
          const searchData = await searchRes.json();
          const quotes = searchData?.quotes || [];
          const parMatch = quotes.find((q: any) => q.exchange === 'PAR' || String(q.symbol).endsWith('.PA'));
          const chosen = parMatch || quotes[0];
          if (chosen?.symbol) {
            tickerToFetch = chosen.symbol;
          }
        }
      } catch {}
    }

    if (!tickerToFetch) {
      res.status(404).json({
        isin: rawQuery,
        name: info?.name || rawQuery || 'Titre',
        price: info?.defaultPrice || null,
        timestamp: Date.now(),
        fallback: true
      });
      return;
    }

    try {
      const response = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(tickerToFetch)}?range=5d&interval=1d`, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
      });

      if (!response.ok) throw new Error(`Yahoo Finance responded with status ${response.status}`);

      const data = await response.json();
      const result = data?.chart?.result?.[0];
      const meta = result?.meta;

      let livePrice: number | null = null;
      if (typeof meta?.regularMarketPrice === 'number' && meta.regularMarketPrice > 0) {
        livePrice = meta.regularMarketPrice;
      } else if (typeof meta?.chartPreviousClose === 'number' && meta.chartPreviousClose > 0) {
        livePrice = meta.chartPreviousClose;
      } else {
        const quote = result?.indicators?.quote?.[0];
        const closes = quote?.close?.filter((c: number | null) => typeof c === 'number' && c > 0) || [];
        if (closes.length > 0) {
          livePrice = closes[closes.length - 1];
        }
      }

      if (!livePrice || livePrice <= 0) {
        throw new Error('No valid price in Yahoo response');
      }

      const currency = meta?.currency || 'EUR';
      const eurPrice = await convertCurrencyToEur(livePrice, currency);
      const finalPrice = Math.round(eurPrice * 10000) / 10000;
      const stockName = meta?.shortName || meta?.longName || info?.name || rawQuery;

      res.json({
        isin: rawQuery,
        ticker: tickerToFetch,
        name: stockName,
        price: finalPrice,
        rawPrice: livePrice,
        currency,
        timestamp: Date.now()
      });
    } catch (err: any) {
      console.warn(`Quote fetch fallback for ${rawQuery} (${tickerToFetch}):`, err.message);
      res.json({
        isin: rawQuery,
        ticker: tickerToFetch,
        name: info?.name || rawQuery,
        price: info?.defaultPrice || null,
        fallback: true,
        timestamp: Date.now()
      });
    }
  });

  // Serve static assets from public folder (icons, manifest, etc.)
  app.use(express.static(path.join(__dirname, 'public')));

  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
