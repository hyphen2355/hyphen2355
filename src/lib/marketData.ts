import { getTimeframeConfig } from "./marketConfig";
import type { Candle, Timeframe } from "./types";

type BinanceKline = [
  number,
  string,
  string,
  string,
  string,
  string,
  number,
  string,
  number,
  string,
  string,
  string,
];

const timeframeMs: Record<Timeframe, number> = {
  "15m": 15 * 60 * 1000,
  "30m": 30 * 60 * 1000,
  "4h": 4 * 60 * 60 * 1000,
  "1d": 24 * 60 * 60 * 1000,
};

const basePrices: Record<string, number> = {
  BTCUSDT: 106500,
  ETHUSDT: 5200,
  SOLUSDT: 220,
  BNBUSDT: 740,
  XRPUSDT: 2.4,
  DOGEUSDT: 0.21,
};

export const fetchCandles = async (symbol: string, timeframe: Timeframe): Promise<Candle[]> => {
  const config = getTimeframeConfig(timeframe);
  const url = new URL("https://api.binance.com/api/v3/klines");
  url.searchParams.set("symbol", symbol);
  url.searchParams.set("interval", config.binanceInterval);
  url.searchParams.set("limit", String(config.limit));

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Binance returned ${response.status}`);
  }

  const data = (await response.json()) as BinanceKline[];

  return data.map((item) => ({
    time: Math.floor(item[0] / 1000),
    open: Number(item[1]),
    high: Number(item[2]),
    low: Number(item[3]),
    close: Number(item[4]),
    volume: Number(item[5]),
  }));
};

export const createFallbackCandles = (symbol: string, timeframe: Timeframe, limit = 220): Candle[] => {
  const seed = symbol.split("").reduce((total, char) => total + char.charCodeAt(0), 0);
  const base = basePrices[symbol] ?? 100;
  const step = timeframeMs[timeframe];
  const now = Date.now();
  let lastClose = base * (1 + Math.sin(seed) * 0.04);

  return Array.from({ length: limit }, (_, index) => {
    const progress = index / limit;
    const wave = Math.sin(index / 8 + seed) * 0.009 + Math.cos(index / 19 + seed) * 0.014;
    const trend = (progress - 0.5) * 0.06;
    const shock = index % 47 === 0 ? Math.sin(seed + index) * 0.035 : 0;
    const close = Math.max(base * 0.05, lastClose * (1 + wave + trend / limit + shock));
    const open = lastClose;
    const range = Math.abs(close - open) + base * (0.0015 + Math.abs(Math.sin(index + seed)) * 0.0025);
    const high = Math.max(open, close) + range * 0.55;
    const low = Math.min(open, close) - range * 0.55;
    const volume = 1000 + Math.abs(Math.sin(index / 5 + seed)) * 8000 + (shock ? 14000 : 0);

    lastClose = close;

    return {
      time: Math.floor((now - (limit - index) * step) / 1000),
      open,
      high,
      low,
      close,
      volume,
    };
  });
};

export const loadCandles = async (symbol: string, timeframe: Timeframe): Promise<{ candles: Candle[]; isFallback: boolean }> => {
  try {
    const candles = await fetchCandles(symbol, timeframe);
    return { candles, isFallback: false };
  } catch {
    return {
      candles: createFallbackCandles(symbol, timeframe, getTimeframeConfig(timeframe).limit),
      isFallback: true,
    };
  }
};
