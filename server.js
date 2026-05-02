import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

// Serve static files from public directory
app.use(express.static(path.join(__dirname, 'public')));

const BINANCE_BASE = 'https://api.binance.com';

async function proxyBinance(endpoint, res) {
  try {
    const r = await fetch(`${BINANCE_BASE}${endpoint}`);
    if (!r.ok) {
      const errBody = await r.text();
      return res.status(r.status).json({ error: errBody });
    }
    const j = await r.json();
    res.json(j);
  } catch (err) {
    res.status(502).json({ error: 'Failed to reach Binance API', details: err.message });
  }
}

// 24hr ticker for a single symbol
app.get('/api/spot/ticker', (req, res) => {
  const symbol = (req.query.symbol || 'BTCUSDT').toUpperCase();
  proxyBinance(`/api/v3/ticker/24hr?symbol=${symbol}`, res);
});

// 24hr tickers for multiple symbols (or all if none specified)
app.get('/api/spot/tickers', (req, res) => {
  const symbols = req.query.symbols;
  let endpoint = '/api/v3/ticker/24hr';
  if (symbols) {
    const arr = symbols.split(',').map(s => `"${s.toUpperCase()}"`);
    endpoint += `?symbols=[${arr.join(',')}]`;
  }
  proxyBinance(endpoint, res);
});

// Current price for a symbol
app.get('/api/spot/price', (req, res) => {
  const symbol = (req.query.symbol || 'BTCUSDT').toUpperCase();
  proxyBinance(`/api/v3/ticker/price?symbol=${symbol}`, res);
});

// Current prices for multiple symbols (or all)
app.get('/api/spot/prices', (req, res) => {
  const symbols = req.query.symbols;
  let endpoint = '/api/v3/ticker/price';
  if (symbols) {
    const arr = symbols.split(',').map(s => `"${s.toUpperCase()}"`);
    endpoint += `?symbols=[${arr.join(',')}]`;
  }
  proxyBinance(endpoint, res);
});

// Order book depth
app.get('/api/spot/depth', (req, res) => {
  const symbol = (req.query.symbol || 'BTCUSDT').toUpperCase();
  const limit = req.query.limit || 20;
  proxyBinance(`/api/v3/depth?symbol=${symbol}&limit=${limit}`, res);
});

// Kline/candlestick data
app.get('/api/spot/klines', (req, res) => {
  const symbol = (req.query.symbol || 'BTCUSDT').toUpperCase();
  const interval = req.query.interval || '1h';
  const limit = req.query.limit || 100;
  proxyBinance(`/api/v3/klines?symbol=${symbol}&interval=${interval}&limit=${limit}`, res);
});

// Recent trades
app.get('/api/spot/trades', (req, res) => {
  const symbol = (req.query.symbol || 'BTCUSDT').toUpperCase();
  const limit = req.query.limit || 50;
  proxyBinance(`/api/v3/trades?symbol=${symbol}&limit=${limit}`, res);
});

// Exchange info (available symbols, rules)
app.get('/api/spot/exchangeInfo', (req, res) => {
  const symbol = req.query.symbol;
  let endpoint = '/api/v3/exchangeInfo';
  if (symbol) {
    endpoint += `?symbol=${symbol.toUpperCase()}`;
  }
  proxyBinance(endpoint, res);
});

// Top gainers/losers - returns all tickers sorted by priceChangePercent
app.get('/api/spot/top-movers', async (req, res) => {
  try {
    const r = await fetch(`${BINANCE_BASE}/api/v3/ticker/24hr`);
    if (!r.ok) {
      return res.status(r.status).json({ error: 'Binance API error' });
    }
    const tickers = await r.json();
    const usdtPairs = tickers
      .filter(t => t.symbol.endsWith('USDT'))
      .map(t => ({
        symbol: t.symbol.replace('USDT', '/USDT'),
        price: parseFloat(t.lastPrice),
        change: parseFloat(t.priceChangePercent),
        high: parseFloat(t.highPrice),
        low: parseFloat(t.lowPrice),
        volume: parseFloat(t.quoteVolume),
        trades: parseInt(t.count)
      }))
      .sort((a, b) => Math.abs(b.change) - Math.abs(a.change));

    const limit = parseInt(req.query.limit) || 20;
    res.json(usdtPairs.slice(0, limit));
  } catch (err) {
    res.status(502).json({ error: 'Failed to reach Binance API', details: err.message });
  }
});

// Fallback: serve index.html for any unmatched routes (Express 5 syntax)
app.get('{*path}', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 8787;
app.listen(PORT, '0.0.0.0', () => console.log(`API proxy running on http://127.0.0.1:${PORT}`));
