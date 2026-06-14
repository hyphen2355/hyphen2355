# Hyphen Edge

A premium crypto VWAP mean-reversion signal lab with:

- Live Binance candle data with a deterministic demo fallback
- 15m, 30m, 4h, and 1D timeframe controls
- Multiple crypto pairs including BTC, ETH, SOL, BNB, XRP, and DOGE
- Candlestick chart with VWAP and 2-standard-deviation bands
- Chart markers for signal triggers
- Entry price, exit target, stop-loss, confidence, and signal rationale
- Backtest engine with win rate, profit factor, expectancy, net return, drawdown, and recent trades

## Getting started

```bash
npm install
npm run dev
```

The dev server binds to `0.0.0.0:5173` by default so it works in local and cloud workspaces.

- If you run the app on your own computer, open `http://localhost:5173`.
- If you run the app in a cloud workspace, `localhost:5173` only works inside that cloud machine. Open the
  Cursor forwarded/preview URL for port `5173` from your browser instead.

For a production preview:

```bash
npm run build
npm run preview
```

## Validation

```bash
npm run lint
npm run build
```

## Risk notice

Signals are research outputs, not financial advice. Crypto trends and liquidation cascades can continue far beyond VWAP bands. Always validate strategies with forward testing, realistic slippage, and strict risk limits before using real capital.
