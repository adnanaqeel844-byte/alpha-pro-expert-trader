# Alpha Pro Expert Trader - Automated Crypto Trading Dashboard

A real-time cryptocurrency trading dashboard with live data from the Binance API.

## Features

- **Live Market Data** - Real-time prices, 24h changes, volumes from Binance
- **Trading Terminal** - TradingView chart widget with live order book
- **Dashboard** - Overview of accounts, open trades, and market overview
- **Watchlist** - Track your favorite crypto pairs with mini charts
- **Portfolio** - View asset allocation and BTC price history
- **Signals/DCA/Grid/TradingView Bots** - Bot management pages
- **Marketplace** - Discover top movers
- **Signals Feed** - Live top movers with gain/loss tracking

## Setup

```bash
npm install
npm start
```

The app runs on `http://localhost:8787`.

## API Endpoints

All endpoints proxy to the Binance public API:

| Endpoint | Description |
|---|---|
| `GET /api/spot/ticker?symbol=BTCUSDT` | 24hr ticker for a symbol |
| `GET /api/spot/tickers?symbols=BTCUSDT,ETHUSDT` | Multiple 24hr tickers |
| `GET /api/spot/price?symbol=BTCUSDT` | Current price |
| `GET /api/spot/prices?symbols=BTCUSDT,ETHUSDT` | Multiple prices |
| `GET /api/spot/depth?symbol=BTCUSDT&limit=20` | Order book |
| `GET /api/spot/klines?symbol=BTCUSDT&interval=1h&limit=100` | Candlestick data |
| `GET /api/spot/trades?symbol=BTCUSDT&limit=50` | Recent trades |
| `GET /api/spot/exchangeInfo` | Exchange info |
| `GET /api/spot/top-movers?limit=20` | Top movers by 24h change |

## Tech Stack

- **Backend**: Express.js (ESM)
- **Frontend**: Vanilla JS, Tailwind CSS, Chart.js, TradingView Widget
- **Data Source**: Binance Public API (no API key required)
