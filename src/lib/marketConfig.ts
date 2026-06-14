import type { CryptoPair, Timeframe } from "./types";

export const CRYPTO_PAIRS: CryptoPair[] = [
  { symbol: "BTCUSDT", label: "BTC / USDT", baseAsset: "BTC", quoteAsset: "USDT" },
  { symbol: "ETHUSDT", label: "ETH / USDT", baseAsset: "ETH", quoteAsset: "USDT" },
  { symbol: "SOLUSDT", label: "SOL / USDT", baseAsset: "SOL", quoteAsset: "USDT" },
  { symbol: "BNBUSDT", label: "BNB / USDT", baseAsset: "BNB", quoteAsset: "USDT" },
  { symbol: "XRPUSDT", label: "XRP / USDT", baseAsset: "XRP", quoteAsset: "USDT" },
  { symbol: "DOGEUSDT", label: "DOGE / USDT", baseAsset: "DOGE", quoteAsset: "USDT" },
];

export const TIMEFRAMES: Array<{ value: Timeframe; label: string; binanceInterval: string; limit: number }> = [
  { value: "15m", label: "15m", binanceInterval: "15m", limit: 220 },
  { value: "30m", label: "30m", binanceInterval: "30m", limit: 220 },
  { value: "4h", label: "4h", binanceInterval: "4h", limit: 240 },
  { value: "1d", label: "1D", binanceInterval: "1d", limit: 260 },
];

export const getTimeframeConfig = (timeframe: Timeframe) => {
  const config = TIMEFRAMES.find((item) => item.value === timeframe);

  if (!config) {
    throw new Error(`Unsupported timeframe: ${timeframe}`);
  }

  return config;
};
